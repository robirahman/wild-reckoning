import type { Rng } from './RandomUtils';
import type { SpeciesConfig } from '../types/speciesConfig';
import type { TimeState } from '../types/world';
import type { GameEvent, ResolvedEvent } from '../types/events';

/**
 * How much happens in a turn.
 *
 * Every turn draws a small target number of events and choices instead of
 * stacking independent 1–3 active, 0–2 passive, simulation and storyline
 * events (which gave anywhere from 0 to 8). Busy and quiet stretches of an
 * animal's year (a rut, a migration, a denning winter) shift the draw; a
 * species declares them in its config's activityByMonth.
 */
export type Activity = 'quiet' | 'normal' | 'busy';

export interface TurnBudget {
  /** Events to aim for this turn, counting storyline and simulation events. */
  total: number;
  /** Choices to aim for this turn. */
  targetChoices: number;
  /** Never more than this many events with choices in one turn. */
  maxChoices: number;
  /** Passive (no-decision) events to aim for. */
  targetPassive: number;
  activity: Activity;
}

/** Already scheduled before regular selection (storylines). */
export interface ScheduledEvents {
  total: number;
  choices: number;
}

export const MAX_CHOICES_PER_TURN = 2;

type Table = [value: number, weight: number][];

const TOTALS: Record<Activity, Table> = {
  quiet: [[2, 0.6], [3, 0.4]],
  normal: [[2, 0.25], [3, 0.5], [4, 0.25]],
  busy: [[3, 0.5], [4, 0.5]],
};

const CHOICES: Record<Activity, Table> = {
  quiet: [[1, 1]],
  normal: [[1, 0.55], [2, 0.45]],
  busy: [[1, 0.35], [2, 0.65]],
};

const PASSIVES: Table = [[0, 0.3], [1, 0.5], [2, 0.2]];

function draw(table: Table, rng: Rng): number {
  return table[rng.weightedSelect(table.map(([, w]) => w))][0];
}

export function activityFor(config: SpeciesConfig, time: TimeState, firstTurn: boolean): Activity {
  if (firstTurn) return 'quiet';
  return config.activityByMonth?.[time.month] ?? 'normal';
}

export function planTurnBudget(
  config: SpeciesConfig,
  time: TimeState,
  rng: Rng,
  firstTurn: boolean,
): TurnBudget {
  const activity = activityFor(config, time, firstTurn);
  // The first turn is the player's first look at the game: keep it short
  const total = firstTurn ? 2 : draw(TOTALS[activity], rng);
  const targetChoices = Math.min(MAX_CHOICES_PER_TURN, total, draw(CHOICES[activity], rng));
  // At least one slot is left for something that isn't a passive development
  const targetPassive = Math.min(total - 1, draw(PASSIVES, rng));
  return { total, targetChoices, maxChoices: MAX_CHOICES_PER_TURN, targetPassive, activity };
}

export function eventHasChoices(event: Pick<GameEvent, 'type' | 'choices'>): boolean {
  return event.type === 'active' && (event.choices?.length ?? 0) > 0;
}

export function countScheduled(events: ResolvedEvent[]): ScheduledEvents {
  return {
    total: events.length,
    choices: events.filter((e) => eventHasChoices(e.definition)).length,
  };
}

// ── Novelty ──
// An event that fired recently is less likely to fire again soon, so the
// same scene doesn't come round every few turns. Progression events
// (reproduction, milestones, migration) are exempt: their timing matters.

const NOVELTY_EXEMPT_CATEGORIES = new Set(['reproduction', 'milestone', 'migration']);
const NOVELTY_STRENGTH = 0.5;

/** Turns of history that count as "recent", by turn length. */
export function noveltyWindow(turnUnit: SpeciesConfig['turnUnit']): number {
  if (turnUnit === 'month') return 12;
  if (turnUnit === 'day') return 20;
  return 26;
}

/** Simulation events carry the turn in their id (sim-foraging-12); drop it. */
export function baseEventId(id: string): string {
  return id.replace(/^(sim-.+?)-\d+$/, '$1');
}

/** How many times each event fired within the last `window` turns. */
export function recentEventCounts(
  history: { turn: number; events: ResolvedEvent[] }[],
  currentTurn: number,
  window: number,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (let i = history.length - 1; i >= 0; i--) {
    const record = history[i];
    if (currentTurn - record.turn > window) break;
    for (const event of record.events) {
      const id = baseEventId(event.definition.id);
      counts[id] = (counts[id] ?? 0) + 1;
    }
  }
  return counts;
}

/** Weight multiplier for an event, given how often it fired recently. */
export function noveltyFactor(
  event: Pick<GameEvent, 'id' | 'category'>,
  recent: Record<string, number> | undefined,
): number {
  if (!recent || NOVELTY_EXEMPT_CATEGORIES.has(event.category)) return 1;
  const count = recent[baseEventId(event.id)] ?? 0;
  return 1 / (1 + NOVELTY_STRENGTH * count);
}
