import type { HudAppearance, HudAppearanceField } from './appearance';
interface SettingsPanelProps {
    appearance: HudAppearance;
    onChange: (field: HudAppearanceField, value: string | number) => void;
    onClose: () => void;
}
export declare function SettingsPanel({ appearance, onChange, onClose }: SettingsPanelProps): import("react").JSX.Element;
export {};
