import type { Backstory } from '../../../types/species';

export const CHINOOK_SALMON_BACKSTORIES: Backstory[] = [
  {
    type: 'hatchery-raised',
    label: 'Hatchery-Raised',
    description: 'You hatched in a hard, straight-walled channel where food fell from above at the same times every day. Then you were poured into a river with thousands of others just like you. The sea was a shock: vast, cold, no walls anywhere. A small fin on your back is gone, cut away before you can remember.',
    monthsSinceEvent: 6,
    statAdjustments: [
      { stat: 'NOV', amount: 15 },
      { stat: 'WIS', amount: -10 },
      { stat: 'HEA', amount: 5 },
    ],
  },
  {
    type: 'wild-spawned',
    label: 'Wild-Spawned',
    description: 'You hatched in the gravel of a cold mountain stream, one of thousands of eggs your mother buried before she died. You survived the alevin stage, emerged as a fry, and fought your way downstream to the ocean. Everything you know, you learned the hard way.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'WIS', amount: 10 },
      { stat: 'ADV', amount: 10 },
    ],
  },
  {
    type: 'transplanted-stock',
    label: 'Transplanted Stock',
    description: 'You were scooped out of your river while still small and carried, sloshing in a dark tank, to other water. This water tastes wrong. Nothing in it smells of where you came from. But you are alive, and the sea is the same sea.',
    monthsSinceEvent: 3,
    statAdjustments: [
      { stat: 'TRA', amount: 10 },
      { stat: 'NOV', amount: 10 },
      { stat: 'HEA', amount: -5 },
    ],
  },
];
