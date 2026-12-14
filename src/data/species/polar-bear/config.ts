import type { SpeciesConfig } from '../../../types/speciesConfig';
import { StatId } from '../../../types/stats';

export const POLAR_BEAR_CONFIG: SpeciesConfig = {
  id: 'polar-bear',
  name: 'Polar Bear',
  scientificName: 'Ursus maritimus',
  description:
    'The largest living land carnivore, master of a vanishing world. Every year the sea ice season shortens, and the window to hunt seals narrows.',
  diet: 'carnivore',
  defaultRegion: 'western-hudson-bay',
  defaultRegionDisplayName: 'Western Hudson Bay',

  startingWeight: { male: 600, female: 350 },
  startingAge: {
    'wild-born': 36,
    'orphaned-cub': 24,
    'satellite-tagged': 48,
  },
  baseStats: {
    [StatId.IMM]: 35,
    [StatId.CLI]: 15,
    [StatId.HOM]: 30,
    [StatId.TRA]: 20,
    [StatId.ADV]: 30,
    [StatId.NOV]: 35,
    [StatId.WIS]: 30,
    [StatId.HEA]: 85,
    [StatId.STR]: 30,
  },

  weight: {
    // Lethal below 45% of a healthy weight for the bear's sex and age: a
    // grown female of about 400 lb starves below about 180 lb, a grown male
    // of about 800 lb below 360 lb
    starvationDeath: 150,
    starvationFraction: 0.45,
    healthyAdult: { male: 800, female: 400 },
    adultAgeMonths: 72,
    starvationDebuff: 210,
    vulnerabilityThreshold: 300,
    minFloor: 100,
    debuffMaxPenalty: 20,
    maximumBiologicalWeight: 1600,
  },

  age: {
    oldAgeOnsetMonths: 240,
    oldAgeBaseChance: 0.02,
    oldAgeEscalation: 1.5,
    maxOldAgeChance: 0.95,
  },

  diseaseDeathChanceAtCritical: 0.015,

  predationVulnerability: {
    injuryProbIncrease: 0.03,
    parasiteProbIncrease: 0.01,
    underweightFactor: 0.002,
    underweightThreshold: 300,
    deathChanceMin: 0.003,
    deathChanceMax: 0.02,  // Apex predator; lethal encounters rare per-month
  },

  turnUnit: 'month',
  naturalHealingRate: 30,  // Must outpace 2 parasites at moderate (~15 HEA drain) + event damage
  attentionBudget: 20,
  // Busy and quiet months: spring seal hunting and mating; fasting on land in the ice-free season
  activityByMonth: { April: 'busy', May: 'busy', June: 'busy', August: 'quiet', September: 'quiet' },

  thermalProfile: {
    type: 'endotherm',
    heatPenalty: 8.0,
    coldPenalty: 0,
    coldBenefit: 0,
  },

  hydration: {
    baseDehydrationRate: 0.5,
    heatMultiplier: 1.2,
    waterNodeRecovery: 40,
    passiveMoistureRecovery: 1.5,
    debuffThreshold: 55,
    movementPenaltyThreshold: 75,
    lethalThreshold: 95,
    heaPenalty: -6,
  },

  seasonalWeight: {
    // Most of a polar bear's year of fat comes in spring, from ringed seal
    // pups on the ice; on land in summer and autumn it fasts
    spring: 10,     // Seal pupping season on the sea ice
    summer: -4,     // Ice breakup, forced ashore, fasting
    autumn: -1.5,   // Waiting for freeze-up, little to eat on land
    winter: 2,      // Ice returns, hunting resumes but daylight is scarce
    foragingBonus: 0.8,
  },

  agePhases: [
    { id: 'cub', label: 'Cub', minAge: 0, maxAge: 30 },
    {
      id: 'sub-adult',
      label: 'Sub-Adult',
      minAge: 30,
      maxAge: 60,
      statModifiers: [
        { stat: StatId.ADV, amount: 8 },
        { stat: StatId.NOV, amount: 5 },
      ],
    },
    { id: 'prime', label: 'Prime Adult', minAge: 60, maxAge: 240 },
    {
      id: 'elder',
      label: 'Elder',
      minAge: 240,
      statModifiers: [
        { stat: StatId.HEA, amount: -10 },
        { stat: StatId.WIS, amount: 10 },
      ],
    },
  ],

  reproduction: {
    type: 'iteroparous',
    matingMinAge: 48,
    matingOnsetAge: 60,
    matingSeasons: ['spring'],
    matingSeasonResetMonth: 'March',
    autoMatingProbability: 0,  // Reproduction handled by existing legacy events
    maleCompetition: {
      enabled: true,
      // Most contests go to the bigger, fitter male
      baseWinProb: 0.40,
      maxWinProb: 0.60,
      minWinProb: 0.05,
      heaFactor: 0.002,
      weightReferencePoint: 500,
      weightFactor: 0.0002,
      lowStressThreshold: 25,
      lowStressFactor: 0.003,
      injuryPenalty: 0.08,
      parasitePenalty: 0.04,
      lossInjuryChance: 0.40,
      lossInjuryId: 'rival-bear-wound',
      lossInjuryBodyParts: ['shoulder', 'flank', 'neck', 'forepaw'],
      challengeFlag: 'attempted-dominance-challenge',
      matedFlag: 'mated-this-season',
    },
    gestationTurns: 8,   // 8 months including delayed implantation
    offspringCountFormula: {
      weightReference: 350,
      weightDivisor: 350,
      heaReference: 50,
      heaDivisor: 100,
      singleThreshold: 0.55,
      tripletThreshold: 0.92,
      maxOffspring: 3,
    },
    offspringLabel: 'cub',
    offspringLabelPlural: 'cubs',
    offspringLabelSingle: 'a single cub',
    offspringLabelTwin: 'twin cubs',
    offspringLabelTriple: 'triplet cubs',
    dependenceTurns: 30,    // ~2.5 years in months
    maturationTurns: 60,    // ~5 years to full maturity
    // Cubs die while still with their mother too, mostly of starvation in her
    // poor years: about half survive to weaning in Western Hudson Bay
    dependentSurvival: 0.990,
    // A father's cubs also share their mother's risks: her death, and males
    // that kill cubs (about a quarter of a mother's cubs are lost those ways)
    siredDependentSurvival: 0.980,
    offspringBaseSurvival: 0.994,
    offspringSurvivalWinterPenalty: 0.012,
    offspringSurvivalSummerBonus: 0.002,
    offspringSurvivalYoungPenalty: 0.01,
    offspringSurvivalYoungThreshold: 6,
    offspringSurvivalMin: 0.80,
    offspringSurvivalMax: 0.995,
    offspringDeathCauses: [
      'Succumbed to starvation during ice-free season',
      'Drowned during long-distance swim between floes',
      'Killed by rival male bear',
      'Lost to hypothermia in early den emergence',
    ],
    pregnantFlag: 'pregnant',
    dependentFlag: 'cubs-dependent',
    independenceFlag: 'cubs-just-independent',
  },

  templateVars: {
    speciesName: 'Polar Bear',
    regionName: 'Western Hudson Bay',
    maleNoun: 'boar',
    femaleNoun: 'sow',
    youngNoun: 'cub',
    youngNounPlural: 'cubs',
    groupNoun: 'solitary',
    habitat: 'arctic tundra',
  },
};
