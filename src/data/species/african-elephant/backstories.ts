import type { Backstory } from '../../../types/species';

export const AFRICAN_ELEPHANT_BACKSTORIES: Backstory[] = [
  {
    type: 'orphaned-by-poachers',
    label: 'Orphaned by Poachers',
    description:
      'You were still small, still drinking from her, when the cracks came and your mother went down and did not get up. Humans took you after that. Milk came from their hands, and other calves with no mothers slept pressed against you. Now they have let you go. The open ground is wide and loud, and no one here knows you.',
    monthsSinceEvent: 24,
    statAdjustments: [
      { stat: 'TRA', amount: 10 },
      { stat: 'NOV', amount: 15 },
      { stat: 'WIS', amount: -10 },
    ],
  },
  {
    type: 'wild-born',
    label: 'Wild-Born Matriarchal',
    description:
      'You were born into a strong matriarchal herd led by an experienced grandmother. She taught you which waterholes are safe in the dry season, where the best browse grows after the rains, and how to read the intentions of lions at a distance. You carry her wisdom in your bones.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'WIS', amount: 10 },
      { stat: 'HEA', amount: 5 },
      { stat: 'TRA', amount: 5 },
    ],
  },
  {
    type: 'translocated',
    label: 'Translocated',
    description:
      'Where you lived before, humans shouted and banged metal and threw fire at the edges of their crops, night after night. Then a roaring thing over your head, a sting, a heavy sleep. You woke on ground you had never smelled. You are alive, but nothing here is known: not the water, not the paths, not the herds.',
    monthsSinceEvent: 6,
    statAdjustments: [
      { stat: 'ADV', amount: 10 },
      { stat: 'TRA', amount: 10 },
      { stat: 'NOV', amount: 10 },
      { stat: 'HEA', amount: -5 },
    ],
  },
];
