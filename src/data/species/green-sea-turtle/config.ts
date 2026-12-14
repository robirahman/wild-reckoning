import type { SpeciesConfig } from '../../../types/speciesConfig';
import { StatId } from '../../../types/stats';

export const GREEN_SEA_TURTLE_CONFIG: SpeciesConfig = {
  id: 'green-sea-turtle',
  name: 'Green Sea Turtle',
  scientificName: 'Chelonia mydas',
  description:
    'One of the oldest lineages of life on Earth, unchanged for 110 million years. Green sea turtles cross entire oceans to return to the same beach where they were born.',
  diet: 'herbivore',
  defaultRegion: 'caribbean-sea',
  defaultRegionDisplayName: 'Caribbean Sea',

  startingWeight: { male: 290, female: 310 },
  startingAge: {
    'open-ocean-survivor': 180,
    'rescued-from-net': 240,
    'satellite-tracked': 300,
  },
  baseStats: {
    [StatId.IMM]: 30,
    [StatId.CLI]: 30,
    [StatId.HOM]: 25,
    [StatId.TRA]: 20,
    [StatId.ADV]: 25,
    [StatId.NOV]: 30,
    [StatId.WIS]: 35,
    [StatId.HEA]: 95,
    [StatId.STR]: 25,
  },

  weight: {
    starvationDeath: 80,
    starvationDebuff: 150,
    vulnerabilityThreshold: 180,
    minFloor: 50,
    debuffMaxPenalty: 18,
    maximumBiologicalWeight: 500,
  },

  age: {
    oldAgeOnsetMonths: 720,
    oldAgeBaseChance: 0.04,
    oldAgeEscalation: 1.3,
    maxOldAgeChance: 0.90,
  },

  diseaseDeathChanceAtCritical: 0.0008, // Turtles have robust immune systems; parasites rarely lethal

  predationVulnerability: {
    // Additive to every death roll: kept small, since a turtle carries leeches
    // and flukes for life and event odds are now literal
    injuryProbIncrease: 0.005,
    parasiteProbIncrease: 0,
    underweightFactor: 0.001,
    underweightThreshold: 180,
    deathChanceMin: 0.002,
    // High enough that event odds apply as written (nets, propellers, sharks);
    // under 0.05 the engine would roll every unrolled death a second time
    deathChanceMax: 0.25,
  },

  turnUnit: 'month',
  naturalHealingRate: 50,  // Must outpace cumulative event HEA drain over 800+ monthly turns
  attentionBudget: 16,
  // Busy and quiet months: the summer nesting season
  activityByMonth: { June: 'busy', July: 'busy', August: 'busy' },

  // Well-fed turtles invest fat reserves into immune recovery.
  // Trades 2 lbs/month for +10 HEA when above adult weight (250 lbs).
  // Real: healthy green turtles carry substantial fat that fuels immune function.
  weightBasedHealing: {
    minWeight: 250,         // Only heals when above standard adult weight
    healPerTurn: 10,        // HEA restored per turn
    weightCostPerHeal: 2,   // lbs lost per healing turn
  },

  thermalProfile: {
    type: 'ectotherm',
    heatPenalty: 3.0,
    coldPenalty: 0,
    coldBenefit: 1.0,
  },

  seasonalWeight: {
    spring: 2.0,
    summer: 1.0,
    autumn: 1.5,
    winter: 0.5,
    foragingBonus: 0.5,
  },

  agePhases: [
    { id: 'hatchling', label: 'Hatchling', minAge: 0, maxAge: 6 },
    { id: 'juvenile', label: 'Juvenile', minAge: 6, maxAge: 120 },
    { id: 'sub-adult', label: 'Sub-Adult', minAge: 120, maxAge: 240, statModifiers: [{ stat: StatId.WIS, amount: 5 }] },
    { id: 'adult', label: 'Adult', minAge: 240, statModifiers: [{ stat: StatId.WIS, amount: 8 }, { stat: StatId.HEA, amount: 12 }] },
  ],

  migration: {
    winterRegionId: 'nesting-beach-caribbean',
    winterRegionName: 'Nesting Beach',
    migrationFlag: 'nesting-migration-begun',
    migratedFlag: 'reached-nesting-beach',
    returnFlag: 'returning-to-ocean',
    migrationSeason: 'summer',
    returnSeason: 'autumn',
  },

  reproduction: {
    type: 'iteroparous',
    matingMinAge: 240,
    matingOnsetAge: 300,
    matingSeasons: ['spring', 'summer'],
    matingSeasonResetMonth: 'March',
    autoMatingProbability: 0.015,
    // Males return to breed every year or two, more often than females, and a
    // male that chases females through the breeding shallows mates with at
    // least one in most seasons (turtle-male-courtship)
    maleCompetition: {
      enabled: true,
      baseWinProb: 0.7,
      maxWinProb: 0.7,
      minWinProb: 0.7,
      heaFactor: 0,
      weightReferencePoint: 300,
      weightFactor: 0,
      lowStressThreshold: 30,
      lowStressFactor: 0,
      injuryPenalty: 0,
      parasitePenalty: 0,
      lossInjuryChance: 0,
      lossInjuryId: 'shark-bite',
      lossInjuryBodyParts: ['flipper', 'shell'],
      challengeFlag: 'mating-attempted',
      matedFlag: 'mated-this-season',
    },
    gestationTurns: 2,
    offspringCountFormula: {
      weightReference: 250,
      weightDivisor: 500,
      heaReference: 50,
      heaDivisor: 100,
      singleThreshold: 0.0,    // Always produces clutch (80-120 eggs)
      tripletThreshold: 0.0,
      maxOffspring: 120,
    },
    offspringLabel: 'hatchling',
    offspringLabelPlural: 'hatchlings',
    offspringLabelSingle: 'a clutch of eggs',
    offspringLabelTwin: 'a large clutch of eggs',
    offspringLabelTriple: 'a massive clutch of eggs',
    dependenceTurns: 0,
    maturationTurns: 240,
    // Females need two to four years to rebuild their reserves; at Tortuguero
    // most return after two or three (Troëng & Chaloupka 2007)
    restTurnsAfterBirth: 24,
    birthNarrative:
      'You haul out above the tide line, dig a deep chamber with your hind flippers, and lay your eggs into it. You fill it in, crawl back down to the water, and swim away. You will never see the hatchlings.',
    offspringBaseSurvival: 0.996,
    offspringSurvivalWinterPenalty: 0.005,
    offspringSurvivalSummerBonus: 0.002,
    // Each nesting season is three hatchling records standing for its few
    // hundred eggs. Most hatchlings die in their first year at sea, so the
    // first-year rate carries the loss: about 40% of a record survives it,
    // and about one in seven reaches adulthood at 20
    offspringSurvivalYoungPenalty: 0.07,
    offspringSurvivalYoungThreshold: 12,
    offspringSurvivalMin: 0.85,
    offspringSurvivalMax: 0.998,
    offspringDeathCauses: [
      'Eaten by ghost crabs',
      'Taken by frigatebirds',
      'Disoriented by artificial lights',
      'Lost to ocean predators',
      'Killed by raccoons at nest',
      'Died from beach erosion flooding nest',
    ],
    pregnantFlag: 'carrying-eggs',
    dependentFlag: 'hatchlings-emerging',
    independenceFlag: 'hatchlings-dispersed',
  },

  templateVars: {
    speciesName: 'Green Sea Turtle',
    regionName: 'Caribbean Sea',
    maleNoun: 'bull',
    femaleNoun: 'cow',
    youngNoun: 'hatchling',
    youngNounPlural: 'hatchlings',
    groupNoun: 'bale',
    habitat: 'coral reef',
  },
};
