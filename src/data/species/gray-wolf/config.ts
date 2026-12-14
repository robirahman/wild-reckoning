import type { SpeciesConfig } from '../../../types/speciesConfig';
import { StatId } from '../../../types/stats';

export const GRAY_WOLF_CONFIG: SpeciesConfig = {
  id: 'gray-wolf',
  name: 'Gray Wolf',
  scientificName: 'Canis lupus',
  description:
    'An apex predator of the northern forests. Pack hunters that shape ecosystems through fear. In Northern Minnesota, wolves and deer have coexisted for millennia.',
  diet: 'carnivore',
  defaultRegion: 'northern-minnesota',
  defaultRegionDisplayName: 'Northern Minnesota',

  startingWeight: { male: 85, female: 72 },
  startingAge: {
    'pack-raised': 18,
    'lone-wolf': 24,
    'rescued-pup': 14,
  },
  baseStats: {
    [StatId.IMM]: 35,
    [StatId.CLI]: 25,
    [StatId.HOM]: 30,
    [StatId.TRA]: 25,
    [StatId.ADV]: 35,
    [StatId.NOV]: 35,
    [StatId.WIS]: 30,
    [StatId.HEA]: 65,
    [StatId.STR]: 30,
  },

  weight: {
    // Northern Minnesota adults: males ~80 lb, females ~66 lb. A wolf starves
    // at roughly 55% of that; the record wild wolves are just over 100 lb.
    starvationDeath: 36,
    starvationFraction: 0.55,
    starvationDebuff: 50,
    vulnerabilityThreshold: 55,
    minFloor: 20,
    debuffMaxPenalty: 15,
    maximumBiologicalWeight: 95,
    healthyAdult: { male: 80, female: 66 },
    adultAgeMonths: 24,
  },

  age: {
    // Wild wolves rarely pass 10 and almost never 13-14. Per-week chance:
    // ~10%/yr at 8, ~35%/yr at 11, ~65%/yr at 13.
    oldAgeOnsetMonths: 96,
    oldAgeBaseChance: 0.002,
    oldAgeEscalation: 1.6,
    maxOldAgeChance: 0.95,
  },

  diseaseDeathChanceAtCritical: 0.10,
  naturalHealingRate: 2,
  // Busy and quiet months: breeding in late winter, pups at the den in spring
  activityByMonth: { February: 'busy', April: 'busy', May: 'busy', June: 'busy' },

  // Added to every deadly choice's chance. Small, so each choice's own odds
  // decide the risk; the floor lets cautious choices carry a fraction of a percent.
  predationVulnerability: {
    injuryProbIncrease: 0.015,
    parasiteProbIncrease: 0.01,
    underweightFactor: 0.003,
    underweightThreshold: 55,
    deathChanceMin: 0.002,
    deathChanceMax: 0.60,
  },

  thermalProfile: {
    type: 'endotherm',
    heatPenalty: 0.5,
    coldPenalty: 0.3,
    coldBenefit: 0,
  },

  hydration: {
    baseDehydrationRate: 0.8,
    heatMultiplier: 1.5,
    waterNodeRecovery: 40,
    passiveMoistureRecovery: 0.6,
    debuffThreshold: 50,
    movementPenaltyThreshold: 70,
    lethalThreshold: 92,
    heaPenalty: -8,
  },

  // Kills (events) are most of a wolf's food; this is what the rest of the
  // week adds or costs. Tuned so adults hold 70-80 lb through the year.
  seasonalWeight: {
    spring: -1.4,    // Easiest: winter-weakened deer and newborn fawns
    summer: -1.9,    // Pup rearing: hunting for the whole pack
    autumn: -1.3,    // Prey fattened for winter
    winter: -2.8,    // Cold and deep snow, though deer yards help
    foragingBonus: 0.4,  // +0.4 to +2.0 based on hunting setting
  },

  agePhases: [
    { id: 'pup', label: 'Pup', minAge: 0, maxAge: 12 },
    // Yearlings are inexperienced and often travel alone, blundering into danger
    // more often than adults: their mortality runs ~25-35%/yr
    { id: 'yearling', label: 'Yearling', minAge: 12, maxAge: 24, statModifiers: [{ stat: StatId.ADV, amount: 40 }, { stat: StatId.WIS, amount: -5 }, { stat: StatId.HEA, amount: -8 }] },
    { id: 'prime', label: 'Prime Adult', minAge: 24, maxAge: 96 },
    { id: 'elder', label: 'Elder', minAge: 96, statModifiers: [{ stat: StatId.HEA, amount: -10 }, { stat: StatId.WIS, amount: 10 }] },
  ],

  reproduction: {
    type: 'iteroparous',
    matingMinAge: 22,
    matingOnsetAge: 24,
    matingSeasons: ['winter'],
    matingSeasonResetMonth: 'January',
    // Most litters come from the mating encounter (wolf-mating-encounter), which a
    // female who submitted to the breeding female misses; this is a small extra chance
    autoMatingProbability: 0.012,
    maleCompetition: {
      enabled: true,
      // Winning the alpha contest makes a male a breeder: about two adult males
      // in five breed in a given year, as in packs with one breeding pair each
      baseWinProb: 0.29,
      maxWinProb: 0.75,
      minWinProb: 0.10,
      heaFactor: 0.003,
      weightReferencePoint: 80,
      weightFactor: 0.001,
      lowStressThreshold: 30,
      lowStressFactor: 0.002,
      injuryPenalty: 0.05,
      parasitePenalty: 0.03,
      lossInjuryChance: 0.4,
      lossInjuryId: 'rival-bite',
      lossInjuryBodyParts: ['flank', 'muzzle', 'foreleg', 'hindleg'],
      challengeFlag: 'attempted-alpha-challenge',
      matedFlag: 'mated-this-season',
    },
    gestationTurns: 9,
    offspringCountFormula: {
      weightReference: 70,
      weightDivisor: 70,
      heaReference: 50,
      heaDivisor: 50,
      singleThreshold: 0.20,
      tripletThreshold: 0.60,
      maxOffspring: 6,
    },
    offspringLabel: 'pup',
    offspringLabelPlural: 'pups',
    offspringLabelSingle: 'a single pup',
    offspringLabelTwin: 'twin pups',
    offspringLabelTriple: 'a litter of pups',
    dependenceTurns: 24,
    maturationTurns: 48,
    // About half of pups live to their first winter's end (northern Minnesota,
    // 50-70% in good years): ~80% through the den and rendezvous months
    // (distemper, parvovirus, starvation), ~70% of those through the winter.
    // The mother's Wisdom adds ~0.007 a week after weaning (most are in the 80s-90s).
    dependentSurvival: 0.996,
    offspringBaseSurvival: 0.99,
    offspringSurvivalWinterPenalty: 0.010,
    offspringSurvivalSummerBonus: 0.004,
    offspringSurvivalYoungPenalty: 0.006,
    offspringSurvivalYoungThreshold: 30,
    offspringSurvivalMin: 0.88,
    offspringSurvivalMax: 0.995,
    offspringDeathCauses: [
      'Killed by rival pack',
      'Died of exposure',
      'Succumbed to canine distemper',
      'Lost to starvation',
    ],
    pregnantFlag: 'pregnant',
    dependentFlag: 'pups-dependent',
    independenceFlag: 'pups-just-independent',
  },

  templateVars: {
    speciesName: 'Gray Wolf',
    regionName: 'Northern Minnesota',
    maleNoun: 'wolf',
    femaleNoun: 'she-wolf',
    youngNoun: 'pup',
    youngNounPlural: 'pups',
    groupNoun: 'pack',
    habitat: 'northern forest',
  },
};
