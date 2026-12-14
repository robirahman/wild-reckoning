import { describe, it, expect } from 'vitest';
import { bodyConditionScore } from '../bodyCondition';
import { getSpeciesBundle } from '../../../data/species';
import { computeBodyCondition } from '../../../simulation/physiology/helpers';
import type { PhysiologyState } from '../../../simulation/physiology/types';

const deer = getSpeciesBundle('white-tailed-deer').config;
const wolf = getSpeciesBundle('gray-wolf').config;

describe('bodyConditionScore', () => {
  it('uses the physiology simulation when the animal has one', () => {
    const physiologyState = { bodyConditionScore: 2 } as PhysiologyState;
    expect(bodyConditionScore({ physiologyState, weight: 500, sex: 'female', age: 30 }, deer)).toBe(2);
  });

  it('judges a species with a healthy-adult weight the same way the physiology does', () => {
    for (const weight of [45, 70, 100, 130, 160]) {
      expect(bodyConditionScore({ weight, sex: 'female', age: 40 }, deer))
        .toBe(computeBodyCondition(weight, deer, 'female', 40));
    }
  });

  it('judges other species against their starting weight', () => {
    const start = wolf.startingWeight.female;
    expect(bodyConditionScore({ weight: start, sex: 'female', age: 24 }, wolf)).toBe(3);
    expect(bodyConditionScore({ weight: wolf.weight.starvationDeath + 1, sex: 'female', age: 24 }, wolf)).toBe(1);
    expect(bodyConditionScore({ weight: start * 1.8, sex: 'female', age: 24 }, wolf)).toBe(5);
  });
});
