import type { SpeciesConfig } from '../../../types/speciesConfig';
import { StatId } from '../../../types/stats';

export const WHITE_TAILED_DEER_CONFIG: SpeciesConfig = {
  id: 'white-tailed-deer',
  name: 'White-Tailed Deer',
  scientificName: 'Odocoileus virginianus',
  description:
    'A medium-sized ungulate native to the Americas. Adaptable and widespread, but vulnerable to predation, parasites, and the brutal realities of a Minnesota winter.',
  diet: 'herbivore',
  anatomyId: 'white-tailed-deer',
  metabolismId: 'white-tailed-deer',
  naturalHealingRate: 3,
  attentionBudget: 18,
  // Busy and quiet months: fawning in late spring, the rut in autumn
  activityByMonth: { May: 'busy', June: 'busy', October: 'busy', November: 'busy' },
  defaultRegion: 'northern-minnesota',
  defaultRegionDisplayName: 'Northern Minnesota',

  startingWeight: { male: 110, female: 84 },
  startingAge: {
    rehabilitation: 17,
    'wild-born': 12,
    orphaned: 12,
  },
  baseStats: {
    [StatId.IMM]: 40,
    [StatId.CLI]: 20,
    [StatId.HOM]: 35,
    [StatId.TRA]: 30,
    [StatId.ADV]: 30,
    [StatId.NOV]: 40,
    [StatId.WIS]: 25,
    [StatId.HEA]: 60,
    [StatId.STR]: 35,
  },

  weight: {
    // Real deer die at ~50-55% of lean body mass. Female starts at 84 lbs,
    // male at 110 lbs. 40 lbs represents severe emaciation for either sex.
    starvationDeath: 40,
    // A deer dies when it has burned through its fat and much of its muscle:
    // about 40% of its healthy weight (52 lb for a 130 lb doe, 68 lb for a buck)
    starvationFraction: 0.40,
    starvationDebuff: 60,
    vulnerabilityThreshold: 80,
    minFloor: 40,
    debuffMaxPenalty: 15,
    maximumBiologicalWeight: 300,
    // Healthy live weights for northern Minnesota adults. Body condition is
    // judged against these (scaled down while growing), so a 130 lb doe is
    // in good shape rather than measured against a 300 lb trophy buck.
    healthyAdult: { male: 170, female: 130 },
    adultAgeMonths: 30,
  },

  age: {
    oldAgeOnsetMonths: 96,
    oldAgeBaseChance: 0.02,
    oldAgeEscalation: 1.5,
    maxOldAgeChance: 0.95,
  },

  // Reduced from 0.08: deer are adapted to most regional parasites.
  // Lethal disease accounts for ~3% annual mortality in real populations.
  // Chronic wasting disease and EHD are the real killers; ticks override this to 0
  diseaseDeathChanceAtCritical: 0.01,

  predationVulnerability: {
    injuryProbIncrease: 0.05,
    parasiteProbIncrease: 0.02,
    underweightFactor: 0.003,
    underweightThreshold: 80,
    deathChanceMin: 0.01,
    deathChanceMax: 0.80,
  },

  thermalProfile: {
    type: 'endotherm',
    heatPenalty: 0.4,
    coldPenalty: 0.5,
    coldBenefit: 0,
  },

  hydration: {
    baseDehydrationRate: 0.8,
    heatMultiplier: 1.5,
    waterNodeRecovery: 40,
    passiveMoistureRecovery: 0.5,
    debuffThreshold: 45,
    movementPenaltyThreshold: 70,
    lethalThreshold: 90,
    heaPenalty: -8,
  },

  seasonalWeight: {
    // Calibrated to real deer: ~+15-20 lbs spring-fall, ~-10-13 lbs winter.
    // A 130-lb doe cycles between ~105 (late winter) and ~140 (late fall).
    spring: 0.4,    // +5.2 lbs over 13 weeks. New growth emerging.
    summer: 0.8,    // +10.4 lbs over 13 weeks. Peak forage abundance.
    autumn: 0.5,    // +6.5 lbs over 13 weeks. Acorn mast, pre-winter fat.
    winter: -0.8,   // -10.4 lbs over 13 weeks. Real deer lose ~15-20% body weight.
    foragingBonus: 0.15,  // +0.15 to +0.75 based on foraging setting (1-5)
  },

  agePhases: [
    { id: 'fawn', label: 'Fawn', minAge: 0, maxAge: 12 },
    { id: 'yearling', label: 'Yearling', minAge: 12, maxAge: 24, statModifiers: [{ stat: StatId.ADV, amount: 5 }, { stat: StatId.WIS, amount: -5 }] },
    { id: 'prime', label: 'Prime Adult', minAge: 24, maxAge: 96 },
    { id: 'elderly', label: 'Elderly', minAge: 96, statModifiers: [{ stat: StatId.HEA, amount: -8 }, { stat: StatId.WIS, amount: 10 }] },
  ],

  migration: {
    winterRegionId: 'minnesota-winter-yard',
    winterRegionName: 'Winter Yard',
    migrationFlag: 'will-migrate',
    migratedFlag: 'has-migrated',
    returnFlag: 'returned-from-migration',
    migrationSeason: 'winter',
    returnSeason: 'spring',
  },

  reproduction: {
    type: 'iteroparous',
    matingMinAge: 16,
    matingOnsetAge: 18,
    matingSeasons: ['autumn'],
    // Minnesota does conceive in the November rut, or at the December second
    // estrus; fawns follow about 200 days later, in late May and June
    matingMonths: ['November', 'December'],
    matingSeasonResetMonth: 'September',
    // Nearly every doe conceives in her first eligible rut: over the eight rut
    // weeks this gives the ~98% a season that 25%/week did over a whole
    // autumn, concentrated in November like the real rut
    autoMatingProbability: 0.4,
    maleCompetition: {
      enabled: true,
      baseWinProb: 0.15,
      maxWinProb: 0.45,
      minWinProb: 0.02,
      heaFactor: 0.003,
      weightReferencePoint: 130,
      weightFactor: 0.001,
      lowStressThreshold: 30,
      lowStressFactor: 0.002,
      injuryPenalty: 0.05,
      parasitePenalty: 0.03,
      lossInjuryChance: 0.4,
      lossInjuryId: 'antler-wound',
      lossInjuryBodyParts: ['right shoulder', 'left shoulder', 'left flank', 'right flank', 'right haunch'],
      challengeFlag: 'attempted-buck-challenge',
      matedFlag: 'mated-this-season',
    },
    gestationTurns: 28,
    offspringCountFormula: {
      weightReference: 80,
      weightDivisor: 80,
      heaReference: 40,
      heaDivisor: 60,
      singleThreshold: 0.40,
      tripletThreshold: 0.90,
      maxOffspring: 3,
    },
    offspringLabel: 'fawn',
    offspringLabelPlural: 'fawns',
    offspringLabelSingle: 'a single fawn',
    offspringLabelTwin: 'twin fawns',
    offspringLabelTriple: 'triplet fawns',
    dependenceTurns: 20,
    maturationTurns: 72,
    offspringBaseSurvival: 0.982,
    offspringSurvivalWinterPenalty: 0.008,
    offspringSurvivalSummerBonus: 0.003,
    offspringSurvivalYoungPenalty: 0.005,
    offspringSurvivalYoungThreshold: 32,
    offspringSurvivalMin: 0.90,
    offspringSurvivalMax: 0.998,
    offspringDeathCauses: [
      'Killed by predators',
      'Died of exposure',
      'Succumbed to disease',
      'Lost to starvation',
    ],
    pregnantFlag: 'pregnant',
    dependentFlag: 'fawns-dependent',
    independenceFlag: 'fawns-just-independent',
  },

  actions: {
    rutSignposts: true,
  },

  templateVars: {
    speciesName: 'White-Tailed Deer',
    regionName: 'Northern Minnesota',
    maleNoun: 'buck',
    femaleNoun: 'doe',
    youngNoun: 'fawn',
    youngNounPlural: 'fawns',
    groupNoun: 'herd',
    habitat: 'forest',
  },
};
