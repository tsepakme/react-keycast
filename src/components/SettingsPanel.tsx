import type { HudAppearance, HudAppearanceField } from './appearance';

interface SettingsPanelProps {
  appearance: HudAppearance;
  onChange: (field: HudAppearanceField, value: string | number) => void;
  onClose: () => void;
}

export function SettingsPanel({ appearance, onChange, onClose }: SettingsPanelProps) {
  return (
    <section className="key-overlay-settings-panel" aria-label="HUD settings">
      <h2 className="key-overlay-settings-title">HUD settings</h2>
      <button
        type="button"
        className="key-overlay-settings-close"
        aria-label="Close HUD settings"
        onClick={onClose}
      >
        ×
      </button>
      <div className="key-overlay-settings-fields">
        <label className="key-overlay-settings-field">
          Key background color
          <input
            type="text"
            aria-label="Key background color"
            value={appearance.backgroundColor}
            onChange={(event) => onChange('backgroundColor', event.currentTarget.value)}
          />
        </label>
        <label className="key-overlay-settings-field">
          Key background opacity
          <span className="key-overlay-settings-range">
            <input
              type="range"
              aria-label="Key background opacity"
              min="0"
              max="100"
              step="1"
              value={appearance.backgroundOpacity}
              onChange={(event) => onChange('backgroundOpacity', Number(event.currentTarget.value))}
            />
            <output>{appearance.backgroundOpacity}%</output>
          </span>
        </label>
        <label className="key-overlay-settings-field">
          Font family
          <input
            type="text"
            aria-label="Font family"
            value={appearance.fontFamily}
            onChange={(event) => onChange('fontFamily', event.currentTarget.value)}
          />
        </label>
        <label className="key-overlay-settings-field">
          Font size (px)
          <input
            type="number"
            aria-label="Font size"
            min="8"
            max="72"
            value={appearance.fontSize}
            onChange={(event) => onChange('fontSize', Number(event.currentTarget.value))}
          />
        </label>
        <label className="key-overlay-settings-field">
          Text color
          <input
            type="text"
            aria-label="Text color"
            value={appearance.textColor}
            onChange={(event) => onChange('textColor', event.currentTarget.value)}
          />
        </label>
        <label className="key-overlay-settings-field">
          Border radius (px)
          <input
            type="number"
            aria-label="Border radius"
            min="0"
            max="32"
            value={appearance.borderRadius}
            onChange={(event) => onChange('borderRadius', Number(event.currentTarget.value))}
          />
        </label>
      </div>
    </section>
  );
}
