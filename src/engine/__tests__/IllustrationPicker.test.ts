import { afterEach, describe, expect, it } from 'vitest';
import { pickIllustration } from '../IllustrationPicker';
import { ILLUSTRATION_POOLS, TAG_ILLUSTRATIONS } from '../../data/illustrations';
import type { GameEvent } from '../../types/events';

function event(id: string, category: GameEvent['category'], tags: string[] = []): GameEvent {
  return {
    id,
    type: 'passive',
    category,
    narrativeText: '',
    statEffects: [],
    conditions: [],
    weight: 1,
    tags,
  } as GameEvent;
}

describe('pickIllustration', () => {
  afterEach(() => {
    ILLUSTRATION_POOLS.foraging = [];
    delete TAG_ILLUSTRATIONS.hunting;
  });

  it('returns nothing while no art is registered', () => {
    expect(pickIllustration(event('e1', 'foraging'), 'white-tailed-deer')).toBeUndefined();
  });

  it("only uses pictures in the playing species' folder", () => {
    ILLUSTRATION_POOLS.foraging = [
      'events/foraging/white-tailed-deer/browse.webp',
      'events/foraging/honeybee-worker/nectar.webp',
    ];
    expect(pickIllustration(event('e1', 'foraging'), 'white-tailed-deer'))
      .toBe('events/foraging/white-tailed-deer/browse.webp');
    expect(pickIllustration(event('e1', 'foraging'), 'honeybee-worker'))
      .toBe('events/foraging/honeybee-worker/nectar.webp');
    expect(pickIllustration(event('e1', 'foraging'), 'gray-wolf')).toBeUndefined();
  });

  it("skips a shared tag with nothing for this species and falls back to the category", () => {
    TAG_ILLUSTRATIONS.hunting = ['events/predator/gray-wolf/hunt-run.webp'];
    ILLUSTRATION_POOLS.foraging = ['events/foraging/white-tailed-deer/browse.webp'];
    expect(pickIllustration(event('e1', 'foraging', ['hunting']), 'white-tailed-deer'))
      .toBe('events/foraging/white-tailed-deer/browse.webp');
    expect(pickIllustration(event('e1', 'foraging', ['hunting']), 'gray-wolf'))
      .toBe('events/predator/gray-wolf/hunt-run.webp');
  });

  it('keeps the same picture for the same event id', () => {
    ILLUSTRATION_POOLS.foraging = [
      'events/foraging/white-tailed-deer/a.webp',
      'events/foraging/white-tailed-deer/b.webp',
      'events/foraging/white-tailed-deer/c.webp',
    ];
    const first = pickIllustration(event('forage-acorns', 'foraging'), 'white-tailed-deer');
    for (let i = 0; i < 5; i++) {
      expect(pickIllustration(event('forage-acorns', 'foraging'), 'white-tailed-deer')).toBe(first);
    }
  });
});
