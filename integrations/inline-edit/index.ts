// Dev-only: adds an "Edit text" button to Astro's dev toolbar. With it on, click any text
// on the page, type, and press Enter; the change is written to the source file in src/.
// Nothing here runs in `astro build`.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { applyEdit, findMatches, lineOf, normalize } from './match';
import { RESULT, SAVE, type SaveRequest, type SaveResult } from './protocol';

const EXTS = new Set(['.md', '.mdx', '.astro']);
const ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';

async function sourceFiles(srcDir: string): Promise<string[]> {
  const entries = await readdir(srcDir, { recursive: true });
  return entries.filter((f) => EXTS.has(extname(f))).map((f) => join(srcDir, f));
}

function snippet(source: string, start: number, end: number): string {
  const a = Math.max(0, start - 40), b = Math.min(source.length, end + 40);
  return (a > 0 ? '…' : '') + normalize(source.slice(a, b)) + (b < source.length ? '…' : '');
}

export async function save(root: string, req: SaveRequest): Promise<SaveResult> {
  const { id, oldText, newText } = req;
  if (!normalize(newText)) return { id, status: 'error', message: 'Deleting all of the text is not supported here. Edit the file instead.' };

  const srcDir = join(root, 'src');
  const rel = (f: string) => relative(root, f).split(sep).join('/');
  const found: { file: string; source: string; start: number; end: number }[] = [];
  for (const file of await sourceFiles(srcDir)) {
    const source = await readFile(file, 'utf8');
    for (const m of findMatches(source, oldText)) found.push({ file, source, ...m });
  }

  let target = found.length === 1 ? found[0] : undefined;
  if (req.pick) {
    target = found.find((f) => rel(f.file) === req.pick!.file && f.start === req.pick!.start);
    if (!target) return { id, status: 'error', message: 'That spot changed since you picked it. Reload the page and try again.' };
  } else if (found.length === 0) {
    return {
      id,
      status: 'error',
      message: "Couldn't find this text in src/. It may be built by code, or mix formatting (bold, links) mid-sentence.",
    };
  } else if (found.length > 1) {
    return {
      id,
      status: 'ambiguous',
      candidates: found.map((f) => ({ file: rel(f.file), start: f.start, line: lineOf(f.source, f.start), snippet: snippet(f.source, f.start, f.end) })),
    };
  }

  const { file, source, start, end } = target!;
  try {
    const next = applyEdit(source, { start, end }, oldText, newText, extname(file));
    if (next !== source) await writeFile(file, next);
  } catch (e) {
    return { id, status: 'error', message: e instanceof Error ? e.message : String(e) };
  }
  return { id, status: 'saved', file: rel(file), line: lineOf(source, start) };
}

export default function inlineEdit(): AstroIntegration {
  let root = '';
  return {
    name: 'baras-inline-edit',
    hooks: {
      'astro:config:setup': ({ command, config, addDevToolbarApp }) => {
        if (command !== 'dev') return;
        root = fileURLToPath(config.root);
        addDevToolbarApp({
          id: 'baras-inline-edit',
          name: 'Edit text',
          icon: ICON,
          entrypoint: fileURLToPath(new URL('./toolbar-app.ts', import.meta.url)),
        });
      },
      'astro:server:setup': ({ toolbar, logger }) => {
        toolbar.on<SaveRequest>(SAVE, async (req) => {
          const res = await save(root, req);
          if (res.status === 'saved') logger.info(`edited ${res.file}:${res.line}`);
          toolbar.send(RESULT, res);
        });
      },
    },
  };
}
