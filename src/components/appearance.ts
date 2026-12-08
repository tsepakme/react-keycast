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

const DEFAULT_APPEARANCE: HudAppearance = {
  backgroundColor: '#000000',
  backgroundOpacity: 75,
  fontFamily: 'monospace',
  fontSize: 14,
  textColor: '#ffffff',
  borderRadius: 4,
};

function parseAlpha(color: string): number | undefined {
  const hexMatch = color.match(/^#([\da-f]{4}|[\da-f]{8})$/i);
  if (hexMatch) {
    const alpha = hexMatch[1].length === 4 ? hexMatch[1][3] + hexMatch[1][3] : hexMatch[1].slice(6);
    return Math.round((parseInt(alpha, 16) / 255) * 100);
  }

  const rgbMatch = color.match(/^rgba\([^)]*,\s*([\d.]+)%?\s*\)$/i)
    ?? color.match(/^rgb\([^)]*\/\s*([\d.]+)%?\s*\)$/i);
  if (rgbMatch) {
    const parsed = Number(rgbMatch[1]);
    const isPercent = /[,/]\s*[\d.]+%\s*\)$/.test(color);
    return Math.round(Math.max(0, Math.min(1, isPercent ? parsed / 100 : parsed)) * 100);
  }

  return undefined;
}

function toHexColor(color: string): string | undefined {
  const shortHex = color.match(/^#([\da-f]{3})$/i);
  if (shortHex) {
    return `#${shortHex[1].split('').map((digit) => digit + digit).join('')}`;
  }

  const longHex = color.match(/^#([\da-f]{6})(?:[\da-f]{2})?$/i);
  if (longHex) return `#${longHex[1]}`;

  const rgbMatch = color.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    return `#${rgbMatch.slice(1, 4).map((part) => Number(part).toString(16).padStart(2, '0')).join('')}`;
  }

  return undefined;
}

function readLength(value: CSSProperties[keyof CSSProperties] | undefined, fallback: number): number {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return fallback;

  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed)) return fallback;
  if (value.endsWith('rem') || value.endsWith('em')) return parsed * 16;
  return parsed;
}

export function createInitialAppearance(keyStyle: CSSProperties): HudAppearance {
  const originalBackground = typeof keyStyle.backgroundColor === 'string'
    ? keyStyle.backgroundColor
    : typeof keyStyle.background === 'string' && !/(gradient|url)\(/i.test(keyStyle.background)
      ? keyStyle.background
      : undefined;

  return {
    backgroundColor: originalBackground
      ? toHexColor(originalBackground) ?? originalBackground
      : DEFAULT_APPEARANCE.backgroundColor,
    backgroundOpacity: originalBackground
      ? parseAlpha(originalBackground) ?? 100
      : DEFAULT_APPEARANCE.backgroundOpacity,
    fontFamily: typeof keyStyle.fontFamily === 'string'
      ? keyStyle.fontFamily
      : DEFAULT_APPEARANCE.fontFamily,
    fontSize: readLength(keyStyle.fontSize, DEFAULT_APPEARANCE.fontSize),
    textColor: typeof keyStyle.color === 'string' ? keyStyle.color : DEFAULT_APPEARANCE.textColor,
    borderRadius: readLength(keyStyle.borderRadius, DEFAULT_APPEARANCE.borderRadius),
  };
}

export function colorWithOpacity(color: string, opacity: number): string {
  const normalizedOpacity = Math.max(0, Math.min(100, opacity));
  if (normalizedOpacity === 100) return color;

  const hex = color.match(/^#([\da-f]{6})$/i);
  if (hex) {
    const [red, green, blue] = [0, 2, 4].map((start) => parseInt(hex[1].slice(start, start + 2), 16));
    return `rgba(${red}, ${green}, ${blue}, ${normalizedOpacity / 100})`;
  }

  const rgb = color.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i);
  if (rgb) return `rgba(${rgb[1]}, ${rgb[2]}, ${rgb[3]}, ${normalizedOpacity / 100})`;

  return `color-mix(in srgb, ${color} ${normalizedOpacity}%, transparent)`;
}

