import type { Offspring, IteroparousReproductionState } from '../types/reproduction';
import type { AnimalState } from '../types/species';
import type { TimeState, Season } from '../types/world';
import { StatId, computeEffectiveValue } from '../types/stats';
import type { Rng } from './RandomUtils';
import { advanceTime } from './TimeSystem';
import type { IteroparousReproConfig, SpeciesConfig } from '../types/speciesConfig';

/** Whether it's the time of year this species conceives (months when set, else seasons) */
export function isMatingTime(
  reproConfig: Pick<IteroparousReproConfig, 'matingSeasons' | 'matingMonths'>,
  time: { month: TimeState['month']; season: string },
): boolean {
  if (reproConfig.matingMonths) return reproConfig.matingMonths.includes(time.month);
  return reproConfig.matingSeasons === 'any' || reproConfig.matingSeasons.includes(time.season as Season);
}

/** Determine offspring count based on condition and formula */
export function determineOffspringCount(
  weight: number, 
  heaStat: number, 
  config: SpeciesConfig, 
  rng: Rng
): number {
  const repro = config.reproduction;
  if (repro.type !== 'iteroparous') return 0;

  const formula = repro.offspringCountFormula;
  
  // Calculate a condition score [0, 1]
  const weightScore = (weight - formula.weightReference) / formula.weightDivisor;
  const heaScore = (heaStat - formula.heaReference) / formula.heaDivisor;
  const score = Math.max(0, Math.min(1, (weightScore + heaScore) / 2));

  if (formula.maxOffspring === 1) return 1;

  const roll = rng.random();
  
  // Adjust thresholds based on score
  // High score reduces thresholds (making higher counts more likely)
  const singleLimit = formula.singleThreshold - (score * 0.2);
  const tripleLimit = formula.tripletThreshold - (score * 0.2);

  if (roll < singleLimit) return 1;
  if (roll < tripleLimit) return 2;
  return Math.min(formula.maxOffspring, 3);
}

/** Create offspring records at birth */
export function createOffspring(
  count: number,
  turn: number,
  year: number,
  motherWis: number,
  siredByPlayer: boolean,
  config: SpeciesConfig,
  rng: Rng,
): Offspring[] {
  const offspring: Offspring[] = [];
  const speciesId = config.id;
  // A father's young are carried and raised by their mother: they are born
  // after gestation and weaned on the same schedule as a mother's own young.
  // A mother's newborn is created at age 0 and ticked to 1 on its birth turn,
  // so a sired one starts at 1 - gestation to reach 1 on that same turn
  const gestation = siredByPlayer && config.reproduction.type === 'iteroparous'
    ? config.reproduction.gestationTurns
    : 0;
  const startAge = gestation > 0 ? 1 - gestation : 0;
  for (let i = 0; i < count; i++) {
    offspring.push({
      id: `${speciesId}-offspring-${turn}-${i}`,
      sex: rng.chance(0.5) ? 'male' : 'female',
      bornOnTurn: turn + Math.max(0, gestation - 1),
      bornInYear: year, // a sired youngster's is set again when it is born
      motherWisAtBirth: motherWis,
      alive: true,
      independent: false,
      matured: false,
      ageTurns: startAge,
      siredByPlayer,
    });
  }
  return offspring;
}

/** Per-turn survival roll for an independent, non-matured offspring */
export function rollOffspringSurvival(
  offspring: Offspring, 
  season: Season, 
  config: SpeciesConfig,
  rng: Rng, 
  motherFlags?: ReadonlySet<string>
): boolean {
  const repro = config.reproduction;
  if (repro.type !== 'iteroparous') return true;

  let survivalProb = repro.offspringBaseSurvival;

  // Mother's WIS at birth: higher = slightly better survival
  survivalProb += (offspring.motherWisAtBirth - 50) / 5000;

  // Seasonal pressure
  if (season === 'winter') survivalProb -= repro.offspringSurvivalWinterPenalty;
  if (season === 'summer') survivalProb += repro.offspringSurvivalSummerBonus;

  // Young independent offspring are more vulnerable
  if (offspring.ageTurns < repro.offspringSurvivalYoungThreshold) {
    survivalProb -= repro.offspringSurvivalYoungPenalty;
  }

  // Nest/den site quality
  if (motherFlags?.has('nest-quality-prime')) survivalProb += 0.006;
  if (motherFlags?.has('nest-quality-poor')) survivalProb -= 0.008;

  survivalProb = Math.max(repro.offspringSurvivalMin, Math.min(repro.offspringSurvivalMax, survivalProb));
  return rng.chance(survivalProb);
}

/**
 * Per-turn survival roll for young still with their mother, for species that
 * set dependentSurvival; otherwise they only die with her.
 */
export function rollDependentSurvival(offspring: Offspring, config: SpeciesConfig, rng: Rng): boolean {
  const repro = config.reproduction;
  if (repro.type !== 'iteroparous' || repro.dependentSurvival === undefined) return true;
  if (offspring.ageTurns <= 0) return true; // not born yet (a newborn is 1 on its birth turn)
  let p = offspring.siredByPlayer
    ? repro.siredDependentSurvival ?? repro.dependentSurvival
    : repro.dependentSurvival;
  if (offspring.ageTurns < repro.offspringSurvivalYoungThreshold) p -= repro.offspringSurvivalYoungPenalty;
  return rng.chance(Math.max(0, Math.min(1, p)));
}

/**
 * When a parent dies, its weaned young don't die with it: they go on alone.
 * Roll each independent, not-yet-mature offspring's remaining turns with the
 * same survival model, so the parent's fitness counts the ones that reach
 * adulthood instead of only those that happened to mature first. A father's
 * young still unborn or nursing are with their mother, so they go on too.
 */
export function resolveIndependentOffspring(
  offspring: Offspring[],
  config: SpeciesConfig,
  time: TimeState,
  rng: Rng,
): Offspring[] {
  const repro = config.reproduction;
  if (repro.type !== 'iteroparous') return offspring;
  const turnUnit = config.turnUnit ?? 'week';
  return offspring.map((off) => {
    if (!off.alive || off.matured || !(off.independent || off.siredByPlayer)) return off;
    const o = { ...off, outlivedParent: true };
    let t = time;
    while (o.ageTurns < repro.maturationTurns) {
      t = advanceTime(t, turnUnit);
      o.ageTurns++;
      if (o.siredByPlayer && o.ageTurns === 1) o.bornInYear = t.year;
      if (!o.independent) {
        if (o.ageTurns < repro.dependenceTurns) {
          // Still with its mother
          if (!rollDependentSurvival(o, config, rng)) {
            o.alive = false;
            o.causeOfDeath = rng.pick(repro.dependentDeathCauses ?? repro.offspringDeathCauses);
            return o;
          }
          continue;
        }
        o.independent = true;
      }
      if (!rollOffspringSurvival(o, t.season, config, rng)) {
        o.alive = false;
        o.causeOfDeath = rng.pick(repro.offspringDeathCauses);
        return o;
      }
    }
    o.matured = true;
    return o;
  });
}

/** Tick reproduction state each turn */
export function tickReproduction(
  reproduction: IteroparousReproductionState,
  animal: AnimalState,
  time: TimeState,
  config: SpeciesConfig,
  rng: Rng,
): {
  reproduction: IteroparousReproductionState;
  narratives: string[];
  flagsToAdd: string[];
  flagsToRemove: string[];
} {
  const narratives: string[] = [];
  const flagsToAdd: string[] = [];
  const flagsToRemove: string[] = [];
  let updated = { ...reproduction };
  const reproConfig = config.reproduction;

  if (reproConfig.type !== 'iteroparous') {
    return { reproduction, narratives, flagsToAdd, flagsToRemove };
  }

  // 1. Tick pregnancy
  if (updated.pregnancy) {
    const newTurnsRemaining = updated.pregnancy.turnsRemaining - 1;

    if (newTurnsRemaining <= 0) {
      // Birth
      const wis = computeEffectiveValue(animal.stats[StatId.WIS]);
      const count = updated.pregnancy.offspringCount;
      const offspring = createOffspring(count, time.turn, time.year, wis, false, config, rng);
      updated = {
        ...updated,
        offspring: [...updated.offspring, ...offspring],
        pregnancy: null,
      };
      flagsToAdd.push(reproConfig.dependentFlag);
      flagsToRemove.push(reproConfig.pregnantFlag);
      if (reproConfig.restTurnsAfterBirth) flagsToAdd.push('reproductive-rest');

      if (reproConfig.birthNarrative) {
        narratives.push(reproConfig.birthNarrative);
      } else {
        const label = count === 1
          ? reproConfig.offspringLabelSingle
          : (count === 2 ? reproConfig.offspringLabelTwin : reproConfig.offspringLabelTriple);
        const born = `${label.charAt(0).toUpperCase()}${label.slice(1)} ${count === 1 ? 'is' : 'are'} born`;
        narratives.push(
          `${born}: small, wet and weak, close against you.`,
        );
      }
    } else {
      updated = {
        ...updated,
        pregnancy: { ...updated.pregnancy, turnsRemaining: newTurnsRemaining },
      };
    }
  }

  // A female that must rebuild her reserves can breed again once enough turns
  // have passed since she last gave birth
  if (reproConfig.restTurnsAfterBirth && animal.flags.has('reproductive-rest')) {
    const lastBirth = Math.max(-Infinity, ...updated.offspring.filter((o) => !o.siredByPlayer).map((o) => o.bornOnTurn));
    if (time.turn - lastBirth >= reproConfig.restTurnsAfterBirth) flagsToRemove.push('reproductive-rest');
  }

  // 2. Tick all living offspring
  let anyDependent = false;
  let anyJustBecameIndependent = false;

  const updatedOffspring = updated.offspring.map((off) => {
    if (!off.alive) return off;

    const o = { ...off, ageTurns: off.ageTurns + 1 };
    // A father's young is born to its mother this turn
    if (o.siredByPlayer && o.ageTurns === 1) o.bornInYear = time.year;

    // Independence check
    if (!o.independent && o.ageTurns >= reproConfig.dependenceTurns) {
      o.independent = true;
      anyJustBecameIndependent = true;
    }

    // Survival roll for independent, non-matured offspring, and for young
    // still with their mother where the species sets dependentSurvival
    const survived = o.independent
      ? o.matured || rollOffspringSurvival(o, time.season, config, rng, animal.flags)
      : rollDependentSurvival(o, config, rng);
    if (!survived) {
      o.alive = false;
      o.causeOfDeath = rng.pick(
        o.independent ? reproConfig.offspringDeathCauses : reproConfig.dependentDeathCauses ?? reproConfig.offspringDeathCauses,
      );
      // A father never learns what became of his young
      if (!o.siredByPlayer) {
        narratives.push(
          `A cold realization settles over you: one of your offspring has not survived. ` +
          `${o.causeOfDeath}.`,
        );
      }
    }

    // Maturation check
    if (o.alive && o.independent && o.ageTurns >= reproConfig.maturationTurns && !o.matured) {
      o.matured = true;
      if (!o.siredByPlayer) {
        narratives.push(
          `One of your offspring has reached maturity. They disappear into the wild to find their own path, ` +
          `carrying your genetic legacy with them.`,
        );
      }
    }

    // A father's young depend on their mother, not on the player
    if (o.alive && !o.independent && !o.siredByPlayer) {
      anyDependent = true;
    }

    return o;
  });

  updated = { ...updated, offspring: updatedOffspring };

  // Infanticide: if the flag is set, kill all dependent offspring
  if (animal.flags.has('infanticide-occurred')) {
    const afterInfanticide = updated.offspring.map((o) => {
      if (o.alive && !o.independent && !o.siredByPlayer) {
        return { ...o, alive: false, causeOfDeath: 'Killed by infanticidal male' };
      }
      return o;
    });
    const hadDependents = updated.offspring.some((o) => o.alive && !o.independent && !o.siredByPlayer);
    updated = { ...updated, offspring: afterInfanticide };
    if (hadDependents) {
      narratives.push(
        'The loss is absolute. Your dependent offspring have been killed, and your body begins to cycle back toward readiness.',
      );
    }
    flagsToRemove.push('infanticide-occurred');
    anyDependent = false;
  }

  // Update dependent flag
  if (!anyDependent && animal.flags.has(reproConfig.dependentFlag)) {
    flagsToRemove.push(reproConfig.dependentFlag);
  }
  if (anyJustBecameIndependent) {
    flagsToAdd.push(reproConfig.independenceFlag);
  }

  // 3. Automatic mating: if conditions are met and not already pregnant,
  // attempt mating. This ensures reproduction happens at biologically
  // realistic rates without depending on specific events firing.
  const hasDependents = reproConfig.dependentFlag && (
    animal.flags.has(reproConfig.dependentFlag) ||
    flagsToAdd.includes(reproConfig.dependentFlag)
  );
  if (
    animal.sex === 'female' &&
    !updated.pregnancy &&
    !updated.matedThisSeason &&
    !hasDependents &&
    !animal.flags.has('reproductive-rest') &&
    animal.age >= reproConfig.matingMinAge &&
    isMatingTime(reproConfig, time)
  ) {
    // Mating probability calibrated per-turn so that mean lifetime fitness ≈ 2
    // (demographic replacement rate for a stable population).
    const matingProb = reproConfig.autoMatingProbability ?? 0.08;
    if (rng.chance(matingProb)) {
      const hea = computeEffectiveValue(animal.stats[StatId.HEA]);
      const count = determineOffspringCount(animal.weight, hea, config, rng);
      if (count > 0) {
        updated = {
          ...updated,
          pregnancy: {
            conceivedOnTurn: time.turn,
            turnsRemaining: reproConfig.gestationTurns,
            offspringCount: count,
          },
          matedThisSeason: true,
        };
        flagsToAdd.push(reproConfig.pregnantFlag);
      }
    }
  }

  // 3b. Male auto-siring: if a male has the mated-this-season flag but no
  // offspring were created this season (e.g. mating succeeded via courtship
  // display but sire_offspring consequence wasn't processed), create them now.
  // Skip for year-round breeders ('any') — those species handle reproduction
  // entirely through female pregnancy, and male siring would double-count.
  if (
    animal.sex === 'male' &&
    reproConfig.maleCompetition.enabled &&
    reproConfig.matingSeasons !== 'any' &&
    !updated.matedThisSeason &&
    animal.flags.has(reproConfig.maleCompetition.matedFlag) &&
    animal.age >= reproConfig.matingOnsetAge &&
    isMatingTime(reproConfig, time)
  ) {
    const hea = computeEffectiveValue(animal.stats[StatId.HEA]);
    const wis = computeEffectiveValue(animal.stats[StatId.WIS]);
    const count = determineOffspringCount(animal.weight, hea, config, rng);
    if (count > 0) {
      const siredOffspring = createOffspring(count, time.turn, time.year, wis, true, config, rng);
      updated = {
        ...updated,
        offspring: [...updated.offspring, ...siredOffspring],
        matedThisSeason: true,
      };
      narratives.push(
        'Somewhere in the forest, a doe you pursued this season is carrying your genetic legacy. ' +
        'The rut has served its purpose.',
      );
    }
  }

  // Season reset: reset mating flags for new season
  if (time.month === reproConfig.matingSeasonResetMonth && time.week === 1) {
    updated = { ...updated, matedThisSeason: false };
    flagsToRemove.push(
      reproConfig.maleCompetition.matedFlag, 
      'rut-seen', 
      'courtship-success',
      'nest-quality-prime', 
      'nest-quality-poor'
    );
  }

  // Remove temporary flags
  if (animal.flags.has(reproConfig.independenceFlag)) {
    flagsToRemove.push(reproConfig.independenceFlag);
  }

  // Recompute fitness
  updated = {
    ...updated,
    totalFitness: updated.offspring.filter((o) => o.matured).length,
  };

  return { reproduction: updated, narratives, flagsToAdd, flagsToRemove };
}

/** Compute probability of winning a male-male competition */
export function computeBuckWinProbability(
  heaStat: number,
  weight: number,
  strStat: number,
  injuries: number,
  parasites: number,
  config: SpeciesConfig
): number {
  const comp = config.reproduction.type === 'iteroparous' ? config.reproduction.maleCompetition : null;
  if (!comp || !comp.enabled) return 0;

  let prob = comp.baseWinProb;
  prob += heaStat * comp.heaFactor;
  prob += (weight - comp.weightReferencePoint) * comp.weightFactor;
  // Total stress (STR, lower is better) wears a male down; a calm one gets the species' low-stress bonus
  prob += Math.max(0, comp.lowStressThreshold - strStat) * comp.lowStressFactor;

  prob -= injuries * comp.injuryPenalty;
  prob -= parasites * comp.parasitePenalty;

  return Math.max(comp.minWinProb, Math.min(comp.maxWinProb, prob));
}
