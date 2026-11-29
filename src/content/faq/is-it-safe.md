---
question: "How does BARAS interact with my machine? Is it safe to use?"
group: General
order: 3
---

BARAS is an open-source project publicly hosted on GitHub. There is no telemetry or mechanisms to collect user data.

BARAS' interaction with your system is limited to the following:

**Directories accessed:**

- The SWTOR combat log directory set by the user
- The application's own configuration directory

**System monitoring:**

- The "auto-hide when not live" feature evaluates if `swtor.exe` is running in the process manager
- OCR will screen capture the region underneath the raid frames overlay upon user input.

**External services:**

- **GitHub** — BARAS checks once on application start for available updates.
- **Parsely.io** — The user can choose to upload specific files/encounters to Parsely.
- **OCR model download** - when choosing to use OCR to auto-capture raid frame names, BARAS will download 12mb of OCR models from HuggingFace verified by a SHA-256 hash.
