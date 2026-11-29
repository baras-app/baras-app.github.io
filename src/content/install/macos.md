---
label: macOS
platform: macos
order: 2
---

1. Download the `.dmg` (Apple Silicon) and open it.
2. Drag **BARAS** into **Applications**.

macOS blocks unsigned apps the first time you open them. Either right-click BARAS in Applications and choose **Open**, or run this once in Terminal:

```bash
xattr -dr com.apple.quarantine /Applications/BARAS.app
```
