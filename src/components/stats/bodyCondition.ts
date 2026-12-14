import type { AnimalState } from '../../types/species';
import type { SpeciesConfig } from '../../types/speciesConfig';
import type { BodyConditionScore } from '../../data/artManifest';
import { computeBodyCondition, healthyReferenceWeight } from '../../simulation/physiology/helpers';

export const BODY_CONDITION_LABELS: Record<BodyConditionScore, string> = {
  1: 'Emaciated',
  2: 'Thin',
  3: 'Good',
  4: 'Well fed',
  5: 'Fat',
};

export const BODY_CONDITION_DESCRIPTION =
  'Fat reserves built up over weeks of eating well, or burned by going hungry.';

/** What weight does in play (TurnProcessor, turnSlice starvation debuff, TurnPipeline starvation death) */
export const BODY_CONDITION_IN_PLAY =
  'When you are underweight, predator encounters turn deadlier; starving drains Health, and below a lower weight limit you die.';

type BodyInputs = Pick<AnimalState, 'physiologyState' | 'weight' | 'sex' | 'age'>;

/**
 * Body condition on the 1-5 scale wildlife biologists use. Species with a
 * physiology simulation track it directly. For the rest it is judged from
 * weight: against the healthy-adult weight where the species defines one,
 * otherwise against the weight the species starts the game at, using the
 * same bands as computeBodyCondition.
 */
export function bodyConditionScore(animal: BodyInputs, config: SpeciesConfig): BodyConditionScore {
  let score: number;
  if (animal.physiologyState) {
    score = animal.physiologyState.bodyConditionScore;
  } else if (healthyReferenceWeight(config, animal.sex, animal.age) !== undefined) {
    score = computeBodyCondition(animal.weight, config, animal.sex, animal.age);
  } else {
    const floor = config.weight.starvationDeath;
    const reference = config.startingWeight[animal.sex];
    const ratio = reference > floor ? (animal.weight - floor) / (reference - floor) : 1;
    score = ratio >= 1.6 ? 5 : ratio >= 1.08 ? 4 : ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : 1;
  }
  return Math.min(5, Math.max(1, Math.round(score))) as BodyConditionScore;
}
