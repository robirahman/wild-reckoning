import type { SpeciesConfig } from '../../../types/speciesConfig';
import { StatId } from '../../../types/stats';

export const POISON_DART_FROG_CONFIG: SpeciesConfig = {
  id: 'poison-dart-frog',
  name: 'Strawberry Poison Dart Frog',
  scientificName: 'Oophaga pumilio',
  description:
    'A thumbnail-sized frog whose brilliant red-and-blue coloration warns predators of the alkaloid poisons sequestered in its skin. You are not born toxic. You earn it, one ant at a time, concentrating the chemical defenses of your prey into a living arsenal. Males call from the leaf litter to attract mates, wrestle rivals for territory, and carry tadpoles on their backs to bromeliad pools high in the canopy. Females return to feed each tadpole unfertilized eggs, one of the most devoted forms of parental care in the amphibian world. Your life plays out vertically, from the forest floor to the treetops.',
  diet: 'carnivore',
  defaultRegion: 'costa-rican-rainforest',
  defaultRegionDisplayName: 'Costa Rican Rainforest',

  // Weights were 100x too small (a 20 mm frog shown as 0.01 g). Strawberry
  // poison frogs are 17.5-22 mm long; about 1 g is assumed (no field mass
  // found), up to ~2 g.
  startingWeight: { male: 0.0022, female: 0.0024 },
  startingAge: {
    'bromeliad-raised': 3,
    'forest-floor-hatched': 2,
    'captive-bred': 4,
  },
  baseStats: {
    [StatId.IMM]: 45,
    [StatId.CLI]: 50,
    [StatId.HOM]: 35,
    [StatId.TRA]: 20,
    [StatId.ADV]: 25,
    [StatId.NOV]: 30,
    [StatId.WIS]: 35,
    [StatId.HEA]: 95,
    [StatId.STR]: 25,
  },

  weight: {
    starvationDeath: 0.0008,
    starvationDebuff: 0.0014,
    vulnerabilityThreshold: 0.0018,
    minFloor: 0.0006,
    debuffMaxPenalty: 15,
    maximumBiologicalWeight: 0.005,
  },

  // No field estimate of wild lifespan or adult survival was found (Animal
  // Diversity Web: "information regarding the life span ... is rare"; the
  // 17 years often quoted is for a related species in captivity). Assumed:
  // adults lose half or more of their number a year (survival 0.4-0.5), so
  // few pass 4-5 years, and senescence from 6.
  age: {
    oldAgeOnsetMonths: 72,
    oldAgeBaseChance: 0.005,
    oldAgeEscalation: 2.0,
    maxOldAgeChance: 0.80,
  },

  diseaseDeathChanceAtCritical: 0.001, // Parasites cause chronic drain but very rarely kill

  // Death odds in the frog's events are the real odds: the cap sits above
  // 0.05, so the long-lived species' blanket survival check doesn't apply
  // (it cut every death to under 1% of its stated chance, flattening risky
  // and careful choices). Chytrid and lungworm don't make a frog easier to catch.
  predationVulnerability: {
    injuryProbIncrease: 0.02,
    parasiteProbIncrease: 0,
    underweightFactor: 0.004,
    underweightThreshold: 0.0018,
    deathChanceMin: 0.001,
    deathChanceMax: 0.30,
  },

  hydration: {
    baseDehydrationRate: 1,
    heatMultiplier: 2.5,
    waterNodeRecovery: 50,
    passiveMoistureRecovery: 1,
    debuffThreshold: 45,
    movementPenaltyThreshold: 65,
    lethalThreshold: 88,
    heaPenalty: -12,
  },

  // Weekly drift in lb for a ~0.0022 lb (~1 g) frog: a few percent a week in
  // the wet months, a little lost in the dry season. Gains taper toward the
  // maximum; the events add the rest.
  seasonalWeight: {
    spring: 0.00001,
    summer: 0.000015,
    autumn: 0.00001,
    winter: -0.00001,
    foragingBonus: 0.000005,
  },

  turnUnit: 'week',
  naturalHealingRate: 15,  // Must outpace chytrid (~12 at moderate) + event damage
  attentionBudget: 14,
  // Busy and quiet months: the rainy-season breeding; the dry season is quieter
  activityByMonth: { February: 'quiet', March: 'quiet', June: 'busy', July: 'busy', August: 'busy', September: 'busy' },

  weightUnit: 'g',
  weightDisplayMultiplier: 453.592,

  agePhases: [
    {
      id: 'tadpole',
      label: 'Tadpole',
      minAge: 0,
      maxAge: 3,
      statModifiers: [
        { stat: StatId.ADV, amount: 10 },
        { stat: StatId.NOV, amount: 15 },
      ],
    },
    {
      id: 'metamorph',
      label: 'Metamorph',
      minAge: 3,
      maxAge: 6,
      statModifiers: [
        { stat: StatId.NOV, amount: 10 },
        { stat: StatId.ADV, amount: 5 },
      ],
    },
    {
      id: 'juvenile',
      label: 'Juvenile',
      minAge: 6,
      maxAge: 24,
      statModifiers: [
        { stat: StatId.ADV, amount: 3 },
      ],
    },
    {
      id: 'adult',
      label: 'Adult',
      minAge: 24,
    },
  ],

  reproduction: {
    type: 'iteroparous',
    matingMinAge: 10,  // Sexually mature at about 10 months (Animal Diversity Web)
    matingOnsetAge: 10,
    matingSeasons: 'any',
    matingSeasonResetMonth: 'January',
    // Most broods come from courtship (the female's choice); this engine
    // mating can add at most one a year
    autoMatingProbability: 0.05,
    maleCompetition: {
      enabled: true,
      baseWinProb: 0.40,
      maxWinProb: 0.65,
      minWinProb: 0.15,
      heaFactor: 0.003,
      weightReferencePoint: 0.0018,
      weightFactor: 0.004,
      lowStressThreshold: 30,
      lowStressFactor: 0.002,
      injuryPenalty: 0.06,
      parasitePenalty: 0.04,
      lossInjuryChance: 0.20,
      lossInjuryId: 'leg-damage',
      lossInjuryBodyParts: ['front-left-leg', 'front-right-leg', 'hind-left-leg', 'hind-right-leg', 'left-foot', 'right-foot'],
      challengeFlag: 'wrestling-match',
      matedFlag: 'mating-complete',
    },
    gestationTurns: 2,
    offspringCountFormula: {
      weightReference: 0.0018,
      weightDivisor: 0.0018,
      heaReference: 40,
      heaDivisor: 60,
      // Cumulative cut-offs: one tadpole below the first, two below the second,
      // else three (the engine's most). Of 3-5 eggs a clutch only 5-12% become
      // tadpoles (Pröhl & Hödl 1999), but a female raises several clutches'
      // tadpoles at once (4-6, Haase & Pröhl 2002): two or three per brood.
      singleThreshold: 0.15,
      tripletThreshold: 0.65,
      maxOffspring: 5,
    },
    offspringLabel: 'tadpole',
    offspringLabelPlural: 'tadpoles',
    offspringLabelSingle: 'a tadpole',
    offspringLabelTwin: 'two tadpoles',
    offspringLabelTriple: 'three tadpoles',
    dependenceTurns: 7,   // Fed by their mother 6-8 weeks until metamorphosis
    maturationTurns: 43,  // An adult at about 10 months
    // The clutch hatching on its leaf; either parent can be there
    birthNarrative: 'The eggs on the damp leaf have gone soft. Small dark bodies twist free of the jelly, tails beating.',
    // Weekly survival of tadpoles in their pools until metamorphosis: assumed
    // about half make it (pools dry out or flood, insect larvae and spiders
    // eat them; no field data). Both parents' young come through a clutch,
    // so they face the same rolls.
    dependentSurvival: 0.89,
    // Weekly survival of a froglet from metamorphosis until it breeds:
    // assumed about a quarter, the same odds a froglet player faces. With the
    // pool losses ~12% of tadpoles become adults.
    offspringBaseSurvival: 0.963,
    offspringSurvivalWinterPenalty: 0.01,
    offspringSurvivalSummerBonus: 0.01,
    offspringSurvivalYoungPenalty: 0,
    offspringSurvivalYoungThreshold: 12,
    offspringSurvivalMin: 0.80,
    offspringSurvivalMax: 0.995,
    // Tadpoles die in their pools; froglets on the forest floor
    dependentDeathCauses: [
      'Bromeliad pool dried out',
      'Eaten by a predatory insect larva',
      'Starved, mother stopped returning with eggs',
      'Washed out of pool by heavy rain',
      'Killed by a tadpole-eating spider',
    ],
    offspringDeathCauses: [
      'Eaten by a wandering spider in the leaf litter',
      'Taken by a ground-foraging bird',
      'Dried out in the leaf litter during a dry spell',
      'Eaten by a snake that tolerates the toxins',
    ],
    pregnantFlag: 'carrying-eggs',
    dependentFlag: 'carrying-tadpoles',
    independenceFlag: 'tadpoles-independent',
  },

  templateVars: {
    speciesName: 'Strawberry Poison Dart Frog',
    regionName: 'Costa Rican Rainforest',
    maleNoun: 'male',
    femaleNoun: 'female',
    youngNoun: 'tadpole',
    youngNounPlural: 'tadpoles',
    groupNoun: 'army',
    habitat: 'rainforest floor',
  },
};
