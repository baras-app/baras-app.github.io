import { describe, it, expect } from 'vitest';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { page, raw, exists, DIST, DISCORD_URL, GITHUB_URL, RELEASES_URL } from './helpers';

const REDIRECTS: [string, string][] = [
  ['getting-started/installation', '/#install'],
  ['getting-started/quick-start', '/#install'],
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
    expect(doc.querySelector('.hero-eyebrow')?.text.trim()).toBe('Battle Analysis & Raid Assessment System');
  });

  it.each(['', 'guides', 'guides/file-locations', '404.html'])('header links work from /%s', (path) => {
    const header = page(path).querySelector('header')!;
    for (const href of ['/#features', '/#install', '/#faq', '/guides/', '/changelog/', '/#top', DISCORD_URL, GITHUB_URL]) {
      expect(header.querySelector(`a[href="${href}"]`), href).not.toBeNull();
    }
  });

  it('header marks Guides as current on guide pages only', () => {
    const current = (path: string) => page(path).querySelector('header a[href="/guides/"]')?.getAttribute('aria-current');
    expect(current('guides')).toBe('page');
    expect(current('guides/file-locations')).toBe('page');
    expect(current('')).toBeUndefined();
  });

  it('footer credit', () => {
    const footer = page('').querySelector('footer')!;
    expect(footer.text).toContain('BARAS contributors');
    expect(footer.text).toContain('MIT');
  });

  it.each(['', 'guides', '404.html'])('footer carries the repo disclaimer on /%s', (path) => {
    const text = page(path).querySelector('footer .disclaimer')!.text.replace(/\s+/g, ' ');
    expect(text).toContain(
      'BARAS is a fan-made project and is not affiliated with, endorsed by, or connected to Electronic Arts Inc., Broadsword Online Games Inc., or Lucasfilm Ltd.',
    );
    expect(text).toContain(
      'Star Wars: The Old Republic and all related properties, including logos, character names, and game assets, are trademarks or registered trademarks of Lucasfilm Ltd. and/or Electronic Arts Inc.',
    );
    expect(text).toContain(
      'BARAS is free. Its source code is available under the MIT License, so you can use, modify and share it.',
    );
    expect(text).not.toMatch(/non-commercial/i);
    expect(text).not.toContain('Broadhaven');
  });

  it('404 page', () => {
    expect(exists('404.html')).toBe(true);
    expect(page('404.html').querySelector('main a[href="/"]')).not.toBeNull();
    expect(page('404.html').querySelector('main a[href="/guides/"]')).not.toBeNull();
    const head = page('404.html').querySelector('head')!;
    expect(head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
  });
});

describe('hero', () => {
  it('download fallback', () => {
    const doc = page('');
    const links = doc.querySelectorAll('a.dl-primary, a.dl-alt');
    expect(links.length).toBe(4);
    for (const a of links) expect(a.getAttribute('href')).toBe(RELEASES_URL);
    expect(doc.querySelector('.dl-version')?.text.trim()).toBe('');
    // Without JavaScript nothing is detected, so all three are offered as equals.
    expect(doc.querySelector('.dl-also')?.text.trim()).toBe('Available for');
  });

  it('hero plays the replay clip with a poster frame', () => {
    const hero = page('').querySelector('.hero')!;
    const video = hero.querySelector('.media video')!;
    expect(video.querySelector('source')?.getAttribute('src')).toBe('/clips/hero.mp4');
    expect(video.getAttribute('poster')).toMatch(/\.(webp|jpg|png)$/);
    expect(hero.querySelector('.media-placeholder')).toBeNull();
    const clip = join(DIST, 'clips/hero.mp4');
    expect(existsSync(clip)).toBe(true);
    expect(statSync(clip).size).toBeLessThan(4 * 1024 * 1024);
    expect(hero.querySelector('h1')?.text.trim()).toBe('The endgame of SWTOR parsers.');
  });

  it('platform icons on the download links', () => {
    const dl = page('').querySelector('[data-download]')!;
    for (const p of ['windows', 'macos', 'linux']) {
      expect(dl.querySelector(`.dl-alt[data-platform="${p}"] svg.platform-icon`), p).not.toBeNull();
      // The main button carries every icon, hidden until the visitor's platform is known.
      expect(dl.querySelector(`.dl-primary svg.platform-icon[data-platform="${p}"][hidden]`), p).not.toBeNull();
    }
  });

  it('platform icons on the install tab headings', () => {
    const panels = page('').querySelectorAll('#install section.tab-panel');
    expect(panels.map((p) => p.querySelector('.tab-heading svg.platform-icon')?.getAttribute('data-platform'))).toEqual([
      'windows',
      'macos',
      'linux',
    ]);
  });

  it('mascot sits above the headline', () => {
    const copy = page('').querySelector('.hero .copy')!;
    const mascot = copy.querySelector('img.mascot')!;
    expect(mascot).not.toBeNull();
    expect(mascot.getAttribute('loading')).not.toBe('lazy');
    expect(copy.innerHTML.indexOf('mascot')).toBeLessThan(copy.innerHTML.indexOf('<h1'));
  });

  it('trust line links to the Terms of Service answer', () => {
    const doc = page('');
    const trust = doc.querySelector('.hero .trust')!;
    const text = trust.text.replace(/\s+/g, ' ');
    expect(text).toContain('Only reads your combat logs.');
    expect(text).toContain('No mods, no telemetry.');
    expect(text).not.toContain('Is it allowed');
    const link = trust.querySelector('a')!;
    expect(link.text.trim()).toBe('Learn more');
    expect(link.getAttribute('href')).toBe('/#terms-of-service');
    // Each phrase stays whole when the line wraps.
    expect(trust.querySelectorAll('.trust-part').length).toBe(2);
    expect(doc.querySelector('#terms-of-service')).not.toBeNull();
  });

  it('stats band', () => {
    const stats = page('').querySelector('.stats-band')!;
    const values = stats.querySelectorAll('.stat-value').map((v) => v.text.trim());
    expect(values).toEqual(['Blazing-fast parsing', 'Tiny, stable memory footprint', 'Fully configurable', 'Fully customizable']);
    const text = stats.text.replace(/\s+/g, ' ');
    expect(text).toContain("Doesn't grow with your logs");
    expect(text).not.toMatch(/\d+ MB of memory/);
    expect(text).toContain('1,000+');
    expect(text).toContain('30+');
    expect(stats.querySelector('.stats-note')?.text).toContain('32-core');
  });
});

describe('features', () => {
  it('features section', () => {
    const section = page('').querySelector('#features')!;
    const rows = section.querySelectorAll('.feature-row');
    expect(rows.map((r) => r.querySelector('h3')?.text.trim())).toEqual([
      'Overlays',
      'Encounter timers',
      'Effects & raid frames',
      'Replay',
      'Data Explorer',
      'Your whole raid history',
    ]);
    expect(rows.map((r) => r.classList.contains('flip'))).toEqual([false, true, false, true, false, true]);
    expect(rows.every((r) => r.querySelector('.media'))).toBe(true);
    expect(section.querySelector('.feature-strip')).toBeNull();
    expect(section.text).not.toMatch(/\b\d+\s+overlays\b/i);
  });
});

describe('feature media', () => {
  it('history row shows the run summary', () => {
    const row = page('').querySelectorAll('#features .feature-row').find((r) => r.querySelector('h3')?.text.trim() === 'Your whole raid history')!;
    expect(row.querySelector('.media img')).not.toBeNull();
    expect(row.querySelector('.media-placeholder')).toBeNull();
    expect(row.querySelector('.body')?.text).toMatch(/fastest/i);
    expect(row.querySelector('.body')?.text).toMatch(/run summar/i);
    expect(row.querySelector('.media img')?.getAttribute('alt')).toMatch(/Dxun/);
  });

  const explorer = () =>
    page('').querySelectorAll('#features .feature-row').find((r) => r.querySelector('h3')?.text.trim() === 'Data Explorer')!;

  it('Data Explorer row plays the rotation clip', () => {
    const row = explorer();
    const video = row.querySelector('.media video')!;
    expect(video.querySelector('source')?.getAttribute('src')).toBe('/clips/explorer-rotation.mp4');
    expect(video.getAttribute('poster')).toBeTruthy();
    expect(row.querySelector('.media-placeholder')).toBeNull();
    expect(row.querySelector('.body')?.text).toMatch(/rotation/i);
    const clip = join(DIST, 'clips/explorer-rotation.mp4');
    expect(existsSync(clip)).toBe(true);
    expect(statSync(clip).size).toBeLessThan(4 * 1024 * 1024);
  });

  it('Data Explorer row has an Overview, Charts and Death recap gallery that opens full size', () => {
    const items = explorer().querySelectorAll('.gallery figure');
    expect(items.map((f) => f.querySelector('figcaption')?.text.trim().split(':')[0])).toEqual(['Overview', 'Charts', 'Death recap']);
    for (const f of items) {
      const a = f.querySelector('a')!;
      expect(a.getAttribute('href')).toMatch(/\.(png|jpg|webp)$/);
      expect(a.querySelector('img')?.getAttribute('alt')).toBeTruthy();
    }
  });
});

describe('feature media, all rows', () => {
  const row = (title: string) =>
    page('').querySelectorAll('#features .feature-row').find((r) => r.querySelector('h3')?.text.trim() === title)!;
  const captions = (title: string) =>
    row(title).querySelectorAll('.gallery figcaption').map((c) => c.text.trim().split(':')[0]);

  it('timers and effects rows show their editors', () => {
    for (const title of ['Encounter timers', 'Effects & raid frames']) {
      expect(row(title).querySelector('.media img'), title).not.toBeNull();
      expect(row(title).querySelector('.media-placeholder'), title).toBeNull();
    }
  });

  it('replay row plays the light-mode replay clip', () => {
    const video = row('Replay').querySelector('.media video')!;
    expect(video.querySelector('source')?.getAttribute('src')).toBe('/clips/replay.mp4');
    expect(video.getAttribute('poster')).toBeTruthy();
    const clip = join(DIST, 'clips/replay.mp4');
    expect(existsSync(clip)).toBe(true);
    expect(statSync(clip).size).toBeLessThan(4 * 1024 * 1024);
  });

  it('galleries', () => {
    expect(captions('Overlays')).toEqual(['Overlay controls']);
    expect(captions('Your whole raid history')).toEqual(['Boss statistics', 'Character roster']);
  });
});

describe('feature matrix', () => {
  it('sits above the feature rows, in four groups', () => {
    const section = page('').querySelector('#features')!;
    const matrix = section.querySelector('.feature-matrix')!;
    expect(matrix).not.toBeNull();
    expect(section.innerHTML.indexOf('feature-matrix')).toBeLessThan(section.innerHTML.indexOf('feature-row'));
    const groups = matrix.querySelectorAll('.matrix-group');
    expect(groups.map((g) => g.querySelector('h3')?.text.trim())).toEqual([
      'Overlays',
      'Timers & effects',
      'History & stats',
      'Logs & characters',
    ]);
    for (const g of groups) expect(g.querySelectorAll('li').length).toBeGreaterThanOrEqual(5);
  });

  it('Features heading', () => {
    expect(page('').querySelector('#features .section-title')?.text.trim()).toBe('Everything you could ask for in a parser.');
  });

  it('lead line under the Features heading', () => {
    expect(page('').querySelector('#features .section-lead')?.text).toContain('most complete timer and effects system');
  });

  it('names no other parser', () => {
    const text = page('').querySelector('.feature-matrix')!.text;
    expect(text).not.toMatch(/starparse|orbs/i);
    for (const item of [
      '30+ customizable overlays',
      'alacrity',
      '1,000+',
      'trigger types',
      'encounter state',
      'every DoT',
      'configuration-driven',
      'interactive Data Explorer',
      'Replay',
      'GCD',
      'PvP',
      'lockouts',
      'Advanced log management',
    ]) {
      expect(text).toContain(item);
    }
    // Generic parser basics aren't the pitch.
    expect(text).not.toMatch(/threat meters|boss health bars/i);
    expect(text).not.toMatch(/one-click|calendar|Tracks phases|chain off/i);
  });

  it('app-wide points sit under the groups', () => {
    const footer = page('').querySelector('.feature-matrix .matrix-footer')!.text;
    for (const item of ['22 themes', 'Colorblind', 'scaling', 'Windows, macOS & Linux', 'No telemetry', 'open source']) {
      expect(footer).toContain(item);
    }
  });
});

describe('install', () => {
  it('install section', () => {
    const section = page('').querySelector('#install')!;
    const panels = section.querySelectorAll('section.tab-panel');
    expect(panels.map((p) => p.querySelector('h3')?.text.trim())).toEqual(['Windows', 'macOS', 'Linux']);
    expect(panels.some((p) => p.hasAttribute('hidden'))).toBe(false);
    expect(panels[0].querySelector('a[href="/#unsigned-warnings"]')).not.toBeNull();
    const windows = panels[0];
    expect(windows.querySelectorAll('img').length).toBe(2);
    for (const label of ['Keep', 'Keep anyway', 'More info', 'Run anyway']) expect(windows.text).toContain(label);
    const warning = windows.querySelector('aside.callout[data-kind="warning"]')!;
    expect(warning.text).toMatch(/antivirus/i);
    expect(warning.text).not.toMatch(/trojan|malware/i);
    expect(windows.innerHTML.indexOf('callout')).toBeGreaterThan(windows.innerHTML.lastIndexOf('</ol>'));
    expect(panels[1].text).toContain('xattr -dr com.apple.quarantine /Applications/BARAS.app');
    expect(panels[2].text).not.toContain('WEBKIT_DISABLE_DMABUF_RENDERER');
    expect(panels[2].text).toContain('sudo apt install ./BARAS_*_amd64.deb');
    expect(panels[2].querySelector(`a[href="${RELEASES_URL}"]`)).not.toBeNull();
    expect(section.querySelector('.first-launch')?.text).toMatch(/combat logging/i);
  });
});

describe('faq', () => {
  const QUESTIONS = [
    'BARAS is open but shows no data. What\'s wrong?',
    'Why don\'t the overlays show up over the game?',
    'How do I update BARAS?',
    'How do I report a bug or get help?',
    'Is BARAS allowed under the SWTOR Terms of Service?',
    'How does BARAS interact with my computer? Is it safe to use?',
    'Will BARAS slow down my game?',
    'Why do Windows and macOS warn that BARAS isn\'t trusted?',
    'I\'m coming from StarParse. Can I bring my settings or timers?',
    'Will BARAS read my old combat logs?',
    'How do I move BARAS to a new PC or back up my settings?',
    'SWTOR crashed. Will timers still work?',
    'Do timers keep working if I die?',
    'Why are some timers missing when others in the same fight work?',
    'Why do some timers fire early, late or drift out of sync?',
    'A built-in timer is wrong. What should I do?',
    'Why do I need to set my alacrity in BARAS?',
    'Will BARAS run on my Linux distribution or desktop?',
    'Where are my combat logs on Linux?',
  ];

  it('faq groups in order', () => {
    const groups = page('').querySelectorAll('#faq .faq-group h3').map((h) => h.text.trim());
    expect(groups).toEqual(['Getting started', 'General', 'Switching to BARAS', 'Timers', 'Effects', 'Linux']);
  });

  it('settings answers use the in-game labels and show a screenshot', () => {
    const doc = page('');
    const noData = doc.querySelector('details#no-data')!;
    expect(noData.text).toContain('Enable combat logging to file');
    expect(noData.querySelector('img')).not.toBeNull();
    const overlays = doc.querySelector('details#overlays-hidden')!;
    expect(overlays.text).toContain('Full Screen Exclusive mode');
    expect(overlays.text).toContain('Fullscreen (Windowed)');
    expect(overlays.querySelector('img')).not.toBeNull();
    expect(doc.querySelector('.first-launch')?.text).toContain('Enable combat logging to file');
  });

  it('update and old-log answers describe the current app', () => {
    const doc = page('');
    const updating = doc.querySelector('details#updating')!.text;
    expect(updating).toContain('gold');
    expect(updating).not.toContain('version number');
    const oldLogs = doc.querySelector('details#old-logs')!.text;
    expect(oldLogs).toContain('first launch');
    expect(oldLogs).toContain('Scan new logs at startup');
  });

  it('unsigned answer covers antivirus false positives', () => {
    const answer = page('').querySelector('details#unsigned-warnings')!.text;
    expect(answer).toMatch(/antivirus/i);
    expect(answer).not.toMatch(/trojan|malware/i);
  });

  it('help goes to Discord, not GitHub issues', () => {
    const doc = page('');
    for (const id of ['report-bug', 'misconfigured-timer']) {
      const item = doc.querySelector(`details#${id}`)!;
      expect(item.querySelector('a[href^="https://discord.gg/"]'), id).not.toBeNull();
      expect(item.querySelector('a[href*="github.com"]'), id).toBeNull();
    }
    expect(doc.querySelector('#faq')!.querySelector('a[href*="/issues"]')).toBeNull();
    const guide = page('guides/file-locations/').querySelector('main')!;
    expect(guide.querySelector('a[href*="/issues"]')).toBeNull();
  });

  it('faq section', () => {
    const section = page('').querySelector('#faq')!;
    const summaries = section.querySelectorAll('details > summary').map((s) => s.text.trim());
    expect(summaries).toEqual(QUESTIONS);
    expect(section.querySelector('details#unsigned-warnings')).not.toBeNull();
    expect(section.querySelector('details#linux')?.text).toContain('GNOME');
    const dead = section
      .querySelectorAll('a')
      .map((a) => a.getAttribute('href') ?? '')
      .filter((h) => /^\/(getting-started|troubleshooting|features|reference|configuration)/.test(h));
    expect(dead).toEqual([]);
    expect(section.text).not.toContain(':::');
  });
});

describe('guides', () => {
  it('guides index lists file-locations', () => {
    expect(page('guides').querySelector('main a[href="/guides/file-locations/"]')).not.toBeNull();
  });

  it('file-locations guide renders', () => {
    const doc = page('guides/file-locations');
    expect(doc.querySelector('main h1')?.text.trim()).toBe('File Locations');
    expect(doc.querySelector('main table')).not.toBeNull();
    const tabs = doc.querySelectorAll('main div.tabs');
    expect(tabs.length).toBe(2);
    for (const t of tabs) {
      expect(t.querySelectorAll('section.tab-panel').map((p) => p.querySelector('h3')?.text.trim())).toEqual(['Windows', 'Linux', 'macOS']);
    }
    expect(doc.querySelectorAll('main aside.callout').length).toBeGreaterThanOrEqual(2);
    expect(doc.querySelector('main')!.text).not.toContain(':::');
  });

  it('footer links to guides', () => {
    expect(page('').querySelector('footer a[href="/guides/"]')).not.toBeNull();
  });
});

describe('meta', () => {
  it('index has social and SEO tags', () => {
    const head = page('').querySelector('head')!;
    const meta = (sel: string) => head.querySelector(sel)?.getAttribute('content');
    expect(meta('meta[name="description"]')).toMatch(/Star Wars: The Old Republic/);
    expect(meta('meta[property="og:title"]')).toBe('BARAS — SWTOR combat log parser');
    expect(meta('meta[property="og:image"]')).toMatch(/^https:\/\/baras-app\.github\.io\//);
    expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(meta('meta[property="og:image"]')).toMatch(/og-card.*\.png$/);
    expect(meta('meta[property="og:image:width"]')).toBe('1200');
    expect(meta('meta[property="og:image:height"]')).toBe('630');
    expect(meta('meta[property="og:image:alt"]')).toContain('The endgame of SWTOR parsers');
    expect(head.querySelector('link[rel="icon"]')).not.toBeNull();
    expect(head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://baras-app.github.io/');
  });
});

describe('old FAQ link keeps its anchor', () => {
  it('troubleshooting/faq forwards the hash', () => {
    const html = raw('troubleshooting/faq');
    expect(html).toContain("location.replace('/' + (location.hash || '#faq'))");
    expect(html).toContain('url=/#faq"');
  });
});

describe('redirects', () => {
  it.each(REDIRECTS)('%s → %s', (from, to) => {
    expect(exists(from), from).toBe(true);
    expect(raw(from)).toContain(`url=${to}"`);
  });
});

describe('changelog', () => {
  it('index lists versions newest first, grouped by month', () => {
    const doc = page('changelog');
    const ids = doc.querySelectorAll('li[id^="v"]').map((li) => li.id);
    expect(ids.indexOf('v2026.12.8')).toBe(0);
    expect(ids.indexOf('v2026.12.8')).toBeLessThan(ids.indexOf('v2026.9.29'));
    expect(ids.indexOf('v2026.9.29')).toBeLessThan(ids.indexOf('v2026.9.3'));
    expect(ids.indexOf('v2026.3.7001')).toBeLessThan(ids.indexOf('v2026.3.7'));
    expect(doc.querySelectorAll('.month h2').map((h) => h.text)[0]).toBe('December 2026');
  });

  it('index previews each release and links to its page', () => {
    const li = page('changelog').querySelector('li#v2026\\.12\\.8')!;
    expect(li.querySelector('a')?.getAttribute('href')).toBe('/changelog/v2026.12.8/');
    expect(li.querySelector('time')?.getAttribute('datetime')).toBe('2026-12-08');
    expect(li.querySelector('.desc')?.text).toContain('Major Timer Overhaul');
  });

  it('each release has its own page with dates and newer/older links', () => {
    const doc = page('changelog/v2026.12.4');
    expect(doc.querySelector('.prose h1')?.text).toBe('v2026.12.4');
    expect(doc.querySelector('.date time')?.text).toBe('December 4, 2026');
    expect(doc.querySelector('.pager .newer')?.getAttribute('href')).toBe('/changelog/v2026.12.8/');
    expect(doc.querySelector('.pager .older')?.getAttribute('href')).toBe('/changelog/v2026.12.3/');
    expect(page('changelog/v2026.2.1501').querySelector('.date time')?.text).toBe('February 15, 2026');
  });

  it('header and footer link to the changelog, header marks it current', () => {
    expect(page('').querySelector('footer a[href="/changelog/"]')).toBeTruthy();
    const current = (path: string) => page(path).querySelector('header a[href="/changelog/"]')?.getAttribute('aria-current');
    expect(current('changelog')).toBe('page');
    expect(current('changelog/v2026.12.8')).toBe('page');
    expect(current('')).toBeUndefined();
  });
});
