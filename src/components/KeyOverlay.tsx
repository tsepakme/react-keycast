import React, { CSSProperties, useRef, useState } from 'react';
import { useKeyPresses } from '../hooks/useKeyPresses';
import { KeyItem } from './KeyItem';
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

  const keys = useKeyPresses({
    timeout: resolvedTimeout,
    maxItems: resolvedMaxKeys,
    enabled: !settingsOpen,
  });

  const filteredKeys = keys.filter(k => filterKeys(k.key));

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
              style={{ animationDuration: `${resolvedTimeout}ms`, ...keyStyle }}
            />
          ))}
        </div>
      )}
      {enableSettings && (
        <div className="key-overlay-settings">
          {settingsOpen && (
            <section className="key-overlay-settings-panel" aria-label="HUD settings">
              <h2 className="key-overlay-settings-title">HUD settings</h2>
              <button
                type="button"
                className="key-overlay-settings-close"
                aria-label="Close HUD settings"
                onClick={closeSettings}
              >
                ×
              </button>
            </section>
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
