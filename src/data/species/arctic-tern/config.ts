import type { SpeciesConfig } from '../../../types/speciesConfig';
import { StatId } from '../../../types/stats';

export const ARCTIC_TERN_CONFIG: SpeciesConfig = {
  id: 'arctic-tern',
  name: 'Arctic Tern',
  scientificName: 'Sterna paradisaea',
  description:
    'A small seabird that undertakes the longest migration of any animal, pole to pole and back again, up to 44,000 miles per year. You live in perpetual summer, chasing the sun from Arctic breeding colonies to Antarctic pack ice and back. Your life is measured in ocean crossings, and your body is built for endurance: long, narrow wings, a forked tail for agile flight, and a fierce disposition that drives you to dive-bomb anything that threatens your nest. You may live thirty years, and in that time you will see more of the Earth than almost any other creature.',
  diet: 'carnivore',
  defaultRegion: 'arctic-breeding-colony',
  defaultRegionDisplayName: 'Arctic Breeding Colony',

  startingWeight: { male: 0.24, female: 0.22 },
  startingAge: {
    'colony-fledged': 3,
    'first-year-migrant': 12,
    'experienced-flyer': 24,
  },
  baseStats: {
    [StatId.IMM]: 50,
    [StatId.CLI]: 55,
    [StatId.HOM]: 40,
    [StatId.TRA]: 30,
    [StatId.ADV]: 35,
    [StatId.NOV]: 30,
    [StatId.WIS]: 40,
    [StatId.HEA]: 90,
    [StatId.STR]: 45,
  },

  weight: {
    starvationDeath: 0.12,
    starvationDebuff: 0.16,
    vulnerabilityThreshold: 0.18,
    minFloor: 0.08,
    debuffMaxPenalty: 20,
    maximumBiologicalWeight: 0.28,  // ~127 g, the top of the real adult range
  },

  // Adults die mostly of the sea and its hunters, about 12% a year (apparent
  // adult survival 0.883, Nunavut 2007-2016, Mallory et al. 2018 Polar Research;
  // 0.82-0.875 in older UK studies, >0.89 at three Gulf of Maine colonies,
  // Devlin et al. 2008). Few live long enough to age: senescence from 25,
  // and the oldest ringed terns reached their early-to-mid 30s.
  age: {
    oldAgeOnsetMonths: 300,
    oldAgeBaseChance: 0.002,
    oldAgeEscalation: 1.6,
    maxOldAgeChance: 0.80,
  },

  diseaseDeathChanceAtCritical: 0.0008, // Parasites cause chronic drain but very rarely kill

  predationVulnerability: {
    // A wound slows a tern; the lice and low-grade malaria nearly every tern
    // carries don't make it easier to catch
    injuryProbIncrease: 0.03,
    parasiteProbIncrease: 0,
    underweightFactor: 0.005,
    underweightThreshold: 0.18,
    // Death odds in the tern's events are the real odds. The cap sits above
    // 0.05, so the long-lived species' blanket survival check (which cut every
    // death to a fraction of its stated chance and flattened risky and careful
    // choices to the same number) doesn't apply.
    deathChanceMin: 0.001,
    deathChanceMax: 0.25,
  },

  thermalProfile: {
    type: 'endotherm',
    heatPenalty: 0.003,
    coldPenalty: 0.002,
    coldBenefit: 0,
  },

  hydration: {
    baseDehydrationRate: 0.8,
    heatMultiplier: 1.3,
    waterNodeRecovery: 40,
    passiveMoistureRecovery: 1,
    debuffThreshold: 50,
    movementPenaltyThreshold: 70,
    lethalThreshold: 92,
    heaPenalty: -7,
  },

  // Monthly drift in lb for a ~0.24 lb (~110 g) bird: a little lost on the
  // spring and autumn crossings, gained at the colony and on the Antarctic
  // summer krill. Gains taper toward the maximum; the events add the rest.
  seasonalWeight: {
    spring: -0.004,
    summer: 0.006,
    autumn: -0.002,
    winter: 0.012,
    foragingBonus: 0.002,
  },

  turnUnit: 'month',
  naturalHealingRate: 35,  // Must outpace 2 parasites at moderate (~15 HEA drain) + event damage
  attentionBudget: 18,
  // Busy and quiet months: the Arctic breeding season and the two migrations
  activityByMonth: { April: 'busy', June: 'busy', July: 'busy', September: 'busy' },

  weightUnit: 'g',
  weightDisplayMultiplier: 453.592,

  agePhases: [
    {
      id: 'chick',
      label: 'Chick',
      minAge: 0,
      maxAge: 3,
      statModifiers: [
        { stat: StatId.ADV, amount: 15 },
        { stat: StatId.NOV, amount: 10 },
      ],
    },
    {
      id: 'juvenile',
      label: 'Juvenile',
      minAge: 3,
      maxAge: 24,
      statModifiers: [
        { stat: StatId.ADV, amount: 5 },
        { stat: StatId.NOV, amount: 5 },
      ],
    },
    {
      id: 'adult',
      label: 'Adult',
      minAge: 24,
      maxAge: 240,
    },
    {
      id: 'elder',
      label: 'Elder',
      minAge: 240,
      statModifiers: [
        { stat: StatId.WIS, amount: 15 },
        { stat: StatId.HEA, amount: -10 },
        { stat: StatId.STR, amount: -8 },
      ],
    },
  ],

  migration: {
    winterRegionId: 'antarctic-pack-ice-edge',
    winterRegionName: 'Antarctic Pack Ice Edge',
    migrationFlag: 'will-migrate',
    migratedFlag: 'has-migrated',
    returnFlag: 'returned-from-migration',
    migrationSeason: 'autumn',
    returnSeason: 'spring',
  },

  reproduction: {
    type: 'iteroparous',
    matingMinAge: 36,  // Most terns first breed at 3-4 years
    matingOnsetAge: 36,
    matingSeasons: ['summer'],
    matingSeasonResetMonth: 'March',
    autoMatingProbability: 0,  // Reproduction handled by existing legacy events
    maleCompetition: {
      enabled: true,
      // Terns pair for the season and most males that display well get a mate;
      // the contest is the female's choice of the better provider
      baseWinProb: 0.80,
      maxWinProb: 0.95,
      minWinProb: 0.30,
      heaFactor: 0.003,
      weightReferencePoint: 0.24,
      weightFactor: 0.004,
      lowStressThreshold: 30,
      lowStressFactor: 0.002,
      injuryPenalty: 0.08,
      parasitePenalty: 0.01,  // Lice and low-grade malaria barely show
      lossInjuryChance: 0.15,
      lossInjuryId: 'wing-strain',
      lossInjuryBodyParts: ['left wing', 'right wing'],
      challengeFlag: 'aerial-display',
      matedFlag: 'mating-complete',
    },
    gestationTurns: 1,
    offspringCountFormula: {
      weightReference: 0.24,
      weightDivisor: 0.24,
      heaReference: 45,
      heaDivisor: 60,
      // Cumulative cut-offs: one chick below the first, two below the second,
      // else three. Most clutches are two eggs, some one, a few three.
      singleThreshold: 0.35,
      tripletThreshold: 0.92,
      maxOffspring: 3,
    },
    offspringLabel: 'chick',
    offspringLabelPlural: 'chicks',
    offspringLabelSingle: 'a chick',
    offspringLabelTwin: 'two chicks',
    offspringLabelTriple: 'three chicks',
    dependenceTurns: 3,
    maturationTurns: 36,  // Counted as an adult when it can breed
    // Eggs hatching under the incubating bird
    birthNarrative: 'Tapping under your belly, then the shell gives way. Wet down against your bare skin, a thin peeping, a beak gaping up at you.',
    // Monthly survival at the nest and in the weeks after fledging, while the
    // parents still feed it: skuas, gulls and foxes take chicks and storms
    // starve them, so about half of hatched chicks live to leave their parents
    dependentSurvival: 0.74,
    // Monthly survival of a fledgling on its own until it breeds at three:
    // about 30%, the same odds a fledgling player faces (30-40% of fledglings
    // recruit). With the nest losses ~15% of hatched chicks live to breed
    // (survival from just after hatching to one year was 0.12 in Iceland,
    // Petersen in Mallory et al. 2018), giving 0.5-0.8 fledglings per pair
    // per year
    offspringBaseSurvival: 0.968,
    offspringSurvivalWinterPenalty: 0.03,
    offspringSurvivalSummerBonus: 0.01,
    offspringSurvivalYoungPenalty: 0,
    offspringSurvivalYoungThreshold: 6,
    offspringSurvivalMin: 0.80,
    offspringSurvivalMax: 0.985,
    offspringDeathCauses: [
      'Taken by a great skua',
      'Starved during a storm',
      'Failed first migration, lost over open ocean',
      'Hypothermia during an early autumn gale',
      'Predated by a gull at the colony',
    ],
    pregnantFlag: 'eggs-incubating',
    dependentFlag: 'chicks-dependent',
    independenceFlag: 'chicks-fledged',
  },

  phases: [
    {
      id: 'breeding-colony',
      label: 'Breeding Colony',
      regionId: 'arctic-breeding-colony',
      description: 'The Arctic tundra colony where terns nest, mate, and raise chicks during the endless summer days.',
    },
    {
      id: 'southward-migration',
      label: 'Southward Migration',
      entryFlag: 'will-migrate',
      regionId: 'atlantic-flyway',
      description: 'The long flight south along the Atlantic coast, following the retreating sun toward Antarctica.',
    },
    {
      id: 'antarctic-feeding',
      label: 'Antarctic Feeding Grounds',
      entryFlag: 'has-migrated',
      regionId: 'antarctic-pack-ice-edge',
      description: 'The rich feeding grounds at the edge of Antarctic pack ice, where krill and fish swarm in summer abundance.',
    },
    {
      id: 'northward-return',
      label: 'Northward Return',
      entryFlag: 'returned-from-migration',
      regionId: 'atlantic-flyway',
      description: 'The return flight north, racing spring back to the Arctic breeding grounds.',
    },
  ],

  templateVars: {
    speciesName: 'Arctic Tern',
    regionName: 'Arctic Breeding Colony',
    maleNoun: 'male',
    femaleNoun: 'female',
    youngNoun: 'chick',
    youngNounPlural: 'chicks',
    groupNoun: 'colony',
    habitat: 'coastal tundra',
  },
};
