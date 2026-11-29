---
question: "Is GNOME supported?"
group: Linux
order: 1
---

No. GNOME is one of the few Linux desktop environments that does not implement the `zwlr-layershell` protocol, which is required for BARAS overlays to run on Wayland. Overlays will not work, however the rest of the application will function.
