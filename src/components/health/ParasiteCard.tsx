import { SeverityBadge } from '../common/SeverityBadge';
import type { Severity } from '../../types';
import { PARASITE_ICONS, artUrl } from '../../data/artManifest';
import styles from '../../styles/health.module.css';

interface ParasiteCardProps {
  parasiteId: string;
  name: string;
  severity: Severity;
  effects: string[];
}

export function ParasiteCard({ parasiteId, name, severity, effects }: ParasiteCardProps) {
  const icon = PARASITE_ICONS[parasiteId];
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        {icon && <img src={artUrl(icon)} alt="" className={styles.cardIcon} />}
        <div>
          <span className={styles.cardName}>{name}</span>{' '}
          <SeverityBadge severity={severity} />
        </div>
      </div>
      <ul className={styles.effectsList}>
        {effects.map((effect, i) => (
          <li key={i} className={styles.effectItem}>- {effect}</li>
        ))}
      </ul>
    </div>
  );
}
