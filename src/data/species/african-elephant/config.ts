import type { SpeciesConfig } from '../../../types/speciesConfig';
import { StatId } from '../../../types/stats';

export const AFRICAN_ELEPHANT_CONFIG: SpeciesConfig = {
  id: 'african-elephant',
  name: 'African Elephant',
  scientificName: 'Loxodonta africana',
  description:
    'The largest living land animal, roaming the savannas and forests of sub-Saharan Africa. Highly intelligent and deeply social, elephants live in matriarchal herds and face threats from poaching, habitat loss, and human-wildlife conflict.',
  diet: 'herbivore',
  massType: 'mega',
  defaultRegion: 'east-african-savanna',
  defaultRegionDisplayName: 'East African Savanna',

  startingWeight: { male: 10000, female: 6000 },
  startingAge: {
    'orphaned-by-poachers': 48,
    'wild-born': 36,
    translocated: 60,
  },
  baseStats: {
    [StatId.IMM]: 40,
    [StatId.CLI]: 20,
    [StatId.HOM]: 35,
    [StatId.TRA]: 30,
    [StatId.ADV]: 30,
    [StatId.NOV]: 40,
    [StatId.WIS]: 25,
    [StatId.HEA]: 100,
    [StatId.STR]: 35,
  },

  weight: {
    // An elephant starves at a bit over half its healthy weight: ~3300 lb for
    // a cow, ~6900 lb for a big bull
    starvationDeath: 1500,
    starvationFraction: 0.55,
    starvationDebuff: 2500,
    vulnerabilityThreshold: 2200,
    minFloor: 1000,
    debuffMaxPenalty: 15,
    maximumBiologicalWeight: 15000,
    // Cows ~6000 lb; bulls keep growing into their 40s (East African savanna)
    healthyAdult: { male: 12500, female: 6000 },
    adultAgeMonths: 480,
  },

  age: {
    // Real: elephants have 6 sets of molars; the last wears out at ~60-65yr,
    // leading to starvation. Per-month chance from 59: ~6%/yr at 59, ~14% at 63,
    // ~26% at 66, ~60% at 71, so few pass 72.
    oldAgeOnsetMonths: 708,
    oldAgeBaseChance: 0.005,
    oldAgeEscalation: 1.25,
    maxOldAgeChance: 0.95,
  },

  diseaseDeathChanceAtCritical: 0.001,  // Elephants rarely die from infections; robust immune system

  // Shared terms added to every deadly choice's own odds. The cap only clamps:
  // it sits above the highest odds any choice can reach, so each choice's odds
  // (fractions of a percent for a prime adult) apply as written.
  predationVulnerability: {
    injuryProbIncrease: 0.003,
    parasiteProbIncrease: 0.001,
    underweightFactor: 0.00002,
    underweightThreshold: 4000,
    deathChanceMin: 0.0002,
    deathChanceMax: 0.30,
  },

  turnUnit: 'month',
  naturalHealingRate: 100,  // Must outpace 2+ parasites at moderate (~15 drain) + event damage; elephants have exceptionally robust immune systems

  // No weightBasedHealing: its health bonus is permanent and stacks, which
  // pinned Health at 100 for life and hid age and disease from every risk.
  attentionBudget: 22,
  // Busy and quiet months: the long dry season; the long rains are easy living
  activityByMonth: { April: 'quiet', May: 'quiet', July: 'busy', August: 'busy', September: 'busy' },

  hydration: {
    baseDehydrationRate: 0.3,
    heatMultiplier: 2.0,
    waterNodeRecovery: 50,
    passiveMoistureRecovery: 0.3,
    debuffThreshold: 50,
    movementPenaltyThreshold: 70,
    lethalThreshold: 92,
    heaPenalty: -10,
  },

  // Per month, before growth slows near full size. East Africa: long rains
  // Mar-May, long dry season Jun-Oct, short rains Nov-Dec, short dry Jan-Feb.
  // Gains are large and losses small because gains shrink as an elephant nears
  // full size: bulls level off at ~12,500 lb; cows are held near 6000 lb by
  // the herd's pace (elephant-herd-pace).
  seasonalWeight: {
    spring: 260,    // Long rains: green grass everywhere
    summer: -94,    // Long dry season: straw and bark
    autumn: -53,    // Dry until the short rains in November
    winter: 90,     // Short rains, then a short dry spell
    foragingBonus: 10,  // +10 to +50 lb a month by foraging effort
  },

  agePhases: [
    { id: 'calf', label: 'Calf', minAge: 0, maxAge: 48 },
    // Juveniles are the ones lions take and droughts kill first
    { id: 'juvenile', label: 'Juvenile', minAge: 48, maxAge: 144, statModifiers: [{ stat: StatId.ADV, amount: 5 }, { stat: StatId.WIS, amount: -3 }, { stat: StatId.HEA, amount: -10 }] },
    { id: 'prime', label: 'Prime Adult', minAge: 144, maxAge: 540, statModifiers: [{ stat: StatId.HEA, amount: 4 }] },
    { id: 'elderly', label: 'Elder', minAge: 540, maxAge: 660, statModifiers: [{ stat: StatId.HEA, amount: -1 }, { stat: StatId.WIS, amount: 15 }] },
    // Worn molars: an old elephant can no longer chew enough, and droughts and
    // disease take the old first
    { id: 'aged', label: 'Old', minAge: 660, statModifiers: [{ stat: StatId.HEA, amount: -12 }, { stat: StatId.IMM, amount: 60 }, { stat: StatId.WIS, amount: 15 }] },
  ],

  reproduction: {
    type: 'iteroparous',
    // A stable population is one at carrying capacity, where cows conceive
    // first at ~13 and calve every 7-9 years (Laws; Moss). Bulls rarely sire
    // before their 20s (musth events start at 20).
    matingMinAge: 156,
    matingOnsetAge: 168,
    matingSeasons: 'any',
    matingSeasonResetMonth: 'January',
    // Once the last calf is weaned, ~4 years on average to the next conception:
    // with 22 months' gestation and 3 years' dependence, ~8-9 years between calves
    // (sooner after a calf dies)
    autoMatingProbability: 0.02,
    maleCompetition: {
      enabled: true,
      baseWinProb: 0.16,
      maxWinProb: 0.65,    // Prime musth bulls in peak condition dominate
      minWinProb: 0.01,    // Undersized/injured bulls almost never win
      heaFactor: 0.004,    // Health matters more: musth is physically demanding
      weightReferencePoint: 10000,  // Reference is prime adult male weight
      weightFactor: 0.00004, // +0.20 at 15000lbs, -0.20 at 5000lbs — size is decisive
      lowStressThreshold: 30,
      lowStressFactor: 0.002,
      injuryPenalty: 0.08,  // Injured bulls are at severe disadvantage
      parasitePenalty: 0.05, // Parasitized bulls lose condition
      lossInjuryChance: 0.35,
      lossInjuryId: 'tusk-wound',
      lossInjuryBodyParts: [
        'right shoulder',
        'left shoulder',
        'left flank',
        'right flank',
        'right tusk area',
      ],
      challengeFlag: 'attempted-musth-challenge',
      matedFlag: 'mated-this-season',
    },
    gestationTurns: 22,
    offspringCountFormula: {
      weightReference: 5000,
      weightDivisor: 5000,
      heaReference: 40,
      heaDivisor: 80,
      singleThreshold: 0.95,
      tripletThreshold: 0.999,
      maxOffspring: 2,
    },
    offspringLabel: 'calf',
    offspringLabelPlural: 'calves',
    offspringLabelSingle: 'a single calf',
    offspringLabelTwin: 'twin calves',
    offspringLabelTriple: 'twin calves',
    // Orphans weaned at 3 or older usually survive with the herd
    dependenceTurns: 36,
    maturationTurns: 120,
    // ~40% of calves reach 10 in a population at carrying capacity: ~80% live
    // through their first year (worse in droughts), ~85% of those to weaning at
    // 3, ~60% of those to 10. The mother's Wisdom adds ~0.007 a month after
    // weaning (most cows are in the 80s-90s).
    dependentSurvival: 0.993,
    offspringBaseSurvival: 0.986,
    offspringSurvivalWinterPenalty: 0,
    // Negative: Jun-Aug is the long dry season on this savanna, the hard time for calves
    offspringSurvivalSummerBonus: -0.004,
    // First-year calves (with their mother)
    offspringSurvivalYoungPenalty: 0.012,
    offspringSurvivalYoungThreshold: 12,
    offspringSurvivalMin: 0.95,
    offspringSurvivalMax: 0.999,
    offspringDeathCauses: [
      'Killed by lions',
      'Died of drought',
      'Succumbed to disease',
      'Lost to poachers',
    ],
    pregnantFlag: 'pregnant',
    dependentFlag: 'calves-dependent',
    independenceFlag: 'calves-just-independent',
  },

  templateVars: {
    speciesName: 'African Elephant',
    regionName: 'East African Savanna',
    maleNoun: 'bull',
    femaleNoun: 'cow',
    youngNoun: 'calf',
    youngNounPlural: 'calves',
    groupNoun: 'herd',
    habitat: 'savanna',
  },
};
