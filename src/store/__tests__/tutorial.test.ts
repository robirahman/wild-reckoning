import { describe, it, expect, beforeEach } from 'vitest';
import { installLocalStorage } from '../../test-utils/localStorage';
import { createGameStore } from '../gameStore';
import { TUTORIAL_STEPS } from '../../data/tutorial';

const SEEN_KEY = 'wild-reckoning-tutorial-seen';

describe('tutorial', () => {
  beforeEach(installLocalStorage);

  it('finishing the last step closes the tutorial and remembers it was seen', () => {
    const store = createGameStore();
    store.setState({ tutorialStep: 0 });
    for (let i = 0; i < TUTORIAL_STEPS.length - 1; i++) {
      store.getState().advanceTutorial();
      expect(store.getState().tutorialStep).toBe(i + 1);
    }
    expect(localStorage.getItem(SEEN_KEY)).toBeNull();
    store.getState().advanceTutorial();
    expect(store.getState().tutorialStep).toBeNull();
    expect(localStorage.getItem(SEEN_KEY)).toBe('true');
  });

  it('skipping also remembers it was seen', () => {
    const store = createGameStore();
    store.setState({ tutorialStep: 1 });
    store.getState().skipTutorial();
    expect(store.getState().tutorialStep).toBeNull();
    expect(localStorage.getItem(SEEN_KEY)).toBe('true');
  });
});
