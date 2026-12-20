import { useGameStore } from '../../store/gameStore';
import { InjuryCard } from './InjuryCard';
import styles from '../../styles/health.module.css';

export function HealthComplications() {
  const injuries = useGameStore((s) => s.animal.injuries);
  const definitions = useGameStore((s) => s.speciesBundle.injuries);

  if (injuries.length === 0) return null;

  return (
    <section className={styles.healthSection}>
      <h3 className={styles.sectionTitle}>Health Complications</h3>
      {injuries.map((injury, i) => (
        <InjuryCard
          // The same injury can land on the same body part twice
          key={`${injury.definitionId}-${injury.bodyPartDetail}-${injury.acquiredOnTurn}-${i}`}
          injuryId={injury.definitionId}
          name={definitions[injury.definitionId]?.name
            ?? injury.definitionId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
          description={`Your ${injury.bodyPartDetail} was injured. ${injury.turnsRemaining} turns remaining until healed${injury.isResting ? ' (resting)' : ' (not resting — risk of worsening)'}.`}
        />
      ))}
    </section>
  );
}
