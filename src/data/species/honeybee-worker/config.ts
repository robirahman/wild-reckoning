import type { SpeciesConfig } from '../../../types/speciesConfig';
import { StatId } from '../../../types/stats';

export const HONEYBEE_WORKER_CONFIG: SpeciesConfig = {
  id: 'honeybee-worker',
  name: 'Honeybee Worker',
  scientificName: 'Apis mellifera',
  description:
    'You are one among 50,000. You will never reproduce. That privilege belongs to the queen alone. Instead, you will spend your brief life in service to the colony: cleaning cells, feeding larvae, building comb, guarding the entrance, and finally venturing out into a world of flowers, pesticides, and predators. You will fly 500 miles in your lifetime, visit 2 million flowers, and produce one-twelfth of a teaspoon of honey. You will die in six weeks. The colony will not notice.',
  diet: 'herbivore',
  defaultRegion: 'midwest-prairie-apiary',
  defaultRegionDisplayName: 'Midwest Prairie',

  startingWeight: { male: 0.00019, female: 0.00022 },
  startingAge: {
    'spring-brood': 0,
    'summer-brood': 0,
    'winter-brood': 0,
  },
  baseStats: {
    [StatId.IMM]: 35,
    [StatId.CLI]: 40,
    [StatId.HOM]: 30,
    [StatId.TRA]: 20,
    [StatId.ADV]: 25,
    [StatId.NOV]: 30,
    [StatId.WIS]: 40,
    [StatId.HEA]: 80,
    [StatId.STR]: 30,
  },

  weight: {
    starvationDeath: 0.00005,
    starvationDebuff: 0.00010,
    vulnerabilityThreshold: 0.00014,
    minFloor: 0.00003,
    debuffMaxPenalty: 20,
    maximumBiologicalWeight: 0.0004,
  },

  age: {
    // Ages are in 28-day months and advance a day at a time. Senescence and
    // the worker's final act (spawningMinAge) start at day 28, as they did when
    // age only advanced at the month boundary. Real summer workers live about
    // 15-38 days; at 1.5% per 6-hour turn after onset, few pass 6 weeks.
    oldAgeOnsetMonths: 1,
    oldAgeBaseChance: 0.015,
    oldAgeEscalation: 2.0,
    maxOldAgeChance: 0.90,
  },

  diseaseDeathChanceAtCritical: 0.005, // Parasites add health burden but old age is primary killer

  predationVulnerability: {
    injuryProbIncrease: 0.10,
    parasiteProbIncrease: 0.08,
    underweightFactor: 0.012,
    underweightThreshold: 0.00014,
    deathChanceMin: 0.001,
    deathChanceMax: 0.40,
  },

  seasonalWeight: {
    spring: 0.0000003, // Scaled for daily (4 turns/day)
    summer: 0.0000004,
    autumn: 0.0000002,
    winter: -0.0000002,
    foragingBonus: 0.0000001,
  },

  turnUnit: 'day', // 4 turns per day
  naturalHealingRate: 8, // Day-turn species face events every 6hr; high healing needed
  attentionBudget: 14,

  agePhases: [
    {
      id: 'nurse',
      label: 'Nurse Bee',
      minAge: 0,
      maxAge: 0.3, // ~10 days
      statModifiers: [
        { stat: StatId.IMM, amount: -5 },
        { stat: StatId.HOM, amount: -5 },
      ],
    },
    {
      id: 'house-bee',
      label: 'House Bee',
      minAge: 0.3,
      maxAge: 0.6, // ~20 days
    },
    {
      id: 'guard',
      label: 'Guard Bee',
      minAge: 0.6,
      maxAge: 0.8, // ~25 days
      statModifiers: [
        { stat: StatId.ADV, amount: 8 },
      ],
    },
    {
      id: 'forager',
      label: 'Forager',
      minAge: 0.8,
      maxAge: 1.4, // ~42 days
      statModifiers: [
        { stat: StatId.HOM, amount: 10 },
        { stat: StatId.CLI, amount: 8 },
        { stat: StatId.ADV, amount: 5 },
      ],
    },
    {
      id: 'scout',
      label: 'Scout',
      minAge: 1.4,
      statModifiers: [
        { stat: StatId.ADV, amount: 15 },
        { stat: StatId.WIS, amount: 8 },
        { stat: StatId.HOM, amount: 12 },
      ],
    },
  ],

  reproduction: {
    type: 'semelparous',
    spawningMinAge: 1,
    spawningSeasons: ['spring', 'summer', 'autumn', 'winter'],
    baseEggCount: 0,
    eggCountHeaFactor: 0,
    eggCountWeightFactor: 0,
    eggSurvivalBase: 0,
    eggSurvivalWisFactor: 0,
    spawningMigrationFlag: 'sting-defense-triggered',
    spawningGroundsFlag: 'sacrifice-made',
    spawningCompleteFlag: 'worker-final-act',
    maleCompetition: {
      enabled: false,
      baseWinProb: 0,
      maxWinProb: 0,
      minWinProb: 0,
      heaFactor: 0,
      weightReferencePoint: 0,
      weightFactor: 0,
      lowStressThreshold: 0,
      lowStressFactor: 0,
      injuryPenalty: 0,
      parasitePenalty: 0,
      lossInjuryChance: 0,
      lossInjuryId: '',
      lossInjuryBodyParts: [],
      challengeFlag: '',
      matedFlag: '',
    },
  },

  lineageMode: true,

  weightUnit: 'mg',
  weightDisplayMultiplier: 453592,

  templateVars: {
    speciesName: 'Honeybee Worker',
    regionName: 'Midwest Prairie',
    maleNoun: 'drone',
    femaleNoun: 'worker',
    youngNoun: 'larva',
    youngNounPlural: 'larvae',
    groupNoun: 'colony',
    habitat: 'hive',
  },
};
