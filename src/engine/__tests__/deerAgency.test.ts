import { describe, it, expect, beforeAll } from 'vitest';
import { installLocalStorage } from '../../test-utils/localStorage';
import { getSpeciesBundle } from '../../data/species';
import { createRng } from '../RandomUtils';
import { createInitialTime } from '../TimeSystem';
import { createOffspring, resolveIndependentOffspring } from '../ReproductionSystem';
import { starvationThreshold } from '../../simulation/physiology/helpers';
import { categorizeDeathCause } from '../DeathCauses';
import { findSpeciesProfile } from '../../simulation/events/situations/profiles/predatorSpecies';
import { HUMAN_ENCOUNTER_EVENTS as ALL_EVENTS } from '../../data/events/human-encounter-events';

beforeAll(installLocalStorage);

const deer = getSpeciesBundle('white-tailed-deer').config;

describe('hunting seasons', () => {
  it('keeps the firearms hunter to November and makes it pervasive then', () => {
    const hunter = findSpeciesProfile('hunter')!;
    expect(hunter.months).toEqual(['November']);
    expect(hunter.presence).toBeGreaterThan(0);
  });

  it('limits bow season to September through December and marks feeding on as the risky choice', () => {
    const bow = ALL_EVENTS.find((e) => e.id === 'deer-bow-season')!;
    const months = bow.conditions.find((c) => c.type === 'month');
    expect(months && 'months' in months ? months.months : []).toEqual(['September', 'October', 'November', 'December']);
    const feed = bow.choices!.find((c) => c.id === 'continue-feeding')!;
    expect(feed.style).toBe('danger');
    expect(feed.deathChance?.cover?.dense).toBeLessThan(feed.deathChance!.cover!.open);
  });

  it('retires the legacy rifle event in favour of the November encounter', () => {
    expect(ALL_EVENTS.find((e) => e.id === 'deer-hunting-season')!.simulated).toBe(true);
  });

  it('lets a refuge chosen in October cut, and exposure raise, the November encounter rate', () => {
    const hunter = findSpeciesProfile('hunter')!;
    const refuge = hunter.encounterFlagMultipliers!.find((m) => m.flag === 'gun-season-refuge')!;
    const exposed = hunter.encounterFlagMultipliers!.find((m) => m.flag === 'gun-season-exposed')!;
    expect(refuge.multiplier).toBeLessThan(1);
    expect(exposed.multiplier).toBeGreaterThan(1);
  });
});

describe('starvation threshold', () => {
  it('scales with the healthy weight for sex and age', () => {
    const doe = starvationThreshold(deer, 'female', 60);
    const buck = starvationThreshold(deer, 'male', 60);
    expect(buck).toBeGreaterThan(doe);
    expect(doe).toBeGreaterThan(deer.weight.starvationDeath);
    // A yearling starves at a lower weight than an adult of the same sex
    expect(starvationThreshold(deer, 'female', 12)).toBeLessThan(doe);
  });
});

describe('offspring that outlive their parent', () => {
  it('decides the fate of weaned young when the parent dies', () => {
    const rng = createRng(11);
    const young = createOffspring(40, 1, 1, 50, false, deer, rng).map((o) => ({ ...o, independent: true, ageTurns: 30 }));
    const resolved = resolveIndependentOffspring(young, deer, createInitialTime(9), rng);
    for (const o of resolved) {
      expect(o.outlivedParent).toBe(true);
      expect(o.matured || !o.alive).toBe(true);
    }
    const matured = resolved.filter((o) => o.matured).length;
    // Some make it, some don't
    expect(matured).toBeGreaterThan(0);
    expect(matured).toBeLessThan(resolved.length);
  });

  it("gives a father's young the same gestation and weaning as a mother's", () => {
    const rng = createRng(13);
    const repro = deer.reproduction;
    if (repro.type !== 'iteroparous') throw new Error('deer should be iteroparous');
    const [sired] = createOffspring(1, 40, 1, 50, true, deer, rng);
    // Reaches age 1 on the turn its mother gives birth, like a mother's newborn
    expect(sired.ageTurns).toBe(1 - repro.gestationTurns);
    expect(sired.bornOnTurn).toBe(40 + repro.gestationTurns - 1);
    expect(sired.independent).toBe(false);

    // The father dies while the fawn is unborn: it goes on with its mother
    const [resolved] = resolveIndependentOffspring([sired], deer, createInitialTime(10), rng);
    expect(resolved.outlivedParent).toBe(true);
    expect(resolved.matured || !resolved.alive).toBe(true);
    if (resolved.matured) expect(resolved.independent).toBe(true);
  });

  it('leaves dependent and already-matured young alone', () => {
    const rng = createRng(12);
    const [dependent, adult] = createOffspring(2, 1, 1, 50, false, deer, rng);
    const resolved = resolveIndependentOffspring(
      [{ ...dependent, independent: false }, { ...adult, independent: true, matured: true }],
      deer, createInitialTime(9), rng,
    );
    expect(resolved[0].outlivedParent).toBeUndefined();
    expect(resolved[1].outlivedParent).toBeUndefined();
  });
});

describe('death cause categories', () => {
  it.each([
    ['Shot by hunter', 'hunting'],
    ['An arrow through the lungs. You ran a hundred yards before collapsing in the creek bottom.', 'hunting'],
    ['Killed by wolves', 'predation'],
    ['Starvation -- your reserves ran out, and with them everything else.', 'starvation'],
    ['Died of old age at 9 years. Your body, worn by seasons of survival, finally gave out.', 'old-age'],
    ['You misjudged the speed of an oncoming vehicle.', 'vehicle'],
    ['Died from complications of Chronic Wasting Disease (prion).', 'disease'],
    ['Overrun by fire ants.', 'predation'],
    ['Struck down by a peregrine.', 'predation'],
    ['The thrumming came down on you as you rose to breathe. Something hard and spinning split your shell.', 'vehicle'],
    ['You rushed the seal over rotten ice. It broke at the hole, and the current pulled you under the floe.', 'drowning'],
    ['A big male rose off the gravel and came for you at the carcass. He was heavier, and he did not stop.', 'conflict'],
    ['A loud crack from the lit shape. Then nothing.', 'hunting'],
    ['Bright light, filling your eyes. Impact. The ground spins.', 'vehicle'],
    ['Killed by wolves. You froze, and they found you.', 'predation'],
    ['The fire jumped the road. Smoke and heat overwhelmed you.', 'exposure'],
    ['A thudding roar came in low over the open ground and stayed on you however you ran. A crack from above.', 'hunting'],
    ['Exhausted in the fish ladder. The current pushed you back and held you against the grate.', 'exhaustion'],
  ])('%s → %s', (cause, category) => {
    expect(categorizeDeathCause(cause)).toBe(category);
  });
});
