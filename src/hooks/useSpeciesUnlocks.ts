import { useCallback } from 'react';
import { useAchievementStore } from '../store/achievementStore';
import { isSpeciesUnlocked } from '../data/speciesUnlocks';

/** Species unlock checks bound to the player's current progression */
export function useSpeciesUnlocks() {
  const livesCompleted = useAchievementStore((s) => s.livesCompleted);
  const legacyUnlockedSpecies = useAchievementStore((s) => s.legacyUnlockedSpecies);
  const allSpeciesUnlocked = useAchievementStore((s) => s.allSpeciesUnlocked);

  const isUnlocked = useCallback(
    (speciesId: string) =>
      isSpeciesUnlocked(speciesId, { livesCompleted, legacyUnlockedSpecies, allSpeciesUnlocked }),
    [livesCompleted, legacyUnlockedSpecies, allSpeciesUnlocked],
  );

  return { isUnlocked };
}
