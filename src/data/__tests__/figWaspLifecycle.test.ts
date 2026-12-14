import { describe, it, expect, beforeAll } from 'vitest';
import { GameAPI } from '../../api/GameAPI';
import { createGameStore } from '../../store/gameStore';
import { getSpeciesBundle } from '../species';
import { installLocalStorage } from '../../test-utils/localStorage';

beforeAll(installLocalStorage);

/** Play cautious turns and report what the wasp reached */
function playWasp(seed: number, sex: 'male' | 'female', turns: number) {
  const game = new GameAPI(createGameStore());
  game.start({ species: 'fig-wasp', backstory: 'healthy-fig', sex, seed });
  for (let t = 0; t < turns && game.isAlive; t++) {
    game.generateTurn();
    if (!game.isAlive) break;
    game.autoChoose('cautious');
    const result = game.endTurn();
    for (const roll of result.pendingDeathRolls ?? []) {
      if (roll.escapeOptions.length > 0) game.resolveDeathRoll(roll.eventId, roll.escapeOptions[0].id);
    }
  }
  const state = game.rawState;
  return { alive: game.isAlive, cause: state.animal.causeOfDeath ?? '', flags: state.animal.flags, weight: state.animal.weight };
}

describe('fig wasp life cycle', () => {
  const config = getSpeciesBundle('fig-wasp').config;

  it('keeps its larval reserves through the first turns instead of starving at once', () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const sex of ['female', 'male'] as const) {
        const life = playWasp(seed, sex, 3);
        expect(life.cause).not.toMatch(/Starvation/);
        if (life.alive) expect(life.weight).toBeGreaterThan(config.weight.starvationDeath);
      }
    }
  });

  it('emerges from the gall within a few turns, not after a month of game time', () => {
    let emerged = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const life = playWasp(seed, seed % 2 ? 'male' : 'female', 4);
      if (life.flags.has('emerged-from-gall')) emerged++;
    }
    expect(emerged).toBeGreaterThanOrEqual(16);
  });

  it('only enters a fig after following a receptive fig\'s scent', () => {
    const events = getSpeciesBundle('fig-wasp').events;
    const entry = events.find((e) => e.id === 'figwasp-ostiole-entry');
    const scent = events.find((e) => e.id === 'figwasp-scent-detection');
    expect(entry?.conditions).toContainEqual({ type: 'has_flag', flag: 'on-fig-scent' });
    const follow = scent?.choices?.find((c) => c.id === 'follow-scent');
    expect(follow?.consequences).toContainEqual({ type: 'set_flag', flag: 'on-fig-scent' });
  });
});
