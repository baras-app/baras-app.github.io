// Messages between the toolbar app (browser) and the dev server.
export const SAVE = 'baras-edit:save';
export const RESULT = 'baras-edit:result';

export interface SaveRequest {
  id: number;
  oldText: string;
  newText: string;
  /** Chosen when the text appears in more than one place. */
  pick?: { file: string; start: number };
}

export type SaveResult =
  | { id: number; status: 'saved'; file: string; line: number }
  | { id: number; status: 'ambiguous'; candidates: { file: string; start: number; line: number; snippet: string }[] }
  | { id: number; status: 'error'; message: string };
