import type { Backstory } from '../../../types/species';

export const MONARCH_BUTTERFLY_BACKSTORIES: Backstory[] = [
  {
    type: 'wild-hatched',
    label: 'Wild-Hatched',
    description: 'Your mother laid you as a single pale egg under a milkweed leaf in a sunny meadow. You hatched into green, a tiny caterpillar alone on your leaf. The milkweed is everything: food, shelter, and the bitterness that will one day keep you from being eaten.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'WIS', amount: 5 },
      { stat: 'HEA', amount: 5 },
    ],
  },
  {
    type: 'lab-hatched',
    label: 'Raised in a Butterfly House',
    description: 'You grew in a warm box where the air never moved, on fresh milkweed brought by gloved hands. When you came out of your chrysalis, fingers pressed something small and flat onto your wing, and then you were let out among flowers. The world outside is huge, windy and changeable, nothing like the warm box.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'NOV', amount: 20 },
      { stat: 'TRA', amount: 8 },
      { stat: 'WIS', amount: -8 },
      { stat: 'IMM', amount: -8 },
    ],
  },
  {
    type: 'generation-4',
    label: 'The Migratory Generation',
    description: 'The days are getting shorter, and your body has answered. Those before you mated within days of their wings drying; that urge has not come to you, and your body stores fat instead. Something in you has turned toward the side of the sky where the sun sits low, and it will not turn back. You will live long and fly far, to trees you have never seen that pull at you anyway.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'WIS', amount: 10 },
      { stat: 'HEA', amount: 8 },
      { stat: 'ADV', amount: 5 },
    ],
  },
];
