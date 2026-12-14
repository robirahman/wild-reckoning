import { useGameStore } from '../../store/gameStore';
import { useGaugeTooltip } from '../../hooks/useGaugeTooltip';
import { GaugeTooltip } from './GaugeTooltip';
import {
  BODY_CONDITION_DESCRIPTION,
  BODY_CONDITION_IN_PLAY,
  BODY_CONDITION_LABELS,
  bodyConditionScore,
} from './bodyCondition';
import { bodyConditionArt } from '../../data/artManifest';
import styles from '../../styles/stats.module.css';

/** Headline gauge for fat reserves, on the 1-5 body condition scale */
export function BodyConditionGauge() {
  const animal = useGameStore((s) => s.animal);
  const config = useGameStore((s) => s.speciesBundle.config);
  const tooltip = useGaugeTooltip();

  const score = bodyConditionScore(animal, config);
  const level = BODY_CONDITION_LABELS[score];
  const silhouette = bodyConditionArt(config.id, score);

  return (
    <div
      className={`${styles.gauge}${silhouette ? ` ${styles.gaugeWithArt}` : ''}`}
      role="meter"
      aria-label="Body condition"
      aria-valuenow={score}
      aria-valuemin={1}
      aria-valuemax={5}
      aria-valuetext={level}
      {...tooltip.triggerProps}
    >
      {silhouette && <img src={silhouette} alt="" className={styles.gaugeArt} />}
      <div className={styles.gaugeBody}>
        <div className={styles.gaugeHeader}>
          <span className={styles.gaugeLabel}>Body condition</span>
          <span className={styles.gaugeLevel}>{level}</span>
        </div>
        <div className={styles.gaugeTrack}>
          <div className={`${styles.barFill} ${styles.barFillPositive}`} style={{ width: `${score * 20}%` }} />
        </div>
      </div>
      <GaugeTooltip
        id={tooltip.id}
        open={tooltip.open}
        description={BODY_CONDITION_DESCRIPTION}
        inPlay={BODY_CONDITION_IN_PLAY}
      />
    </div>
  );
}
