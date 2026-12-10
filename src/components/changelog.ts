/**
 * Release versions are dates: v2026.12.8 = Dec 8, 2026. Same-day rebuilds append a build
 * number to the day, so v2026.2.1501 = Feb 15 build 1 and v2026.3.7001 = Mar 7 build 1.
 */
export interface Version {
  year: number;
  month: number;
  day: number;
  /** -1 for the day's first release */
  build: number;
}

export function parseVersion(id: string): Version {
  const [y, m, d] = id.replace(/^v/, '').split('.');
  const split = d.length > 2 ? (Number(d.slice(0, 2)) <= 31 ? 2 : 1) : d.length;
  return {
    year: Number(y),
    month: Number(m),
    day: Number(d.slice(0, split)),
    build: d.length > split ? Number(d.slice(split)) : -1,
  };
}

export function newestFirst(a: string, b: string): number {
  const va = parseVersion(a);
  const vb = parseVersion(b);
  return vb.year - va.year || vb.month - va.month || vb.day - va.day || vb.build - va.build;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "December 8, 2026" */
export function releaseDate(id: string): string {
  const v = parseVersion(id);
  return `${MONTHS[v.month - 1]} ${v.day}, ${v.year}`;
}

/** "2026-12-08", for <time datetime> */
export function isoDate(id: string): string {
  const v = parseVersion(id);
  return `${v.year}-${String(v.month).padStart(2, '0')}-${String(v.day).padStart(2, '0')}`;
}

/** "December 2026" */
export function monthLabel(id: string): string {
  const v = parseVersion(id);
  return `${MONTHS[v.month - 1]} ${v.year}`;
}

function plain(md: string): string {
  return md
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .trim();
}

/** A one-line preview: the release's section headings, or its first bullets when it has none */
export function summary(body: string, max = 4): string[] {
  const headings = [...body.matchAll(/^##\s+(.+)$/gm)].map((m) => plain(m[1]));
  const items = headings.length ? headings : [...body.matchAll(/^[-*]\s+(.+)$/gm)].map((m) => plain(m[1]));
  return items.filter(Boolean).slice(0, max);
}
