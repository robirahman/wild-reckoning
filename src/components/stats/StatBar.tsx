import { StatId, STAT_NAMES, STAT_POLARITY, STAT_DESCRIPTIONS, STAT_IN_PLAY, getStatLevel } from '../../types';
import type { StatModifier } from '../../types/stats';
import type { StatTrend } from './StatsPanel';
import { GaugeTooltip } from './GaugeTooltip';
import { useGaugeTooltip } from '../../hooks/useGaugeTooltip';
import styles from '../../styles/stats.module.css';

interface StatBarProps {
  statId: StatId;
  value: number; // 0-100
  trend?: StatTrend;
  modifiers?: StatModifier[];
  highlighted?: boolean;
  /** 'headline' is a full-width gauge with a plain-language label, for the top of the panel */
  variant?: 'detail' | 'headline';
  /** Plain-language name for the headline variant, e.g. "Health" */
  label?: string;
}

export function StatBar({ statId, value, trend, modifiers, highlighted, variant = 'detail', label }: StatBarProps) {
  const tooltip = useGaugeTooltip();
  const name = STAT_NAMES[statId];
  const level = getStatLevel(value);
  const polarity = STAT_POLARITY[statId];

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
  const trendMark = trend && trend !== 'stable' && (
    <span className={`${styles.trendArrow} ${trendClass}`} aria-hidden="true">{trendArrow}</span>
  );

  const activeModifiers = modifiers?.filter((m) => m.stat === statId) ?? [];

  // The bar fills to value%. Red for stats where higher is worse, green where higher is better.
  const fillClass = polarity === 'negative' ? styles.barFillNegative : styles.barFillPositive;
  const fill = <div className={`${styles.barFill} ${fillClass}`} style={{ width: `${value}%` }} />;

  const tooltipBox = (
    <GaugeTooltip id={tooltip.id} open={tooltip.open} description={STAT_DESCRIPTIONS[statId]} inPlay={STAT_IN_PLAY[statId]}>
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
    </GaugeTooltip>
  );

  const meterProps = {
    role: 'meter',
    'aria-label': variant === 'headline' && label ? `${label} (${statId})` : name,
    'aria-valuenow': value,
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuetext': trend && trend !== 'stable' ? `${level}, ${trend === 'up' ? 'rising' : 'falling'}` : level,
    ...tooltip.triggerProps,
  } as const;

  if (variant === 'headline') {
    return (
      <div className={`${styles.gauge}${highlighted ? ` ${styles.gaugeHighlighted}` : ''}`} {...meterProps}>
        <div className={styles.gaugeHeader}>
          <span className={styles.gaugeLabel}>
            {label ?? name}
            <span className={styles.gaugeAbbr}>{statId}</span>
          </span>
          <span className={styles.gaugeLevel}>
            {level} {trendMark}
          </span>
        </div>
        <div className={styles.gaugeTrack}>{fill}</div>
        {tooltipBox}
      </div>
    );
  }

  return (
    <div className={`${styles.statBar}${highlighted ? ` ${styles.statBarHighlighted}` : ''}`} {...meterProps}>
      <div className={styles.statNameRow}>
        <span className={styles.statName}>{name}</span>
        {trendMark}
      </div>
      <div className={styles.barContainer}>{fill}</div>
      <span className={styles.statLevel}>{level}</span>
      {tooltipBox}
    </div>
  );
}
