import { describe, it, expect } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { z } from 'astro/zod';
import Media from '../src/components/Media.astro';
import Tabs from '../src/components/Tabs.astro';
import TabPanel from '../src/components/TabPanel.astro';
import { featureSchema } from '../src/content/schemas';

async function render(component: any, props: Record<string, unknown> = {}, slots?: Record<string, string>) {
  const container = await AstroContainer.create();
  return container.renderToString(component, { props, slots });
}

// A stand-in for Astro's image() helper so the schema can be parsed outside a collection.
const fakeImage = () => z.any();

describe('Media', () => {
  it('Media placeholder', async () => {
    const html = await render(Media, { alt: 'x', ratio: '16/10', placeholder: 'Overlays in combat' });
    expect(html).toContain('media-placeholder');
    expect(html).toContain('Overlays in combat');
    expect(html).toContain('aspect-ratio:16/10');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<video');
  });

  it('Media video', async () => {
    const html = await render(Media, { alt: 'x', ratio: '16/10', placeholder: 'p', video: '/clips/x.mp4' });
    expect(html).toMatch(/<video[^>]*\bmuted\b/);
    expect(html).toMatch(/<video[^>]*\bloop\b/);
    expect(html).toMatch(/<video[^>]*\bplaysinline\b/);
    expect(html).toMatch(/<video[^>]*preload="none"/);
    expect(html).toMatch(/<video[^>]*data-autoplay/);
    expect(html).toContain('src="/clips/x.mp4"');
    expect(html).not.toContain('media-placeholder');
    expect(html).toMatch(/<button[^>]*class="clip-toggle"[^>]*aria-label="Pause clip"/);
  });

  it('Media rejects bad video path', () => {
    const schema = featureSchema(fakeImage);
    const base = { title: 't', eyebrow: 'e', order: 1, alt: 'a', placeholder: 'p' };
    expect(schema.safeParse({ ...base, video: 'x.mp4' }).success).toBe(false);
    expect(schema.safeParse({ ...base, video: '/clips/x.mp4' }).success).toBe(true);
  });
});

describe('Tabs', () => {
  it('renders every panel visible without JS', async () => {
    const panels = await Promise.all(
      ['Windows', 'macOS', 'Linux'].map((label) => render(TabPanel, { label }, { default: `<p>${label} body</p>` })),
    );
    const html = await render(Tabs, { syncKey: 'os' }, { default: panels.join('') });
    expect(html.match(/<section[^>]*class="[^"]*tab-panel/g)?.length).toBe(3);
    expect(html).not.toMatch(/<section[^>]*\bhidden\b/);
    for (const label of ['Windows', 'macOS', 'Linux']) expect(html).toMatch(new RegExp(`<h3[^>]*>${label}</h3>`));
  });
});
