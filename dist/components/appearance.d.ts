import type { CSSProperties } from 'react';
export interface HudAppearance {
    backgroundColor: string;
    backgroundOpacity: number;
    fontFamily: string;
    fontSize: number;
    textColor: string;
    borderRadius: number;
}
export type HudAppearanceField = keyof HudAppearance;
export declare function createInitialAppearance(keyStyle: CSSProperties): HudAppearance;
export declare function colorWithOpacity(color: string, opacity: number): string;
