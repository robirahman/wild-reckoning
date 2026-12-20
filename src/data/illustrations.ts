import type { EventCategory } from '../types/events';

/**
 * Maps event categories to available illustration pools.
 * Each pool is a list of image paths relative to public/images/, such as
 * 'events/predator/wolf.webp'. EventCard resolves them with artUrl(), so they
 * load under the site's base path (/wild-reckoning/); don't start them with '/'.
 *
 * Usage: Drop images into public/images/events/{category}/ and add their paths below.
 */
export const ILLUSTRATION_POOLS: Record<EventCategory, string[]> = {
  foraging: [],
  predator: [],
  seasonal: [],
  social: [],
  environmental: [],
  health: [],
  psychological: [],
  migration: [],
  reproduction: [],
  milestone: [],
  impairment: [],
  physiology: [],
};

/**
 * Tag-based overrides: if an event has a specific tag, prefer these images.
 * Checked before the category pool.
 */
export const TAG_ILLUSTRATIONS: Record<string, string[]> = {
  // Example: 'wolf': ['events/predator/wolf.webp'],
};
