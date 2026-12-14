import { useState } from 'react';
import { StatId, STAT_NAMES, STAT_POLARITY, STAT_DESCRIPTIONS, getStatLevel } from '../../types';
import type { StatModifier } from '../../types/stats';
import type { StatTrend } from './StatsPanel';
import styles from '../../styles/stats.module.css';

interface StatBarProps {
  statId: StatId;
  value: number; // 0-100
  trend?: StatTrend;
  modifiers?: StatModifier[];
  highlighted?: boolean;
}

export function StatBar({ statId, value, trend, modifiers, highlighted }: StatBarProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const name = STAT_NAMES[statId];
  const level = getStatLevel(value);
  const polarity = STAT_POLARITY[statId];
  const description = STAT_DESCRIPTIONS[statId];

  // Trend arrow
  let trendArrow = '';
  let trendClass = styles.trendStable;
  if (trend === 'up') {
    trendArrow = '▲';
    trendClass = polarity === 'negative' ? styles.trendBad : styles.trendGood;
  } else if (trend === 'down') {
    trendArrow = '▼';
    trendClass = polarity === 'negative' ? styles.trendGood : styles.trendBad;
  }

  const activeModifiers = modifiers?.filter((m) => m.stat === statId) ?? [];

  // The bar fills to value%. Red for stats where higher is worse, green where higher is better.
  const fillClass = polarity === 'negative' ? styles.barFillNegative : styles.barFillPositive;

  return (
    <div
      className={`${styles.statBar}${highlighted ? ` ${styles.statBarHighlighted}` : ''}`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      role="meter"
      aria-label={name}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={level}
    >
      <div className={styles.statNameRow}>
        <span className={styles.statName}>{name}</span>
        {trend && trend !== 'stable' && (
          <span className={`${styles.trendArrow} ${trendClass}`}>{trendArrow}</span>
        )}
      </div>
      <div className={styles.barContainer}>
        <div
          className={`${styles.barFill} ${fillClass}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className={styles.statLevel}>{level}</span>

      {showTooltip && (
        <div className={styles.tooltip}>
          <p className={styles.tooltipDesc}>{description}</p>
          {activeModifiers.length > 0 && (
            <div className={styles.tooltipModifiers}>
              <p className={styles.tooltipModTitle}>Active modifiers:</p>
              {activeModifiers.map((m, i) => (
                <p key={i} className={styles.tooltipMod}>
                  <span className={m.amount > 0 ? styles.tooltipModPos : styles.tooltipModNeg}>
                    {m.amount > 0 ? '+' : ''}{m.amount}
                  </span>
                  {' '}{m.source}
                  {m.duration !== undefined && ` (${m.duration}t)`}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
