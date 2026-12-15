// Maps text as it appears on the rendered page back to the source file it came from,
// and rewrites the part that changed. Used by the dev-only inline text editor.
//
// Rendered text differs from source in predictable ways: markdown's smartypants curls
// quotes and turns ... into …, entities are decoded, source line wraps collapse to one
// space, and JS strings escape their quotes. Each character of the rendered text becomes
// a small regex that accepts any of its source spellings.

export interface Match {
  start: number;
  end: number;
}

interface Token {
  text: string;
  re: string;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const alts = (...xs: string[]) => `(?:${xs.map(escapeRe).join('|')})`;

const SPELLINGS: Record<string, string[]> = {
  "'": ["\\'", "'", '’', '‘', '&#39;', '&#x27;', '&apos;', '&rsquo;', '&lsquo;'],
  '"': ['\\"', '"', '“', '”', '&quot;', '&#34;', '&ldquo;', '&rdquo;'],
  '&': ['&amp;', '&#38;', '&#x26;', '&'],
  '<': ['&lt;', '\\<', '<'],
  '>': ['&gt;', '>'],
  '…': ['&hellip;', '...', '…'],
  '–': ['&ndash;', '--', '–'],
  '—': ['&mdash;', '---', '—'],
  '{': ['&#123;', '{'],
  '}': ['&#125;', '}'],
  '·': ['&middot;', '&#183;', '·'],
  '→': ['&rarr;', '→'],
  '©': ['&copy;', '©'],
};
for (const [curly, plain] of [['’', "'"], ['‘', "'"], ['“', '"'], ['”', '"']]) SPELLINGS[curly] = SPELLINGS[plain];
// Characters markdown lets you backslash-escape.
for (const c of '*_[]`#|!') SPELLINGS[c] = ['\\' + c, c];

/** Collapse whitespace the way the browser displays it. */
export const normalize = (s: string) => s.replace(/[\s ]+/g, ' ').trim();

export function tokenize(rendered: string): Token[] {
  const tokens: Token[] = [];
  for (const ch of normalize(rendered)) {
    if (ch === ' ') tokens.push({ text: ' ', re: '\\s+' });
    else tokens.push({ text: ch, re: SPELLINGS[ch] ? alts(...SPELLINGS[ch]) : escapeRe(ch) });
  }
  return tokens;
}

/** Ranges whose text never reaches the page: style and script blocks, HTML comments. */
function hiddenRanges(source: string): Match[] {
  const out: Match[] = [];
  for (const m of source.matchAll(/<(style|script)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g))
    out.push({ start: m.index, end: m.index + m[0].length });
  return out;
}

export function findMatches(source: string, rendered: string): Match[] {
  const tokens = tokenize(rendered);
  if (!tokens.length) return [];
  const first = tokens[0].text, last = tokens[tokens.length - 1].text;
  const before = /\w/.test(first) ? '(?<![\\w])' : '';
  const after = /\w/.test(last) ? '(?![\\w])' : '';
  const re = new RegExp(before + tokens.map((t) => t.re).join('') + after, 'g');
  const hidden = hiddenRanges(source);
  const out: Match[] = [];
  for (const m of source.matchAll(re)) {
    const start = m.index;
    if (hidden.some((h) => start >= h.start && start < h.end)) continue;
    out.push({ start, end: start + m[0].length });
  }
  return out;
}

export const lineOf = (source: string, offset: number) => source.slice(0, offset).split('\n').length;

/** Where each token boundary falls in the source, walking the match token by token. */
function tokenOffsets(source: string, match: Match, tokens: Token[]): number[] {
  const offsets = [match.start];
  let pos = match.start;
  for (const t of tokens) {
    const re = new RegExp(t.re, 'y');
    re.lastIndex = pos;
    const m = re.exec(source);
    if (!m) throw new Error('Source and page text are out of step. Reload the page and try again.');
    pos += m[0].length;
    offsets.push(pos);
  }
  return offsets;
}

type Context =
  | { kind: 'markup'; ext: string }
  | { kind: 'js-string'; quote: string }
  | { kind: 'yaml'; quote: string };

function frontmatterEnd(source: string): number {
  if (!source.startsWith('---')) return -1;
  const end = source.indexOf('\n---', 3);
  return end === -1 ? -1 : end;
}

function contextAt(source: string, offset: number, ext: string): Context {
  const fmEnd = frontmatterEnd(source);
  if (fmEnd !== -1 && offset < fmEnd) {
    const lineStart = source.lastIndexOf('\n', offset - 1) + 1;
    const head = source.slice(lineStart, offset);
    if (ext === '.astro') {
      // The nearest unescaped quote before the match opens the string it sits in.
      const m = head.match(/(?:^|[^\\])(['"`])(?:[^'"`\\]|\\.)*$/);
      return { kind: 'js-string', quote: m ? m[1] : "'" };
    }
    const m = head.match(/^\s*-?\s*[\w-]+:\s*(['"]?)/) ?? head.match(/^\s*-\s*(['"]?)/);
    return { kind: 'yaml', quote: m ? m[1] : '' };
  }
  return { kind: 'markup', ext };
}

function encode(text: string, ctx: Context): string {
  // Smartypants re-curls straight quotes in markdown, and .astro text is written straight.
  let s = text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  switch (ctx.kind) {
    case 'markup':
      if (ctx.ext === '.md') return s.replace(/</g, '&lt;');
      return s.replace(/</g, '&lt;').replace(/\{/g, '&#123;').replace(/\}/g, '&#125;');
    case 'js-string':
      s = s.replace(/\\/g, '\\\\').split(ctx.quote).join('\\' + ctx.quote);
      return ctx.quote === '`' ? s.replace(/\$\{/g, '\\${') : s;
    case 'yaml':
      if (ctx.quote === '"') return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      if (ctx.quote === "'") return s.replace(/'/g, "''");
      if (/: | #/.test(s)) throw new Error('This frontmatter value is unquoted, so ": " or " #" would break it. Quote the value in the file first.');
      return s;
  }
}

/**
 * Rewrite the source so the rendered text `oldText` reads `newText`. Only the span that
 * actually changed is touched, so formatting and spelling around it stay as written.
 */
export function applyEdit(source: string, match: Match, oldText: string, newText: string, ext: string): string {
  const tokens = tokenize(oldText);
  const o = tokens.map((t) => t.text).join('');
  const n = normalize(newText);
  if (o === n) return source;

  let p = 0;
  while (p < o.length && p < n.length && o[p] === n[p]) p++;
  let s = 0;
  while (s < o.length - p && s < n.length - p && o[o.length - 1 - s] === n[n.length - 1 - s]) s++;

  // Tokens are one character each, so token index = character index.
  const offsets = tokenOffsets(source, match, tokens);
  const from = offsets[p];
  const to = offsets[o.length - s];
  const inserted = encode(n.slice(p, n.length - s), contextAt(source, from, ext));
  return source.slice(0, from) + inserted + source.slice(to);
}
