import type { Backstory } from '../../../types/species';

export const POISON_DART_FROG_BACKSTORIES: Backstory[] = [
  {
    type: 'bromeliad-raised',
    label: 'Bromeliad-Raised',
    description: 'You grew up in a healthy bromeliad pool high in the canopy, fed unfertilized eggs by an attentive mother who visited every few days without fail. The pool was clean, the water warm, and no predatory insects shared your tiny world. You metamorphosed strong and well-nourished, dropping to the forest floor with a full belly and healthy skin. You have never known scarcity.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'HEA', amount: 8 },
      { stat: 'WIS', amount: 5 },
    ],
  },
  {
    type: 'forest-floor-hatched',
    label: 'Forest Floor Hatched',
    description: 'Your eggs were laid on a leaf on the forest floor. When you hatched, your father carried you on his back up a tree trunk and deposited you in a small bromeliad pool. But the pool was shared with another tadpole, and food was scarce. You survived by being aggressive and adaptable, but you emerged from metamorphosis smaller and hungrier than most.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'ADV', amount: 8 },
      { stat: 'TRA', amount: 6 },
      { stat: 'HEA', amount: -5 },
    ],
  },
  {
    type: 'captive-bred',
    label: 'Captive-Bred',
    description: 'You grew up behind clear walls under a light that never moved, eating tiny flies coated in chalky dust. You never tasted the sour little ants that wild frogs eat. Then hands set you down in the forest. Your skin carries no bitterness, and the things that eat frogs can taste it. New things do not frighten you, but the forest is nothing like the box.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'NOV', amount: 10 },
      { stat: 'IMM', amount: -8 },
      { stat: 'WIS', amount: 5 },
    ],
  },
];
