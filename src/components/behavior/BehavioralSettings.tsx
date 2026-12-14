import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { usePresetStore } from '../../store/presetStore';
import { BEHAVIOR_LABELS, BEHAVIOR_DESCRIPTIONS, type BehavioralSettings as BehaviorType } from '../../types';
import { DEFAULT_ATTENTION_BUDGET, behaviorPointsUsed, type BehaviorLevel } from '../../types/behavior';
import styles from '../../styles/behavior.module.css';
import { InstinctBadges } from './InstinctBadges';

const DISPLAYED_SETTINGS: (keyof BehaviorType)[] = [
  'foraging', 'belligerence', 'mating', 'caution', 'exploration', 'sociability',
];

export function BehavioralSettings() {
  const settings = useGameStore((s) => s.behavioralSettings);
  const updateSetting = useGameStore((s) => s.updateBehavioralSetting);
  const loadSettings = useGameStore((s) => s.loadBehavioralSettings);
  const config = useGameStore((s) => s.speciesBundle.config);
  const [expandedSetting, setExpandedSetting] = useState<keyof BehaviorType | null>(null);
  const [presetName, setPresetName] = useState('');
  const popupIdBase = useId();
  // The open setting's button and popup, so a press anywhere else can close it
  const openWrapperRef = useRef<HTMLDivElement | null>(null);
  const triggerRefs = useRef<Partial<Record<keyof BehaviorType, HTMLButtonElement | null>>>({});
  const popupRef = useRef<HTMLDivElement | null>(null);

  // Keep the open popup inside the viewport: on a phone a setting near the right edge
  // would otherwise push its popup off screen
  useLayoutEffect(() => {
    const popup = popupRef.current;
    if (!popup) return;
    popup.style.left = '';
    const margin = 8;
    const rect = popup.getBoundingClientRect();
    const overflowRight = rect.right - (document.documentElement.clientWidth - margin);
    const overflowLeft = margin - rect.left;
    if (overflowRight > 0) popup.style.left = `${-Math.min(overflowRight, rect.left - margin)}px`;
    else if (overflowLeft > 0) popup.style.left = `${overflowLeft}px`;
  }, [expandedSetting]);

  // Close the open popup on a press outside it, or on Escape (focus goes back to its button)
  useEffect(() => {
    if (!expandedSetting) return;
    const onPointerDown = (e: PointerEvent) => {
      if (openWrapperRef.current && !openWrapperRef.current.contains(e.target as Node)) {
        setExpandedSetting(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      triggerRefs.current[expandedSetting]?.focus();
      setExpandedSetting(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [expandedSetting]);

  // Attention budget: total slider points cannot exceed the species' budget
  const baseBudget = config.attentionBudget ?? DEFAULT_ATTENTION_BUDGET;
  const remaining = baseBudget - behaviorPointsUsed(settings);

  const presets = usePresetStore((s) => s.presets);
  const savePreset = usePresetStore((s) => s.savePreset);
  const deletePreset = usePresetStore((s) => s.deletePreset);

  const handleLoadPreset = (name: string) => {
    const preset = presets[name];
    if (!preset) return;
    loadSettings({ ...settings, ...preset });
  };

  const handleSavePreset = () => {
    const trimmed = presetName.trim();
    if (!trimmed) return;
    savePreset(trimmed, { ...settings });
    setPresetName('');
  };

  const presetNames = Object.keys(presets);

  return (
    <div className={styles.behaviorBar}>
      <span className={styles.label}>Behavioral Settings:</span>
      <span className={styles.budgetLabel} style={{ opacity: remaining <= 2 ? 1 : 0.6 }}>
        ({remaining} pts remaining)
      </span>
      <InstinctBadges />
      {DISPLAYED_SETTINGS.map((key) => {
        const isOpen = expandedSetting === key;
        const popupId = `${popupIdBase}-${key}`;
        return (
          <div
            key={key}
            ref={isOpen ? openWrapperRef : undefined}
            style={{ position: 'relative' }}
            onBlur={(e) => {
              // Tabbing out of the open popup closes it; pointer presses are handled above
              const next = e.relatedTarget as Node | null;
              if (isOpen && next && !e.currentTarget.contains(next)) setExpandedSetting(null);
            }}
          >
            <button
              ref={(el) => { triggerRefs.current[key] = el; }}
              className={styles.settingButton}
              title={BEHAVIOR_DESCRIPTIONS[key]}
              onClick={() => setExpandedSetting(isOpen ? null : key)}
              aria-label={`${BEHAVIOR_LABELS[key]}: level ${settings[key]} of 5`}
              aria-expanded={isOpen}
              aria-controls={isOpen ? popupId : undefined}
            >
              {BEHAVIOR_LABELS[key]} ({settings[key]})
            </button>
            {isOpen && (
              <div
                id={popupId}
                ref={popupRef}
                className={styles.settingPopup}
                role="group"
                aria-label={`${BEHAVIOR_LABELS[key]} level`}
              >
                <div className={styles.popupTitle}>{BEHAVIOR_LABELS[key]}</div>
                <p className={styles.popupDesc}>{BEHAVIOR_DESCRIPTIONS[key]}</p>
                <div className={styles.sliderRow}>
                  {([1, 2, 3, 4, 5] as BehaviorLevel[]).map((val) => {
                    const overBudget = val > settings[key] && (val - settings[key]) > remaining;
                    return (
                      <button
                        key={val}
                        className={`${styles.sliderDot} ${settings[key] === val ? styles.sliderDotActive : ''}${overBudget ? ` ${styles.sliderDotDisabled}` : ''}`}
                        onClick={() => {
                          if (overBudget) return;
                          updateSetting(key, val);
                          setExpandedSetting(null);
                          triggerRefs.current[key]?.focus();
                        }}
                        aria-label={`Set ${BEHAVIOR_LABELS[key]} to level ${val}${overBudget ? ' (not enough points)' : ''}`}
                        aria-pressed={settings[key] === val}
                        aria-disabled={overBudget || undefined}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Preset controls */}
      <div className={styles.presetRow}>
        {presetNames.length > 0 && (
          <span className={styles.presetGroup}>
            {presetNames.map((name) => (
              <span key={name} className={styles.presetChip}>
                <button
                  className={styles.presetButton}
                  onClick={() => handleLoadPreset(name)}
                  title={`Load preset: ${name}`}
                >
                  {name}
                </button>
                <button
                  className={styles.presetDelete}
                  onClick={() => deletePreset(name)}
                  title={`Delete preset: ${name}`}
                >
                  &times;
                </button>
              </span>
            ))}
          </span>
        )}
        <span className={styles.presetSave}>
          <input
            className={styles.presetInput}
            type="text"
            placeholder="Preset name"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSavePreset(); }}
          />
          <button
            className={styles.settingButton}
            onClick={handleSavePreset}
            disabled={!presetName.trim()}
          >
            Save
          </button>
        </span>
      </div>
    </div>
  );
}
