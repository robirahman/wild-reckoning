import type { GameState } from '../store/gameStore';
import { useAchievementStore } from '../store/achievementStore';

/** One life: species, game seed and generation (a lineage species lives several lives in one game) */
export function lifeIdOf(speciesId: string, seed: number, generation: number): string {
  return `${speciesId}:${seed}:${generation}`;
}

/**
 * Record a completed life once the animal has died, or its lineage has moved
 * on to the next generation. Starting a game never counts. Safe to call more
 * than once for the same death.
 */
export function recordLifeIfEnded(state: GameState): void {
  if (state.phase !== 'dead' && state.phase !== 'evolving') return;
  useAchievementStore.getState().recordLifeCompleted(
    state.animal.speciesId,
    lifeIdOf(state.animal.speciesId, state.seed, state.evolution.generationCount),
  );
}
