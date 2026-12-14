import { describe, it, expect, afterEach } from 'vitest';
import { compareWithSpecies, gradeForFitness } from '../LifeOutcome';
import { FITNESS_DISTRIBUTIONS } from '../../data/fitnessDistributions';

const ID = 'test-species';

afterEach(() => {
  delete FITNESS_DISTRIBUTIONS[ID];
});

describe('grading against the species', () => {
  it('falls back to the fixed scale for species without a distribution', () => {
    expect(compareWithSpecies('honeybee-worker-unknown', 3)).toBeUndefined();
    expect(gradeForFitness(3, 'iteroparous').letter).toBe('B');
  });

  it('grades by percentile among lives that reached breeding age', () => {
    // 100 lives: 30 with none, 30 with one, 20 with two, 10 with three, 10 with five or more
    FITNESS_DISTRIBUTIONS[ID] = { lives: 100, counts: [30, 30, 20, 10, 0, 10] };
    expect(compareWithSpecies(ID, 0)!.grade.letter).toBe('F');
    expect(compareWithSpecies(ID, 1)!.grade.letter).toBe('C'); // ties count half: 0.30 + 0.15 = 0.45, on the C boundary
    expect(compareWithSpecies(ID, 2)!.grade.letter).toBe('B'); // 0.60 + 0.10 = 0.70
    expect(compareWithSpecies(ID, 3)!.grade.letter).toBe('B'); // 0.80 + 0.05 = 0.85
    expect(compareWithSpecies(ID, 9)!.grade.letter).toBe('A'); // top bucket: 0.90 + 0.05
  });

  it('reports how many lives did worse and how many raised none', () => {
    FITNESS_DISTRIBUTIONS[ID] = { lives: 50, counts: [20, 20, 10] };
    const c = compareWithSpecies(ID, 2)!;
    expect(c.fewer).toBeCloseTo(0.8);
    expect(c.none).toBeCloseTo(0.4);
  });

  it('makes an A equally hard for every species', () => {
    // A long-tailed r-selected distribution and a tight K-selected one
    FITNESS_DISTRIBUTIONS[ID] = { lives: 100, counts: [70, 10, 5, 5, 5, 5] };
    expect(compareWithSpecies(ID, 5)!.grade.letter).toBe('A');
    FITNESS_DISTRIBUTIONS[ID] = { lives: 100, counts: [10, 20, 40, 20, 10] };
    expect(compareWithSpecies(ID, 2)!.grade.letter).toBe('C');
    expect(compareWithSpecies(ID, 4)!.grade.letter).toBe('A');
  });
});
