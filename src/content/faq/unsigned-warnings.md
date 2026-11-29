---
question: "Why do Windows and macOS warn that BARAS isn't trusted?"
group: General
order: 4
---

Windows and macOS show a warning for any application that isn't signed with a code-signing certificate. Signing proves the download came from the real developer.

Code-signing certificates cost $100–300 a year to buy and maintain. BARAS is a small, non-commercial project run by a solo developer, so I can't cover that cost.

**Antivirus warnings:** for the same reason, Windows Defender or other antivirus programs may show a warning about BARAS. It's a false alarm: antivirus software is suspicious of any new program that isn't code-signed. BARAS is open source, so anyone can read exactly what it does, and every release is built publicly on GitHub from that source. Only download BARAS from this site or its [GitHub releases page](https://github.com/baras-app/baras/releases).
