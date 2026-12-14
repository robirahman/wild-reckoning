import type { SpeciesConfig } from '../../../types/speciesConfig';
import { StatId } from '../../../types/stats';

export const FIG_WASP_CONFIG: SpeciesConfig = {
  id: 'fig-wasp',
  name: 'Fig Pollinator Wasp',
  scientificName: 'Pegoscapus mexicanus',
  description:
    'A creature so small it is invisible to most of the world, performing an obligate mutualism 80 million years old. Without you, the strangler fig cannot reproduce. Without the fig, you cannot exist. Your entire adult life lasts less than 48 hours. In that time, you must find a fig, enter it, pollinate it, lay your eggs, and die. You are not just an insect. You are a key that fits exactly one lock in the living world.',
  diet: 'herbivore',
  // No massType: the 'micro' class adds a fixed 0.000001 lb per turn of node,
  // weather and cover effects, 25 times this wasp's whole body. Without it the
  // engine scales those effects to body weight, as for the other small species,
  // and modify_weight amounts in events.ts are percentages of current weight.
  defaultRegion: 'florida-fig-hammock',
  defaultRegionDisplayName: 'Florida Tropical Hammock',

  startingWeight: { male: 0.000000030, female: 0.000000040 },
  startingAge: {
    // Adults emerge fully formed; start at adult age phase
    'healthy-fig': 1,
    'stressed-fig': 1,
    'crowded-gall': 1,
  },
  baseStats: {
    [StatId.IMM]: 30,
    [StatId.CLI]: 55,
    [StatId.HOM]: 25,
    [StatId.TRA]: 20,
    [StatId.ADV]: 30,
    [StatId.NOV]: 35,
    [StatId.WIS]: 15,
    [StatId.HEA]: 35,  // Adults have ~48 hours of energy
    [StatId.STR]: 30,
  },

  weight: {
    starvationDeath: 0.000000008,
    starvationDebuff: 0.000000015,
    vulnerabilityThreshold: 0.000000020,
    minFloor: 0.000000005,
    debuffMaxPenalty: 25,
    maximumBiologicalWeight: 0.0000001,
  },

  age: {
    oldAgeOnsetMonths: 1.1, // About 3 days after becoming adult (1.0)
    oldAgeBaseChance: 0.35,
    oldAgeEscalation: 5.0,
    maxOldAgeChance: 0.99,
  },

  diseaseDeathChanceAtCritical: 0.20,
  naturalHealingRate: 5,

  predationVulnerability: {
    injuryProbIncrease: 0.12,
    parasiteProbIncrease: 0.08,
    underweightFactor: 0.015,
    underweightThreshold: 0.000000020,
    deathChanceMin: 0.03,
    deathChanceMax: 0.92,
  },

  seasonalWeight: {
    // Adults don't eat; they burn finite larval fat reserves each turn (6 hours).
    // Starting weight ~0.000000040, starvation at 0.000000008: about 12 turns
    // (3 days) at rest. Searching flights, wind and detours cost more (events).
    spring: -0.0000000025,
    summer: -0.0000000025,
    autumn: -0.0000000025,
    winter: -0.000000003,
    foragingBonus: 0,
  },

  agePhases: [
    {
      id: 'gall-larva',
      label: 'Gall Larva',
      minAge: 0,
      maxAge: 0.75,
    },
    {
      id: 'pupa',
      label: 'Pupa',
      minAge: 0.75,
      maxAge: 1.0,
      statModifiers: [
        { stat: StatId.ADV, amount: 15 },
        { stat: StatId.NOV, amount: 10 },
      ],
    },
    {
      // Adult wasps have ~48 hours of energy. Massive HEA drain represents
      // the ticking clock of finite fat reserves and irreversible senescence.
      id: 'adult-in-fig',
      label: 'Adult (Inside Fig)',
      minAge: 1.0,
      maxAge: 1.05,
      statModifiers: [
        { stat: StatId.HEA, amount: -10 },
      ],
    },
    {
      id: 'free-flying-adult',
      label: 'Free-Flying Adult',
      minAge: 1.05,
      statModifiers: [
        { stat: StatId.HOM, amount: 10 },
        { stat: StatId.CLI, amount: 5 },
        { stat: StatId.HEA, amount: -12 },
      ],
    },
  ],

  reproduction: {
    type: 'semelparous',
    spawningMinAge: 1.0, // Adult
    // Figs fruit all year, but eggs are only laid inside a receptive fig
    // (the egg-laying event) or credited when a male's mates leave the natal
    // fig. No season allows the engine's random spawn, which would otherwise
    // fire inside the natal gall from the first turn.
    spawningSeasons: [],
    baseEggCount: 300,
    eggCountHeaFactor: 2,
    eggCountWeightFactor: 5000000000,
    eggSurvivalBase: 0.003,  // ~2 survivors from ~570 eggs
    eggSurvivalWisFactor: 0.00005,
    spawningMigrationFlag: 'entered-new-fig',
    spawningGroundsFlag: 'pollinating-fig',
    spawningCompleteFlag: 'eggs-laid',
    maleCompetition: {
      enabled: true,
      baseWinProb: 0.35,
      maxWinProb: 0.65,
      minWinProb: 0.10,
      heaFactor: 0.004,
      weightReferencePoint: 0.000000030,
      weightFactor: 0.008,
      lowStressThreshold: 35,
      lowStressFactor: 0.003,
      injuryPenalty: 0.10,
      parasitePenalty: 0.06,
      lossInjuryChance: 0.35,
      lossInjuryId: 'mandible-damage',
      lossInjuryBodyParts: ['left mandible', 'right mandible'],
      challengeFlag: 'fig-combat-attempted',
      matedFlag: 'mated-in-fig',
    },
  },

  phases: [
    { id: 'natal-fig', label: 'Natal Fig', regionId: 'florida-fig-hammock', description: 'Developing inside a gall in your natal fig syconium' },
    { id: 'emergence', label: 'Emergence Inside Fig', entryFlag: 'emerged-from-gall', regionId: 'florida-fig-hammock', description: 'Adult life inside the fig: mating, tunnel-chewing, pollen collection' },
    { id: 'dispersal-flight', label: 'Dispersal Flight', entryFlag: 'exited-fig', regionId: 'florida-fig-hammock', description: 'Free flight searching for a new receptive fig' },
    { id: 'new-fig', label: 'Inside New Fig', entryFlag: 'entered-new-fig', regionId: 'florida-fig-hammock', description: 'Pollinating and ovipositing inside a new fig' },
  ],

  lineageMode: true,

  turnUnit: 'day',
  attentionBudget: 12,

  weightUnit: 'μg',
  weightDisplayMultiplier: 453592000,

  actions: {
    overrides: {
      explore: {
        label: 'Search for Fig',
        description: 'Fly in search of a receptive fig syconium.',
        narrative: 'You emerge from the fig and take flight, your tiny wings beating furiously as you track the chemical signals of a receptive fig.',
        weightGain: 0.000000001,
      },
      rest: {
        narrative: 'You conserve your limited energy within the humid protection of the fig.',
      }
    }
  },

  templateVars: {
    speciesName: 'Fig Wasp',
    regionName: 'Florida Tropical Hammock',
    maleNoun: 'male',
    femaleNoun: 'female',
    youngNoun: 'larva',
    youngNounPlural: 'larvae',
    groupNoun: 'brood',
    habitat: 'fig syconium',
  },
};
