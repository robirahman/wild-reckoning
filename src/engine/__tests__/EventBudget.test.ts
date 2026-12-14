import { describe, it, expect, beforeAll } from 'vitest';
import { GameAPI } from '../../api/GameAPI';
import { installLocalStorage } from '../../test-utils/localStorage';
import { createRng } from '../RandomUtils';
import {
  planTurnBudget,
  recentEventCounts,
  noveltyFactor,
  baseEventId,
  MAX_CHOICES_PER_TURN,
} from '../EventBudget';
import { getSpeciesBundle } from '../../data/species';
import type { TimeState } from '../../types/world';
import type { ResolvedEvent } from '../../types/events';

beforeAll(installLocalStorage);

const june: TimeState = {
  turn: 10, week: 2, month: 'June', monthIndex: 5, year: 1,
  season: 'summer', timeOfDay: 'day', lunarPhase: 'full',
} as TimeState;

describe('planTurnBudget', () => {
  const config = getSpeciesBundle('white-tailed-deer').config;

  it('keeps every turn between two and four events with at most two choices', () => {
    const rng = createRng(1);
    for (let i = 0; i < 500; i++) {
      const b = planTurnBudget(config, june, rng, false);
      expect(b.total).toBeGreaterThanOrEqual(2);
      expect(b.total).toBeLessThanOrEqual(4);
      expect(b.targetChoices).toBeGreaterThanOrEqual(1);
      expect(b.targetChoices).toBeLessThanOrEqual(MAX_CHOICES_PER_TURN);
      expect(b.targetPassive).toBeLessThan(b.total);
    }
  });

  it('keeps the first turn short', () => {
    const b = planTurnBudget(config, june, createRng(2), true);
    expect(b.total).toBe(2);
    expect(b.targetChoices).toBe(1);
  });

  it('draws more in busy months and less in quiet ones', () => {
    const normal = { ...config, activityByMonth: {} };
    const busy = { ...config, activityByMonth: { June: 'busy' as const } };
    const quiet = { ...config, activityByMonth: { June: 'quiet' as const } };
    const mean = (c: typeof config) => {
      const rng = createRng(3);
      let sum = 0;
      for (let i = 0; i < 400; i++) sum += planTurnBudget(c, june, rng, false).total;
      return sum / 400;
    };
    expect(mean(busy)).toBeGreaterThan(mean(normal));
    expect(mean(normal)).toBeGreaterThan(mean(quiet));
  });
});

describe('novelty', () => {
  const fired = (id: string, turn: number) => ({
    turn,
    events: [{ definition: { id, category: 'foraging' } } as unknown as ResolvedEvent],
  });

  it('strips the turn from simulation event ids', () => {
    expect(baseEventId('sim-predator-encounter-112')).toBe('sim-predator-encounter');
    expect(baseEventId('deer-acorn-mast')).toBe('deer-acorn-mast');
  });

  it('counts only recent turns', () => {
    const history = [fired('a', 1), fired('a', 40), fired('a', 45), fired('sim-foraging-46', 46)];
    const counts = recentEventCounts(history, 50, 26);
    expect(counts.a).toBe(2);
    expect(counts['sim-foraging']).toBe(1);
  });

  it('lowers the weight of repeats but not of progression events', () => {
    const recent = { a: 2, b: 2 };
    expect(noveltyFactor({ id: 'a', category: 'foraging' }, recent)).toBeLessThan(1);
    expect(noveltyFactor({ id: 'b', category: 'reproduction' }, recent)).toBe(1);
    expect(noveltyFactor({ id: 'c', category: 'foraging' }, recent)).toBe(1);
  });
});

describe('events per turn in play', () => {
  it('stays within the budget for a deer', () => {
    const game = new GameAPI();
    game.start({ species: 'white-tailed-deer', backstory: 'wild-born', sex: 'female', difficulty: 'normal', seed: 42 });
    let turns = 0;
    let overBudget = 0;
    let tooManyChoices = 0;
    for (let t = 0; t < 120 && game.isAlive; t++) {
      const info = game.generateTurn();
      if (!game.isAlive) break;
      const events = info.events.filter((e) => !e.id.startsWith('time-skip'));
      const choices = events.filter((e) => e.type === 'active' && e.choices.length > 0).length;
      turns++;
      if (events.length > 4) overBudget++;
      if (choices > MAX_CHOICES_PER_TURN) tooManyChoices++;
      game.autoChoose('cautious');
      const result = game.endTurn();
      for (const roll of result.pendingDeathRolls ?? []) {
        if (roll.escapeOptions.length > 0) game.resolveDeathRoll(roll.eventId, roll.escapeOptions[0].id);
      }
    }
    expect(turns).toBeGreaterThan(10);
    // Storyline steps can, rarely, push a turn past the target
    expect(overBudget / turns).toBeLessThan(0.03);
    expect(tooManyChoices / turns).toBeLessThan(0.03);
  });
});

describe('wisdom gains', () => {
  it('shrink as the animal learns, so wisdom levels off below 100', () => {
    const game = new GameAPI();
    game.start({ species: 'white-tailed-deer', backstory: 'wild-born', sex: 'female', difficulty: 'normal', seed: 7 });
    const store = (game as unknown as { _store: { getState(): { applyStatEffects(e: unknown[]): void; animal: { stats: Record<string, unknown> } } } })._store;
    const wisdom = () => game.getStatSnapshot().WIS;
    const gain = { stat: 'WIS', amount: 5, label: '+WIS' };
    const first = wisdom();
    store.getState().applyStatEffects([gain]);
    const early = wisdom() - first;
    for (let i = 0; i < 200; i++) store.getState().applyStatEffects([gain]);
    const before = wisdom();
    store.getState().applyStatEffects([gain]);
    const late = wisdom() - before;
    expect(early).toBeGreaterThan(late);
    expect(wisdom()).toBeLessThan(100);
  });
});
