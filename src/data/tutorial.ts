/** The first-game walkthrough. Each step describes the screen as it is laid out. */
export interface TutorialStep {
  title: string;
  description: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome to Wild Reckoning',
    description:
      'You are an animal trying to survive in the wild. Each turn, things happen to you: some you simply live ' +
      'through, others ask you to decide. Your choices shape your body, your health, and whether you live ' +
      'long enough to raise young.',
  },
  {
    title: 'Events & Choices',
    description:
      'Events appear one at a time in the left column (at the top of the page on a phone). Read each one, ' +
      'then press Continue for the next, or pick a choice when it asks for one. When every event is answered, ' +
      'press Next Turn to see what happened.',
  },
  {
    title: 'Your Condition',
    description:
      'The right column (below the events on a phone) shows where you are under Surroundings, then four ' +
      'gauges: Body condition, Health, Stress and Experience. Longer bars mean more. Hover over or tab to a ' +
      'gauge to see what it does in play. "Show stat breakdown" opens all nine stats with their trend ' +
      'arrows, and any parasites or injuries are listed below them.',
  },
  {
    title: 'Behavioral Settings',
    description:
      'The bar at the bottom sets how you behave: foraging, belligerence, mating, caution, exploration and ' +
      'sociability. Click one to choose a level from 1 to 5, within your budget of points. Settings change ' +
      'which events you meet and how much stress and energy each turn costs you.',
  },
];
