import { describe, it, expect, beforeAll } from 'vitest';
import {
  SPECIES_UNLOCKS,
  LEGACY_MILESTONE_UNLOCKS,
  getUnlockHint,
  isSpeciesUnlocked,
  migrateStoredProgress,
  speciesUnlockedByLife,
  type UnlockProgress,
} from '../speciesUnlocks';
import { getAllSpeciesIds } from '../species';
import { installLocalStorage } from '../../test-utils/localStorage';

function progress(lives: string[] = [], extra: Partial<UnlockProgress> = {}): UnlockProgress {
  return { livesCompleted: new Set(lives), legacyUnlockedSpecies: new Set(), allSpeciesUnlocked: false, ...extra };
}

const STARTERS = ['white-tailed-deer', 'gray-wolf', 'chinook-salmon', 'honeybee-worker', 'chicken', 'pig'];
const TREE: [child: string, parent: string][] = [
  ['african-elephant', 'white-tailed-deer'],
  ['polar-bear', 'gray-wolf'],
  ['arctic-tern', 'polar-bear'],
  ['green-sea-turtle', 'chinook-salmon'],
  ['common-octopus', 'chinook-salmon'],
  ['monarch-butterfly', 'honeybee-worker'],
  ['fig-wasp', 'honeybee-worker'],
  ['poison-dart-frog', 'fig-wasp'],
];

describe('species unlock tree', () => {
  it('starts with the four starters and the farm animals', () => {
    const open = getAllSpeciesIds().filter((id) => isSpeciesUnlocked(id, progress()));
    expect(open.sort()).toEqual([...STARTERS].sort());
  });

  it.each(TREE)('opens %s after a life completed as %s, and not before', (child, parent) => {
    const others = getAllSpeciesIds().filter((id) => id !== parent);
    expect(isSpeciesUnlocked(child, progress(others))).toBe(false);
    expect(isSpeciesUnlocked(child, progress([parent]))).toBe(true);
  });

  it('covers every species exactly once', () => {
    const ids = SPECIES_UNLOCKS.map((u) => u.speciesId);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(getAllSpeciesIds().sort());
  });

  it('opens everything with the All species option, and keeps species unlocked under the old rules', () => {
    for (const id of getAllSpeciesIds()) {
      expect(isSpeciesUnlocked(id, progress([], { allSpeciesUnlocked: true }))).toBe(true);
    }
    expect(isSpeciesUnlocked('arctic-tern', progress([], { legacyUnlockedSpecies: new Set(['arctic-tern']) }))).toBe(true);
  });

  it('hints at the parent species', () => {
    expect(getUnlockHint('polar-bear')).toBe('Complete a life as a Gray Wolf');
    expect(getUnlockHint('african-elephant')).toBe('Complete a life as a White-Tailed Deer');
    expect(getUnlockHint('poison-dart-frog')).toBe('Complete a life as a Fig Pollinator Wasp');
    expect(getUnlockHint('gray-wolf')).toBeNull();
  });

  it('reports what a completed life newly opens', () => {
    expect(speciesUnlockedByLife('chinook-salmon', progress()).sort()).toEqual(['common-octopus', 'green-sea-turtle']);
    expect(speciesUnlockedByLife('chinook-salmon', progress(['chinook-salmon']))).toEqual([]);
    expect(speciesUnlockedByLife('arctic-tern', progress())).toEqual([]);
    expect(speciesUnlockedByLife('gray-wolf', progress([], { allSpeciesUnlocked: true }))).toEqual([]);
  });
});

/** The rules before the species tree: deer and farm animals by default, the rest by milestone */
function unlockedUnderOldRules(achievements: string[]): string[] {
  const earned = new Set(achievements);
  return [
    'white-tailed-deer', 'chicken', 'pig',
    ...Object.entries(LEGACY_MILESTONE_UNLOCKS).filter(([, a]) => earned.has(a)).map(([s]) => s),
  ];
}

describe('stored progress from before the species tree', () => {
  it('starts a new player with nothing completed', () => {
    expect(migrateStoredProgress(null)).toEqual({
      unlockedIds: [], speciesPlayed: [], livesCompleted: [], legacyUnlockedSpecies: [], allSpeciesUnlocked: false,
    });
  });

  it('counts species already played as completed lives and keeps milestone unlocks', () => {
    const migrated = migrateStoredProgress({
      unlockedIds: ['wolf-alpha', 'monarch-reach-mexico', 'survivor-10'],
      speciesPlayed: ['white-tailed-deer', 'gray-wolf'],
    });
    expect(migrated.livesCompleted).toEqual(['white-tailed-deer', 'gray-wolf']);
    expect(migrated.legacyUnlockedSpecies.sort()).toEqual(['arctic-tern', 'polar-bear']);
  });

  it('never takes away a species a returning player had unlocked', () => {
    const histories = [
      [],
      ['deer-offspring-survived'],
      ['deer-migrated', 'salmon-spawn', 'turtle-nesting', 'octopus-full-cycle', 'frog-metamorphosis'],
      ['monarch-reach-mexico', 'tern-first-migration', 'bee-waggle-dancer'],
      Object.values(LEGACY_MILESTONE_UNLOCKS),
    ];
    for (const achievements of histories) {
      const m = migrateStoredProgress({ unlockedIds: achievements, speciesPlayed: ['white-tailed-deer'] });
      const now = progress(m.livesCompleted, { legacyUnlockedSpecies: new Set(m.legacyUnlockedSpecies) });
      for (const id of unlockedUnderOldRules(achievements)) {
        expect(isSpeciesUnlocked(id, now), `${id} after ${achievements.join(',')}`).toBe(true);
      }
    }
  });

  it('carries the old hidden all-species switch over to the All species option', () => {
    expect(migrateStoredProgress({ unlockedIds: [], speciesPlayed: [], debugAllUnlocked: true }).allSpeciesUnlocked).toBe(true);
  });

  it('leaves data from after the change alone', () => {
    const stored = {
      unlockedIds: ['wolf-alpha'],
      speciesPlayed: ['white-tailed-deer', 'gray-wolf', 'polar-bear'],
      livesCompleted: ['white-tailed-deer'],
      legacyUnlockedSpecies: [],
      allSpeciesUnlocked: false,
    };
    expect(migrateStoredProgress(stored)).toEqual(stored);
  });
});

describe('recording completed lives', () => {
  beforeAll(installLocalStorage);

  it('records a life only when the animal has died, and announces what it opened once per life', async () => {
    const { useAchievementStore } = await import('../../store/achievementStore');
    const { createGameStore } = await import('../../store/gameStore');
    const { getSpeciesBundle } = await import('../species');
    const { recordLifeIfEnded } = await import('../../engine/lifeProgress');
    useAchievementStore.setState({ livesCompleted: new Set(), legacyUnlockedSpecies: new Set(), allSpeciesUnlocked: false, lastLifeUnlocks: null });

    const game = createGameStore();
    const wolf = getSpeciesBundle('gray-wolf');
    game.getState().startGame('gray-wolf', wolf.backstories[0], 'female', 'normal', 123);

    // Starting (and playing) a game is not completing a life
    recordLifeIfEnded(game.getState());
    expect(useAchievementStore.getState().livesCompleted.has('gray-wolf')).toBe(false);

    game.getState().killAnimal('Test');
    expect(game.getState().phase).toBe('dead');
    recordLifeIfEnded(game.getState());
    const ach = useAchievementStore.getState();
    expect(ach.livesCompleted.has('gray-wolf')).toBe(true);
    expect(ach.lastLifeUnlocks?.speciesIds).toEqual(['polar-bear']);
    // Persisted for next time
    expect(JSON.parse(localStorage.getItem('wild-reckoning-achievements')!).livesCompleted).toContain('gray-wolf');

    // The same death reported again doesn't wipe the announcement
    recordLifeIfEnded(game.getState());
    expect(useAchievementStore.getState().lastLifeUnlocks?.speciesIds).toEqual(['polar-bear']);

    // A later wolf life opens nothing new
    game.getState().startGame('gray-wolf', wolf.backstories[0], 'female', 'normal', 456);
    game.getState().killAnimal('Test');
    recordLifeIfEnded(game.getState());
    expect(useAchievementStore.getState().lastLifeUnlocks?.speciesIds).toEqual([]);
  });
});
