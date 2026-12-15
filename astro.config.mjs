// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import inlineEdit from "./integrations/inline-edit/index.ts";

// Old Starlight URLs that were shared on Discord. Keep them working.
/** @type {Record<string, string>} */
const oldPages = {
  "/getting-started/installation": "/#install",
  "/getting-started/quick-start": "/#install",
  // "/troubleshooting/faq" is a page (src/pages/troubleshooting/faq.astro) so it can keep #anchors.
  "/getting-started/file-locations": "/guides/file-locations/",
  "/contact": "/",
};
for (const s of ["overview", "data-explorer", "rotation-analyzer", "overlays", "overlay-profiles", "encounter-builder", "effects-tracker", "parsely-upload"])
  oldPages[`/features/${s}`] = "/#features";
for (const s of ["encounter-builder", "triggers", "encounter-timers", "effects-tracker"])
  oldPages[`/reference/${s}`] = "/";
for (const s of ["overview", "hotkeys", "log-management", "import-export"])
  oldPages[`/configuration/${s}`] = "/";
for (const s of ["customizing-overlays", "creating-a-profile", "setting-up-raid-hots", "tracking-effects", "creating-custom-timers", "switching-from-starparse"])
  oldPages[`/getting-started/tutorials/${s}`] = "/";

export default defineConfig({
  site: "https://baras-app.github.io",
  // inlineEdit only runs under `astro dev`: an "Edit text" button in the dev toolbar.
  integrations: [mdx(), inlineEdit()],
  redirects: oldPages,
});
