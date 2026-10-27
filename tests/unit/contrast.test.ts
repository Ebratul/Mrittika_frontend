// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');

function token(name: string): string {
  const match = new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, 'i').exec(css);
  if (!match?.[1]) throw new Error(`no token ${name}`);
  return match[1];
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

// The pairs the semantic tokens use, at WCAG AA: 4.5 for text, 3 for large text and UI parts.
const PAIRS: [string, string, string, number][] = [
  ['ink on page', 'earth-900', 'rice-50', 4.5],
  ['muted text on page', 'stone-700', 'rice-50', 4.5],
  ['primary text on page', 'clay-600', 'rice-50', 4.5],
  ['primary text on tint', 'clay-600', 'clay-50', 4.5],
  ['button label on primary', 'rice-50', 'clay-600', 4.5],
  ['label on hovered primary', 'rice-50', 'clay-700', 4.5],
  ['success text on page', 'leaf-700', 'rice-50', 4.5],
  ['badge label on accent', 'earth-900', 'turmeric-500', 4.5],
  ['danger text on page', 'red-600', 'rice-50', 4.5],
  ['focus ring on page', 'clay-700', 'rice-50', 3],
  ['control border on page', 'stone-500', 'rice-50', 3],
  ['placeholder label on rice', 'rice-700', 'rice-100', 4.5],
  ['toast text', 'rice-50', 'earth-900', 4.5],
  ['toast icon', 'leaf-300', 'earth-900', 3],
  ['neutral badge', 'earth-900', 'stone-100', 4.5],
  ['success badge', 'leaf-700', 'leaf-50', 4.5],
  ['danger badge', 'red-700', 'red-50', 4.5],
  ['footer text', 'stone-200', 'earth-900', 4.5],
  ['footer link hover', 'turmeric-300', 'earth-800', 4.5],
  ['footer and top bar icons', 'turmeric-400', 'earth-900', 3],
];

describe('token contrast', () => {
  it.each(PAIRS)('%s meets its AA threshold', (_, foreground, background, minimum) => {
    expect(contrast(token(foreground), token(background))).toBeGreaterThanOrEqual(minimum);
  });

  it('keeps stone-500 and turmeric-500 out of body text, as the design system says', () => {
    expect(contrast(token('stone-500'), token('rice-50'))).toBeLessThan(4.5);
    expect(contrast(token('turmeric-500'), token('rice-50'))).toBeLessThan(3);
  });
});
