import { useGameStore } from '../../store/gameStore';
import { saveGame } from '../../store/persistence';
import { FastForwardToggle } from '../FastForwardToggle';
import { AudioControls } from '../AudioControls';
import { ThemeToggle } from '../ThemeToggle';
import { HeaderMenu } from './HeaderMenu';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import styles from '../../styles/header.module.css';

/** Phones fold the less-used controls into a Menu */
const NARROW_HEADER_QUERY = '(max-width: 600px)';

interface Props {
  onToggleJournal: () => void;
}

/** Speed, Save, Quit, Journal, Sound and theme, available at every point in a turn */
export function GameControls({ onToggleJournal }: Props) {
  const returnToMenu = useGameStore((s) => s.returnToMenu);
  const narrow = useMediaQuery(NARROW_HEADER_QUERY);

  const handleSave = () => {
    alert(saveGame(useGameStore.getState())
      ? 'Game saved.'
      : 'The game could not be saved. Your browser storage may be full or disabled.');
  };

  const handleQuit = () => {
    if (confirm('Quit to the main menu? Your progress will be saved.')) {
      saveGame(useGameStore.getState());
      returnToMenu();
    }
  };

  const actions = (
    <>
      <button type="button" onClick={handleSave} className={styles.headerButton}>Save</button>
      <button type="button" onClick={handleQuit} className={`${styles.headerButton} ${styles.quitButton}`}>Quit</button>
      <button type="button" onClick={onToggleJournal} className={styles.headerButton}>Journal</button>
      <AudioControls className={styles.headerButton} />
      <ThemeToggle className={styles.headerButton} />
    </>
  );

  return (
    <div className={styles.controls}>
      <span className={styles.speed}>
        <FastForwardToggle compact />
      </span>
      {narrow ? <HeaderMenu>{actions}</HeaderMenu> : actions}
    </div>
  );
}
