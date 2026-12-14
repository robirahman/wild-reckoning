import type { Backstory } from '../../../types/species';

export const GRAY_WOLF_BACKSTORIES: Backstory[] = [
  {
    type: 'pack-raised',
    label: 'Pack-Raised',
    description: 'Born into a stable pack, now a young adult preparing to find your place in the hierarchy. You have watched the alpha pair hunt, discipline, and lead, and carry their lessons in your bones.',
    monthsSinceEvent: 6,
    statAdjustments: [
      { stat: 'WIS', amount: 5 },
      { stat: 'TRA', amount: -5 },
    ],
  },
  {
    type: 'lone-wolf',
    label: 'Lone Wolf',
    description: 'Dispersed from your natal pack a year ago. Surviving alone, searching for territory and a mate. Every hunt is a gamble without packmates, every night a vigil without sentries.',
    monthsSinceEvent: 12,
    statAdjustments: [
      { stat: 'ADV', amount: 10 },
      { stat: 'NOV', amount: 10 },
      { stat: 'WIS', amount: -5 },
    ],
  },
  {
    type: 'rescued-pup',
    label: 'Rescued Pup',
    description: 'The cracks came from the air, and the pack went down one after another, near the cattle smell. Humans raised you after that, in a pen, on meat from their hands. Now they have let you out on ground you do not know: no pack, no territory, and no mother\'s teaching in your body.',
    monthsSinceEvent: 2,
    statAdjustments: [
      { stat: 'NOV', amount: 15 },
      { stat: 'TRA', amount: 10 },
      { stat: 'WIS', amount: -10 },
      { stat: 'IMM', amount: -5 },
    ],
  },
];
