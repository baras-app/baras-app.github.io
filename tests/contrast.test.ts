import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const css = readFileSync(fileURLToPath(new URL('../src/styles/global.css', import.meta.url)), 'utf8');

function token(name: string): string {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6,8})`));
  if (!m) throw new Error(`--${name} not found`);
  return m[1];
}

function rgba(hex: string): [number, number, number, number] {
  const n = (i: number) => parseInt(hex.slice(i, i + 2), 16);
  return [n(1), n(3), n(5), hex.length === 9 ? n(7) / 255 : 1];
}

/** Composite a translucent colour over an opaque one. */
function over(top: string, bottom: string): [number, number, number] {
  const [r, g, b, a] = rgba(top);
  const [R, G, B] = rgba(bottom);
  return [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a)];
}

function luminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(fg: [number, number, number], bg: [number, number, number]): number {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

describe('text contrast (WCAG AA, 4.5:1)', () => {
  const bg = token('bg');
  const backgrounds = {
    page: over(bg, bg),
    surface: over(token('surface'), bg),
    'surface-strong': over(token('surface-strong'), bg),
  };

  for (const fg of ['text', 'muted', 'faint']) {
    for (const [where, back] of Object.entries(backgrounds)) {
      it(`--${fg} on ${where}`, () => {
        expect(contrast(over(token(fg), bg), back)).toBeGreaterThanOrEqual(4.5);
      });
    }
  }

  it('--faint stays dimmer than --muted', () => {
    expect(luminance(over(token('faint'), bg))).toBeLessThan(luminance(over(token('muted'), bg)));
  });
});
