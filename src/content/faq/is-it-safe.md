---
question: "How does BARAS interact with my computer? Is it safe to use?"
group: General
order: 2
---

BARAS is open source, publicly hosted on GitHub and written in Rust, a memory-safe programming language. Thousands of SWTOR players have used it for over a year.

**BARAS has no telemetry and collects no user data. It never will.**

BARAS interacts with your system only in these ways:

**Folders it reads and writes:**

- The SWTOR combat log folder you choose
- Its own configuration folder

**System monitoring:**

- The "auto-hide when not live" setting checks whether a program whose name starts with `swtor` is running.
- OCR captures the screen area under the raid frames overlay, only when you ask it to.

**External services:**

- **GitHub:** BARAS checks for updates once, when it starts.
- **Maps:** Maps for Replay are downloaded from a GitHub repository run by the BARAS organization. Each file is verified with a SHA-256 hash. Map downloads are opt-in and can be turned off.
- **Parsely.io:** You can upload chosen logs or encounters to Parsely, and opt in or out of downloading percentile data.
- **OCR models:** If you use OCR to capture raid frame names, BARAS downloads 12 MB of OCR models from Hugging Face, verified with a SHA-256 hash.
