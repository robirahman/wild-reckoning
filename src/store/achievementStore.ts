import { create } from 'zustand';
import {
  migrateStoredProgress,
  speciesUnlockedByLife,
  type Progress,
  type StoredProgress,
} from '../data/speciesUnlocks';

const STORAGE_KEY = 'wild-reckoning-achievements';

/** What finishing one life unlocked, so the death screen can announce it */
export interface LifeUnlocks {
  /** Identifies the life (see lifeIdOf), so reporting the same death twice changes nothing */
  lifeId: string;
  speciesIds: string[];
}

interface AchievementState {
  unlockedIds: Set<string>;
  /** Species a game has been started with (the Biodiversity achievement, encyclopedia) */
  speciesPlayed: Set<string>;
  /** Species the player has completed at least one life as (species unlocks) */
  livesCompleted: Set<string>;
  /** Species the old milestone rules had unlocked, kept after the species tree replaced them */
  legacyUnlockedSpecies: Set<string>;
  /** The "All species" option */
  allSpeciesUnlocked: boolean;
  recentUnlock: string | null; // For toast display
  /** Not persisted: species unlocked by the most recently completed life */
  lastLifeUnlocks: LifeUnlocks | null;

  unlock: (id: string) => void;
  recordSpeciesPlayed: (speciesId: string) => void;
  recordLifeCompleted: (speciesId: string, lifeId: string) => void;
  dismissToast: () => void;
  setAllSpeciesUnlocked: (on: boolean) => void;
}

function loadFromStorage(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return migrateStoredProgress(raw ? (JSON.parse(raw) as StoredProgress) : null);
  } catch {
    return migrateStoredProgress(null);
  }
}

function saveToStorage(state: Pick<AchievementState,
  'unlockedIds' | 'speciesPlayed' | 'livesCompleted' | 'legacyUnlockedSpecies' | 'allSpeciesUnlocked'>) {
  try {
    const stored: StoredProgress = {
      unlockedIds: Array.from(state.unlockedIds),
      speciesPlayed: Array.from(state.speciesPlayed),
      livesCompleted: Array.from(state.livesCompleted),
      legacyUnlockedSpecies: Array.from(state.legacyUnlockedSpecies),
      allSpeciesUnlocked: state.allSpeciesUnlocked,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Silently fail
  }
}

const initial = loadFromStorage();

export const useAchievementStore = create<AchievementState>((set, get) => ({
  unlockedIds: new Set(initial.unlockedIds),
  speciesPlayed: new Set(initial.speciesPlayed),
  livesCompleted: new Set(initial.livesCompleted),
  legacyUnlockedSpecies: new Set(initial.legacyUnlockedSpecies),
  allSpeciesUnlocked: initial.allSpeciesUnlocked,
  recentUnlock: null,
  lastLifeUnlocks: null,

  unlock(id) {
    const state = get();
    if (state.unlockedIds.has(id)) return;
    const unlockedIds = new Set(state.unlockedIds);
    unlockedIds.add(id);
    saveToStorage({ ...state, unlockedIds });
    set({ unlockedIds, recentUnlock: id });
  },

  recordSpeciesPlayed(speciesId) {
    const state = get();
    if (state.speciesPlayed.has(speciesId)) return;
    const speciesPlayed = new Set(state.speciesPlayed);
    speciesPlayed.add(speciesId);
    saveToStorage({ ...state, speciesPlayed });
    set({ speciesPlayed });
  },

  recordLifeCompleted(speciesId, lifeId) {
    const state = get();
    if (state.lastLifeUnlocks?.lifeId === lifeId) return;
    const speciesIds = speciesUnlockedByLife(speciesId, state);
    const livesCompleted = new Set(state.livesCompleted);
    livesCompleted.add(speciesId);
    saveToStorage({ ...state, livesCompleted });
    set({ livesCompleted, lastLifeUnlocks: { lifeId, speciesIds } });
  },

  dismissToast() {
    set({ recentUnlock: null });
  },

  setAllSpeciesUnlocked(on) {
    const state = get();
    saveToStorage({ ...state, allSpeciesUnlocked: on });
    set({ allSpeciesUnlocked: on });
  },
}));
