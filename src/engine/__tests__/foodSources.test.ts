import { describe, it, expect, beforeAll } from 'vitest';
import { installLocalStorage } from '../../test-utils/localStorage';
import { countFoodSources, foodEatenIn, relabelLegacyFoodSources } from '../foodSources';
import { createGameStore } from '../../store/gameStore';
import { getAllSpeciesBundles, getSpeciesBundle } from '../../data/species';
import { beginTurn, commitTurn, dismissResults, resolveDeathRoll } from '../TurnPipeline';
import { serializeState, deserializeState } from '../../store/persistence';
import type { Consequence, GameEvent, ResolvedEvent } from '../../types/events';
import type { EventOutcome } from '../../types/turnResult';

beforeAll(installLocalStorage);

function event(id: string, extra: Partial<GameEvent> = {}): GameEvent {
  return {
    id, type: 'active', category: 'foraging', narrativeText: '', statEffects: [],
    conditions: [], weight: 1, tags: ['foraging'], ...extra,
  };
}

function resolved(definition: GameEvent): ResolvedEvent {
  return { definition, resolvedNarrative: '', triggeredSubEvents: [] };
}

function outcome(eventId: string, consequences: Consequence[] = [], choiceId?: string): EventOutcome {
  return { eventId, eventNarrative: '', statEffects: [], consequences, choiceId };
}

const choice = (id: string, consequences: Consequence[]) => ({
  id, label: id, statEffects: [], consequences, revocable: false, style: 'default' as const,
});

describe('food source counting', () => {
  it('counts an event that names its food, keyed by that label', () => {
    const acorns = event('deer-acorns', { foodSource: 'Acorns' });
    expect(foodEatenIn(acorns, outcome('deer-acorns'))).toBe('Acorns');
  });

  it('never counts an event without a food label, even when the animal gained weight', () => {
    const dispute = event('territorial-dispute', { tags: ['social', 'foraging'] });
    expect(foodEatenIn(dispute, outcome('territorial-dispute', [{ type: 'modify_weight', amount: 2 }]))).toBeUndefined();
  });

  it('counts a choice event only when the chosen option fed the animal', () => {
    const corn = event('corn', {
      foodSource: 'Corn',
      choices: [
        choice('gorge', [{ type: 'add_calories', amount: 175 }]),
        choice('leave', []),
      ],
    });
    expect(foodEatenIn(corn, outcome('corn', [{ type: 'add_calories', amount: 175 }], 'gorge'))).toBe('Corn');
    expect(foodEatenIn(corn, outcome('corn', [], 'leave'))).toBeUndefined();
    expect(foodEatenIn(corn, outcome('corn', [{ type: 'modify_weight', amount: -1 }], 'leave'))).toBeUndefined();
    // Nutrients count as eating too (mushrooms feed minerals, not calories)
    expect(foodEatenIn(corn, outcome('corn', [{ type: 'modify_nutrients', nutrient: 'minerals', amount: 8 }], 'gorge'))).toBe('Corn');
  });

  it('adds up a turn by label, across different events naming the same food', () => {
    const events = [
      resolved(event('a', { foodSource: 'Acorns' })),
      resolved(event('b', { foodSource: 'Acorns' })),
      resolved(event('c', { foodSource: 'Clover' })),
      resolved(event('d')),
    ];
    const counts = countFoodSources(events, [outcome('a'), outcome('b'), outcome('c'), outcome('d'), outcome('missing')]);
    expect(counts).toEqual({ Acorns: 2, Clover: 1 });
  });
});

describe('food sources from older saves', () => {
  it('moves counts kept by event id to the food labels, dropping events that are not food', () => {
    const events = [
      event('deer-acorn-mast-year', { foodSource: 'Acorns' }),
      event('foraging-acorn-mast', { foodSource: 'Acorns' }),
      event('social-territorial-dispute'),
    ];
    expect(relabelLegacyFoodSources({
      'deer-acorn-mast-year': 3,
      'foraging-acorn-mast': 2,
      'social-territorial-dispute': 4,
      'sim-foraging-12': 1,
    }, events)).toEqual({ Acorns: 5 });
  });

  it('relabels a v2 save on load and leaves a current save alone', () => {
    const store = createGameStore();
    const bundle = getSpeciesBundle('white-tailed-deer');
    store.getState().startGame('white-tailed-deer', bundle.backstories[0], 'female', 'normal', 7);
    const data = serializeState(store.getState());

    const v2 = JSON.parse(JSON.stringify(data));
    v2.version = 2;
    // A food event, a disputed browse patch (food when won), and a failed forage (not food)
    v2.animal.lifetimeStats.foodSources = { 'deer-acorn-mast-year': 3, 'social-territorial-dispute': 2, 'deer-browse-line': 5 };
    expect(deserializeState(v2).animal?.lifetimeStats.foodSources).toEqual({ Acorns: 3, 'Tender young browse': 2 });

    const current = JSON.parse(JSON.stringify(data));
    current.animal.lifetimeStats.foodSources = { 'Clover and maple shoots': 4 };
    expect(deserializeState(current).animal?.lifetimeStats.foodSources).toEqual({ 'Clover and maple shoots': 4 });
  });
});

describe('food labels in the event data', () => {
  const allEvents = getAllSpeciesBundles().flatMap((b) => b.events);

  it('reads as food names, not event ids', () => {
    for (const e of allEvents.filter((x) => x.foodSource)) {
      expect(e.foodSource, e.id).toMatch(/^[A-Z]/);
      expect(e.foodSource, e.id).not.toMatch(/-[a-z]+-/);
      expect(e.foodSource!.trim(), e.id).toBe(e.foodSource);
    }
  });

  it('can be counted: a labelled choice event has a choice that feeds the animal', () => {
    const feeds = (cs: Consequence[]) => cs.some((c) =>
      (c.type === 'modify_weight' || c.type === 'add_calories' || c.type === 'modify_nutrients') && c.amount > 0);
    for (const e of allEvents.filter((x) => x.foodSource && x.choices?.length)) {
      const anyFeeds = e.choices!.some((c) => feeds(c.consequences)) || feeds(e.consequences ?? []);
      expect(anyFeeds, e.id).toBe(true);
    }
  });

  it('labels the core diets', () => {
    const labelsOf = (speciesId: string) => new Set(getSpeciesBundle(speciesId).events.map((e) => e.foodSource).filter(Boolean));
    expect(labelsOf('white-tailed-deer')).toContain('Acorns');
    expect(labelsOf('polar-bear')).toContain('Ringed seal');
    expect(labelsOf('chinook-salmon')).toContain('Krill');
    expect(labelsOf('monarch-butterfly')).toContain('Nectar');
  });
});

describe('a deer life in simulation mode', () => {
  it('records what it ate under food labels, never event ids', () => {
    const store = createGameStore();
    const bundle = getSpeciesBundle('white-tailed-deer');
    store.getState().startGame('white-tailed-deer', bundle.backstories[0], 'female', 'normal', 20261214);
    for (let i = 0; i < 40 && store.getState().phase === 'playing'; i++) {
      beginTurn(store);
      if (store.getState().phase !== 'playing') break;
      for (const ev of store.getState().currentEvents) {
        const first = ev.definition.choices?.[0];
        if (first && !ev.choiceMade) store.getState().makeChoice(ev.definition.id, first.id);
      }
      commitTurn(store);
      for (const roll of store.getState().turnResult?.pendingDeathRolls ?? []) {
        resolveDeathRoll(store, roll.eventId, roll.escapeOptions[0].id);
      }
      dismissResults(store);
    }
    const foods = store.getState().animal.lifetimeStats.foodSources;
    expect(Object.keys(foods).length).toBeGreaterThan(0);
    for (const label of Object.keys(foods)) {
      expect(label).toMatch(/^[A-Z]/);
      expect(label).not.toMatch(/^sim-|-\d+$/);
    }
  });
});
