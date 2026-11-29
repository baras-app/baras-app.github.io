import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, type HTMLElement } from 'node-html-parser';

export const DIST = fileURLToPath(new URL('../dist', import.meta.url));

/** Path to a built file: '' → dist/index.html, 'guides' → dist/guides/index.html, '404.html' → dist/404.html */
export function distFile(path: string): string {
  return path.endsWith('.html') ? join(DIST, path) : join(DIST, path, 'index.html');
}

export function exists(path: string): boolean {
  return existsSync(distFile(path));
}

export function raw(path: string): string {
  return readFileSync(distFile(path), 'utf8');
}

export function page(path: string): HTMLElement {
  return parse(raw(path));
}

export const RELEASES_URL = 'https://github.com/baras-app/baras/releases/latest';
export const DISCORD_URL = 'https://discord.gg/zmtkYkhSM4';
export const GITHUB_URL = 'https://github.com/baras-app/baras';
