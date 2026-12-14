import type { ParasiteDefinition } from '../../../types/health';
import { StatId } from '../../../types/stats';
import { parasiteDefinitions as sharedParasites } from '../../parasites/index';

const deerParasites: Record<string, ParasiteDefinition> = {
  'chronic-wasting-disease': {
    id: 'chronic-wasting-disease',
    name: 'Chronic Wasting Disease',
    scientificName: 'CWD prion (PrPSc)',
    description:
      'A transmissible spongiform encephalopathy caused by misfolded prion proteins that progressively destroy brain tissue. Always fatal. Spread through direct contact or contaminated soil.',
    transmissionMethod: 'Contact with infected deer or contaminated environment',
    affectedSpecies: ['white-tailed-deer'],
    stages: [
      {
        severity: 'minor',
        description:
          'Subclinical infection, prions replicating but no outward signs.',
        statEffects: [
          { stat: StatId.IMM, amount: 5 },
        ],
        secondaryEffects: [],
        turnDuration: { min: 8, max: 20 },
        progressionChance: 0.15,
        remissionChance: 0,
      },
      {
        severity: 'moderate',
        description:
          'Subtle weight loss and behavioral changes. Occasional stumbling.',
        statEffects: [
          { stat: StatId.HEA, amount: -8 },
          { stat: StatId.IMM, amount: 12 },
          { stat: StatId.WIS, amount: -5 },
        ],
        secondaryEffects: ['behavioral changes'],
        turnDuration: { min: 6, max: 14 },
        progressionChance: 0.20,
        remissionChance: 0,
      },
      {
        severity: 'severe',
        description:
          'Dramatic weight loss, drooling, head tremors, loss of coordination.',
        statEffects: [
          { stat: StatId.HEA, amount: -18 },
          { stat: StatId.IMM, amount: 20 },
          { stat: StatId.WIS, amount: -12 },
          { stat: StatId.ADV, amount: 10 },
        ],
        secondaryEffects: ['severe neurological impairment', 'high predation vulnerability'],
        turnDuration: { min: 4, max: 10 },
        progressionChance: 0.25,
        remissionChance: 0,
      },
      {
        severity: 'critical',
        description:
          'Emaciation, inability to stand, vacant stare.',
        statEffects: [
          { stat: StatId.HEA, amount: -30 },
          { stat: StatId.IMM, amount: 30 },
          { stat: StatId.WIS, amount: -20 },
          { stat: StatId.ADV, amount: 15 },
        ],
        secondaryEffects: ['organ failure imminent', 'complete neurological collapse'],
        turnDuration: { min: 2, max: 6 },
        progressionChance: 0,
        remissionChance: 0,
      },
    ],
  },

  'deer-tick': {
    id: 'deer-tick',
    // Ticks wear deer down but don't kill them outright
    deathChanceAtCritical: 0,
    name: 'Deer Tick',
    scientificName: 'Ixodes scapularis',
    description:
      'The black-legged tick, commonly called the deer tick, is a three-host tick that feeds on white-tailed deer as its preferred adult host. Its bite is nearly painless, but the pathogens it carries, including Borrelia burgdorferi (Lyme disease), Anaplasma phagocytophilum, and Babesia microti, can cause debilitating systemic illness. Heavy infestations weaken the host through chronic blood loss and immune suppression.',
    transmissionMethod: 'Contact with questing ticks on vegetation during warm months',
    affectedSpecies: ['white-tailed-deer'],
    stages: [
      {
        severity: 'minor',
        description:
          'A few ticks embedded in thin-skinned areas behind the ears and between the legs. Mild irritation.',
        statEffects: [
          { stat: StatId.IMM, amount: 3 },
          { stat: StatId.HOM, amount: 2 },
        ],
        secondaryEffects: [],
        turnDuration: { min: 3, max: 7 },
        progressionChance: 0.18,
        remissionChance: 0.30,
      },
      {
        severity: 'moderate',
        description:
          'Dozens of engorged ticks feeding simultaneously. Chronic blood loss and early signs of tick-borne illness: lethargy, joint stiffness, mild fever.',
        statEffects: [
          { stat: StatId.HEA, amount: -2 },
          { stat: StatId.IMM, amount: 8 },
          { stat: StatId.HOM, amount: 6 },
          { stat: StatId.ADV, amount: 3 },
        ],
        secondaryEffects: ['joint stiffness', 'mild anemia'],
        turnDuration: { min: 4, max: 10 },
        progressionChance: 0.12,
        remissionChance: 0.20,
      },
      {
        severity: 'severe',
        description:
          'Massive tick burden. Hundreds feeding at once on the ears, neck and belly: steady blood loss, raw skin from scratching, no rest from the itch. (Deer feed ticks but do not get Lyme disease.)',
        statEffects: [
          { stat: StatId.HEA, amount: -3 },
          { stat: StatId.IMM, amount: 16 },
          { stat: StatId.HOM, amount: 12 },
          { stat: StatId.ADV, amount: 8 },
          { stat: StatId.WIS, amount: -4 },
        ],
        secondaryEffects: ['severe anemia', 'Lyme arthritis', 'neurological impairment'],
        turnDuration: { min: 3, max: 8 },
        // Real: deer tolerate heavy tick loads better than moose. Most survive.
        progressionChance: 0,
        remissionChance: 0.15,
      },
    ],
  },

  'winter-tick': {
    id: 'winter-tick',
    // Ticks wear deer down but don't kill them outright
    deathChanceAtCritical: 0,
    name: 'Winter Tick',
    scientificName: 'Dermacentor albipictus',
    description:
      'A one-host tick that infests deer primarily in late autumn through spring. Massive infestations can cause anemia, hair loss, and death in severe cases. The deer self-grooms compulsively, creating "ghost moose" appearance patches of bare skin.',
    transmissionMethod: 'Walking through vegetation hosting questing tick larvae in autumn',
    affectedSpecies: ['white-tailed-deer'],
    stages: [
      {
        severity: 'minor',
        description:
          'Small number of ticks feeding, occasional itching.',
        statEffects: [
          { stat: StatId.IMM, amount: 4 },
          { stat: StatId.HOM, amount: 3 },
        ],
        secondaryEffects: [],
        turnDuration: { min: 3, max: 8 },
        progressionChance: 0.20,
        remissionChance: 0.25,
      },
      {
        severity: 'moderate',
        description:
          'Heavy tick load causing significant blood loss and hair loss from grooming.',
        statEffects: [
          { stat: StatId.HEA, amount: -4 },
          { stat: StatId.IMM, amount: 10 },
          { stat: StatId.HOM, amount: 8 },
          { stat: StatId.ADV, amount: 4 },
        ],
        secondaryEffects: ['hair loss from excessive grooming', 'minor anemia'],
        turnDuration: { min: 4, max: 10 },
        progressionChance: 0.12,
        remissionChance: 0.15,
      },
      {
        severity: 'severe',
        description:
          'Massive infestation, severe anemia, large patches of bare skin.',
        statEffects: [
          { stat: StatId.HEA, amount: -5 },
          { stat: StatId.IMM, amount: 18 },
          { stat: StatId.HOM, amount: 15 },
          { stat: StatId.ADV, amount: 10 },
          { stat: StatId.CLI, amount: 8 },
        ],
        secondaryEffects: ['severe anemia', 'hypothermia risk from hair loss', 'high predation vulnerability'],
        turnDuration: { min: 3, max: 8 },
        progressionChance: 0,
        remissionChance: 0.08,
      },
    ],
  },

  'epizootic-hemorrhagic-disease': {
    id: 'epizootic-hemorrhagic-disease',
    name: 'Epizootic Hemorrhagic Disease',
    scientificName: 'Orbivirus (EHDV)',
    description:
      'A viral hemorrhagic disease transmitted by biting midges (Culicoides). Causes fever, tissue swelling, and hemorrhaging. Outbreaks occur in late summer and autumn when midge populations peak. Can kill quickly or resolve within weeks. Outcome is unpredictable.',
    transmissionMethod: 'Bite from infected Culicoides midges during warm months',
    affectedSpecies: ['white-tailed-deer'],
    stages: [
      {
        severity: 'minor',
        description:
          'Fever and mild lethargy. You move slowly and your appetite has dropped. The virus is multiplying in your blood.',
        statEffects: [
          { stat: StatId.IMM, amount: 10 },
          { stat: StatId.HEA, amount: -5 },
        ],
        secondaryEffects: [],
        turnDuration: { min: 2, max: 5 },
        progressionChance: 0.25,
        remissionChance: 0.20,
      },
      {
        severity: 'moderate',
        description:
          'Hemorrhaging has begun. Your mouth and hooves are swollen and bloody. You stand in water to cool the fever, unable to flee if a predator appears.',
        statEffects: [
          { stat: StatId.HEA, amount: -15 },
          { stat: StatId.IMM, amount: 18 },
          { stat: StatId.ADV, amount: 10 },
        ],
        secondaryEffects: ['hemorrhaging', 'high predation vulnerability'],
        turnDuration: { min: 2, max: 5 },
        progressionChance: 0.20,
        remissionChance: 0.15,
      },
      {
        severity: 'severe',
        description:
          'Massive internal hemorrhaging and organ failure. You are found dead or dying near water, the classic presentation of EHD. The body temperature is so high the meat will spoil within hours.',
        statEffects: [
          { stat: StatId.HEA, amount: -28 },
          { stat: StatId.IMM, amount: 25 },
          { stat: StatId.ADV, amount: 15 },
        ],
        secondaryEffects: ['organ failure imminent', 'rapid death likely'],
        turnDuration: { min: 1, max: 3 },
        progressionChance: 0,
        remissionChance: 0.05,
      },
    ],
  },
};

export const WHITE_TAILED_DEER_PARASITES: Record<string, ParasiteDefinition> = {
  ...sharedParasites,
  ...deerParasites,
};
