import { useMemo, useState } from 'react';
import { AnimalIdentity } from './AnimalIdentity';
import { StatCategory } from './StatCategory';
import { StatBar } from './StatBar';
import { BodyConditionGauge } from './BodyConditionGauge';
import { useGameStore } from '../../store/gameStore';
import { StatId, StatCategory as StatCategoryEnum, computeEffectiveValue } from '../../types';
import { STAT_NAMES, STAT_DESCRIPTIONS } from '../../types/stats';
import type { StatModifier } from '../../types/stats';
import styles from '../../styles/stats.module.css';

const CATEGORIES = [
  {
    label: StatCategoryEnum.PHYSICAL,
    stats: [StatId.IMM, StatId.CLI, StatId.HOM] as StatId[],
  },
  {
    label: StatCategoryEnum.MENTAL,
    stats: [StatId.TRA, StatId.ADV, StatId.NOV] as StatId[],
  },
  {
    label: StatCategoryEnum.FITNESS,
    stats: [StatId.WIS, StatId.HEA, StatId.STR] as StatId[],
  },
];

export type StatTrend = 'up' | 'down' | 'stable';

function computeTrends(
  current: Record<StatId, number>,
  history: { statSnapshot: Record<StatId, number> }[],
): Record<StatId, StatTrend> {
  const trends = {} as Record<StatId, StatTrend>;
  const lookback = history.slice(-4);

  for (const statId of Object.values(StatId)) {
    if (lookback.length === 0) {
      trends[statId] = 'stable';
      continue;
    }

    const pastValues = lookback
      .map((r) => r.statSnapshot[statId])
      .filter((v) => v !== undefined && v !== 0);

    if (pastValues.length === 0) {
      trends[statId] = 'stable';
      continue;
    }

    const avg = pastValues.reduce((a, b) => a + b, 0) / pastValues.length;
    const delta = current[statId] - avg;

    if (delta > 3) trends[statId] = 'up';
    else if (delta < -3) trends[statId] = 'down';
    else trends[statId] = 'stable';
  }

  return trends;
}

/** The headline gauges, in plain words; the nine stats sit below as their breakdown */
const HEADLINE_STATS: { statId: StatId; label: string }[] = [
  { statId: StatId.HEA, label: 'Health' },
  { statId: StatId.STR, label: 'Stress' },
  { statId: StatId.WIS, label: 'Experience' },
];

const ALL_STAT_IDS = new Set<string>(Object.values(StatId));

export function StatsPanel() {
  const stats = useGameStore((s) => s.animal.stats);
  const turnHistory = useGameStore((s) => s.turnHistory);
  const highlightedStat = useGameStore((s) => s.highlightedStat);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Compute effective values for display
  const effectiveValues = useMemo(() => {
    const vals = {} as Record<StatId, number>;
    for (const statId of Object.values(StatId)) {
      vals[statId] = computeEffectiveValue(stats[statId]);
    }
    return vals;
  }, [stats]);

  // Collect all modifiers for tooltips
  const allModifiers = useMemo(() => {
    const mods: StatModifier[] = [];
    for (const statId of Object.values(StatId)) {
      mods.push(...stats[statId].modifiers);
    }
    return mods;
  }, [stats]);

  const trends = useMemo(
    () => computeTrends(effectiveValues, turnHistory),
    [effectiveValues, turnHistory],
  );

  const social = useGameStore((s) => s.animal.social);

  // A result badge pointing at a stat opens the breakdown so the stat can be seen
  const highlightIsStat = !!highlightedStat && ALL_STAT_IDS.has(highlightedStat);
  const showDetails = detailsOpen || highlightIsStat;

  return (
    <div className={styles.statsPanel}>
      <h2 className={styles.title}>Your Stats</h2>
      <AnimalIdentity />
      {social.rank !== 'lone' && (
        <div style={{ 
          marginBottom: 16, 
          padding: '8px 12px', 
          background: 'rgba(255,255,255,0.05)', 
          borderRadius: 4,
          fontFamily: 'var(--font-ui)',
          fontSize: '0.9rem',
          textAlign: 'center'
        }}>
          <span style={{ color: 'var(--color-text-muted)' }}>Pack Rank: </span>
          <span style={{ fontWeight: 'bold', textTransform: 'capitalize' }}>{social.rank}</span>
          <span style={{ marginLeft: 8, fontSize: '0.8rem' }}>(Dominance: {social.dominance})</span>
        </div>
      )}
      <div className={styles.headline}>
        <BodyConditionGauge />
        {HEADLINE_STATS.map(({ statId, label }) => (
          <StatBar
            key={statId}
            variant="headline"
            label={label}
            statId={statId}
            value={effectiveValues[statId]}
            trend={trends[statId]}
            modifiers={allModifiers}
            highlighted={highlightedStat === statId}
          />
        ))}
      </div>
      <button
        type="button"
        className={styles.detailsToggle}
        aria-expanded={showDetails}
        aria-controls="stat-breakdown"
        onClick={() => setDetailsOpen((open) => !open)}
      >
        <span aria-hidden="true">{showDetails ? '\u25BE' : '\u25B8'}</span>
        {showDetails ? 'Hide stat breakdown' : 'Show stat breakdown'}
        <span className={styles.detailsToggleCount}>(all 9 stats)</span>
      </button>
      <div id="stat-breakdown" className={styles.categories} hidden={!showDetails}>
        {CATEGORIES.map((cat) => (
          <StatCategory
            key={cat.label}
            label={cat.label}
            stats={cat.stats}
            values={effectiveValues}
            trends={trends}
            modifiers={allModifiers}
            highlightedStat={highlightedStat}
          />
        ))}
      </div>
      {highlightedStat && highlightedStat in STAT_DESCRIPTIONS && (
        <div className={styles.statInfoBox}>
          <strong>{STAT_NAMES[highlightedStat as StatId]}</strong>: {STAT_DESCRIPTIONS[highlightedStat as StatId]}
        </div>
      )}
    </div>
  );
}
