import { TUTORIAL_STEPS as STEPS } from '../../data/tutorial';
import styles from '../../styles/tutorial.module.css';

interface Props {
  step: number;
  onNext: () => void;
  onSkip: () => void;
}

export function TutorialOverlay({ step, onNext, onSkip }: Props) {
  const currentStep = STEPS[step];
  if (!currentStep) return null;

  const isLast = step === STEPS.length - 1;

  return (
    <div className={styles.overlay}>
      <div className={styles.card} role="dialog" aria-modal="true" aria-labelledby="tutorial-title">
        <div className={styles.stepIndicator}>
          Step {step + 1} of {STEPS.length}
        </div>
        <div className={styles.title} id="tutorial-title">{currentStep.title}</div>
        <div className={styles.description}>{currentStep.description}</div>
        <div className={styles.actions}>
          <button className={styles.skipButton} onClick={onSkip}>
            Skip Tutorial
          </button>
          <button className={styles.continueButton} onClick={onNext}>
            {isLast ? 'Got It' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
