import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { getAllSpeciesBundles } from '../data/species';
import { hasSaveGame, deleteSaveGame } from '../store/persistence';
import type { SpeciesDataBundle } from '../types/speciesConfig';
import type { Backstory } from '../types/species';
import type { Difficulty } from '../types/difficulty';
import { DIFFICULTY_DESCRIPTIONS } from '../types/difficulty';
import { AchievementList } from './achievements/AchievementList';
import { ScenarioSelect } from './ScenarioSelect';
import { Encyclopedia } from './Encyclopedia';
import { SpeciesComparison } from './SpeciesComparison';
import { getUnlockHint } from '../data/speciesUnlocks';
import { useAchievementStore } from '../store/achievementStore';
import { useSpeciesUnlocks } from '../hooks/useSpeciesUnlocks';
import { isCaptive } from '../engine/captivity';
import { SCENARIOS } from '../data/scenarios';
import { ThemeToggle } from './ThemeToggle';
import { SPECIES_PORTRAITS, artUrl } from '../data/artManifest';
import { speciesAccentStyle } from '../data/speciesAccents';
import styles from '../styles/startscreen.module.css';

export function StartScreen() {
  const startGame = useGameStore((s) => s.startGame);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const allBundles = getAllSpeciesBundles();
  const saveExists = hasSaveGame();
  const [subScreen, setSubScreen] = useState<'none' | 'scenarios' | 'encyclopedia' | 'comparison'>('none');
  const [resumeFailed, setResumeFailed] = useState(false);
  const allSpeciesUnlocked = useAchievementStore((s) => s.allSpeciesUnlocked);
  const setAllSpeciesUnlocked = useAchievementStore((s) => s.setAllSpeciesUnlocked);

  const [mode, setMode] = useState<'wild' | 'farm'>('wild');

  const filteredBundles = allBundles.filter((b) => isCaptive(b.config) === (mode === 'farm'));

  const { isUnlocked: isSpeciesUnlocked } = useSpeciesUnlocks();
  const unlockedBundles = filteredBundles.filter((b) => isSpeciesUnlocked(b.config.id));
  const lockedBundles = filteredBundles.filter((b) => !isSpeciesUnlocked(b.config.id));

  const [chosenSpeciesId, setSelectedSpeciesId] = useState((unlockedBundles[0] ?? filteredBundles[0]).config.id);
  // A species can lock again (the "All species" option turned off): fall back to a playable one
  const selectedSpeciesId = isSpeciesUnlocked(chosenSpeciesId)
    ? chosenSpeciesId
    : (unlockedBundles[0] ?? filteredBundles[0]).config.id;
  const selectedBundle = allBundles.find((b) => b.config.id === selectedSpeciesId)!;

  const [selectedBackstoryType, setSelectedBackstoryType] = useState(selectedBundle.backstories[0].type);
  const [selectedSex, setSelectedSex] = useState<'male' | 'female'>('female');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('normal');
  const [seedInput, setSeedInput] = useState<string>('');

  const toggleMode = () => {
    const newMode = mode === 'wild' ? 'farm' : 'wild';
    setMode(newMode);
    const firstOfNewMode = allBundles.find((b) => isCaptive(b.config) === (newMode === 'farm'));
    if (firstOfNewMode) {
      handleSpeciesChange(firstOfNewMode);
    }
  };

  // Reset backstory when species changes
  const handleSpeciesChange = (bundle: SpeciesDataBundle) => {
    setSelectedSpeciesId(bundle.config.id);
    setSelectedBackstoryType(bundle.backstories[0].type);
  };

  const backstory: Backstory = selectedBundle.backstories.find((b) => b.type === selectedBackstoryType)
    ?? selectedBundle.backstories[0];

  const handleStartGame = () => {
    const seed = seedInput.trim() !== '' ? parseInt(seedInput, 10) : undefined;
    startGame(selectedSpeciesId, backstory, selectedSex, selectedDifficulty, isNaN(seed as number) ? undefined : seed);
  };

  const handleScenarioSelect = (scenarioId: string) => {
    const scenario = SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;
    const bundle = allBundles.find((b) => b.config.id === scenario.speciesId);
    if (!bundle) return;
    const scenarioBackstory = scenario.backstoryType
      ? bundle.backstories.find((b) => b.type === scenario.backstoryType) ?? bundle.backstories[0]
      : bundle.backstories[0];
    const sex = scenario.sex ?? 'female';
    startGame(scenario.speciesId, scenarioBackstory, sex, scenario.difficulty, undefined, scenario);
  };

  if (subScreen === 'scenarios') {
    return <ScenarioSelect onSelect={handleScenarioSelect} onBack={() => setSubScreen('none')} />;
  }
  if (subScreen === 'encyclopedia') {
    return <Encyclopedia onBack={() => setSubScreen('none')} />;
  }
  if (subScreen === 'comparison') {
    return <SpeciesComparison onBack={() => setSubScreen('none')} />;
  }

  return (
    <div className={styles.container}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
        <ThemeToggle />
      </div>
      <h1 className={styles.title}>
        Wild Reckoning
      </h1>
      <p className={styles.subtitle}>
        A wildlife survival simulator
      </p>

      {saveExists && (
        <button
          onClick={() => setResumeFailed(!resumeGame())}
          className={styles.resumeButton}
        >
          Resume Game
        </button>
      )}
      {saveExists && resumeFailed && (
        <div role="alert" className={styles.resumeError}>
          This save couldn't be loaded. It may be from an incompatible version of the game.{' '}
          <button
            onClick={() => { deleteSaveGame(); setResumeFailed(false); }}
            className={styles.navButton}
          >
            Delete save
          </button>
        </div>
      )}

      {/* ── Species Selector (locked species are summarized below Begin) ── */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>{mode === 'farm' ? 'Farm Animals' : 'Wild Species'}</h3>
        <div className={styles.columnGroup}>
          {unlockedBundles.map((bundle) => {
            const isSelected = selectedSpeciesId === bundle.config.id;
            const portrait = SPECIES_PORTRAITS[bundle.config.id];
            return (
              <button
                key={bundle.config.id}
                onClick={() => handleSpeciesChange(bundle)}
                aria-pressed={isSelected}
                className={`${styles.speciesButton} ${isSelected ? styles.selected : ''}${portrait ? ` ${styles.withPortrait}` : ''}`}
                style={speciesAccentStyle(bundle.config.id)}
              >
                {portrait && <img src={artUrl(portrait)} alt="" className={styles.speciesPortrait} />}
                <div>
                  <div className={`${styles.speciesName} ${isSelected ? styles.selected : ''}`}>
                    {bundle.config.name}
                    <span className={styles.scientificName}>
                      ({bundle.config.scientificName})
                    </span>
                  </div>
                  <div className={styles.speciesDescription}>
                    {bundle.config.description}
                  </div>
                  <div className={styles.speciesRegion}>
                    {bundle.config.defaultRegionDisplayName}
                    {bundle.config.reproduction.type === 'semelparous' && ' — Semelparous lifecycle'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Sex Selector ── */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Sex</h3>
        <div className={styles.rowGroup}>
          {(['female', 'male'] as const).map((sex) => (
            <button
              key={sex}
              onClick={() => setSelectedSex(sex)}
              className={`${styles.toggleButton} ${selectedSex === sex ? styles.selected : ''}`}
            >
              {sex === 'female'
                ? `\u2640 ${selectedBundle.config.templateVars.femaleNoun.charAt(0).toUpperCase() + selectedBundle.config.templateVars.femaleNoun.slice(1)}`
                : `\u2642 ${selectedBundle.config.templateVars.maleNoun.charAt(0).toUpperCase() + selectedBundle.config.templateVars.maleNoun.slice(1)}`
              }
            </button>
          ))}
        </div>
      </div>

      {/* ── Backstory Selector ── */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Backstory</h3>
        <div className={styles.columnGroup}>
          {selectedBundle.backstories.map((option) => (
            <button
              key={option.type}
              onClick={() => setSelectedBackstoryType(option.type)}
              className={`${styles.backstoryButton} ${backstory.type === option.type ? styles.selected : ''}`}
            >
              <div className={styles.backstoryLabel}>
                {option.label}
              </div>
              <div className={styles.backstoryDescription}>
                {option.description}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Difficulty Selector ── */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Difficulty</h3>
        <div className={styles.rowGroup}>
          {(['easy', 'normal', 'hard'] as const).map((diff) => (
            <button
              key={diff}
              onClick={() => setSelectedDifficulty(diff)}
              className={`${styles.difficultyButton} ${selectedDifficulty === diff ? styles.selected : ''}`}
            >
              <div className={`${styles.difficultyLabel} ${selectedDifficulty === diff ? styles.selected : ''}`}>
                {diff.charAt(0).toUpperCase() + diff.slice(1)}
              </div>
              <div className={styles.difficultyDescription}>
                {DIFFICULTY_DESCRIPTIONS[diff]}
              </div>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleStartGame}
        className={styles.beginButton}
      >
        Begin
      </button>

      {lockedBundles.length > 0 && (
        <details className={styles.disclosure}>
          <summary>Locked species ({lockedBundles.length})</summary>
          <ul className={styles.lockedList}>
            {lockedBundles.map((bundle) => (
              <li key={bundle.config.id}>??? — {getUnlockHint(bundle.config.id)}</li>
            ))}
          </ul>
        </details>
      )}

      <details className={styles.disclosure}>
        <summary>Advanced options</summary>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={allSpeciesUnlocked}
            onChange={(e) => setAllSpeciesUnlocked(e.target.checked)}
          />
          <span>
            All species
            <span className={styles.checkboxHint}>
              Play any species without completing lives to unlock it. Also applies to Challenge Mode.
            </span>
          </span>
        </label>
        <label className={styles.seedLabel} htmlFor="world-seed">World seed (optional)</label>
        <input
          id="world-seed"
          type="text"
          placeholder="Random"
          value={seedInput}
          onChange={(e) => setSeedInput(e.target.value)}
          className={styles.seedInput}
        />
      </details>

      <div className={styles.navRow}>
        <button
          onClick={toggleMode}
          className={styles.navButton}
          style={{ backgroundColor: mode === 'farm' ? 'var(--accent-color)' : undefined }}
        >
          {mode === 'farm' ? 'Switch to Wild Life' : 'Farm Animal Mode \uD83D\uDC16'}
        </button>
        <button
          onClick={() => setSubScreen('scenarios')}
          className={styles.navButton}
        >
          Challenge Mode
        </button>
        <button
          onClick={() => setSubScreen('encyclopedia')}
          className={styles.navButton}
        >
          Encyclopedia
        </button>
        <button
          onClick={() => setSubScreen('comparison')}
          className={styles.navButton}
        >
          Compare Species
        </button>
      </div>

      <AchievementList />
    </div>
  );
}
