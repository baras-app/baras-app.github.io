---
question: "What does BARAS do on my computer?"
group: General
order: 2
---

BARAS is open source, so anyone can read exactly what it does. Thousands of SWTOR players have used it for over a year.

**No telemetry. BARAS collects no data about you, and it never will.**

**Folders it reads and writes:**

- **Your SWTOR combat log folder.** BARAS starts with the game's default location, and you can change it in Settings. It only reads your logs, unless you set up log management rules to archive or delete old ones.
- **Its own folder.** This holds BARAS's settings, timers and history. Deleting an environment in Settings removes that subfolder after you confirm, and leaves its combat logs alone.
- **An archive folder, if you use one.** When you turn on archiving, compressed logs go to a folder you choose.

**Clipboard:**

- BARAS writes to the clipboard only when you click a copy or share button (share card images, summary text, links, exported definitions).
- BARAS reads the clipboard only when you click Paste in the encounter or effect editors.

**System monitoring:**

- The "auto-hide when not live" setting checks whether a program whose name starts with `swtor` is running.
- OCR captures the screen area under the raid frames overlay, only when you ask it to.
- The streaming browser source, when turned on, runs a small local web server at `127.0.0.1:47684` for OBS. Only programs on your own PC can reach it.

**External services:**

- **GitHub:** BARAS checks for updates when it starts, and again when you return to the window after it has been open for 12 hours or more.
- **Maps:** Maps for Replay are downloaded from a GitHub repository run by the BARAS organization. Each file is verified with a SHA-256 hash. Map downloads are opt-in and can be turned off.
- **Parsely.io:** You can upload chosen logs or encounters to Parsely. The application also downloads percentile data from a public API offered by parsely.io by default. Users can opt out of this download in the settings menu.
- **OCR models:** If you use OCR to capture raid frame names, BARAS downloads 12 MB of OCR models from Hugging Face, verified with a SHA-256 hash.
