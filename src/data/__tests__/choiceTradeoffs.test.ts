import { describe, it, expect } from 'vitest';
import { getSpeciesBundle } from '../species';
import { StatId } from '../../types/stats';
import type { EventChoice, GameEvent } from '../../types/events';

/**
 * The most frequent situations of polar bears and green sea turtles offer a
 * decision. Each decision trades food, safety and strain against each other.
 */
const DECISIONS: Record<string, string[]> = {
  'polar-bear': [
    'pb-seal-breathing-hole',
    'pb-kelp-foraging',
    'pb-territorial-marking',
    'pb-failed-hunt-thin-ice',
    'pb-swimming-between-floes',
    'pb-basking-seal-stalk',
  ],
  'green-sea-turtle': [
    'turtle-seagrass-meadow-feast',
    'turtle-algae-reef-grazing',
    'turtle-coral-reef-grazing',
    'turtle-deep-dive-feeding',
    'turtle-drifting-raft',
  ],
};

const STRESS = new Set<StatId>([StatId.IMM, StatId.CLI, StatId.HOM, StatId.TRA, StatId.ADV, StatId.NOV]);

const food = (c: EventChoice) =>
  c.consequences.reduce((sum, k) => sum + (k.type === 'modify_weight' ? k.amount : 0), 0);

const risk = (c: EventChoice) =>
  (c.deathChance?.probability ?? 0) + c.consequences.filter((k) => k.type === 'add_injury').length;

/** Stress gained, minus health and experience gained */
const strain = (c: EventChoice) =>
  c.statEffects.reduce((sum, e) => sum + (STRESS.has(e.stat) ? e.amount : -e.amount), 0);

/** Better or equal on every count, and better on at least one */
function dominates(a: EventChoice, b: EventChoice): boolean {
  const better = [food(a) - food(b), risk(b) - risk(a), strain(b) - strain(a)];
  return better.every((d) => d >= 0) && better.some((d) => d > 0);
}

const cases: [string, GameEvent][] = Object.entries(DECISIONS).flatMap(([speciesId, ids]) => {
  const events = getSpeciesBundle(speciesId).events;
  return ids.map((id): [string, GameEvent] => {
    const event = events.find((e) => e.id === id);
    if (!event) throw new Error(`${speciesId} has no event ${id}`);
    return [`${speciesId}/${id}`, event];
  });
});

describe('polar bear and green sea turtle decisions', () => {
  it.each(cases)('%s is an active event with a decision', (_, event) => {
    // The event list only offers choices on active events
    expect(event.type).toBe('active');
    expect(event.choices?.length ?? 0).toBeGreaterThanOrEqual(2);
  });

  it.each(cases)('%s leaves a way out with no risk of death', (_, event) => {
    expect(event.choices!.some((c) => !c.deathChance)).toBe(true);
  });

  it.each(cases)('%s marks the risky option, and only that one, as danger', (_, event) => {
    for (const c of event.choices!) {
      expect(c.style === 'danger', `${c.id}`).toBe(risk(c) > 0);
    }
  });

  it.each(cases)('%s offers no option that is better on every count', (_, event) => {
    const choices = event.choices!;
    const dominated = choices.flatMap((a) =>
      choices.filter((b) => a !== b && dominates(a, b)).map((b) => `${a.id} beats ${b.id}`));
    expect(dominated).toEqual([]);
  });

  it.each(cases)('%s keeps death chances small', (_, event) => {
    // Long-lived animals meet these situations hundreds of times
    for (const c of event.choices!) {
      expect(c.deathChance?.probability ?? 0, c.id).toBeLessThanOrEqual(0.01);
    }
  });

  it.each(cases)('%s keeps its choice text free of em dashes', (_, event) => {
    const texts = event.choices!.flatMap((c) =>
      [c.label, c.description ?? '', c.narrativeResult ?? '', c.deathChance?.cause ?? '']);
    expect(texts.filter((t) => t.includes('—'))).toEqual([]);
  });
});
