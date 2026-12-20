import { INJURY_ICONS, artUrl } from '../../data/artManifest';
import styles from '../../styles/health.module.css';

interface InjuryCardProps {
  injuryId: string;
  name: string;
  description: string;
}

export function InjuryCard({ injuryId, name, description }: InjuryCardProps) {
  const icon = INJURY_ICONS[injuryId];
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        {icon && <img src={artUrl(icon)} alt="" className={styles.cardIcon} />}
        <span className={styles.cardName}>{name}</span>
      </div>
      <p className={styles.injuryDescription}>{description}</p>
    </div>
  );
}
