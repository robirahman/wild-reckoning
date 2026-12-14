import type { GameSlice, UISlice } from './types';
import { TUTORIAL_STEPS } from '../../data/tutorial';

export const createUISlice: GameSlice<UISlice> = (set, get) => ({
  phase: 'menu',
  showingResults: false,
  tutorialStep: null,
  ambientText: null,
  fastForward: false,
  turnResult: null,
  instinctNudges: [],
  highlightedStat: null,
  lastTimeSkip: null,

  toggleFastForward: () => set({ fastForward: !get().fastForward }),
  
  advanceTutorial: () => {
    const current = get().tutorialStep;
    if (current !== null) {
      // Finishing the last step marks the tutorial seen, like skipping it does
      if (current >= TUTORIAL_STEPS.length - 1) {
        localStorage.setItem('wild-reckoning-tutorial-seen', 'true');
        set({ tutorialStep: null });
      } else {
        set({ tutorialStep: current + 1 });
      }
    }
  },

  skipTutorial: () => {
    localStorage.setItem('wild-reckoning-tutorial-seen', 'true');
    set({ tutorialStep: null });
  },

  // Only clears the results screen. Starting the next turn (which advances
  // time) is the turn pipeline's job, so time can't advance twice.
  dismissResults: () => set({ showingResults: false, turnResult: null }),

  setTurnResult: (result) => set({ turnResult: result, showingResults: true }),
  setInstinctNudges: (nudges) => set({ instinctNudges: nudges }),
  setHighlightedStat: (statId) => set({ highlightedStat: statId }),

  returnToMenu: () => {
    // Note: deleteSaveGame is called in the main store or here if we import it
    set({ 
      phase: 'menu',
      turnResult: null,
      showingResults: false
    });
  },
});
