/** The element id a URL hash points at, or null if there is none or it can't be decoded. */
export function targetId(hash: string): string | null {
  const raw = hash.replace(/^#/, '');
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}
