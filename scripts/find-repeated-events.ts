/**
 * Find the events whose text repeats most often within a life, for each
 * species, by playing headless lives with the cautious auto-player.
 *
 * Events are grouped by their opening words, so a simulation event that
 * renders the same text under a new id each turn still counts as one.
 * Events that already carry narrativeVariants are marked, since they no
 * longer read the same way every time.
 *
 * Usage: npx tsx scripts/find-repeated-events.ts [lives=20] [turns=75] [species...]
 * Set TOP=n to list more than the top 6 events per species.
 */

// Polyfill localStorage (the store persists settings through it)
{
  const store: Record<string, string> = {};
  (globalThis as any).localStorage = {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { for (const k of Object.keys(store)) delete store[k]; },
    get length() { return Object.keys(store).length; },
    key: (i: number) => Object.keys(store)[i] ?? null,
  };
}

import { GameAPI } from '../src/api/GameAPI';
import { getAllSpeciesIds, getSpeciesBundle } from '../src/data/species';

const LIVES = Number(process.argv[2] ?? 20);
const TURNS = Number(process.argv[3] ?? 75);
const ONLY = process.argv.slice(4);
const TOP = Number(process.env.TOP ?? 6);

/** Species whose every individual is female in the game */
const FEMALE_ONLY = new Set(['honeybee-worker', 'fig-wasp']);

interface Tally {
  id: string;
  opening: string;
  total: number;
  livesSeen: number;
  maxInOneLife: number;
  hasVariants: boolean;
}

function opening(text: string): string {
  return text.replace(/\s+/g, ' ').trim().slice(0, 70);
}

/** Simulation events get a fresh id each turn: sim-<template>-<turn> */
function stableId(id: string): string {
  return id.replace(/^(sim-.+)-\d+$/, '$1');
}

function runSpecies(speciesId: string): { tallies: Tally[]; turnsPlayed: number } {
  const bundle = getSpeciesBundle(speciesId);
  const variantIds = new Set(bundle.events.filter((e) => e.narrativeVariants?.length).map((e) => e.id));
  const backstory = bundle.backstories[0].type;
  const byKey = new Map<string, Tally>();
  let turnsPlayed = 0;

  for (let life = 0; life < LIVES; life++) {
    const sex = FEMALE_ONLY.has(speciesId) || life % 2 === 0 ? 'female' : 'male';
    const game = new GameAPI();
    game.start({ species: speciesId, backstory, sex, difficulty: 'normal', seed: 7000 + life });
    const counts = new Map<string, number>();

    // simulate() moves the animal and resolves each turn; the strategy sees every turn's events
    const log = game.simulate(TURNS, (events) => {
      for (const ev of events) {
        if (ev.id.startsWith('time-skip')) continue;
        const id = stableId(ev.id);
        // Variants change the opening, so group events that have them by id alone
        const key = variantIds.has(id) ? id : `${id}|${opening(ev.narrative)}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
        if (!byKey.has(key)) {
          byKey.set(key, { id, opening: opening(ev.narrative), total: 0, livesSeen: 0, maxInOneLife: 0, hasVariants: variantIds.has(id) });
        }
      }
      game.autoChoose('cautious');
      return [];
    });
    turnsPlayed += log.length;

    for (const [key, n] of counts) {
      const tally = byKey.get(key)!;
      tally.total += n;
      tally.livesSeen++;
      tally.maxInOneLife = Math.max(tally.maxInOneLife, n);
    }
  }

  const tallies = [...byKey.values()]
    .filter((t) => t.maxInOneLife > 1)
    .sort((a, b) => b.total - a.total || b.maxInOneLife - a.maxInOneLife);
  return { tallies, turnsPlayed };
}

const species = ONLY.length > 0 ? ONLY : getAllSpeciesIds();
console.log(`${LIVES} lives per species, up to ${TURNS} turns each\n`);
for (const id of species) {
  const { tallies, turnsPlayed } = runSpecies(id);
  console.log(`== ${id} (${turnsPlayed} turns played)`);
  for (const t of tallies.slice(0, TOP)) {
    const mark = t.hasVariants ? ' [has variants]' : '';
    console.log(`  ${String(t.total).padStart(4)}x total, up to ${t.maxInOneLife}x in one life, in ${t.livesSeen}/${LIVES} lives  ${t.id}${mark}`);
    console.log(`        "${t.opening}..."`);
  }
  console.log('');
}
