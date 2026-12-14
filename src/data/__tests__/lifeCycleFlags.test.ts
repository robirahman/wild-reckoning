import { describe, it, expect } from 'vitest';
import { getSpeciesBundle } from '../species';
import type { Consequence, EventCondition, GameEvent } from '../../types/events';
import type { SpeciesConfig } from '../../types/speciesConfig';

/**
 * Life-cycle wiring for the species calibrated against field survival
 * (arctic tern, strawberry poison frog, monarch). Each of these once had a
 * breeding or life-stage event waiting on a flag that nothing set (the
 * monarch's caterpillar flag, a tern flag borrowed by the frog) or setting
 * one that nothing cleared (a tern female who refused one male never bred
 * again), which silently removed whole stages of their lives.
 */
const SPECIES = ['arctic-tern', 'poison-dart-frog', 'monarch-butterfly'];

function consequencesOf(e: GameEvent): Consequence[] {
  return [
    ...(e.consequences ?? []),
    ...(e.choices ?? []).flatMap((c) => c.consequences),
    ...(e.subEvents ?? []).flatMap((s) => s.consequences ?? []),
  ];
}

function conditionsOf(e: GameEvent): EventCondition[] {
  return [...e.conditions, ...(e.subEvents ?? []).flatMap((s) => s.conditions ?? [])];
}

/** Flags the engine itself sets or clears for a species, from its config */
function engineFlags(config: SpeciesConfig): string[] {
  const flags: string[] = [];
  const r = config.reproduction;
  if (r.type === 'iteroparous') flags.push(r.pregnantFlag, r.dependentFlag, r.independenceFlag);
  else flags.push(r.spawningCompleteFlag);
  // The mated flag is set and cleared each season; a challenge flag is cleared
  // once the engine settles the contest
  flags.push(r.maleCompetition.matedFlag, r.maleCompetition.challengeFlag);
  if (config.migration) flags.push(config.migration.migratedFlag, config.migration.returnFlag);
  return flags;
}

/** Flags the engine clears at the start of each breeding season */
const SEASON_RESET = ['rut-seen', 'courtship-success', 'nest-quality-prime', 'nest-quality-poor'];

describe.each(SPECIES)('%s life-cycle flags', (id) => {
  const { config, events } = getSpeciesBundle(id);
  const set = new Set([
    ...engineFlags(config),
    ...events.flatMap(consequencesOf).flatMap((c) => (c.type === 'set_flag' ? [c.flag] : [])),
  ]);
  const removed = new Set(events.flatMap(consequencesOf).flatMap((c) => (c.type === 'remove_flag' ? [c.flag] : [])));

  it('waits only on flags that something sets', () => {
    const missing = events.flatMap((e) => conditionsOf(e)
      .flatMap((c) => (c.type === 'has_flag' && !set.has(c.flag) ? [`${e.id}: ${c.flag}`] : [])));
    expect(missing).toEqual([]);
  });

  it("doesn't lock an event out for life with a flag it sets itself", () => {
    const clearable = new Set([...engineFlags(config), ...SEASON_RESET, ...removed]);
    const locked = events.flatMap((e) => {
      const gates = new Set(e.conditions.flatMap((c) => (c.type === 'no_flag' ? [c.flag] : [])));
      // One-off milestones are meant to happen once
      if (e.category !== 'reproduction') return [];
      return (e.choices ?? []).flatMap((choice) => choice.consequences
        .flatMap((c) => (c.type === 'set_flag' && gates.has(c.flag) && !clearable.has(c.flag) ? [`${e.id}/${choice.id}: ${c.flag}`] : [])));
    });
    expect(locked).toEqual([]);
  });

  it('gives each sex a breeding choice', () => {
    const r = config.reproduction;
    const breeds = (sex: 'male' | 'female') => events.some((e) => {
      const sexGate = e.conditions.find((c) => c.type === 'sex');
      if (sexGate && sexGate.type === 'sex' && sexGate.sex !== sex) return false;
      return consequencesOf(e).some((c) =>
        c.type === 'start_pregnancy' || c.type === 'sire_offspring' || c.type === 'spawn'
        || (c.type === 'set_flag' && c.flag === r.maleCompetition.challengeFlag && r.maleCompetition.enabled));
    });
    expect(breeds('female')).toBe(true);
    expect(breeds('male')).toBe(true);
  });
});

describe('monarch life stages', () => {
  const { config, events } = getSpeciesBundle('monarch-butterfly');
  const phase = (pid: string) => config.agePhases.find((p) => p.id === pid)!;
  const ageGate = (e: GameEvent) => e.conditions.find((c) => c.type === 'age_range');

  it('keeps caterpillar and chrysalis events inside their age phases', () => {
    const wrong = events.flatMap((e) => {
      const gate = ageGate(e);
      if (e.tags.includes('caterpillar')) {
        return gate?.type === 'age_range' && gate.max !== undefined && gate.max < phase('caterpillar').maxAge! ? [] : [e.id];
      }
      if (e.tags.includes('chrysalis')) {
        const p = phase('chrysalis');
        return gate?.type === 'age_range' && gate.min === p.minAge && gate.max !== undefined && gate.max < p.maxAge! ? [] : [e.id];
      }
      return [];
    });
    expect(wrong).toEqual([]);
  });

  it('keeps flight, predators of the wing and mating for the adult butterfly', () => {
    const adultMin = phase('adult-butterfly').minAge;
    const ids = ['monarch-bird-attack', 'monarch-spider-web', 'monarch-robber-fly', 'monarch-dragonfly-pursuit',
      'monarch-praying-mantis', 'monarch-mating-encounter', 'monarch-male-courtship', 'monarch-cold-snap', 'monarch-magnetic-navigation'];
    const early = ids.filter((eid) => {
      const gate = ageGate(events.find((e) => e.id === eid)!);
      return !(gate?.type === 'age_range' && (gate.min ?? 0) >= adultMin);
    });
    expect(early).toEqual([]);
  });
});
