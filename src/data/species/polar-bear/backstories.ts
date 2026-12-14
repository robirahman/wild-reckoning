import type { Backstory } from '../../../types/species';

export const POLAR_BEAR_BACKSTORIES: Backstory[] = [
  {
    type: 'wild-born',
    label: 'Wild-Born Sub-Adult',
    description:
      'Your mother taught you everything: how to wait motionless at a breathing hole, how to read the wind for seal scent, how to test ice with a careful forepaw before trusting your weight to it. Then she drove you off with snarls and cuffs, ready to mate again. You are alone on the sea ice now, and you will need every one of those lessons.',
    monthsSinceEvent: 6,
    statAdjustments: [
      { stat: 'WIS', amount: 5 },
      { stat: 'NOV', amount: -5 },
    ],
  },
  {
    type: 'orphaned-cub',
    label: 'Orphaned Cub',
    description:
      'Your mother broke through thin ice crossing open water between floes. You watched her claws scrape at the crumbling edge until the dark water took her. You were still small. Since then you have lived on scraps: a frozen fish, kelp torn from the shore, rubbish from a far-off camp that smelled of smoke and humans. You are thin and quick to startle, and you do not give up.',
    monthsSinceEvent: 6,
    statAdjustments: [
      { stat: 'TRA', amount: 12 },
      { stat: 'NOV', amount: 15 },
      { stat: 'WIS', amount: -8 },
    ],
  },
  {
    type: 'satellite-tagged',
    label: 'Satellite-Tagged',
    description:
      'A roaring, thudding thing hung over you in the open, then a sting, then nothing. You woke heavy and stupid with something hard and tight around your neck, and days passed before your legs felt like yours again. It is still there. It rubs when the wind is sharp, and it does not come off. You are grown and strong, and the ice is forming.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'ADV', amount: 5 },
      { stat: 'HOM', amount: 5 },
    ],
  },
];
