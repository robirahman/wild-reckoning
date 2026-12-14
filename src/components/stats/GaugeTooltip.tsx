import type { ReactNode } from 'react';
import styles from '../../styles/stats.module.css';

/** What a gauge means and what it does in play, shown on hover or focus */
export function GaugeTooltip({ id, open, description, inPlay, children }: {
  id: string;
  open: boolean;
  description: string;
  inPlay: string;
  children?: ReactNode;
}) {
  return (
    <div id={id} role="tooltip" className={styles.tooltip} hidden={!open}>
      <p className={styles.tooltipDesc}>{description}</p>
      <p className={styles.tooltipInPlay}><strong>In play:</strong> {inPlay}</p>
      {children}
    </div>
  );
}
