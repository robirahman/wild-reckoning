/**
 * Species unlocks: four starters, and a shallow tree where each other species
 * opens once the player has completed a life (the animal died, or its lineage
 * moved on to the next generation) as its parent species.
 */

import { findSpeciesBundle } from './species';

export interface SpeciesUnlockRequirement {
  speciesId: string;
  requirement:
    | { type: 'default' }
    | { type: 'life_completed'; parentSpeciesId: string };
}

export const SPECIES_UNLOCKS: SpeciesUnlockRequirement[] = [
  // --- Starters ---
  { speciesId: 'white-tailed-deer', requirement: { type: 'default' } },
  { speciesId: 'gray-wolf', requirement: { type: 'default' } },
  { speciesId: 'chinook-salmon', requirement: { type: 'default' } },
  { speciesId: 'honeybee-worker', requirement: { type: 'default' } },

  // --- Unlocked by completing a life as the parent ---
  { speciesId: 'african-elephant', requirement: { type: 'life_completed', parentSpeciesId: 'white-tailed-deer' } },
  { speciesId: 'polar-bear', requirement: { type: 'life_completed', parentSpeciesId: 'gray-wolf' } },
  { speciesId: 'arctic-tern', requirement: { type: 'life_completed', parentSpeciesId: 'polar-bear' } },
  { speciesId: 'green-sea-turtle', requirement: { type: 'life_completed', parentSpeciesId: 'chinook-salmon' } },
  { speciesId: 'common-octopus', requirement: { type: 'life_completed', parentSpeciesId: 'chinook-salmon' } },
  { speciesId: 'monarch-butterfly', requirement: { type: 'life_completed', parentSpeciesId: 'honeybee-worker' } },
  { speciesId: 'fig-wasp', requirement: { type: 'life_completed', parentSpeciesId: 'honeybee-worker' } },
  { speciesId: 'poison-dart-frog', requirement: { type: 'life_completed', parentSpeciesId: 'fig-wasp' } },

  // --- Easter eggs: farm animals ---
  { speciesId: 'chicken', requirement: { type: 'default' } },
  { speciesId: 'pig', requirement: { type: 'default' } },
];

/** The player's progression state that unlock requirements are checked against */
export interface UnlockProgress {
  /** Species the player has completed at least one life as */
  livesCompleted: ReadonlySet<string>;
  /** Species unlocked under the old milestone rules, kept for players who had them */
  legacyUnlockedSpecies: ReadonlySet<string>;
  /** The "All species" option: everything is playable */
  allSpeciesUnlocked: boolean;
}

export function isSpeciesUnlocked(speciesId: string, progress: UnlockProgress): boolean {
  if (progress.allSpeciesUnlocked) return true;
  if (progress.legacyUnlockedSpecies.has(speciesId)) return true;
  const unlock = SPECIES_UNLOCKS.find((u) => u.speciesId === speciesId);
  if (!unlock) return true;
  switch (unlock.requirement.type) {
    case 'default':
      return true;
    case 'life_completed':
      return progress.livesCompleted.has(unlock.requirement.parentSpeciesId);
  }
}

function withArticle(name: string): string {
  return `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name}`;
}

/** What unlocks a locked species, e.g. "Complete a life as a Gray Wolf"; null for starters */
export function getUnlockHint(speciesId: string): string | null {
  const unlock = SPECIES_UNLOCKS.find((u) => u.speciesId === speciesId);
  if (!unlock || unlock.requirement.type === 'default') return null;
  const parentId = unlock.requirement.parentSpeciesId;
  const parentName = findSpeciesBundle(parentId)?.config.name ?? parentId;
  return `Complete a life as ${withArticle(parentName)}`;
}

/** Species that become playable when a life as `speciesId` is completed, given progress so far */
export function speciesUnlockedByLife(speciesId: string, before: UnlockProgress): string[] {
  const lives = new Set(before.livesCompleted);
  lives.add(speciesId);
  const after: UnlockProgress = { ...before, livesCompleted: lives };
  return SPECIES_UNLOCKS
    .filter((u) => !isSpeciesUnlocked(u.speciesId, before) && isSpeciesUnlocked(u.speciesId, after))
    .map((u) => u.speciesId);
}

// ── Stored progress and its migration ──

/**
 * The milestone achievements that unlocked each species before the species
 * tree. They remain achievements; here they only decide which species a
 * returning player had already unlocked.
 */
export const LEGACY_MILESTONE_UNLOCKS: Record<string, string> = {
  'gray-wolf': 'deer-offspring-survived',
  'african-elephant': 'deer-raised-twins',
  'polar-bear': 'wolf-alpha',
  'chinook-salmon': 'deer-migrated',
  'green-sea-turtle': 'salmon-spawn',
  'common-octopus': 'turtle-nesting',
  'poison-dart-frog': 'octopus-full-cycle',
  'monarch-butterfly': 'frog-metamorphosis',
  'arctic-tern': 'monarch-reach-mexico',
  'honeybee-worker': 'tern-first-migration',
  'fig-wasp': 'bee-waggle-dancer',
};

/** Achievement progress as kept in localStorage, in any version */
export interface StoredProgress {
  unlockedIds?: string[];
  speciesPlayed?: string[];
  /** Added with the species tree; absent in older data */
  livesCompleted?: string[];
  legacyUnlockedSpecies?: string[];
  allSpeciesUnlocked?: boolean;
  /** Older name of allSpeciesUnlocked (the hidden debug switch) */
  debugAllUnlocked?: boolean;
}

export interface Progress {
  unlockedIds: string[];
  speciesPlayed: string[];
  livesCompleted: string[];
  legacyUnlockedSpecies: string[];
  allSpeciesUnlocked: boolean;
}

/**
 * Read stored progress, upgrading data from before the species tree. Lives
 * were not recorded then, only which species a game was started with, so
 * every species played counts as a completed life; and every species the old
 * milestones had unlocked stays unlocked. Nobody loses a species.
 */
export function migrateStoredProgress(stored: StoredProgress | null | undefined): Progress {
  const unlockedIds = stored?.unlockedIds ?? [];
  const speciesPlayed = stored?.speciesPlayed ?? [];
  const allSpeciesUnlocked = stored?.allSpeciesUnlocked ?? stored?.debugAllUnlocked ?? false;
  if (stored?.livesCompleted) {
    return {
      unlockedIds,
      speciesPlayed,
      livesCompleted: stored.livesCompleted,
      legacyUnlockedSpecies: stored.legacyUnlockedSpecies ?? [],
      allSpeciesUnlocked,
    };
  }
  const earned = new Set(unlockedIds);
  return {
    unlockedIds,
    speciesPlayed,
    livesCompleted: [...speciesPlayed],
    legacyUnlockedSpecies: Object.entries(LEGACY_MILESTONE_UNLOCKS)
      .filter(([, achievementId]) => earned.has(achievementId))
      .map(([speciesId]) => speciesId),
    allSpeciesUnlocked,
  };
}
