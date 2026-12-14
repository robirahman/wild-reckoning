import type { Backstory } from '../../../types/species';

export const ARCTIC_TERN_BACKSTORIES: Backstory[] = [
  {
    type: 'colony-fledged',
    label: 'Colony Fledged',
    description: 'You fledged from a big, loud colony on a rocky shore. Your parents took turns, one on the nest and one out fishing, and whenever a skua came over, the whole colony rose screaming and drove it off. You are strong and well fed. Soon a pull will start in you, out over open water, and it will not let up.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'HEA', amount: 8 },
      { stat: 'WIS', amount: 5 },
    ],
  },
  {
    type: 'first-year-migrant',
    label: 'First-Year Migrant',
    description: 'You have made the long flight once already: days and nights over open water with no land in sight, fish wherever you could find them. You reached the ice at the far end thin and spent, and lived. On the way you learned to read the wind, to find fish in open sea, and to ride out storms that drown weaker birds.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'TRA', amount: 8 },
      { stat: 'ADV', amount: 6 },
      { stat: 'HEA', amount: -3 },
    ],
  },
  {
    type: 'experienced-flyer',
    label: 'Experienced Flyer',
    description: 'You have flown the long route between the two ice edges twice now. You know which winds to ride, which currents hold fish, which shores are safe to rest on. Your feathers are sleek and your flight is sure. This season you will claim a nest site and find a mate.',
    monthsSinceEvent: 0,
    statAdjustments: [
      { stat: 'WIS', amount: 10 },
      { stat: 'CLI', amount: 5 },
      { stat: 'ADV', amount: -3 },
    ],
  },
];
