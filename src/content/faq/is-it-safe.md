---
question: "How does BARAS interact with my computer? Is it safe to use?"
group: General
order: 2
---

BARAS is open source, publicly hosted on GitHub and written in Rust, a memory-safe programming language. Thousands of SWTOR players have used it for over a year.

**BARAS has no telemetry and collects no user data. It never will.**

BARAS interacts with your system only in these ways:

**Folders it reads and writes:**

- **The SWTOR combat log folder**. This is set to known default paths and the user has the ability to change it. BARAS will only read the combat logs unless the user configures log management rules. Then it will either delete or archive log files according to the user's wishes.
- **Its own configuration folder.** BARAS will read and write to it's own application configuration folder.
- **A user specified combat log archive location.** If the user opts-in to the application's archive feature, they can specify a directory where they wish for compressed combat logs to be archived.

**System monitoring:**

- The "auto-hide when not live" setting checks whether a program whose name starts with `swtor` is running.
- OCR captures the screen area under the raid frames overlay, only when you ask it to.

**External services:**

- **GitHub:** BARAS checks for updates once, when it starts.
- **Maps:** Maps for Replay are downloaded from a GitHub repository run by the BARAS organization. Each file is verified with a SHA-256 hash. Map downloads are opt-in and can be turned off.
- **Parsely.io:** You can upload chosen logs or encounters to Parsely. The application also downloads percentile data from a public API offered by parsel.io every day by default. Users can opt out of this download in the settings menu.
- **OCR models:** If you use OCR to capture raid frame names, BARAS downloads 12 MB of OCR models from Hugging Face, verified with a SHA-256 hash.
