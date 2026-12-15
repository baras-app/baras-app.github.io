import { describe, it, expect } from 'vitest';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { applyEdit, findMatches } from '../integrations/inline-edit/match';
import { save } from '../integrations/inline-edit/index';

/** Edit the only match of `oldText` in `source`. */
function edit(source: string, oldText: string, newText: string, ext = '.md') {
  const matches = findMatches(source, oldText);
  expect(matches).toHaveLength(1);
  return applyEdit(source, matches[0], oldText, newText, ext);
}

describe('findMatches', () => {
  it('matches curled quotes against straight ones', () =>
    expect(findMatches("You don't need it.", 'You don’t need it.')).toHaveLength(1));
  it('matches across source line wraps', () =>
    expect(findMatches('every pull\n        you\'ve ever logged', 'every pull you’ve ever logged')).toHaveLength(1));
  it('matches entities', () =>
    expect(findMatches('Battle Analysis &amp; Raid', 'Battle Analysis & Raid')).toHaveLength(1));
  it('matches escaped quotes in JS strings', () =>
    expect(findMatches("'Raid frames that read your group\\'s names'", 'Raid frames that read your group’s names')).toHaveLength(1));
  it('does not match inside a longer word', () => expect(findMatches('Yesterday', 'Yes')).toHaveLength(0));
  it('skips style and script blocks', () =>
    expect(findMatches('<style>.Yes{}</style><p>Yes</p><script>Yes</script>', 'Yes')).toEqual([{ start: 24, end: 27 }]));
});

describe('applyEdit', () => {
  it('rewrites only the changed words, keeping source spelling around them', () =>
    expect(edit("It's the fastest way to get help, and you don't need it.", 'It’s the fastest way to get help, and you don’t need it.', 'It’s the quickest way to get help, and you don’t need it.'))
      .toBe("It's the quickest way to get help, and you don't need it."));

  it('keeps line wraps outside the edit', () =>
    expect(edit('<p>\n  every pull\n  you\'ve ever logged, a few clicks away.\n</p>', 'every pull you’ve ever logged, a few clicks away.', 'every pull you’ve ever logged.', '.astro'))
      .toBe("<p>\n  every pull\n  you've ever logged.\n</p>"));

  it('straightens typed curly quotes in markdown', () =>
    expect(edit('Yes. Deaths are handled.', 'Yes. Deaths are handled.', 'Yes. Timers don’t stop when you die.'))
      .toBe("Yes. Timers don't stop when you die."));

  it('escapes the quote of the JS string it edits', () => {
    const src = "---\nconst items = [\n  'Advanced log management tools',\n];\n---\n<p>x</p>";
    expect(edit(src, 'Advanced log management tools', 'Archive and delete rules for old logs', '.astro')).toContain("'Archive and delete rules for old logs'");
    expect(edit(src, 'Advanced log management tools', 'BARAS’s log tools', '.astro')).toContain("'BARAS\\'s log tools'");
  });

  it('escapes braces and angle brackets in .astro and .mdx text', () =>
    expect(edit('<p>Questions, answered.</p>', 'Questions, answered.', 'FAQ {a} <b>', '.astro')).toBe('<p>FAQ &#123;a&#125; &lt;b></p>'));

  it('escapes double quotes in a double-quoted YAML value', () =>
    expect(edit('---\ncaption: "Overview: every player"\n---\n', 'Overview: every player', 'Every "player"'))
      .toBe('---\ncaption: "Every \\"player\\""\n---\n'));

  it('refuses ": " in an unquoted YAML value', () => {
    const src = '---\ntitle: Data Explorer\n---\n';
    expect(() => applyEdit(src, findMatches(src, 'Data Explorer')[0], 'Data Explorer', 'Explorer: data', '.md')).toThrow(/unquoted/);
  });

  it('is a no-op when nothing changed', () => expect(edit('Hello  world', 'Hello world', 'Hello world')).toBe('Hello  world'));
});

describe('save', () => {
  async function site(files: Record<string, string>) {
    const root = await mkdtemp(join(tmpdir(), 'inline-edit-'));
    for (const [path, text] of Object.entries(files)) {
      await mkdir(join(root, path, '..'), { recursive: true });
      await writeFile(join(root, path), text);
    }
    return root;
  }

  it('writes a unique match', async () => {
    const root = await site({ 'src/content/faq/a.md': '---\nq: x\n---\n\nStill stuck? Ask.\n' });
    const res = await save(root, { id: 1, oldText: 'Still stuck? Ask.', newText: 'Ask on Discord.' });
    expect(res).toEqual({ id: 1, status: 'saved', file: 'src/content/faq/a.md', line: 5 });
    expect(await readFile(join(root, 'src/content/faq/a.md'), 'utf8')).toContain('Ask on Discord.');
  });

  it('asks which one when the text appears twice, then edits the pick', async () => {
    const root = await site({ 'src/a.md': 'It is fast.\n', 'src/pages/b.astro': '<p>It is fast.</p>\n' });
    const res = await save(root, { id: 2, oldText: 'It is fast.', newText: 'It is quick.' });
    expect(res.status).toBe('ambiguous');
    if (res.status !== 'ambiguous') return;
    const pick = res.candidates.find((c) => c.file === 'src/pages/b.astro')!;
    expect(await save(root, { id: 3, oldText: 'It is fast.', newText: 'It is quick.', pick })).toMatchObject({ status: 'saved' });
    expect(await readFile(join(root, 'src/pages/b.astro'), 'utf8')).toBe('<p>It is quick.</p>\n');
    expect(await readFile(join(root, 'src/a.md'), 'utf8')).toBe('It is fast.\n');
  });

  it('reports text it cannot find', async () => {
    const root = await site({ 'src/a.md': 'Hello\n' });
    expect(await save(root, { id: 4, oldText: 'Download for Windows', newText: 'x' })).toMatchObject({ status: 'error' });
  });

  it('refuses to empty the text', async () => {
    const root = await site({ 'src/a.md': 'Hello\n' });
    expect(await save(root, { id: 5, oldText: 'Hello', newText: '  ' })).toMatchObject({ status: 'error' });
  });
});
