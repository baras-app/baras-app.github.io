import { describe, it, expect } from 'vitest';
import { page, raw, exists, DISCORD_URL, GITHUB_URL } from './helpers';

const REDIRECTS: [string, string][] = [
  ['getting-started/installation', '/#install'],
  ['getting-started/quick-start', '/#install'],
  ['troubleshooting/faq', '/#faq'],
  ['getting-started/file-locations', '/guides/file-locations/'],
  ['contact', '/'],
  ...['overview', 'data-explorer', 'rotation-analyzer', 'overlays', 'overlay-profiles', 'encounter-builder', 'effects-tracker', 'parsely-upload']
    .map((s): [string, string] => [`features/${s}`, '/#features']),
  ...['encounter-builder', 'triggers', 'encounter-timers', 'effects-tracker']
    .map((s): [string, string] => [`reference/${s}`, '/']),
  ...['overview', 'hotkeys', 'log-management', 'import-export']
    .map((s): [string, string] => [`configuration/${s}`, '/']),
  ...['customizing-overlays', 'creating-a-profile', 'setting-up-raid-hots', 'tracking-effects', 'creating-custom-timers', 'switching-from-starparse']
    .map((s): [string, string] => [`getting-started/tutorials/${s}`, '/']),
];

describe('layout', () => {
  it('index has title and eyebrow', () => {
    const doc = page('');
    expect(doc.querySelector('title')?.text).toBe('BARAS — SWTOR combat log parser');
    expect(doc.querySelector('body')?.text).toContain('SWTOR combat log parser');
  });

  it('header links', () => {
    const header = page('').querySelector('header')!;
    for (const href of ['#features', '#install', '#faq', DISCORD_URL, GITHUB_URL]) {
      expect(header.querySelector(`a[href="${href}"]`), href).not.toBeNull();
    }
  });

  it('footer credit', () => {
    const footer = page('').querySelector('footer')!;
    expect(footer.text).toContain('BARAS contributors');
    expect(footer.text).toContain('MIT');
  });

  it('404 page', () => {
    expect(exists('404.html')).toBe(true);
    expect(page('404.html').querySelector('main a[href="/"]')).not.toBeNull();
  });
});

describe('redirects', () => {
  it.each(REDIRECTS)('%s → %s', (from, to) => {
    expect(exists(from), from).toBe(true);
    expect(raw(from)).toContain(`url=${to}"`);
  });
});
