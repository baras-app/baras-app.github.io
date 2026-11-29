# BARAS site redesign — design

Date: 2026-11-29 · Branch: `site-redesign`

## Intent

The site at baras-app.github.io was built as a Starlight docs site, with the goal of documenting every BARAS feature. The app changed faster than the docs could keep up, so the site is now outdated and incomplete. The app is now fairly stable, so we're replacing the site with **one polished landing page** that rarely needs updating. It can grow later by adding standalone guides, one at a time.

**Who lands here:** mostly people who came to download the app. In the first few seconds they need to know three things, in this order:
1. They're in the right place: this is a **combat log parser for Star Wars: The Old Republic**.
2. Why it's worth having: customizable overlays, built-in encounter timers, full log history, and performance.
3. Where to download it.

Install help and the FAQ go below the downloads, for the people who need them.

## Goals

- One page: intro + download, feature rows with screenshots, install steps, FAQ, footer.
- Elegant and compact. The look is **direction B, "product page"**, chosen from three mockups (see Layout).
- Editing text means editing Markdown, never the layout.
- Adding a guide means dropping one Markdown file into a folder. No config changes.
- The download button always points at the latest GitHub release with no manual updates, as it does today.

## Non-goals

- Full feature or reference documentation.
- Site search, sidebar navigation, versioned docs.
- Light mode (the site stays dark-only, as today).
- Localization, analytics, comments, accounts.

## Anti-goals (would count as failure even if it technically works)

- Copy that names specific UI details, menu paths or exact counts that will go stale with the next app release. Describe what a feature *does*, not where its buttons are. (Example: "fully customizable overlays", not "30 overlays".)
- A page that reads like documentation instead of a product page.
- A long page. If a section grows past roughly one screen, it belongs in a guide.

## Approaches considered

1. **Astro without Starlight (chosen).** One hand-built page; content lives in Markdown collections; guides are an Astro content collection rendered by a single template. Keeps the existing Astro + GitHub Actions deploy. Downside: no built-in search or sidebar. Starlight can be added back under `/guides` later if the guides grow into real docs.
2. Keep Starlight and redesign its splash page. Search, sidebar and doc pages come free, but the landing page keeps fighting the docs theme and the site reads as documentation. Rejected.
3. Plain HTML/CSS, no build step. Simplest today, but every guide becomes a hand-written HTML page. Rejected because it works against easy extension.

## Decisions made with the user

- Drop Starlight; rebuild from scratch on a new branch. Old content is deleted, not migrated, except for the pieces listed under "Carried over".
- Layout direction B: a short intro with text beside a screenshot, then alternating feature rows, each with its own screenshot.
- Colors: match the app's palette, in the "sleeker" variant (see Visual style).
- Footer credit reads "BARAS contributors".
- Any feature row (and the hero) can show either a screenshot or a short looping screen-capture clip. The user will capture both.
- Real player names in captures are fine; no blurring or anonymising needed.
- The user will take new screenshots. The build ships with labelled placeholders at fixed aspect ratios, so the real images drop in later.

## Layout

```
┌ [icon] BARAS        Features  Install  FAQ   Discord  GitHub ┐  sticky, slim
│ SWTOR COMBAT LOG PARSER                ┌──────────────────┐ │
│ <headline>                             │ in-game shot with │ │  hero
│ <one-line pitch>                       │ overlays running  │ │
│ [⬇ Download for Windows]  v2026.x      └──────────────────┘ │
│ Also for macOS · Linux · Free & open source                  │
├──────────────────────────────────────────────────────────────┤
│ [shot]  Overlays                                             │  #features
│         Encounter timers                           [shot]    │  alternating
│ [shot]  Effects & raid frames                                │  rows
│         History & Data Explorer                    [shot]    │
│ ─ Fast & lightweight · Parsely upload · Log cleanup · ... ─  │  strip
├──────────────────────────────────────────────────────────────┤
│ Install   [Windows] [macOS] [Linux]  ← tabs, OS auto-selected│  #install
│ FAQ       ▸ question  ▸ question ...  (collapsible)          │  #faq
│ footer: Discord · GitHub · Guides (when any exist) · license │
└──────────────────────────────────────────────────────────────┘
```

On narrow screens (under ~760px), the hero and feature rows stack with the image below the text. Nav links collapse to the icons plus a "Download" link.

### Visual style

Direction "sleeker", chosen from two color mockups. It uses the app's own palette (from `~/baras/app/assets/styles.css`) on a deeper base:

- Dark only (the app has a light mode, but the site doesn't need one).
- Page `#0e0f13`; raised surfaces `#ffffff06`–`#ffffff0a` with `#ffffff10` borders; text `#f2f3f5`, muted `#a4a7b0`, faint `#6e717a`.
- Accent blue `#4a9eff` (hover/bright `#6ab0ff`). Gold `#c9a227` only for small labels (e.g. the eyebrow above each feature title). Never for large areas.
- Wordmark: "BARAS" in StarJedi, blue, with the app's glow (`text-shadow: 0 0 18px #4a9eff88, 0 0 36px #4a9eff33`), plus the app icon.
- Header: sticky and slightly see-through (`#0e0f13cc` + `backdrop-filter: blur`).
- Hero: a soft blue radial glow behind the screenshot and a faint gold glow top-left; the primary button has a blue gradient and a soft blue shadow.
- Screenshots: rounded corners, 1px border, deep drop shadow; the hero shot also gets a blue-tinted border and glow.
- The feature strip sits in a subtle bordered panel.
- Body font: Inter if available, else the system UI font stack (no webfont download needed beyond StarJedi).
- Content column max width around 1100px. Generous vertical rhythm, but each section stays compact.

## Sections in detail

### Header
Sticky, slim. Wordmark + icon on the left. On the right: anchor links (Features, Install, FAQ), then Discord (`https://discord.gg/zmtkYkhSM4`) and GitHub (`https://github.com/baras-app/baras`) icons.

### Hero
- Eyebrow: "SWTOR combat log parser". It must be visible above the fold; it's how visitors know they're in the right place.
- Headline and one-line pitch: the builder drafts them; the user approves the copy at review.
- Primary button: "Download for <detected OS>", linking directly to that platform's asset from the latest release. Below it: the version tag, links for the other two platforms, and "Free & open source".
- Image: hero screenshot (16:9), showing BARAS overlays running over the game.

### Features (`#features`)
Four alternating rows, each with a title, 2–3 sentences, and a 16:10 screenshot:
1. **Overlays**: meters, raid frames, personal stats; move, resize and restyle everything.
2. **Encounter timers**: built-in for operations, flashpoints and world bosses, with phases, counters and audio alerts; all editable, and new fights can be added by the user.
3. **Effects & raid frames**: track HoTs, DoTs, cooldowns, procs and debuffs on yourself, your group or enemies.
4. **History & Data Explorer**: every boss pull saved; damage/healing/taken breakdowns, charts, combat log, death recap; compare a boss across all your logs.

Then one strip of short items without images: fast & lightweight, Parsely upload, automatic log cleanup/archiving, Windows/macOS/Linux, free & open source.

Draft the feature copy from the cards in the current `src/content/docs/index.mdx`, following the anti-goals.

### Install (`#install`)
Three tabs; the visitor's OS is selected on load (same detection as the download button). The content is cut down from the current `installation.mdx`:
- **Windows:** run the installer; the unsigned-app/SmartScreen note ("More info → Run anyway").
- **macOS:** Apple Silicon DMG; drag to Applications; Gatekeeper workaround (right-click → Open, or `xattr -dr com.apple.quarantine /Applications/BARAS.app`).
- **Linux:** `chmod +x`, run; NVIDIA blank-window fix (`WEBKIT_DISABLE_DMABUF_RENDERER=1`).

End with one line: "First launch: point BARAS at your SWTOR combat log folder", plus a reminder to enable combat logging in-game.

Tabs must work without JavaScript: all three panels are readable with JS off, and JS only adds the tab behaviour.

### FAQ (`#faq`)
`<details>` items, grouped (General, Timers, Effects, Linux), carried over from the current `faq.md`. Links inside answers that point at deleted pages must be fixed or removed. Opening `/#<question-id>` expands and scrolls to that question (port the existing `openTargetDetails` script). The `unsigned-warnings` id must keep working, because the install section links to it.

### Footer
Discord, GitHub, "Guides" (only shown when at least one guide exists), the credit "BARAS contributors", the MIT license, and a one-line disclaimer that BARAS is a fan project not affiliated with EA or Broadhaven.

## Content structure

```
src/
  pages/
    index.astro               landing page
    guides/index.astro        list of guides
    guides/[slug].astro       one guide, shared template
  layouts/Base.astro          <head>, header, footer
  components/                 Hero, FeatureRow, Download, InstallTabs, Faq, Screenshot
  content/
    features/*.md             frontmatter: title, order, image?, alt
    install/{windows,macos,linux}.md
    faq/*.md                  frontmatter: question, group, order, id?
    guides/*.md               frontmatter: title, description, order?
  content.config.ts           collection schemas
  styles/global.css
  assets/screenshots/         real images go here (hero.png, overlays.png, ...)
public/
  clips/                      looping feature clips (overlays.mp4, ...)
  fonts/StarJedi.ttf
```

- **Screenshots (builder's call):** images live in `src/assets/screenshots/`, not `public/`, so Astro can resize and convert them. Collection frontmatter references them with the schema's `image()` helper (e.g. `image: ../../assets/screenshots/overlays.png`); the hero image path lives in `index.astro`. The Screenshot component takes `src`, `alt` and `ratio`. If no image is set, it renders a labelled placeholder box at the same ratio (e.g. "Screenshot: overlays in combat, 16:10"), so the layout doesn't shift when real images arrive. Real images are rendered with Astro's `<Image>`, lazy-loaded except the hero.
- **Clips:** a feature's frontmatter may set `video:` (path under `public/clips/`, e.g. `/clips/overlays.mp4`) instead of, or as well as, `image:`. When `video` is set, the Screenshot component (call it `Media`) renders a `<video muted loop playsinline preload="none">` at the same fixed ratio, using the `image` (if set) as the poster. It starts playing only when scrolled into view and pauses when off-screen (IntersectionObserver). With `prefers-reduced-motion`, it doesn't autoplay; it shows the poster with a play button instead. Videos live in `public/` because Astro doesn't process video. Aim for H.264 MP4, ≤ ~1280px wide, a few seconds long, under ~4 MB each; add a one-line `ffmpeg` command to the README for converting a raw capture to that format.
- **Guides:** the guide template matches the site's header and footer and puts the Markdown in a readable column. To add a guide, add a file to `content/guides/`. It shows up in `/guides` and the footer link appears automatically.

## Carried over from the old site

- The `DownloadSection.astro` release-fetch + OS-detection logic (asset patterns `_x64-setup.exe`, `_aarch64.dmg`, `_amd64.AppImage`; falls back to the releases page). Restyle it into the hero.
- FAQ and install text, as above.
- `StarJedi.ttf`, `app-icon.png`, `favicon.ico`. (The old teal/stone palette in `custom.css` is not carried over.)
- **Builder's call:** the uncommitted `file-locations.mdx` page is recent and accurate, so it becomes the first guide (`/guides/file-locations`). This also exercises the guides route.

## Deleted

Starlight dependency and config; `src/content/docs/**`; `src/components/{Header,ThemeProvider,ThemeSelect}.astro`; `public/images/**` (old install screenshots); `public/screenshots/**` (already staged for deletion); `.planning/` (the old full-docs plan; it stays in git history).

## Old links

Old URLs have been shared in Discord, so add Astro `redirects`:
`/getting-started/installation/` → `/#install`, `/getting-started/quick-start/` → `/#install`, `/troubleshooting/faq/` → `/#faq`, `/getting-started/file-locations/` → `/guides/file-locations/`, `/contact/` → `/`.

**Builder's call:** the pages removed earlier (listed in the old `astro.config.mjs` sidebar under `features/*`, `reference/*`, `configuration/*`, `getting-started/tutorials/*`) also get explicit redirects: `features/*` → `/#features`, everything else → `/`. Also add a custom `404.astro` in the site style, with links to the landing page and `/guides`.

## Meta / SEO

`<title>`: "BARAS — SWTOR combat log parser". Meta description; Open Graph and Twitter card tags, using the hero screenshot (app icon until it exists); `site` stays `https://baras-app.github.io`.

## Constraints

- Static output only; deployed by the existing `.github/workflows` GitHub Pages action (Node 20, `npm ci`, `npm run build`, upload `dist/`).
- No UI framework (no React/Vue). Plain Astro components and a small amount of inline JS.
- The GitHub API is called client-side and unauthenticated (60 requests/hour per IP); the fallback link must always work.

## Left to the builder

- Exact copy for the headline, pitch and feature text (the user reviews it).
- Spacing, type scale, hover states and the details of the responsive breakpoint.
- Whether the feature strip is icons + labels or just labels.

## Done when

- `npm run build` succeeds and the deploy workflow needs no changes.
- The page looks right at 375px and 1440px widths; tabs and FAQ work with keyboard; JS-off still shows download links (to releases), all install steps and all FAQ answers.
- The old URLs above redirect.
- Dropping `src/assets/screenshots/overlays.png` in place and setting `image:` in `features/overlays.md` replaces the placeholder without other changes.
- Unknown URLs show the custom 404 page.
- Setting `video: /clips/overlays.mp4` on a feature plays the clip in place of the placeholder, only while it's on screen.
