import type { Consequence, GameEvent, ResolvedEvent } from '../types/events';
import type { EventOutcome } from '../types/turnResult';

/** Whether an outcome fed the animal: a gain in weight, calories or nutrients */
function fedBy(consequences: Consequence[]): boolean {
  return consequences.some((c) =>
    (c.type === 'modify_weight' || c.type === 'add_calories' || c.type === 'modify_nutrients') && c.amount > 0);
}

/**
 * What the animal ate in this outcome, or undefined. Only events that name a
 * foodSource count. An event that asks for a choice may let the animal turn
 * the food down, so there the chosen option must actually have fed it.
 */
export function foodEatenIn(definition: GameEvent, outcome: EventOutcome): string | undefined {
  const food = definition.foodSource;
  if (!food) return undefined;
  if (definition.choices && definition.choices.length > 0) {
    return fedBy(outcome.consequences) ? food : undefined;
  }
  return food;
}

/** Count, by food label, what the animal ate this turn */
export function countFoodSources(events: ResolvedEvent[], outcomes: EventOutcome[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const outcome of outcomes) {
    const event = events.find((e) => e.definition.id === outcome.eventId);
    if (!event) continue;
    const food = foodEatenIn(event.definition, outcome);
    if (food) counts[food] = (counts[food] ?? 0) + 1;
  }
  return counts;
}

/**
 * Saves from before food labels counted food sources by event id. Keep the
 * counts for events that now name a food, under that food's label, and drop
 * the rest (ids of events where the animal didn't eat, or that no longer exist).
 */
export function relabelLegacyFoodSources(
  byEventId: Record<string, number>,
  events: GameEvent[],
): Record<string, number> {
  const labelById = new Map<string, string>();
  for (const event of events) {
    if (event.foodSource) labelById.set(event.id, event.foodSource);
  }
  const counts: Record<string, number> = {};
  for (const [id, count] of Object.entries(byEventId)) {
    const label = labelById.get(id);
    if (label && count > 0) counts[label] = (counts[label] ?? 0) + count;
  }
  return counts;
}
