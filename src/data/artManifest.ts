/**
 * Artwork manifest.
 *
 * Every entry is optional. The UI shows a picture only for keys listed here,
 * so the game looks and works the same with none of them. To add art, drop
 * the file into public/images/ and add its path below (relative to
 * public/images/). See docs/ARTWORK_PLAN.md for the full list of slots,
 * sizes and prompts.
 */

/** Body condition score, 1 = emaciated … 5 = fat (see computeBodyCondition). */
export type BodyConditionScore = 1 | 2 | 3 | 4 | 5;

/** Species portrait, keyed by species id, e.g. 'white-tailed-deer': 'species/white-tailed-deer.webp'. */
export const SPECIES_PORTRAITS: Partial<Record<string, string>> = {};

/** Parasite icon, keyed by parasite id. */
export const PARASITE_ICONS: Partial<Record<string, string>> = {};

/** Injury icon, keyed by injury id. */
export const INJURY_ICONS: Partial<Record<string, string>> = {};

/** Body silhouette by species and body condition score. Missing scores fall back to the nearest listed one. */
export const BODY_CONDITION_ART: Partial<Record<string, Partial<Record<BodyConditionScore, string>>>> = {};

/** Resolve a manifest path to a URL under the site's base path. */
export function artUrl(path: string): string {
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
  return `${base}images/${path}`;
}

/** The body-condition picture for a species, falling back to the nearest score that has art. */
export function bodyConditionArt(speciesId: string, score: number): string | undefined {
  const bySpecies = BODY_CONDITION_ART[speciesId];
  if (!bySpecies) return undefined;
  const target = Math.min(5, Math.max(1, Math.round(score)));
  for (let d = 0; d < 5; d++) {
    for (const s of [target - d, target + d]) {
      const path = bySpecies[s as BodyConditionScore];
      if (path) return artUrl(path);
    }
  }
  return undefined;
}
