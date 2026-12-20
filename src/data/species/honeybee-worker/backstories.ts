import type { Backstory } from '../../../types/species';

export const HONEYBEE_WORKER_BACKSTORIES: Backstory[] = [
  {
    type: 'spring-brood',
    label: 'Spring Brood',
    description: 'You chewed out of your cell into a colony that is growing fast. The queen lays and lays, and every worker is needed. Nectar is flowing, pollen is everywhere, and the comb hums. Thousands of your sisters came out in the same few days you did.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'HEA', amount: 5 },
      { stat: 'WIS', amount: 3 },
    ],
  },
  {
    type: 'summer-brood',
    label: 'Summer Brood',
    description: 'You came out at the height of the warm season, into a colony packed with bodies. Bees born now work hard and die fast: the foragers before you wore their wings to ragged stubs. Flowers are everywhere, and so are the poisons, the predators and the heat.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'HOM', amount: 8 },
      { stat: 'ADV', amount: 5 },
      { stat: 'HEA', amount: -3 },
    ],
  },
  {
    type: 'winter-brood',
    label: 'Winter Brood',
    description: 'You came out as the days were cooling. Your body is not like your summer sisters\': it is packed with fat, built to last through the cold instead of burning out. The colony needs you in the winter cluster, shivering your flight muscles to keep the queen warm until the flowers come back.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'CLI', amount: 10 },
      { stat: 'HEA', amount: 5 },
      { stat: 'ADV', amount: -3 },
    ],
  },
];
