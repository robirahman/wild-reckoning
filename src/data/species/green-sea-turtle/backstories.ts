import type { Backstory } from '../../../types/species';

export const GREEN_SEA_TURTLE_BACKSTORIES: Backstory[] = [
  {
    type: 'open-ocean-survivor',
    label: 'Open Ocean Survivor',
    description:
      'You spent your first fifteen years in the open ocean, drifting with Sargassum mats and feeding on whatever the currents brought you. Most of your siblings were eaten within hours of hatching. You survived the gauntlet of frigatebirds, the open water predators, and the years of solitary wandering through featureless blue. Now you have returned to the coastal shallows, a sub-adult grazing on seagrass meadows for the first time. The reef is a revelation after years of nothing but open water.',
    monthsSinceEvent: 12,
    statAdjustments: [
      { stat: 'WIS', amount: 5 },
      { stat: 'HEA', amount: 5 },
    ],
  },
  {
    type: 'rescued-from-net',
    label: 'Rescued from Net',
    description:
      'A drifting tangle of net caught you once. Its thin lines cut into your left front flipper and tightened around your neck the harder you fought, until you hung at the surface, too spent to dive. Hands cut you loose and kept you out of the sea a long time, then let you go with a notch cut into the edge of your shell. The scars on your flipper still show, and you flinch from anything that drifts like line.',
    monthsSinceEvent: 6,
    statAdjustments: [
      { stat: 'TRA', amount: 10 },
      { stat: 'ADV', amount: 8 },
      { stat: 'NOV', amount: 5 },
    ],
  },
  {
    type: 'satellite-tracked',
    label: 'Satellite Tracked',
    description:
      'Hands hauled you out of the water once and fixed something hard to your shell. It is still there, a lump that catches the water and drags when you swim, and you have learned to swim around it. Since then, slow quiet boats have come close more than once, and gone away again.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'WIS', amount: 8 },
      { stat: 'HOM', amount: 3 },
    ],
  },
];
