---
question: "Will BARAS run on my Linux distribution or desktop?"
group: Linux
order: 1
---

Most current distributions work. The BARAS AppImage is built on Ubuntu 24.04, so older releases of common distributions may be missing libraries it needs. Linux setups vary too much to guarantee every one, and outdated or niche distributions aren't supported.

**GNOME** doesn't implement the Wayland protocol that overlays need (`zwlr-layershell`), so on GNOME BARAS falls back to XWayland. Overlays should still work this way, but there's no official support beyond this workaround.
