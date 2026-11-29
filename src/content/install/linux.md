---
label: Linux
platform: linux
order: 3
---

1. Download the `.AppImage`.
2. Make it executable and run it:

```bash
chmod +x BARAS_*.AppImage
./BARAS_*.AppImage
```

**Blank or white window on NVIDIA?** That's a known WebKitGTK issue. Start BARAS with:

```bash
WEBKIT_DISABLE_DMABUF_RENDERER=1 ./BARAS_*.AppImage
```
