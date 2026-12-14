import { useEffect, useState } from 'react';
import { TurnHeader } from '../header/TurnHeader';
import { SequentialEventReveal } from '../events/SequentialEventReveal';
import { StatsPanel } from '../stats/StatsPanel';
import { ParasiticInfections } from '../health/ParasiticInfections';
import { HealthComplications } from '../health/HealthComplications';
import { BehavioralSettings } from '../behavior/BehavioralSettings';
import { TurnResultsScreen } from '../results/TurnResultsScreen';
import { EventHistoryPanel } from '../history/EventHistoryPanel';
import { JournalView } from '../JournalView';
import { TutorialOverlay } from '../tutorial/TutorialOverlay';
import { AchievementPopup } from '../achievements/AchievementPopup';
import { useGameEngine } from '../../hooks/useGameEngine';
import { useAudio } from '../../hooks/useAudio';
import { useGameStore } from '../../store/gameStore';
import { ThemeToggle } from '../ThemeToggle';
import { AudioControls } from '../AudioControls';
import styles from '../../styles/layout.module.css';

import { MapPanel } from '../MapPanel';
import { GameControls } from '../header/GameControls';

export function GameLayout() {
  const { startTurn, showingResults } = useGameEngine();
  const phase = useGameStore((s) => s.phase);
  const turnPhase = useGameStore((s) => s.turnPhase);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const advanceTutorial = useGameStore((s) => s.advanceTutorial);
  const skipTutorial = useGameStore((s) => s.skipTutorial);
  const [showHistory, setShowHistory] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  useAudio();

  // The start screen is long; a new game should open at its first event, not mid-page
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Start a turn whenever one is due: a new game, a new generation, or a
  // resumed save from between turns. The pipeline ignores repeat calls.
  useEffect(() => {
    if (phase === 'playing' && turnPhase === 'awaiting-start') {
      startTurn();
    }
  }, [phase, turnPhase, startTurn]);

  return (
    <div className={styles.gameLayout}>
      <header className={styles.header}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <TurnHeader onToggleHistory={() => setShowHistory((h) => !h)} />
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <GameControls />
            <button
              onClick={() => setShowJournal((j) => !j)}
              style={{
                background: 'none',
                border: '1px solid var(--color-border)',
                borderRadius: 4,
                padding: '2px 8px',
                cursor: 'pointer',
                fontFamily: 'var(--font-ui)',
                fontSize: '0.75rem',
              }}
            >
              Journal
            </button>
            <AudioControls />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {showHistory && <EventHistoryPanel onClose={() => setShowHistory(false)} />}
      {showJournal && <JournalView onClose={() => setShowJournal(false)} />}

      {tutorialStep !== null && (
        <TutorialOverlay
          step={tutorialStep}
          onNext={advanceTutorial}
          onSkip={skipTutorial}
        />
      )}

      <main className={styles.events} role="region" aria-label="Events area">
        {showingResults ? (
          <TurnResultsScreen />
        ) : (
          <SequentialEventReveal />
        )}
      </main>

      <aside className={styles.sidebar} role="complementary" aria-label="Stats and health sidebar">
        <MapPanel />
        <StatsPanel />
        <ParasiticInfections />
        <HealthComplications />
      </aside>

      <footer className={styles.behavior} role="region" aria-label="Behavioral settings bar">
        <BehavioralSettings />
      </footer>

      <AchievementPopup />
    </div>
  );
}
