import { describe, it, expect } from 'vitest';
import { getSpeciesBundle } from '../species';
import { StatId } from '../../types/stats';
import type { EventChoice } from '../../types/events';

/** A prime adult elephant's Health as it runs in play */
const ADULT: Partial<Record<StatId, number>> = { [StatId.HEA]: 80, [StatId.WIS]: 85 };

/** A choice's own odds of death (the engine adds the same shared terms to every deadly choice) */
const odds = (c: EventChoice) =>
  (c.deathChance?.probability ?? 0) +
  (c.deathChance?.statModifiers ?? []).reduce((sum, m) => sum + m.factor * (ADULT[m.stat] ?? 50), 0);

const bundle = getSpeciesBundle('african-elephant');
const deadly = bundle.events.filter((e) => e.choices?.some((c) => c.deathChance)).map((e) => [e.id, e] as const);

describe('african elephant deadly decisions', () => {
  it.each(deadly)('%s: a cautious choice is never deadlier than a risky one', (_, event) => {
    const risky = event.choices!.filter((c) => c.style === 'danger' && c.deathChance);
    const cautious = event.choices!.filter((c) => c.style !== 'danger' && c.deathChance);
    for (const r of risky) {
      for (const c of cautious) expect(odds(r), `${r.id} vs ${c.id}`).toBeGreaterThan(odds(c));
    }
    // Where even the cautious way carries a risk, a riskier way is offered too
    if (cautious.length > 0) expect(risky.length).toBeGreaterThan(0);
  });

  it('keeps the death-chance cap above every choice, so odds apply as written', () => {
    const highest = Math.max(...deadly.flatMap(([, e]) => e.choices!.map((c) => c.deathChance?.probability ?? 0)));
    expect(bundle.config.predationVulnerability.deathChanceMax).toBeGreaterThan(highest);
  });
});

describe('african elephant weight', () => {
  it('holds cows near their healthy weight but leaves bulls free to grow', () => {
    const healthy = bundle.config.weight.healthyAdult;
    expect(healthy).toBeDefined();
    const regulators = bundle.events.filter((e) =>
      e.conditions.some((c) => c.type === 'weight_above') &&
      (e.consequences ?? []).some((k) => k.type === 'modify_weight' && k.amount < 0));
    expect(regulators.length).toBeGreaterThan(0);
    for (const event of regulators) {
      expect(event.conditions).toContainEqual({ type: 'sex', sex: 'female' });
      const above = event.conditions.find((c) => c.type === 'weight_above');
      expect(above?.type === 'weight_above' ? above.threshold : 0).toBeGreaterThanOrEqual(healthy!.female);
    }
  });
});
