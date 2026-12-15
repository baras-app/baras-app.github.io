// The "Edit text" dev toolbar app. With it on, hovering outlines the text under the
// cursor; clicking makes that run of text editable in place. Enter or clicking away
// saves it to the source file, Escape cancels. Alt+click uses the page normally.
import { defineToolbarApp } from 'astro/toolbar';
import { RESULT, SAVE, type SaveRequest, type SaveResult } from './protocol';

const STORAGE_KEY = 'baras-inline-edit';
const NOTICE_KEY = 'baras-inline-edit:notice';
const collapse = (s: string) => s.replace(/[\s ]+/g, ' ').trim();

function textNodeAt(x: number, y: number): { node: Text; offset: number } | null {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
  };
  let node: Node | undefined, offset = 0;
  if (doc.caretPositionFromPoint) {
    const p = doc.caretPositionFromPoint(x, y);
    if (p) ({ offsetNode: node, offset } = p);
  } else {
    const r = document.caretRangeFromPoint?.(x, y);
    if (r) ({ startContainer: node, startOffset: offset } = r);
  }
  if (!(node instanceof Text) || !collapse(node.data)) return null;
  const host = node.parentElement;
  if (!host || host.closest('astro-dev-toolbar, script, style, [contenteditable]:not([data-baras-edit])')) return null;
  // caret*FromPoint snaps to the nearest text even past its end; only accept a direct hit.
  const range = document.createRange();
  range.selectNodeContents(node);
  const hit = [...range.getClientRects()].some((r) => x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2);
  return hit ? { node, offset } : null;
}

export default defineToolbarApp({
  init(canvas, app, server) {
    canvas.innerHTML = `
      <style>
        .hover { position: fixed; pointer-events: none; outline: 2px dashed #e5a50a; outline-offset: 2px; border-radius: 2px; display: none; z-index: 2147483646; }
        .bar { position: fixed; top: 12px; left: 50%; transform: translateX(-50%); z-index: 2147483647; display: none;
               max-width: min(720px, 92vw); font: 13px/1.4 system-ui, sans-serif; color: #f2f2f2; background: #1c1d22;
               border: 1px solid #3a3c45; border-radius: 8px; padding: 8px 12px; box-shadow: 0 6px 24px rgba(0,0,0,.4); }
        .bar.on { display: block; }
        .bar.ok { border-color: #2f9e5a; }
        .bar.err { border-color: #d64545; }
        .bar kbd { font: inherit; background: #2c2e36; border-radius: 4px; padding: 0 4px; }
        .picks { display: grid; gap: 6px; margin-top: 8px; max-height: 50vh; overflow: auto; }
        .picks button { all: unset; cursor: pointer; display: block; padding: 6px 8px; border-radius: 6px; background: #26282f; }
        .picks button:hover { background: #33363f; }
        .picks .file { color: #e5a50a; font-family: ui-monospace, monospace; font-size: 12px; }
        .picks .snip { color: #c8c8c8; }
        .picks .cancel { text-align: center; color: #aaa; background: none; }
      </style>
      <div class="hover"></div>
      <div class="bar" role="status"></div>`;
    const hover = canvas.querySelector<HTMLElement>('.hover')!;
    const bar = canvas.querySelector<HTMLElement>('.bar')!;

    const pageStyle = document.createElement('style');
    pageStyle.textContent = `
      [data-baras-edit] { outline: 2px solid #e5a50a; outline-offset: 2px; border-radius: 2px; cursor: text; }
      [data-baras-edit][data-pending] { opacity: .6; }`;
    document.head.append(pageStyle);

    let active = false;
    let editing: { span: HTMLElement; original: Text; oldText: string } | null = null;
    let nextId = 1;
    const pending = new Map<number, (r: SaveResult) => void>();
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const HINT = 'Editing text: click any text, type, <kbd>Enter</kbd> to save, <kbd>Esc</kbd> to cancel. <kbd>Alt</kbd>+click uses the page normally.';
    function say(html: string, tone: '' | 'ok' | 'err' = '', ms = 0) {
      clearTimeout(hideTimer);
      bar.className = `bar on ${tone}`;
      bar.innerHTML = html;
      if (ms) hideTimer = setTimeout(() => active && say(HINT), ms);
    }
    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

    server.on<SaveResult>(RESULT, (res) => {
      pending.get(res.id)?.(res);
      pending.delete(res.id);
    });
    function request(req: Omit<SaveRequest, 'id'>): Promise<SaveResult> {
      const id = nextId++;
      return new Promise((resolve) => {
        pending.set(id, resolve);
        server.send(SAVE, { ...req, id });
      });
    }

    function startEdit(node: Text, offset: number) {
      const data = node.data;
      const lead = data.match(/^[\s ]*/)![0];
      const trail = data.slice(lead.length).match(/[\s ]*$/)![0];
      const core = data.slice(lead.length, data.length - trail.length);
      const span = document.createElement('span');
      span.dataset.barasEdit = '';
      span.setAttribute('contenteditable', 'plaintext-only');
      span.spellcheck = true;
      span.textContent = core;
      const parts: Node[] = [];
      if (lead) parts.push(document.createTextNode(lead));
      parts.push(span);
      if (trail) parts.push(document.createTextNode(trail));
      node.replaceWith(...parts);
      // Put the replaced pieces back as one node on cancel.
      const restore = document.createTextNode(data);
      editing = { span, original: restore, oldText: collapse(core) };
      span.addEventListener('blur', () => void save());
      span.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Enter') {
          e.preventDefault();
          span.blur();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          cancel();
        }
      });
      // Keystrokes inside a <summary> would otherwise open and close the FAQ answer.
      for (const t of ['keyup', 'keypress'] as const) span.addEventListener(t, (e) => e.stopPropagation());
      span.focus();
      const sel = getSelection();
      const caret = Math.max(0, Math.min(core.length, offset - lead.length));
      if (sel && span.firstChild) sel.collapse(span.firstChild, caret);
    }

    function cancel() {
      if (!editing) return;
      const { span, original } = editing;
      const parent = span.parentNode;
      // Rejoin lead/trail whitespace siblings with the original text.
      const prev = span.previousSibling, next = span.nextSibling;
      editing = null;
      span.replaceWith(original);
      if (prev instanceof Text && /^[\s ]*$/.test(prev.data)) prev.remove();
      if (next instanceof Text && /^[\s ]*$/.test(next.data)) next.remove();
      parent?.normalize();
      say(HINT);
    }

    let saving = false;
    async function save(pick?: SaveRequest['pick']) {
      if (!editing || saving) return;
      const { span, oldText } = editing;
      const newText = collapse(span.textContent ?? '');
      if (newText === oldText) return cancel();
      saving = true;
      span.dataset.pending = '';
      span.removeAttribute('contenteditable');
      say('Saving…');
      const res = await request({ oldText, newText, pick });
      saving = false;
      delete span.dataset.pending;
      if (res.status === 'saved') {
        editing = null;
        const notice = `Saved to <b>${esc(res.file)}:${res.line}</b>.`;
        // The dev server reloads the page with the change; show this again after it does.
        sessionStorage.setItem(NOTICE_KEY, notice);
        say(notice, 'ok', 4000);
      } else if (res.status === 'ambiguous') {
        say(
          `This text appears in ${res.candidates.length} places. Which one?<div class="picks">${res.candidates
            .map(
              (c, i) =>
                `<button data-i="${i}"><div class="file">${esc(c.file)}:${c.line}</div><div class="snip">${esc(c.snippet)}</div></button>`,
            )
            .join('')}<button class="cancel">Cancel</button></div>`,
        );
        bar.querySelectorAll<HTMLButtonElement>('.picks button').forEach((b) =>
          b.addEventListener('click', () => {
            if (b.classList.contains('cancel')) return cancel();
            const c = res.candidates[Number(b.dataset.i)];
            void save({ file: c.file, start: c.start });
          }),
        );
      } else {
        cancel();
        say(esc(res.message), 'err', 6000);
      }
    }

    function onMove(e: MouseEvent) {
      const hit = !editing && !e.altKey ? textNodeAt(e.clientX, e.clientY) : null;
      if (!hit) return void (hover.style.display = 'none');
      const range = document.createRange();
      range.selectNodeContents(hit.node);
      const r = range.getBoundingClientRect();
      Object.assign(hover.style, { display: 'block', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    }

    function onClick(e: MouseEvent) {
      if (e.altKey || (e.target as Element)?.closest?.('astro-dev-toolbar')) return;
      if (editing && editing.span.contains(e.target as Node)) {
        e.preventDefault(); // Don't follow a link or toggle a <summary> while typing in it.
        return;
      }
      if (saving) return e.preventDefault();
      const hit = textNodeAt(e.clientX, e.clientY);
      if (!hit) return;
      e.preventDefault();
      e.stopPropagation();
      hover.style.display = 'none';
      startEdit(hit.node, hit.offset);
    }

    function setActive(on: boolean) {
      if (on === active) return;
      active = on;
      sessionStorage.setItem(STORAGE_KEY, on ? '1' : '');
      if (on) {
        document.addEventListener('mousemove', onMove, true);
        document.addEventListener('click', onClick, true);
        const notice = sessionStorage.getItem(NOTICE_KEY);
        sessionStorage.removeItem(NOTICE_KEY);
        if (notice) say(notice, 'ok', 4000);
        else say(HINT);
      } else {
        document.removeEventListener('mousemove', onMove, true);
        document.removeEventListener('click', onClick, true);
        if (editing && !saving) cancel();
        hover.style.display = 'none';
        bar.className = 'bar';
      }
    }

    app.onToggled(({ state }) => setActive(state));
    // Saving reloads the page; come back in edit mode. The toolbar ignores toggles until init returns.
    if (sessionStorage.getItem(STORAGE_KEY) === '1') setTimeout(() => app.toggleState({ state: true }), 0);
  },
});
