import type { Backstory } from '../../../types/species';

export const COMMON_OCTOPUS_BACKSTORIES: Backstory[] = [
  {
    type: 'reef-hatched',
    label: 'Reef-Hatched',
    description: 'You hatched from one of countless eggs hung in strings from the roof of a rocky den. Your mother guarded them the whole time without eating, blowing water over them until they hatched. She died as you came out. You drifted among the tiny floating things before you settled onto a rocky reef. You are healthy, curious, and on your own.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'HEA', amount: 8 },
      { stat: 'WIS', amount: 5 },
    ],
  },
  {
    type: 'tide-pool-survivor',
    label: 'Tide Pool Survivor',
    description: 'A storm surge swept you into a tide pool when you were barely a month old. For three days you survived in the shrinking water, hunting tiny shrimp and hiding from gulls under a rock ledge. When the next high tide reconnected you to the sea, you had already learned that survival means adapting to what the world gives you.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'TRA', amount: 10 },
      { stat: 'ADV', amount: 8 },
      { stat: 'HEA', amount: -3 },
    ],
  },
  {
    type: 'lab-escaped',
    label: 'Lab Escapee',
    description: 'Humans took you when you were small and kept you in a box of water with clear walls. They gave you closed things with food inside and twisting passages to find your way through, and you learned their faces, one from another. One night you pushed the lid off, crossed the dry floor, and squeezed down a pipe that tasted of the sea. You know strange things better than any octopus on the reef, but the sea has no walls.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'NOV', amount: 12 },
      { stat: 'WIS', amount: -5 },
      { stat: 'ADV', amount: 5 },
    ],
  },
];
