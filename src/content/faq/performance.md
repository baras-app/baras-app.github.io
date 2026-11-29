---
question: "Will BARAS slow down my game?"
group: General
order: 3
---

No. BARAS only reads the combat log files the game already writes, and never touches the game itself. Its core is written in Rust and typically uses less memory than the average Chrome tab. That memory stays flat however much you log, because BARAS keeps your history on disk instead of loading whole logs into memory, so you can leave it running as long as you like.
