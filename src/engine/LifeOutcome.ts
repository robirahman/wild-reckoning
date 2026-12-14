/**
 * How a life ended, in reproductive terms. The letter grade measures a
 * biological outcome (offspring that reached adulthood), not how well the
 * player played, so it's withheld for animals that never had a chance to breed.
 */

import type { SpeciesConfig } from '../types/speciesConfig';
import type { ReproductionState } from '../types/reproduction';
import type { AnimalState } from '../types/species';
import { isCaptive } from './captivity';
import { FITNESS_DISTRIBUTIONS } from '../data/fitnessDistributions';
import type { FitnessDistribution } from '../data/fitnessDistributions';

export interface LifeGrade {
  letter: string;
  color: string;
}

/** Where a life sits among simulated lives of its own species */
export interface SpeciesComparison {
  /** Share of lives (0–1) that raised fewer offspring to adulthood */
  fewer: number;
  /** Share of lives (0–1) that raised none */
  none: number;
  distribution: FitnessDistribution;
}

export interface LifeOutcome {
  /** Null when the animal never had a chance to reproduce */
  grade: LifeGrade | null;
  /** Why there's no grade */
  note?: string;
  /** How this life compares with others of its species, where known */
  comparison?: SpeciesComparison;
}

const GRADE_COLORS: Record<string, string> = {
  A: '#3a8a3a',
  B: '#5a9e5a',
  C: 'var(--color-text)',
  D: '#c87533',
  F: 'var(--color-danger)',
};

/**
 * Grade a life against simulated lives of the same species. No offspring
 * reaching adulthood is always an F; otherwise the grade follows the
 * percentile (ties counted half), so each species' A is its top tenth.
 */
export function compareWithSpecies(speciesId: string, fitness: number): (SpeciesComparison & { grade: LifeGrade }) | undefined {
  const distribution = FITNESS_DISTRIBUTIONS[speciesId];
  if (!distribution || distribution.lives === 0) return undefined;
  const { counts, lives } = distribution;
  const bucket = Math.min(fitness, counts.length - 1);
  const fewer = counts.slice(0, bucket).reduce((a, b) => a + b, 0) / lives;
  const same = (counts[bucket] ?? 0) / lives;
  // A hair of tolerance so shares on a boundary (0.30 + 0.15) don't fall short in floating point
  const percentile = fewer + same / 2 + 1e-9;
  const letter = fitness === 0 ? 'F'
    : percentile >= 0.9 ? 'A'
    : percentile >= 0.7 ? 'B'
    : percentile >= 0.45 ? 'C'
    : 'D';
  return { fewer, none: counts[0] / lives, distribution, grade: { letter, color: GRADE_COLORS[letter] } };
}

export function gradeForFitness(fitness: number, type: 'iteroparous' | 'semelparous'): LifeGrade {
  if (fitness === 0) return { letter: 'F', color: 'var(--color-danger)' };

  if (type === 'iteroparous') {
    if (fitness === 1) return { letter: 'D', color: '#c87533' };
    if (fitness === 2) return { letter: 'C', color: 'var(--color-text)' };
    if (fitness <= 4) return { letter: 'B', color: '#5a9e5a' };
    return { letter: 'A', color: '#3a8a3a' };
  }
  // Semelparous scale (estimated survivors)
  if (fitness <= 2) return { letter: 'D', color: '#c87533' };
  if (fitness <= 5) return { letter: 'C', color: 'var(--color-text)' };
  if (fitness <= 12) return { letter: 'B', color: '#5a9e5a' };
  return { letter: 'A', color: '#3a8a3a' };
}

/** Age in months at which the species can first breed */
export function breedingAgeMonths(config: SpeciesConfig): number {
  const r = config.reproduction;
  return r.type === 'iteroparous' ? r.matingMinAge : r.spawningMinAge;
}

function hasReproduced(reproduction: ReproductionState): boolean {
  if (reproduction.totalFitness > 0) return true;
  return reproduction.type === 'iteroparous' ? reproduction.offspring.length > 0 : reproduction.spawned;
}

export function getLifeOutcome(
  animal: Pick<AnimalState, 'age'>,
  reproduction: ReproductionState,
  config: SpeciesConfig,
): LifeOutcome {
  if (!hasReproduced(reproduction) && animal.age < breedingAgeMonths(config)) {
    return {
      grade: null,
      note: isCaptive(config)
        ? 'Your life was decided for you. You never had a chance to grow up or raise young.'
        : 'You died before you were old enough to breed, so you never had a chance to raise young.',
    };
  }
  const compared = compareWithSpecies(config.id, reproduction.totalFitness);
  if (compared) {
    const { grade, ...comparison } = compared;
    return { grade, comparison };
  }
  return { grade: gradeForFitness(reproduction.totalFitness, reproduction.type) };
}
