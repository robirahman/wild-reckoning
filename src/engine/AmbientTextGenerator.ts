import type { Rng } from './RandomUtils';
import type { Season } from '../types/world';
import type { Setting } from '../types/speciesConfig';
import { AMBIENT_TEXTS, type AmbientTextEntry } from '../data/ambientText';
import type { TurnResult } from '../types/turnResult';

interface AmbientTextContext {
  season: Season;
  speciesId: string;
  regionId: string;
  weatherType?: string;
  rng: Rng;
  animalSex?: 'male' | 'female';
  /** Captive animals only hear lines written for confinement */
  setting?: Setting;
}

export function generateAmbientText(ctx: AmbientTextContext): string | null {
  const eligible: { entry: AmbientTextEntry; weight: number }[] = [];

  for (const entry of AMBIENT_TEXTS) {
    if (!(entry.settings ?? ['wild']).includes(ctx.setting ?? 'wild')) continue;
    if (entry.seasons && !entry.seasons.includes(ctx.season)) continue;
    if (entry.speciesIds && !entry.speciesIds.includes(ctx.speciesId)) continue;
    if (entry.regionIds && !entry.regionIds.includes(ctx.regionId)) continue;
    if (entry.weatherTypes && (!ctx.weatherType || !entry.weatherTypes.includes(ctx.weatherType))) continue;
    if (entry.sexes && (!ctx.animalSex || !entry.sexes.includes(ctx.animalSex))) continue;

    // Species/region/weather-specific entries get a bonus weight for relevance
    let w = entry.weight ?? 1;
    if (entry.speciesIds) w *= 2;
    if (entry.regionIds) w *= 1.5;
    if (entry.weatherTypes) w *= 1.5;

    eligible.push({ entry, weight: w });
  }

  if (eligible.length === 0) return null;

  const totalWeight = eligible.reduce((sum, e) => sum + e.weight, 0);
  let roll = ctx.rng.random() * totalWeight;

  for (const { entry, weight } of eligible) {
    roll -= weight;
    if (roll <= 0) return entry.text;
  }

  return eligible[eligible.length - 1].entry.text;
}

/**
 * Lines the journal adds after the turn's ambient line. Like every in-play
 * line they speak to the animal as "you", in the present, from inside its
 * body, and fit every species. Injury names are left out: many ("Gunshot
 * Wound", "Boat Strike") are human words the animal doesn't have.
 */
export const JOURNAL_LINES = {
  /** When no ambient line fits the turn */
  quiet: 'Feed, rest, move on. Nothing new.',
  injured: 'A new wound. It pulls every time you move.',
  thinner: 'You are thinner than you were. The hunger does not stop.',
  heavier: 'Food has been easy. Your body is heavier, fuller.',
  parasite: 'Something is feeding on you. You feel it, and it does not stop.',
} as const;

/**
 * Synthesizes a cohesive journal entry from turn results and ambient context.
 */
export function synthesizeJournalEntry(result: TurnResult, ctx: AmbientTextContext): string {
  let journal = generateAmbientText(ctx) ?? JOURNAL_LINES.quiet;

  if (result.newInjuries.length > 0) {
    journal += ` ${JOURNAL_LINES.injured}`;
  } else if (result.weightChange < -0.5) {
    journal += ` ${JOURNAL_LINES.thinner}`;
  } else if (result.weightChange > 0.5) {
    journal += ` ${JOURNAL_LINES.heavier}`;
  }

  if (result.newParasites.length > 0) {
    journal += ` ${JOURNAL_LINES.parasite}`;
  }

  return journal;
}
