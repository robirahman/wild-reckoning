import type { GameSlice, TurnSlice } from './types';
import { advanceTime } from '../../engine/TimeSystem';
import { starvationThreshold, starvationDebuffThreshold } from '../../simulation/physiology/helpers';
import { getRegionDefinition } from '../../data/regions';
import { generateWeather, tickWeather, computeWeatherPenalty, weatherLabel } from '../../engine/WeatherSystem';
import { tickSocial } from '../../engine/SocialSystem';
import { StatId, computeEffectiveValue } from '../../types/stats';
import { addModifier, tickModifiers, removeModifiersBySource } from '../../engine/StatCalculator';
import { tickReproduction, determineOffspringCount, createOffspring } from '../../engine/ReproductionSystem';
import { DIFFICULTY_PRESETS } from '../../types/difficulty';
import { TERRITORIAL_SPECIES, territoryWeightModifier } from '../../engine/TerritorySystem';
import { modifyPopulation } from '../../engine/EcosystemSystem';
import { introduceNPC } from '../../engine/NPCSystem';
import { tickPhysiology } from '../../engine/PhysiologySystem';
import type { GameFlag } from '../../types/flags';
import { resolveHarm } from '../../simulation/harm/resolver';
import { convertHarmToLegacy } from '../../simulation/harm/converter';
import { tickPhysiologyEngine } from '../../simulation/physiology/engine';
import { getMetabolismConfig } from '../../simulation/physiology/configs';
import { tickWorldMemory } from '../../simulation/memory/ticker';
import { tickNodeResources, buildNPCNodeMap } from '../../simulation/spatial/resources';
import { tickNPCBehavior } from '../../simulation/npc/engine';
import { FAST_FORWARD_TURNS } from '../../engine/FastForward';
import { isCaptive } from '../../engine/captivity';

export const createTurnSlice: GameSlice<TurnSlice> = (set, get) => ({
  turnPhase: 'awaiting-start',
  currentEvents: [],
  pendingChoices: [],
  revocableChoices: {},
  turnHistory: [],
  eventCooldowns: {},

  setEvents: (events) => {
    const pendingChoices = events
      .filter((e) => e.definition.choices && e.definition.choices.length > 0 && !e.choiceMade)
      .map((e) => e.definition.id);
    set({ currentEvents: events, pendingChoices });
  },

  makeChoice: (eventId, choiceId) => {
    const state = get();
    const updatedEvents = state.currentEvents.map((e) => {
      if (e.definition.id === eventId) {
        return { ...e, choiceMade: choiceId };
      }
      return e;
    });

    const pending = state.pendingChoices.filter((id) => id !== eventId);

    const event = state.currentEvents.find((e) => e.definition.id === eventId);
    const choice = event?.definition.choices?.find((c) => c.id === choiceId);
    const revocable = { ...state.revocableChoices };
    if (choice?.revocable) {
      revocable[eventId] = choiceId;
    }

    set({
      currentEvents: updatedEvents,
      pendingChoices: pending,
      revocableChoices: revocable,
    });
  },

  clearChoice: (eventId) => {
    const state = get();
    const revocable = { ...state.revocableChoices };
    delete revocable[eventId];
    set({
      currentEvents: state.currentEvents.map((e) =>
        e.definition.id === eventId ? { ...e, choiceMade: undefined } : e
      ),
      pendingChoices: state.pendingChoices.includes(eventId)
        ? state.pendingChoices
        : [...state.pendingChoices, eventId],
      revocableChoices: revocable,
    });
  },

  applyStatEffects: (effects) => {
    const state = get();
    let stats = { ...state.animal.stats };
    const config = state.speciesBundle.config;
    // Scale event stat effects by turn frequency. Day-turn species receive
    // events every 6 hours (4x/day) vs weekly species (1x/week). Scale
    // negative effects down so cumulative damage matches the intended rate.
    const turnUnit = config.turnUnit ?? 'week';
    const statScale = turnUnit === 'day' ? 0.25 : 1;

    // Stats that naturally decay (TRA, ADV, NOV) have their event contributions
    // halved. The original values were calibrated without any decay system, so they
    // overwhelm the stat space when decay pulls them back toward baseline.
    const decayingStats = new Set([StatId.TRA, StatId.ADV, StatId.NOV]);

    for (const effect of effects) {
      let scaledAmount = effect.amount < 0
        ? Math.round(effect.amount * statScale)
        : effect.amount;
      // Halve contributions to stats that have natural decay
      if (decayingStats.has(effect.stat) && scaledAmount > 0) {
        scaledAmount = Math.max(1, Math.round(scaledAmount * 0.5));
      }
      // Wisdom is learned: the more the animal already knows, the less each
      // new experience adds. Gains shrink with the room left, so Wisdom
      // levels off in the 80s instead of pinning at 100 within a year.
      if (effect.stat === StatId.WIS && scaledAmount > 0) {
        const known = computeEffectiveValue(stats[StatId.WIS]);
        scaledAmount = Math.round(scaledAmount * Math.max(0, 1 - known / 100));
      }
      if (scaledAmount === 0) continue;
      const modifier = {
        id: `effect-${state.time.turn}-${effect.stat}-${Math.random().toString(36).slice(2, 6)}`,
        source: effect.label,
        sourceType: 'event' as const,
        stat: effect.stat,
        amount: scaledAmount,
        duration: effect.duration,
      };
      stats = addModifier(stats, modifier);
    }

    set({ animal: { ...state.animal, stats } });
  },

  applyConsequence: (consequence) => {
    const state = get();
    const animal = { ...state.animal };
    const config = state.speciesBundle.config;

    switch (consequence.type) {
      case 'add_parasite': {
        const newParasite = {
          definitionId: consequence.parasiteId,
          currentStage: consequence.startStage ?? 0,
          turnsAtCurrentStage: 0,
          acquiredOnTurn: state.time.turn,
        };
        animal.parasites = [...animal.parasites, newParasite];
        set({ animal });
        break;
      }
      case 'add_injury': {
        const injuryDef = state.speciesBundle.injuries[consequence.injuryId];
        const severity = consequence.severity ?? 0;
        const baseHealingTime = injuryDef?.severityLevels[severity]?.baseHealingTime ?? 8;

        let bodyPart = consequence.bodyPart;
        if (!bodyPart && injuryDef?.bodyParts && injuryDef.bodyParts.length > 0) {
          bodyPart = state.rng.pick(injuryDef.bodyParts);
        }

        const newInjury = {
          definitionId: consequence.injuryId,
          currentSeverity: severity,
          turnsRemaining: baseHealingTime,
          bodyPartDetail: bodyPart ?? 'unspecified',
          isResting: false,
          acquiredOnTurn: state.time.turn,
        };
        animal.injuries = [...animal.injuries, newInjury];
        set({ animal });
        break;
      }
      case 'remove_parasite': {
        animal.parasites = animal.parasites.filter(
          (p) => p.definitionId !== consequence.parasiteId
        );
        animal.stats = removeModifiersBySource(animal.stats, consequence.parasiteId);
        set({ animal });
        break;
      }
      case 'modify_weight': {
        // Scale weight consequences proportionally for species without explicit massType.
        // Events define weight changes in absolute lbs (calibrated for ~100 lb animals).
        // A -2 lb penalty is 2% for a deer but 900% for a 0.22 lb tern.
        const weightScale = config.massType
          ? 1  // massType species have events calibrated for their scale
          : Math.min(1, animal.weight / 100);
        let scaledAmount = consequence.amount * weightScale;
        // Gains taper off near the species' maximum body size, as seasonal growth does;
        // without this, repeated kills grew wolves to 500+ lbs
        const maxWeight = config.weight.maximumBiologicalWeight;
        if (scaledAmount > 0) {
          scaledAmount *= Math.max(0, 1 - Math.pow(animal.weight / maxWeight, 2));
        }
        animal.weight = Math.min(maxWeight, Math.max(config.weight.minFloor, animal.weight + scaledAmount));
        set({ animal });
        break;
      }
      case 'modify_nutrients': {
        animal.nutrients[consequence.nutrient] = Math.max(0, Math.min(100, animal.nutrients[consequence.nutrient] + consequence.amount));
        set({ animal });
        break;
      }
      case 'change_region': {
        animal.region = consequence.regionId;
        set({ animal });
        break;
      }
      case 'set_flag': {
        const newFlags = new Set(animal.flags);
        newFlags.add(consequence.flag as GameFlag);
        animal.flags = newFlags;
        set({ animal });

        // Matriarch killed → erase herd water knowledge
        if (consequence.flag === 'matriarch-killed' && state.worldMemory.waterKnowledge) {
          set({
            worldMemory: {
              ...state.worldMemory,
              waterKnowledge: {
                ...state.worldMemory.waterKnowledge,
                knownSources: {},
                matriarchAlive: false,
              },
            },
          });
        }

        // New matriarch emerges → restore matriarch status (but NOT the lost water knowledge;
        // the new matriarch must rebuild it through exploration over many years)
        if (consequence.flag === 'new-matriarch-emerged' && state.worldMemory.waterKnowledge) {
          set({
            worldMemory: {
              ...state.worldMemory,
              waterKnowledge: {
                ...state.worldMemory.waterKnowledge,
                matriarchAlive: true,
              },
            },
          });
        }
        break;
      }
      case 'remove_flag': {
        const newFlags = new Set(animal.flags);
        newFlags.delete(consequence.flag as GameFlag);
        animal.flags = newFlags;
        set({ animal });
        break;
      }
      case 'add_calories': {
        if (animal.physiologyState) {
          animal.physiologyState = {
            ...animal.physiologyState,
            caloricIntakeThisTurn: animal.physiologyState.caloricIntakeThisTurn + consequence.amount,
          };
          set({ animal });
        } else {
          // Fallback for non-simulation species: convert calories to weight
          // using approximate density of 35 kcal-units per lb
          animal.weight = Math.max(config.weight.minFloor, animal.weight + consequence.amount / 35);
          set({ animal });
        }
        break;
      }
      case 'restore_energy': {
        // Negative amounts are an energy cost
        animal.energy = Math.max(0, Math.min(100, animal.energy + consequence.amount));
        set({ animal });
        break;
      }
      case 'apply_harm': {
        if (animal.bodyState && animal.anatomyIndex) {
          const harmResult = resolveHarm(
            consequence.harm,
            animal.anatomyIndex,
            animal.bodyState,
            state.rng,
          );
          // Convert harm result to legacy consequences and stat effects
          const legacy = convertHarmToLegacy(harmResult);
          // Apply the converted consequences recursively (but not apply_harm to avoid loops)
          for (const legacyCons of legacy.consequences) {
            get().applyConsequence(legacyCons);
          }
          // Apply stat effects
          let stats = { ...get().animal.stats };
          for (const effect of legacy.statEffects) {
            const modifier = {
              id: `harm-${consequence.harm.id}-${effect.stat}-${Math.random().toString(36).slice(2, 6)}`,
              source: consequence.harm.sourceLabel,
              sourceType: 'event' as const,
              stat: effect.stat,
              amount: effect.amount,
              duration: effect.duration,
            };
            stats = addModifier(stats, modifier);
          }
          set({ animal: { ...get().animal, stats, bodyState: animal.bodyState } });
        }
        break;
      }
      case 'death': {
        // For species with very low deathChanceMax (long-lived species),
        // unrolled death consequences from event data get a survival check.
        // This prevents accumulation of rare-but-certain deaths over 500+ turns.
        // A choice's death roll has already used the species' clamped chance,
        // so it is not rolled a second time.
        const maxChance = config.predationVulnerability.deathChanceMax;
        if (!consequence.rolled && maxChance < 0.05 && state.rng.chance(1 - maxChance)) {
          // Survived — narrow escape
          break;
        }
        animal.alive = false;
        animal.causeOfDeath = consequence.cause;
        set({ animal });
        break;
      }
      case 'start_pregnancy': {
        if (state.reproduction.type === 'iteroparous' && !state.reproduction.pregnancy) {
          const reproConfig = config.reproduction;
          if (reproConfig.type !== 'iteroparous') break;

          const hea = computeEffectiveValue(animal.stats[StatId.HEA]);
          const count = consequence.offspringCount > 0
            ? consequence.offspringCount
            : determineOffspringCount(animal.weight, hea, config, state.rng);

          const newFlags = new Set(animal.flags);
          newFlags.add(reproConfig.pregnantFlag as GameFlag);
          newFlags.add(reproConfig.maleCompetition.matedFlag as GameFlag);
          animal.flags = newFlags;

          set({
            animal,
            reproduction: {
              ...state.reproduction,
              pregnancy: {
                conceivedOnTurn: state.time.turn,
                turnsRemaining: reproConfig.gestationTurns,
                offspringCount: count,
              },
              matedThisSeason: true,
            },
          });
        }
        break;
      }
      case 'sire_offspring': {
        if (animal.sex === 'male' && state.reproduction.type === 'iteroparous') {
          const reproConfig = config.reproduction;
          if (reproConfig.type !== 'iteroparous') break;

          const hea = computeEffectiveValue(animal.stats[StatId.HEA]);
          const count = consequence.offspringCount > 0
            ? consequence.offspringCount
            : determineOffspringCount(animal.weight, hea, config, state.rng);

          const wis = computeEffectiveValue(animal.stats[StatId.WIS]);
          const fawns = createOffspring(count, state.time.turn, state.time.year, wis, true, config, state.rng);

          const newFlags = new Set(animal.flags);
          newFlags.add(reproConfig.maleCompetition.matedFlag as GameFlag);
          animal.flags = newFlags;

          set({
            animal,
            reproduction: {
              ...state.reproduction,
              offspring: [...state.reproduction.offspring, ...fawns],
              matedThisSeason: true,
            },
          });
        }
        break;
      }
      case 'introduce_npc': {
        const npc = introduceNPC(state.animal.speciesId, consequence.npcType, state.time.turn, state.npcs, state.rng);
        if (npc) {
          set({ npcs: [...state.npcs, npc] });
        }
        break;
      }
      case 'spawn': {
        if (state.reproduction.type === 'semelparous' && !state.reproduction.spawned) {
          const reproConfig = config.reproduction;
          if (reproConfig.type !== 'semelparous') break;

          const hea = computeEffectiveValue(animal.stats[StatId.HEA]);
          const wis = computeEffectiveValue(animal.stats[StatId.WIS]);
          const eggCount = Math.round(
            reproConfig.baseEggCount +
            hea * reproConfig.eggCountHeaFactor +
            animal.weight * reproConfig.eggCountWeightFactor
          );
          let survivalRate = reproConfig.eggSurvivalBase + wis * reproConfig.eggSurvivalWisFactor;
          if (animal.flags.has('nest-quality-prime')) survivalRate *= 1.5;
          if (animal.flags.has('nest-quality-poor')) survivalRate *= 0.5;
          const estimatedSurvivors = Math.round(eggCount * survivalRate);

          const newFlags = new Set(animal.flags);
          newFlags.add(reproConfig.spawningCompleteFlag as GameFlag);
          animal.flags = newFlags;

          set({
            animal,
            reproduction: {
              ...state.reproduction,
              spawned: true,
              spawnedOnTurn: state.time.turn,
              eggCount,
              estimatedSurvivors,
              totalFitness: estimatedSurvivors,
            },
          });
        }
        break;
      }
      case 'modify_population': {
        const newEco = modifyPopulation(state.ecosystem, consequence.speciesName, consequence.amount);
        set({ ecosystem: newEco });
        break;
      }
      case 'modify_territory': {
        const t = { ...state.territory };
        if (consequence.sizeChange) t.size = Math.max(0, Math.min(100, t.size + consequence.sizeChange));
        if (consequence.qualityChange) t.quality = Math.max(0, Math.min(100, t.quality + consequence.qualityChange));
        set({ territory: t });
        break;
      }
      case 'establish_den': {
        const nodeId = consequence.nodeId || state.map?.currentLocationId;
        if (!nodeId || !state.map) break;
        
        const newTerritory = { ...state.territory, denNodeId: nodeId };
        const newMap = {
          ...state.map,
          nodes: state.map.nodes.map(n => n.id === nodeId ? { ...n, type: 'den' as const } : n)
        };
        
        set({ territory: newTerritory, map: newMap });
        break;
      }
      default:
        break;
    }
  },

  advanceTurn: () => {
    const state = get();
    const config = state.speciesBundle.config;
    const difficultyMult = DIFFICULTY_PRESETS[state.difficulty];
    const turnUnit = config.turnUnit ?? 'week';
    const iterations = state.fastForward ? FAST_FORWARD_TURNS : 1;
    // Indoors, captive animals have no weather or outdoor climate
    const captive = isCaptive(config);
    const massScale = config.massType === 'micro' ? 0.000001 : (config.massType === 'mega' ? 5 : 1);
    // For weather/node/climate penalties: use body-weight-proportional scaling
    // for species without explicit massType. Prevents tiny species (terns, frogs,
    // butterflies) from receiving penalties calibrated for 100 lb animals.
    const penaltyScale = config.massType
      ? massScale
      : Math.min(massScale, state.animal.weight / 100);

    let currentAnimal = { ...state.animal };
    let currentTime = { ...state.time };
    let currentReproduction = { ...state.reproduction };
    let currentWeather = state.currentWeather;
    let currentCooldowns = { ...state.eventCooldowns };
    let currentClimateShift = state.climateShift;
    let currentMap = state.map;
    let currentWorldMemory = state.worldMemory;
    let currentNPCBehaviorStates = { ...state.npcBehaviorStates };
    let currentNPCs = [...state.npcs];

    // What happened along the way, for the fast-forward summary. Developments
    // are what the animal felt, in its own terms (no dates, numbers, or concepts
    // it can't have, like pregnancy or migration as such).
    const startTime = currentTime;
    const startWeight = currentAnimal.weight;
    const startRegion = currentAnimal.region;
    const developments: string[] = [];
    let stoppedFor: string | undefined;
    let turnsAdvanced = 0;

    for (let i = 0; i < iterations; i++) {
      const newTime = advanceTime(currentTime, turnUnit);
      const heaBefore = computeEffectiveValue(currentAnimal.stats[StatId.HEA]);
      let tickedStats = tickModifiers(currentAnimal.stats);
      
      // Advance weather
      const regionDef = getRegionDefinition(currentAnimal.region);
      const climate = captive ? undefined : regionDef?.climate;
      const newWeather = captive
        ? null
        : currentWeather
          ? tickWeather(currentWeather, climate, newTime.season, newTime.monthIndex, state.rng, currentClimateShift)
          : generateWeather(climate, newTime.season, newTime.monthIndex, state.rng, currentClimateShift);

      // Climate Shift
      if (newTime.year > currentTime.year) {
         currentClimateShift += 0.1;
      }
      
      // Tick Social
      currentAnimal.social = tickSocial(currentAnimal.social, state.rng);
      
      // Tick Physiology (Metabolism, Stress, Nutrients, Circadian)
      const physResult = tickPhysiology(
        currentAnimal,
        newTime,
        newWeather,
        config,
        state.behavioralSettings
      );
      currentAnimal = physResult.animal;
      for (const mod of physResult.modifiers) {
        tickedStats = addModifier(tickedStats, mod);
      }

      // Tick NPC Behavior (state machine movement + intent transitions)
      if (currentMap) {
        const behaviorResult = tickNPCBehavior({
          npcs: currentNPCs,
          nodes: currentMap.nodes,
          playerNodeId: currentMap.currentLocationId,
          turn: newTime.turn,
          season: newTime.season,
          rng: state.rng,
          ffMult: 1, // Loop already iterates 12x in FF; don't double-scale
          behaviorStates: currentNPCBehaviorStates,
        });
        currentNPCs = behaviorResult.npcs;
        currentNPCBehaviorStates = behaviorResult.behaviorStates;
      }

      // Tick World Memory (accumulate event history, node state, threat tracking).
      // Last turn's events happened once, not once per fast-forwarded turn.
      currentWorldMemory = tickWorldMemory(
        currentWorldMemory,
        i === 0 ? state.currentEvents : [],
        newTime.turn,
        currentMap?.currentLocationId,
        newTime.season,
      );

      // Tick cooldowns
      const newCooldowns: Record<string, number> = {};
      for (const [eventId, turns] of Object.entries(currentCooldowns)) {
        if (turns > 1) {
          newCooldowns[eventId] = turns - 1;
        }
      }
      currentCooldowns = newCooldowns;

      // Age the animal (increment by 1 month at the start of each new month)
      let ageIncrement = 0;
      if (turnUnit === 'month') {
        ageIncrement = 1;
      } else if (turnUnit === 'week') {
        if (newTime.week === 1) ageIncrement = 1;
      } else if (turnUnit === 'day') {
        // Day-turn species live days or weeks, so they age a day at a time
        // (1/28 of the game's 28-day month) at each new dawn
        if ((newTime.dayInMonth ?? 1) !== (currentTime.dayInMonth ?? 1)) ageIncrement = 1 / 28;
      }
      const newAge = Math.round((currentAnimal.age + ageIncrement) * 10000) / 10000;

      // ── TRA / ADV / NOV natural decay ──
      // These stats heal over time toward baseline. Decay is proportional to
      // distance from baseline (further from baseline = faster recovery).
      // This creates equilibrium: incoming events raise the stat, but decay
      // pulls it back, preventing permanent saturation at 100.
      for (const decayCfg of [
        { stat: StatId.TRA, rate: 0.30, min: 5, source: 'Recovery' },       // 30% per turn
        { stat: StatId.ADV, rate: 0.45, min: 8, source: 'Conditions easing' }, // 45% per turn
        { stat: StatId.NOV, rate: 0.35, min: 5, source: 'Adaptation' },     // 35% per turn
      ] as const) {
        const decayId = `${decayCfg.stat}-decay`;
        tickedStats = removeModifiersBySource(tickedStats, decayId);
        const current = computeEffectiveValue(tickedStats[decayCfg.stat]);
        const base = config.baseStats[decayCfg.stat] ?? 20;
        if (current > base) {
          const excess = current - base;
          const decay = Math.max(decayCfg.min, Math.round(excess * decayCfg.rate));
          tickedStats = addModifier(tickedStats, {
            id: decayId,
            source: decayId,
            sourceType: 'condition' as const,
            stat: decayCfg.stat,
            amount: -Math.min(decay, excess),
          });
        }
      }

      // Starvation debuffs
      tickedStats = removeModifiersBySource(tickedStats, 'starvation-debuff');
      const starveAt = starvationThreshold(config, currentAnimal.sex, currentAnimal.age);
      const debuffAt = starvationDebuffThreshold(config, currentAnimal.sex, currentAnimal.age);
      if (currentAnimal.weight < debuffAt && currentAnimal.weight >= starveAt) {
        const severity = (debuffAt - currentAnimal.weight) / (debuffAt - starveAt);
        const debuffModifier = {
          id: 'starvation-debuff',
          source: 'Near-starvation',
          sourceType: 'condition' as const,
          stat: StatId.HEA,
          amount: -Math.round(severity * config.weight.debuffMaxPenalty),
          duration: 1,
        };
        tickedStats = addModifier(tickedStats, debuffModifier);
      }

      // Apply weather survival penalties
      if (newWeather) {
        const weatherPenalty = computeWeatherPenalty(newWeather);
        for (const mod of weatherPenalty.statModifiers) {
          tickedStats = addModifier(tickedStats, {
            id: `weather-${mod.stat}-${newTime.turn}`,
            source: weatherLabel(newWeather.type),
            sourceType: 'condition' as const,
            stat: mod.stat,
            amount: mod.amount,
            duration: mod.duration,
          });
        }
      }

      // ── Map Node Integration (world state: scent, noise, resource depletion) ──
      let currentNode: { type: string; resources: { food: number; cover: number } } | undefined;
      if (currentMap) {
        // Tick scent and noise decay
        currentMap = {
          ...currentMap,
          nodes: currentMap.nodes.map(n => {
            let scent = Math.max(0, n.scentLevel - 15);
            let noise = Math.max(0, n.noiseLevel - 10);
            if (newWeather && newWeather.windSpeed > 30) {
              scent = Math.max(0, scent - (newWeather.windSpeed / 5));
            }
            if (state.rng.chance(0.05)) scent += 40;
            if (n.type === 'plain' && state.rng.chance(0.02)) noise += 60;

            // Prune stale activity entries (older than 5 turns)
            const recentActivity = n.recentActivity
              ? n.recentActivity.filter(a => newTime.turn - a.turn <= 5)
              : [];

            return { ...n, scentLevel: scent, noiseLevel: noise, recentActivity };
          })
        };

        // Sync NPC node presence
        const npcsByNode: Record<string, string[]> = {};
        for (const npc of currentNPCs) {
          if (npc.alive && npc.currentNodeId) {
            if (!npcsByNode[npc.currentNodeId]) npcsByNode[npc.currentNodeId] = [];
            npcsByNode[npc.currentNodeId].push(npc.id);
          }
        }
        currentMap = {
          ...currentMap,
          nodes: currentMap.nodes.map(n => ({
            ...n,
            presentNPCIds: npcsByNode[n.id] ?? [],
          }))
        };

        const node = currentMap.nodes.find(n => n.id === currentMap!.currentLocationId);
        if (node) {
          currentNode = node;
          if (node.noiseLevel > 50) {
            tickedStats = addModifier(tickedStats, {
              id: 'noise-stress',
              source: 'Anthropogenic Noise',
              sourceType: 'condition' as const,
              stat: StatId.TRA,
              amount: 8,
              duration: 1
            });
          }
        }

        // Tick node resources: depletion + seasonal regeneration
        const npcNodeMap = buildNPCNodeMap(currentNPCs);
        const ffMult = state.fastForward ? 12 : 1;
        currentMap = {
          ...currentMap,
          nodes: tickNodeResources({
            nodes: currentMap.nodes,
            season: newTime.season,
            foragingEffort: state.behavioralSettings.foraging,
            currentNodeId: currentMap.currentLocationId,
            npcNodeMap,
            ffMult,
          }),
        };

        // Seasonal type changes (water freezes in winter, thaws in spring)
        if (newTime.dayInMonth === 1 || (turnUnit === 'week' && newTime.week === 1) || turnUnit === 'month') {
          currentMap = {
            ...currentMap,
            nodes: currentMap.nodes.map(n => {
              let type = n.type;
              if (newTime.season === 'winter' && type === 'water' && state.rng.chance(0.7)) {
                type = 'plain';
              } else if (newTime.season !== 'winter' && type === 'plain' && n.id.includes('water')) {
                type = 'water';
              }
              // Heat wave stress on vegetation
              if (newTime.season === 'summer' && newWeather?.type === 'heat_wave') {
                return { ...n, type, resources: { ...n.resources, food: Math.max(0, n.resources.food - 10) } };
              }
              return type !== n.type ? { ...n, type } : n;
            })
          };
        }
      }

      // ── Weight Calculation ──
      let seasonalWeightChange: number;
      const metabolismConfig = config.metabolismId ? getMetabolismConfig(config.metabolismId) : undefined;

      if (metabolismConfig && currentAnimal.physiologyState) {
        // Simulation mode: physiology engine computes weight from caloric balance
        const isPregnant = currentReproduction.type === 'iteroparous' && 'pregnancy' in currentReproduction && !!currentReproduction.pregnancy;
        const isLactating = currentAnimal.flags.has('fawns-dependent' as GameFlag);

        const physResult = tickPhysiologyEngine({
          animal: currentAnimal,
          time: newTime,
          weather: newWeather,
          config,
          metabolismConfig,
          behavior: state.behavioralSettings,
          regionDef,
          currentNodeType: currentNode?.type,
          currentNodeResources: currentNode?.resources,
          isPregnant,
          isLactating,
          rng: state.rng,
          ffMult: 1, // The advanceTurn loop already iterates 12x in FF; don't double-scale
        });

        seasonalWeightChange = physResult.weightChange;
        currentAnimal.physiologyState = physResult.physiology;

        // Apply physiology stat modifiers
        for (const mod of physResult.modifiers) {
          tickedStats = addModifier(tickedStats, mod);
        }

        // Physiology death check
        if (physResult.deathCause && currentAnimal.alive) {
          currentAnimal.alive = false;
          currentAnimal.causeOfDeath = physResult.deathCause;
          stoppedFor ??= 'a fatal decline';
        }

        // Physiology narratives are available on the last iteration for display
        // (stored on physiologyState; TurnProcessor reads them for turn results)
      } else {
        // Legacy mode: scattered weight formula
        seasonalWeightChange = config.seasonalWeight[newTime.season]
          + config.seasonalWeight.foragingBonus * state.behavioralSettings.foraging
          + (newWeather ? computeWeatherPenalty(newWeather).weightChange * penaltyScale : 0);

        // Legacy node food/cover weight contributions
        if (currentNode) {
          const foodModifier = (currentNode.resources.food - 50) / 50 * 0.5 * penaltyScale;
          seasonalWeightChange += foodModifier;
          const coverModifier = (currentNode.resources.cover - 50) / 100 * 0.2 * penaltyScale;
          seasonalWeightChange += coverModifier;
        }

        if (climate) {
          const temp = climate.temperatureByMonth[newTime.monthIndex];
          if (temp < 20) {
            seasonalWeightChange -= (20 - temp) * 0.05 * penaltyScale;
          }
        }

        if (TERRITORIAL_SPECIES.has(currentAnimal.speciesId) && state.territory.established) {
          seasonalWeightChange *= territoryWeightModifier(state.territory);
        }

        if (config.thermalProfile && newWeather) {
          const tp = config.thermalProfile;
          const intensity = newWeather.intensity;
          if (tp.type === 'ectotherm') {
            if (newWeather.type === 'heat_wave') seasonalWeightChange -= tp.heatPenalty * intensity;
            if (newWeather.type === 'frost' || newWeather.type === 'blizzard') seasonalWeightChange += tp.coldBenefit * intensity;
          } else {
            if (newWeather.type === 'blizzard' || newWeather.type === 'frost') seasonalWeightChange -= tp.coldPenalty * intensity;
            if (newWeather.type === 'heat_wave') seasonalWeightChange -= tp.heatPenalty * intensity;
          }
        }

        if (seasonalWeightChange < 0) {
          seasonalWeightChange *= difficultyMult.weightLossFactor;
        } else {
          seasonalWeightChange *= difficultyMult.weightGainFactor;

          // Asymptotic Growth Mechanic:
          // Dampen weight gain as the animal approaches its maximum biological limit.
          const growthSaturation = Math.pow(currentAnimal.weight / config.weight.maximumBiologicalWeight, 2);
          seasonalWeightChange *= Math.max(0, 1 - growthSaturation);
        }
      }

      const newWeight = Math.min(
        config.weight.maximumBiologicalWeight,
        Math.max(config.weight.minFloor, currentAnimal.weight + seasonalWeightChange),
      );
      if (currentAnimal.weight >= config.weight.starvationDebuff && newWeight < config.weight.starvationDebuff) {
        developments.push('Hunger sits in you all the time now, and you are weaker for it.');
        stoppedFor ??= 'starvation';
      }

      tickedStats = removeModifiersBySource(tickedStats, 'age-phase');
      const currentAgePhase = config.agePhases.find(
        (p) => newAge >= p.minAge && (p.maxAge === undefined || newAge < p.maxAge)
      );
      if (currentAgePhase?.statModifiers) {
        for (const mod of currentAgePhase.statModifiers) {
          tickedStats = addModifier(tickedStats, {
            id: `age-phase-${mod.stat}`,
            source: 'age-phase',
            sourceType: 'condition' as const,
            stat: mod.stat,
            amount: mod.amount,
          });
        }
      }

      // Natural healing: gradually erase accumulated HEA damage each turn.
      // Removes permanent negative HEA modifiers up to naturalHealingRate per turn.
      // Gated: no healing while starving or severely dehydrated.
      const isStarving = currentAnimal.weight <= config.weight.starvationDebuff;
      const isDehydrated = !!(config.hydration &&
        currentAnimal.physiologicalStress.dehydration >= config.hydration.debuffThreshold);

      tickedStats = removeModifiersBySource(tickedStats, 'natural-healing');
      if (config.naturalHealingRate && config.naturalHealingRate > 0 && !isStarving && !isDehydrated) {
        const currentHEA = computeEffectiveValue(tickedStats[StatId.HEA]);
        const baseHEA = config.baseStats[StatId.HEA];
        if (currentHEA < baseHEA) {
          // Erase permanent negative HEA modifiers (from events/parasites)
          // up to the healing rate. This prevents unbounded accumulation
          // of damage across long lifespans.
          let healBudget = config.naturalHealingRate;
          const heaStat = tickedStats[StatId.HEA];
          const newModifiers = [...heaStat.modifiers];
          for (let j = newModifiers.length - 1; j >= 0 && healBudget > 0; j--) {
            const mod = newModifiers[j];
            // Only erase permanent negative modifiers from events
            if (mod.amount < 0 && mod.duration === undefined && mod.sourceType === 'event') {
              const absAmount = Math.abs(mod.amount);
              if (absAmount <= healBudget) {
                // Fully erase this modifier
                healBudget -= absAmount;
                newModifiers.splice(j, 1);
              } else {
                // Partially erase: reduce the negative amount
                newModifiers[j] = { ...mod, amount: mod.amount + healBudget };
                healBudget = 0;
              }
            }
          }
          tickedStats = {
            ...tickedStats,
            [StatId.HEA]: { ...heaStat, modifiers: newModifiers },
          };
        }
      }

      // Weight-based health recovery: long-lived species with high body condition
      // can trade weight for health recovery (biological: immune investment from
      // fat reserves). Also gated on hydration status.
      if (config.weightBasedHealing) {
        const { minWeight, healPerTurn, weightCostPerHeal } = config.weightBasedHealing;
        const currentHEA = computeEffectiveValue(tickedStats[StatId.HEA]);
        const baseHEA = config.baseStats[StatId.HEA];
        if (currentHEA < baseHEA && currentAnimal.weight > minWeight && !isDehydrated) {
          tickedStats = addModifier(tickedStats, {
            id: 'weight-healing',
            source: 'weight-healing',
            sourceType: 'condition' as const,
            stat: StatId.HEA,
            amount: healPerTurn,
          });
          currentAnimal = { ...currentAnimal, weight: currentAnimal.weight - weightCostPerHeal };
        }
      }

      const newFlags = new Set(currentAnimal.flags);
      if (currentReproduction.type === 'iteroparous') {
        const wasPregnant = !!currentReproduction.pregnancy;
        const offspringBefore = currentReproduction.offspring.length;
        const reproResult = tickReproduction(currentReproduction, currentAnimal, newTime, config, state.rng);
        for (const f of reproResult.flagsToAdd) newFlags.add(f as GameFlag);
        for (const f of reproResult.flagsToRemove) newFlags.delete(f as GameFlag);
        currentReproduction = reproResult.reproduction;
        if (currentReproduction.type === 'iteroparous') {
          const born = currentReproduction.offspring.length - offspringBefore;
          const tv = config.templateVars;
          if (born > 0) {
            developments.push(born === 1 ? `Your ${tv.youngNoun} has come.` : `Your ${tv.youngNounPlural} have come.`);
            stoppedFor ??= 'a birth';
          } else if (!wasPregnant && currentReproduction.pregnancy) {
            // Conception isn't felt as such; the end of estrus is
            developments.push('The restless pull toward males has gone quiet. Something has changed inside you.');
          }
        }
      }

      // Auto-spawning for semelparous species: when the animal reaches
      // spawning age and is in a valid season, trigger spawning automatically.
      // This ensures species like salmon, octopus, and monarch reproduce
      // without depending on specific event chains.
      if (
        currentReproduction.type === 'semelparous' &&
        !currentReproduction.spawned &&
        config.reproduction.type === 'semelparous' &&
        newAge >= config.reproduction.spawningMinAge &&
        config.reproduction.spawningSeasons.includes(newTime.season as 'spring' | 'summer' | 'autumn' | 'winter')
      ) {
        // Lower probability so spawning isn't immediate upon eligibility.
        // For weekly-turn species (salmon): ~3% per week = spawns within ~8 months avg.
        // For daily-turn species: season check limits frequency naturally.
        const autoSpawnProb = 0.03;
        if (state.rng.chance(autoSpawnProb)) {
          const hea = computeEffectiveValue(tickedStats[StatId.HEA]);
          const wis = computeEffectiveValue(tickedStats[StatId.WIS]);
          const reproConfig = config.reproduction;
          const eggCount = Math.round(
            reproConfig.baseEggCount +
            hea * reproConfig.eggCountHeaFactor +
            currentAnimal.weight * reproConfig.eggCountWeightFactor
          );
          const survivalRate = reproConfig.eggSurvivalBase + wis * reproConfig.eggSurvivalWisFactor;
          const estimatedSurvivors = Math.round(eggCount * survivalRate);

          newFlags.add(reproConfig.spawningCompleteFlag as GameFlag);
          developments.push(currentAnimal.sex === 'female' ? 'Your eggs have left your body.' : 'The urge that drove you is spent.');
          stoppedFor ??= 'spawning';
          currentReproduction = {
            ...currentReproduction,
            spawned: true,
            spawnedOnTurn: newTime.turn,
            eggCount,
            estimatedSurvivors,
            totalFitness: estimatedSurvivors,
          };
        }
      }

      if (config.migration) {
        const mig = config.migration;
        if (newTime.season === mig.migrationSeason && newFlags.has(mig.migrationFlag as GameFlag) && !newFlags.has(mig.migratedFlag as GameFlag)) {
          newFlags.add(mig.migratedFlag as GameFlag);
          newFlags.delete(mig.migrationFlag as GameFlag);
          developments.push('The pull that drove you onward has eased. You are where your body wanted to be.');
        }
        if (newTime.season === mig.returnSeason && newFlags.has(mig.migratedFlag as GameFlag)) {
          newFlags.delete(mig.migratedFlag as GameFlag);
          newFlags.add(mig.returnFlag as GameFlag);
          developments.push('The pull has brought you back to ground you know.');
        } else if (newFlags.has(mig.returnFlag as GameFlag)) {
          newFlags.delete(mig.returnFlag as GameFlag);
        }
      }

      let newRegion = currentAnimal.region;
      if (config.migration) {
        if (newFlags.has(config.migration.migratedFlag as GameFlag)) {
          newRegion = config.migration.winterRegionId;
        } else {
          newRegion = config.defaultRegion;
        }
      }

      currentAnimal = {
        ...currentAnimal,
        stats: tickedStats,
        age: newAge,
        weight: newWeight,
        region: newRegion,
        flags: newFlags,
        lifetimeStats: {
          ...currentAnimal.lifetimeStats,
          maxWeight: Math.max(currentAnimal.lifetimeStats.maxWeight, newWeight),
          weatherEventsSurvived: (newWeather && ['blizzard', 'heat_wave', 'drought_conditions', 'frost'].includes(newWeather.type))
            ? currentAnimal.lifetimeStats.weatherEventsSurvived + 1
            : currentAnimal.lifetimeStats.weatherEventsSurvived,
        }
      };
      currentTime = newTime;
      currentWeather = newWeather;
      turnsAdvanced = i + 1;

      if (heaBefore >= 20 && computeEffectiveValue(tickedStats[StatId.HEA]) < 20) {
        developments.push('Something inside you is going wrong, and you are weaker each day.');
        stoppedFor ??= 'failing health';
      }
      // Hand control back to the player as soon as something important happens
      if (stoppedFor) break;
    }

    // How much warmer or colder it is where the animal ended up (no weather indoors)
    const startClimate = captive ? undefined : getRegionDefinition(startRegion)?.climate;
    const endClimate = captive ? undefined : getRegionDefinition(currentAnimal.region)?.climate;
    const temperatureChange = startClimate && endClimate
      ? endClimate.temperatureByMonth[currentTime.monthIndex] - startClimate.temperatureByMonth[startTime.monthIndex]
      : undefined;

    const lastTimeSkip = iterations > 1 ? {
      turnsAdvanced,
      turnsRequested: iterations,
      from: { month: startTime.month, year: startTime.year, season: startTime.season },
      to: { month: currentTime.month, year: currentTime.year, season: currentTime.season },
      startWeight,
      weightChange: currentAnimal.weight - startWeight,
      temperatureChange,
      developments,
      stoppedFor,
    } : null;

    set({
      time: currentTime,
      animal: currentAnimal,
      reproduction: currentReproduction,
      currentWeather,
      map: currentMap,
      worldMemory: currentWorldMemory,
      npcs: currentNPCs,
      npcBehaviorStates: currentNPCBehaviorStates,
      currentEvents: [],
      pendingChoices: [],
      eventCooldowns: currentCooldowns,
      actionsPerformed: [],
      climateShift: currentClimateShift,
      lastTimeSkip,
      // A major development pauses fast-forward so the player sees it
      ...(stoppedFor && state.fastForward ? { fastForward: false } : {}),
    });
  },

  setEventCooldowns: (cooldowns) => {
    const state = get();
    set({ eventCooldowns: { ...state.eventCooldowns, ...cooldowns } });
  },

  resolveDeathRoll: (eventId, escapeOptionId) => {
    const state = get();
    if (!state.turnResult?.pendingDeathRolls) return;

    const rollIndex = state.turnResult.pendingDeathRolls.findIndex((r) => r.eventId === eventId);
    if (rollIndex === -1) return;

    const roll = state.turnResult.pendingDeathRolls[rollIndex];
    const option = roll.escapeOptions.find((o) => o.id === escapeOptionId);
    if (!option) return;

    let modifiedProb = roll.baseProbability - option.survivalModifier;
    modifiedProb = Math.max(0.01, Math.min(0.95, modifiedProb));

    const died = state.rng.chance(modifiedProb);

    if (died) {
      const remaining = state.turnResult.pendingDeathRolls.filter((_, i) => i !== rollIndex);
      set({
        turnResult: {
          ...state.turnResult,
          pendingDeathRolls: remaining.length > 0 ? remaining : undefined,
        },
      });
      get().killAnimal(roll.cause);
    } else {
      if (option.statCost && option.statCost.length > 0) {
        get().applyStatEffects(option.statCost);
      }

      const remaining = state.turnResult.pendingDeathRolls.filter((_, i) => i !== rollIndex);
      set({
        turnResult: {
          ...get().turnResult!,
          pendingDeathRolls: remaining.length > 0 ? remaining : undefined,
        },
      });
    }
  },
});
