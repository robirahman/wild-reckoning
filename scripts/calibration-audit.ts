/**
 * Headless calibration audit: plays N lives of each wild species with the
 * cautious auto-chooser (75% safe choices) and the map auto-mover, and prints
 * lifespan, survival to breeding age, offspring reaching adulthood by sex,
 * and causes of death as a Markdown table (docs/SPECIES_AUDIT.md).
 *
 * Usage: npx tsx scripts/calibration-audit.ts [lives=100] [species,...]
 */
{
  const store: Record<string, string> = {};
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v; },
    removeItem: (k: string) => { delete store[k]; },
    clear: () => { for (const k of Object.keys(store)) delete store[k]; },
    get length() { return Object.keys(store).length; },
    key: (i: number) => Object.keys(store)[i] ?? null,
  };
}

const { GameAPI } = await import('../src/api/GameAPI');
const { getSpeciesBundle, getAllSpeciesIds } = await import('../src/data/species');
const { breedingAgeMonths } = await import('../src/engine/LifeOutcome');
const { isCaptive } = await import('../src/engine/captivity');

const N = Number(process.argv[2] ?? 100);
const only = process.argv[3]?.split(',');
const SEED = Number(process.env.SEED ?? 3000);
const MAX_TURNS = 3000;

const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const median = (a: number[]) => {
  const b = [...a].sort((x, y) => x - y);
  return b.length ? b[Math.floor(b.length / 2)] : 0;
};
const pct = (n: number, d: number) => `${Math.round((100 * n) / Math.max(1, d))}%`;

interface Life { sex: 'male' | 'female'; years: number; adult: boolean; fitness: number; category: string }

const species = (only ?? getAllSpeciesIds()).filter((id) => !isCaptive(getSpeciesBundle(id).config) && id !== 'honeybee-worker');
console.log('| Species | Lives | Mean life (y) | Median (y) | Reach breeding age (spawn, for one-time breeders) | Young reaching adulthood, among breeders (F / M) | Mean over all lives | Main causes of death |');
console.log('|---|---|---|---|---|---|---|---|');
for (const id of species) {
  const bundle = getSpeciesBundle(id);
  const lives: Life[] = [];
  for (let i = 0; i < N; i++) {
    const game = new GameAPI();
    const sex = i % 2 ? 'male' : 'female';
    game.start({ species: id, backstory: bundle.backstories[0].type, sex, difficulty: 'normal', seed: SEED + i });
    for (let t = 0; t < MAX_TURNS && game.isAlive; t++) {
      try { (game as unknown as { autoMove(): void }).autoMove(); } catch { /* no map move this turn */ }
      try { game.generateTurn(); } catch { break; }
      if (!game.isAlive) break;
      game.autoChoose('cautious');
      try {
        const result = game.endTurn();
        for (const roll of result.pendingDeathRolls ?? []) {
          if (roll.escapeOptions.length) game.resolveDeathRoll(roll.eventId, roll.escapeOptions[0].id);
        }
      } catch { break; }
    }
    const summary = game.getRunSummary();
    const fitness = summary.totalFitness ?? 0;
    // Species that breed once count as adults only if they actually spawned
    const reproduction = (game as unknown as { _store: { getState(): { reproduction: { type: string; spawned?: boolean } } } })
      ._store.getState().reproduction;
    const adult = reproduction.type === 'semelparous'
      ? !!reproduction.spawned || fitness > 0
      : fitness > 0 || summary.ageMonths >= breedingAgeMonths(bundle.config);
    lives.push({
      sex,
      years: summary.ageMonths / 12,
      adult,
      fitness,
      category: game.isAlive ? 'alive' : (summary.causeCategory ?? 'other'),
    });
  }
  const adults = lives.filter((l) => l.adult);
  const bySex = (s: 'female' | 'male') => mean(adults.filter((l) => l.sex === s).map((l) => l.fitness)).toFixed(2);
  const causes: Record<string, number> = {};
  for (const l of lives) causes[l.category] = (causes[l.category] ?? 0) + 1;
  const topCauses = Object.entries(causes).sort((a, b) => b[1] - a[1]).slice(0, 4)
    .map(([c, n]) => `${c} ${pct(n, lives.length)}`).join(', ');
  console.log(`| ${bundle.config.name} | ${lives.length} | ${mean(lives.map((l) => l.years)).toFixed(1)} | ${median(lives.map((l) => l.years)).toFixed(1)} | ${pct(adults.length, lives.length)} | ${bySex('female')} / ${bySex('male')} | ${mean(lives.map((l) => l.fitness)).toFixed(2)} | ${topCauses} |`);
}
