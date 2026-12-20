import type { GameEvent, EventCategory } from '../types/events';
import { ILLUSTRATION_POOLS, TAG_ILLUSTRATIONS } from '../data/illustrations';

/**
 * The species folder of an event picture path such as
 * 'events/{category}/{speciesId}/{file}.webp', or undefined for a path
 * without one (such a picture is shared by every species).
 */
function pathSpecies(path: string): string | undefined {
  const parts = path.split('/');
  return parts.length >= 4 && parts[0] === 'events' ? parts[2] : undefined;
}

function forSpecies(pool: string[] | undefined, speciesId: string): string[] {
  if (!pool) return [];
  return pool.filter((path) => {
    const species = pathSpecies(path);
    return species === undefined || species === speciesId;
  });
}

/** A stable choice keyed on the event id: adding art never touches the game's RNG. */
function chooseFor(eventId: string, pool: string[]): string {
  let hash = 7;
  for (let i = 0; i < eventId.length; i++) hash = (hash * 31 + eventId.charCodeAt(i)) >>> 0;
  return pool[hash % pool.length];
}

/**
 * Pick an illustration for an event from its tags, then its category, using
 * only pictures in the playing species' folder. The choice is keyed on the
 * event id, so a recurring event keeps its picture and seeded games play the
 * same whatever art is registered. Returns undefined if nothing fits.
 */
export function pickIllustration(event: GameEvent, speciesId: string): string | undefined {
  for (const tag of event.tags) {
    const pool = forSpecies(TAG_ILLUSTRATIONS[tag], speciesId);
    if (pool.length > 0) return chooseFor(event.id, pool);
  }

  const pool = forSpecies(ILLUSTRATION_POOLS[event.category as EventCategory], speciesId);
  return pool.length > 0 ? chooseFor(event.id, pool) : undefined;
}
