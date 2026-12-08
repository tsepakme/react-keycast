import React, { CSSProperties, useRef, useState } from 'react';
import { useKeyPresses } from '../hooks/useKeyPresses';
import { KeyItem } from './KeyItem';
import { SettingsPanel } from './SettingsPanel';
import { colorWithOpacity, createInitialAppearance, type HudAppearanceField } from './appearance';
// @ts-ignore CSS side-effect imports are handled by the bundler.
import '../styles/keyOverlay.css';
import { KeyOverlayProps } from '../types';

export function KeyOverlay<TTimeout extends number = number, TMaxKeys extends number = number>({
  position = 'bottom-right',
  style = {},
  keyStyle = {},
  maxKeys,
  timeout,
  filterKeys = () => true,
  className = '',
  enableSettings = false,
}: KeyOverlayProps<TTimeout, TMaxKeys>) {
  const resolvedTimeout = timeout ?? 1500;
  const resolvedMaxKeys = maxKeys ?? 5;

  if (!Number.isFinite(resolvedTimeout) || resolvedTimeout <= 0) {
    throw new RangeError('KeyOverlay: timeout must be a finite number greater than 0.');
  }

  if (!Number.isSafeInteger(resolvedMaxKeys) || resolvedMaxKeys <= 0) {
    throw new RangeError('KeyOverlay: maxKeys must be a positive safe integer.');
  }

  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsToggleRef = useRef<HTMLButtonElement>(null);
  const [appearance, setAppearance] = useState(() => createInitialAppearance(keyStyle));
  const [customizedAppearance, setCustomizedAppearance] = useState<Set<HudAppearanceField>>(
    () => new Set()
  );

  const updateAppearance = (field: HudAppearanceField, value: string | number) => {
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) return;
      const bounds: Partial<Record<HudAppearanceField, [number, number]>> = {
        backgroundOpacity: [0, 100],
        fontSize: [8, 72],
        borderRadius: [0, 32],
      };
      const fieldBounds = bounds[field];
      if (fieldBounds) value = Math.max(fieldBounds[0], Math.min(fieldBounds[1], value));
    }
    if (typeof value === 'string' && !value.trim()) return;

    setAppearance((current) => ({ ...current, [field]: value }));
    setCustomizedAppearance((current) => new Set(current).add(field));
  };

  const keys = useKeyPresses({
    timeout: resolvedTimeout,
    maxItems: resolvedMaxKeys,
    enabled: !settingsOpen,
  });

  const filteredKeys = keys.filter(k => filterKeys(k.key));
  const resolvedKeyStyle = { ...keyStyle };
  if (customizedAppearance.has('backgroundColor') || customizedAppearance.has('backgroundOpacity')) {
    resolvedKeyStyle.backgroundColor = colorWithOpacity(
      appearance.backgroundColor,
      appearance.backgroundOpacity
    );
  }
  if (customizedAppearance.has('fontFamily')) resolvedKeyStyle.fontFamily = appearance.fontFamily;
  if (customizedAppearance.has('fontSize')) resolvedKeyStyle.fontSize = `${appearance.fontSize}px`;
  if (customizedAppearance.has('textColor')) resolvedKeyStyle.color = appearance.textColor;
  if (customizedAppearance.has('borderRadius')) {
    resolvedKeyStyle.borderRadius = `${appearance.borderRadius}px`;
  }

  const closeSettings = () => {
    setSettingsOpen(false);
    settingsToggleRef.current?.focus();
  };

  if (filteredKeys.length === 0 && !enableSettings) {
    return null;
  }
  
  const positionStyles: Record<string, CSSProperties> = {
    'top-left': { top: 16, left: 16, bottom: 'auto', right: 'auto' },
    'top-right': { top: 16, right: 16, bottom: 'auto', left: 'auto' },
    'bottom-left': { bottom: 16, left: 16, top: 'auto', right: 'auto' },
    'bottom-right': { bottom: 16, right: 16, top: 'auto', left: 'auto' },
    'center': { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' },
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (settingsOpen && event.key === 'Escape') {
      event.stopPropagation();
      closeSettings();
    }
  };

  return (
    <div
      className={`key-overlay-host key-overlay-host--${position}`}
      style={positionStyles[position]}
      onKeyDown={handleKeyDown}
    >
      {filteredKeys.length > 0 && (
        <div className={`key-overlay ${className}`} style={style}>
          {filteredKeys.map((keyData) => (
            <KeyItem
              key={keyData.id}
              keyData={keyData}
              style={{ animationDuration: `${resolvedTimeout}ms`, ...resolvedKeyStyle }}
            />
          ))}
        </div>
      )}
      {enableSettings && (
        <div className="key-overlay-settings">
          {settingsOpen && (
            <SettingsPanel
              appearance={appearance}
              onChange={updateAppearance}
              onClose={closeSettings}
            />
          )}
          <button
            type="button"
            className="key-overlay-settings-toggle"
            ref={settingsToggleRef}
            aria-label="HUD settings"
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen(open => !open)}
          >
            ⚙
          </button>
        </div>
      )}
    </div>
  );
}
