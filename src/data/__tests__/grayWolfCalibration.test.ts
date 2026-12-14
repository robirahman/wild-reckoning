import { describe, it, expect } from 'vitest';
import { getSpeciesBundle } from '../species';
import { StatId } from '../../types/stats';
import type { EventChoice } from '../../types/events';

/** A wolf's Health and Wisdom as they run in play */
const ADULT: Partial<Record<StatId, number>> = { [StatId.HEA]: 55, [StatId.WIS]: 85 };

/** A choice's own odds of death (the engine adds the same shared terms to every deadly choice) */
const odds = (c: EventChoice) =>
  (c.deathChance?.probability ?? 0) +
  (c.deathChance?.statModifiers ?? []).reduce((sum, m) => sum + m.factor * (ADULT[m.stat] ?? 50), 0);

const bundle = getSpeciesBundle('gray-wolf');
const deadly = bundle.events.filter((e) => e.choices?.some((c) => c.deathChance)).map((e) => [e.id, e] as const);

describe('gray wolf deadly decisions', () => {
  it.each(deadly)('%s: a cautious choice is never deadlier than a risky one', (_, event) => {
    const risky = event.choices!.filter((c) => c.style === 'danger' && c.deathChance);
    const cautious = event.choices!.filter((c) => c.style !== 'danger' && c.deathChance);
    for (const r of risky) {
      for (const c of cautious) expect(odds(r), `${r.id} vs ${c.id}`).toBeGreaterThan(odds(c));
    }
    // Where even the cautious way carries a risk, a riskier way is offered too
    if (cautious.length > 0) expect(risky.length).toBeGreaterThan(0);
  });
});

describe('gray wolf breeding', () => {
  it('only a wolf of breeding age can win the alpha contest that sires a litter', () => {
    const repro = bundle.config.reproduction;
    if (repro.type !== 'iteroparous') throw new Error('wolves are iteroparous');
    const contests = bundle.events.filter((e) =>
      e.choices?.some((c) => c.consequences.some((k) => k.type === 'set_flag' && k.flag === repro.maleCompetition.challengeFlag)));
    expect(contests.length).toBeGreaterThan(0);
    for (const event of contests) {
      const age = event.conditions.find((c) => c.type === 'age_range');
      expect(age?.type === 'age_range' ? age.min : undefined, event.id).toBeGreaterThanOrEqual(repro.matingMinAge);
    }
  });
});
