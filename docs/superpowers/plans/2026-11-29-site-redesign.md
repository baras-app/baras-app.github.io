# BARAS Site Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Starlight docs site with a single landing page (hero + download, feature rows, install tabs, FAQ) plus a Markdown-driven `/guides` section.

**Architecture:** Plain Astro 5 static site, no Starlight and no UI framework. Page text lives in content collections (`features`, `install`, `faq`, `guides`); components only lay it out. A small amount of inline JS handles release lookup, OS detection, tabs, FAQ hash-open and clip playback. Every feature works without JS.

**Tech Stack:** Astro `^5.16` (already installed; staying on 5 avoids a major-version migration and the CI's Node 20 pin), `@astrojs/mdx`, `sharp`, Vitest with `getViteConfig` + Astro Container API for component tests, `node-html-parser` for asserting on built HTML.

**Spec:** `docs/superpowers/specs/2026-11-29-site-redesign-design.md`

## Global Constraints

- Static output; the existing `.github/workflows` deploy (Node 20, `npm ci`, `npm run build`, `dist/`) must work unchanged.
- No React/Vue/Svelte. No Starlight.
- Dark only. Tokens: page `#0e0f13`; surface `#ffffff06`–`#ffffff0a`; border `#ffffff10`; text `#f2f3f5`; muted `#a4a7b0`; faint `#6e717a`; accent `#4a9eff`; accent-bright `#6ab0ff`; gold `#c9a227` (small labels only).
- Wordmark "BARAS": StarJedi, `#4a9eff`, `text-shadow: 0 0 18px #4a9eff88, 0 0 36px #4a9eff33`.
- Body font stack: `Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. No webfonts except StarJedi.
- Content max width ~1100px; mobile breakpoint ~760px.
- Links: Discord `https://discord.gg/zmtkYkhSM4`, GitHub `https://github.com/baras-app/baras`, releases fallback `https://github.com/baras-app/baras/releases/latest`.
- Release asset patterns: windows `/_x64-setup\.exe$/`, macos `/_aarch64\.dmg$/`, linux `/_amd64\.AppImage$/`.
- Copy must not name exact counts ("30 overlays"), menu paths, or version-specific UI.
- Footer credit: "BARAS contributors" · MIT · fan project, not affiliated with EA or Broadhaven.
- `<title>`: `BARAS — SWTOR combat log parser`.

## Review Focus

1. **GitHub API down or rate-limited (60/h/IP).** All download links must still point at the releases page and the version line must not say "Loading…" forever. Test: Task 3 `download fallback` test.
2. **JS disabled.** Install panels, FAQ answers and download links must all be readable and usable. Test: Task 1/5/6 tests assert the built HTML has every panel and answer visible without `hidden` attributes (JS adds hiding at runtime).
3. **Deep links to FAQ items** (`/#unsigned-warnings`) from Discord and from the install section. The item must open and scroll into view. Test: Task 6 asserts `id="unsigned-warnings"` exists on a `<details>` and the install Windows panel links to `/#unsigned-warnings`.
4. **Old shared URLs.** Every old path must redirect, not 404. Test: Task 1 iterates the redirect table against `dist/`.
5. **Visitor on an unsupported OS (mobile, ChromeOS, Intel Mac).** The primary button must not offer a file that won't run. On mobile it falls back to "Download" → releases page; Intel Mac is shown the Apple Silicon DMG with a note "Apple Silicon". Test: Task 3 `detectPlatform` unit tests.

---

## File Structure

```
astro.config.mjs                 site, mdx integration, redirects
package.json                     deps/scripts
vitest.config.ts                 getViteConfig
README.md                        how to edit content, add guides, add screenshots/clips (+ ffmpeg)
src/
  content.config.ts              features | install | faq | guides schemas
  layouts/Base.astro             <head>/meta, Header, <slot/>, Footer
  components/
    Header.astro  Footer.astro
    Hero.astro                   eyebrow/headline/pitch + Download + Media
    Download.astro               button markup + inline release script
    download.ts                  detectPlatform(), findAsset() (pure, unit-tested; inlined into Download)
    FeatureRow.astro  FeatureStrip.astro
    Media.astro                  image | video | placeholder at fixed ratio
    Tabs.astro  TabPanel.astro   generic tabs (used by install + guides MDX)
    Faq.astro
  content/
    features/{overlays,timers,effects,history}.md
    install/{windows,macos,linux}.md
    faq/*.md
    guides/file-locations.mdx
  pages/ index.astro  404.astro  guides/index.astro  guides/[slug].astro
  styles/global.css              tokens + base
  assets/ app-icon.png  screenshots/ (empty, .gitkeep)
public/ favicon.ico  fonts/StarJedi.ttf  clips/ (.gitkeep)
tests/
  build.test.ts                  asserts on dist/ HTML
  components.test.ts             Container API renders (Media, Tabs)
  download.test.ts               pure functions
```

Deleted: `src/content/docs/**`, `src/components/{Header,ThemeProvider,ThemeSelect,DownloadSection}.astro`, `src/styles/custom.css`, `public/images/**`, `public/screenshots/**`, `.planning/`. Before deleting, copy `src/content/docs/getting-started/file-locations.mdx`, `installation.mdx`, `troubleshooting/faq.md` and `index.mdx` to the scratchpad as migration sources.

---

### Task 1: Strip Starlight, scaffold layout, redirects, test harness

**Files:** Modify `package.json`, `astro.config.mjs`, `src/content.config.ts`; Create `vitest.config.ts`, `src/layouts/Base.astro`, `src/components/{Header,Footer}.astro`, `src/styles/global.css`, `src/pages/{index,404}.astro`, `tests/build.test.ts`; Delete per list above.

**Interfaces:**
- Produces: `Base.astro` props `{ title?: string; description?: string; ogImage?: string }`; slot = page body. Header anchors `#features #install #faq`. Footer reads `getCollection('guides')` and renders a `/guides/` link only if non-empty. CSS custom properties `--bg --surface --border --text --muted --faint --accent --accent-bright --gold --maxw`.
- Produces: `tests/build.test.ts` helper `page(path: string): HTMLElement` (parses `dist/<path>/index.html` or `dist/<path>` with node-html-parser).

- [ ] **Step 1:** Save migration sources to scratchpad, delete the old files, `npm rm @astrojs/starlight`, `npm i @astrojs/mdx`, `npm i -D vitest node-html-parser`. Scripts: `"test": "astro build && vitest run"`.
- [ ] **Step 2: Write failing tests** in `tests/build.test.ts`:
  - `index has title and eyebrow`: `page('').querySelector('title').text === 'BARAS — SWTOR combat log parser'`; body text contains `SWTOR combat log parser`.
  - `header links`: header contains `a[href="#features"]`, `#install`, `#faq`, Discord and GitHub hrefs.
  - `footer credit`: footer text contains `BARAS contributors` and `MIT`.
  - `redirects`: for each `[from, to]` in the table below, `dist/<from>/index.html` exists and contains `content="0;url=<to>"` (Astro's redirect page form; match on `url=<to>`).
  - `404 page`: `dist/404.html` exists and links to `/`.
  Redirect table: `getting-started/installation`→`/#install`, `getting-started/quick-start`→`/#install`, `troubleshooting/faq`→`/#faq`, `getting-started/file-locations`→`/guides/file-locations/`, `contact`→`/`, `features/{overview,data-explorer,rotation-analyzer,overlays,overlay-profiles,encounter-builder,effects-tracker,parsely-upload}`→`/#features`, `reference/{encounter-builder,triggers,encounter-timers,effects-tracker}`→`/`, `configuration/{overview,hotkeys,log-management,import-export}`→`/`, `getting-started/tutorials/{customizing-overlays,creating-a-profile,setting-up-raid-hots,tracking-effects,creating-custom-timers,switching-from-starparse}`→`/`.
- [ ] **Step 3:** Run `npm test`. Expected: FAIL.
- [ ] **Step 4:** Implement config (`redirects` from the table, `integrations: [mdx()]`), Base/Header/Footer/global.css per Global Constraints (sticky header `#0e0f13cc` + `backdrop-filter: blur(10px)`; below 760px the text anchors collapse to the icons plus a single "Download" link to `#top`), index with eyebrow + section stubs `#features #install #faq`, 404 page in site style. Content config defines the four collections now (schemas in Task 2) so the footer's `getCollection('guides')` resolves; an empty `src/content/guides/.gitkeep` is fine.
- [ ] **Step 5:** `npm test` → PASS. Also `npx astro check` → 0 errors.
- [ ] **Step 6:** Commit `feat: replace Starlight with plain Astro scaffold and redirects`.

### Task 2: Content schemas + Media component

**Files:** Modify `src/content.config.ts`; Create `src/components/Media.astro`, `tests/components.test.ts`, `src/assets/screenshots/.gitkeep`, `public/clips/.gitkeep`.

**Interfaces:**
- Produces schemas (Astro `glob` loader):
  - `features`: `{ title: string; eyebrow: string; order: number; image?: image(); video?: string /* starts with /clips/ */; alt: string; placeholder: string }`, body = 2–3 sentences.
  - `install`: `{ label: 'Windows'|'macOS'|'Linux'; platform: 'windows'|'macos'|'linux'; order: number }`.
  - `faq`: `{ question: string; group: 'General'|'Timers'|'Effects'|'Linux'; order: number; id?: string }`.
  - `guides`: `{ title: string; description: string; order?: number }`.
- Produces `Media.astro` props `{ image?: ImageMetadata; video?: string; alt: string; ratio: '16/9'|'16/10'; placeholder: string; eager?: boolean }`. Outputs wrapper `.media` with `style="aspect-ratio:<ratio>"`; inside, exactly one of: `<img>` (via `astro:assets` `<Image>`, widths 640/960/1280, `loading` lazy unless `eager`), `<video muted loop playsinline preload="none" data-autoplay poster=…>` with `<source type="video/mp4">`, or `<div class="media-placeholder">Screenshot: <placeholder> (<ratio>)</div>`.
- Produces inline script behaviour: IntersectionObserver plays `video[data-autoplay]` at ≥40% visible, pauses otherwise; if `matchMedia('(prefers-reduced-motion: reduce)')` matches, never autoplay; add `controls` instead.

- [ ] **Step 1: Write failing tests** (Container API, `experimental_AstroContainer.create()`):
  - `Media placeholder`: no image/video → HTML contains `media-placeholder`, the placeholder text, `aspect-ratio:16/10`; contains no `<img` or `<video`.
  - `Media video`: `video: '/clips/x.mp4'` → `<video` with `muted`, `loop`, `playsinline`, `preload="none"`, `data-autoplay`, `src="/clips/x.mp4"`.
  - `Media rejects bad video path`: schema parse of `{video: 'x.mp4'}` fails (test the zod schema exported from `content.config.ts` as `featureSchema`).
- [ ] **Step 2:** `npx vitest run tests/components.test.ts` → FAIL.
- [ ] **Step 3:** Implement schemas (export `featureSchema` factory taking `image`) and `Media.astro`. Placeholder style: dashed `--border`, faint text, centered, subtle surface fill, same radius/shadow as real media.
- [ ] **Step 4:** Tests PASS.
- [ ] **Step 5:** Commit `feat: content schemas and Media component`.

### Task 3: Hero + Download

**Files:** Create `src/components/download.ts`, `src/components/Download.astro`, `src/components/Hero.astro`, `tests/download.test.ts`; Modify `src/pages/index.astro`, `tests/build.test.ts`.

**Interfaces:**
- Produces `download.ts`: `type Platform = 'windows'|'macos'|'linux'|'other'`; `detectPlatform(ua: string): Platform` (Android/iPhone/iPad/CrOS → `other`); `findAsset(assets: {name: string; browser_download_url: string}[], p: Exclude<Platform,'other'>): string | undefined`; `const RELEASES_URL`; `const PLATFORM_LABEL: Record<Platform,string>`.
- Download markup: primary `a.dl-primary` + three `a.dl-alt[data-platform]`, all with `href` = `RELEASES_URL` in static HTML; `<span class="dl-version">` empty in static HTML (filled by JS; stays empty on failure so nothing says "Loading"). Script is a client `<script>` importing `download.ts` (Astro bundles it).
- Hero props: none; reads hero copy inline and hero media from `src/assets/screenshots/hero.png` if it exists (use `import.meta.glob` so a missing file yields the placeholder `In-game screenshot with BARAS overlays running`, ratio `16/9`, `eager`). If `public/clips/hero.mp4` exists at build time (`fs.existsSync`), pass it as `video` with the hero image as poster.

- [ ] **Step 1: Write failing tests** `tests/download.test.ts`:
  - `detectPlatform`: Windows NT UA → `windows`; `Macintosh; Intel Mac OS X` → `macos`; `X11; Linux x86_64` → `linux`; Android UA → `other`; iPhone UA → `other`; `CrOS` → `other`.
  - `findAsset`: given `[{name:'BARAS_2026.11.28_x64-setup.exe',…},{name:'BARAS_2026.11.28_aarch64.dmg',…},{name:'BARAS_2026.11.28_amd64.AppImage',…},{name:'latest.json',…}]` returns each URL by platform; returns `undefined` for an empty list.
  - `build.test.ts` `download fallback`: every `a.dl-primary, a.dl-alt` in built index has `href` = releases URL; `.dl-version` text is empty.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Implement. Runtime: on load, set primary label `Download for <label>` (for `other`: `Download` → releases); fetch API; on success set version text `<tag_name>` and swap hrefs where an asset matches; macOS label gets small "Apple Silicon" note; on any failure leave hrefs as-is. Hero layout: two columns (text | media), radial glows per spec, stacked below 760px with media under text. Draft headline/pitch (user reviews): headline "Every fight, measured.", pitch "Live overlays, built-in raid timers and a searchable history of every pull — for Star Wars: The Old Republic." Sub-line: version · other platforms · "Free & open source".
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: hero with release-aware download`.

### Task 4: Feature rows + strip

**Files:** Create `src/components/FeatureRow.astro`, `src/components/FeatureStrip.astro`, `src/content/features/{overlays,timers,effects,history}.md`; Modify `src/pages/index.astro`, `tests/build.test.ts`.

**Interfaces:** `FeatureRow` props `{ entry: CollectionEntry<'features'>; flip: boolean }` (renders body via `render(entry)`), media ratio `16/10`. `FeatureStrip` has no props; items are a const array in the component: Fast & lightweight · One-click Parsely upload · Automatic log cleanup & archiving · Windows, macOS & Linux · Free & open source.

- [ ] **Step 1: Failing test** `features section`: `#features` contains 4 `.feature-row` in order Overlays, Encounter timers, Effects & raid frames, History & Data Explorer; rows 2 and 4 have class `flip`; strip contains `Parsely`; no feature text matches `/\b\d+\s+overlays\b/i`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Write the four Markdown files (copy drafted from old `index.mdx` cards, per spec's Features section and anti-goals; eyebrows: Live, Raiding, Tracking, Analysis). Implement components; rows alternate media side via `flip`; stack below 760px with media under text.
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: feature rows and strip`.

### Task 5: Tabs + Install

**Files:** Create `src/components/Tabs.astro`, `src/components/TabPanel.astro`, `src/content/install/{windows,macos,linux}.md`; Modify `src/pages/index.astro`, `tests/components.test.ts`, `tests/build.test.ts`.

**Interfaces:** `Tabs` props `{ syncKey?: string; autoSelectPlatform?: boolean }`, slot of `TabPanel`s; `TabPanel` props `{ label: string; platform?: 'windows'|'macos'|'linux' }`. Static HTML: a `div.tabs` with every `section.tab-panel` visible, each with an `h3` label. JS builds a `role="tablist"` of buttons from the panels' labels, hides non-active panels with `hidden`, supports ←/→ keys, selects the detected platform when `autoSelectPlatform` (reuse `detectPlatform` from Task 3), and remembers choice in `localStorage['tabs:'+syncKey]`.

- [ ] **Step 1: Failing tests:** Container render of `Tabs` with three panels → three `section.tab-panel`, none with `hidden`, each has its `h3`. Build test `install section`: `#install` has 3 panels labelled Windows/macOS/Linux; Windows panel links `/#unsigned-warnings`; macOS panel contains `xattr -dr com.apple.quarantine /Applications/BARAS.app`; Linux panel contains `WEBKIT_DISABLE_DMABUF_RENDERER=1`; section ends with text mentioning combat logging.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Write install Markdown, trimmed from old `installation.mdx` per spec (no images). Render in `index.astro` ordered by `order`, inside `<Tabs syncKey="os" autoSelectPlatform>`. Closing line: "First launch: point BARAS at your SWTOR combat log folder. Make sure **Enable Combat Logging** is on in the game's Preferences → Combat Logging." (This is a game menu path, not a BARAS one, so it's allowed.)
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: install tabs`.

### Task 6: FAQ

**Files:** Create `src/components/Faq.astro`, `src/content/faq/*.md` (one per question, filenames slugged from the question); Modify `src/pages/index.astro`, `tests/build.test.ts`.

**Interfaces:** `Faq` no props; groups entries by `group` in order General, Timers, Effects, Linux; each entry → `<details id={id ?? slug}><summary>{question}</summary>{body}</details>`. Inline script: on `DOMContentLoaded` and `hashchange`, if the target is a `DETAILS`, set `open` and `scrollIntoView` (port of old `openTargetDetails`).

- [ ] **Step 1: Failing test** `faq section`: `#faq` has all 12 questions from the old `faq.md`; `details#unsigned-warnings` exists; no `href` inside `#faq` starts with `/getting-started`, `/troubleshooting`, `/features`, `/reference` or `/configuration`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Migrate each `<details>` from the old `faq.md` to its own file, preserving wording; set `id: unsigned-warnings` on the unsigned-app question; rewrite dead internal links to `/#install`, `/#faq` or `/guides/file-locations/`. Style: summary rows with a chevron, `--border` dividers, group headings in gold eyebrow style.
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: FAQ section`.

### Task 7: Guides

**Files:** Create `src/pages/guides/index.astro`, `src/pages/guides/[slug].astro`, `src/content/guides/file-locations.mdx`; Modify `tests/build.test.ts`.

**Interfaces:** Consumes `Base.astro`, `Tabs`/`TabPanel`. `[slug].astro` uses `getStaticPaths` over `guides`; renders title, description, then content in a ~720px prose column with styles for tables, code, `kbd`, and `.callout` (replacement for Starlight asides: `<aside class="callout" data-kind="tip|note">`).

- [ ] **Step 1: Failing test** `guides`: `dist/guides/index.html` lists a link to `/guides/file-locations/`; `dist/guides/file-locations/index.html` has the title "File Locations", a `<table>`, and three tab panels Windows/Linux/macOS twice (two `div.tabs`); footer on index page now has `a[href="/guides/"]`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Convert the saved `file-locations.mdx`: swap Starlight `Tabs/TabItem` for `Tabs/TabPanel`, `:::tip`/`:::note` for `<aside class="callout">`. Implement pages.
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: guides section with file-locations guide`.

### Task 8: Meta, README, final verification

**Files:** Modify `src/layouts/Base.astro`, `README.md`, `tests/build.test.ts`.

- [ ] **Step 1: Failing test** `meta`: index has `meta[name=description]`, `meta[property="og:title"]`, `og:image` (absolute URL starting `https://baras-app.github.io/`), `meta[name="twitter:card"][content="summary_large_image"]`, `link[rel=icon]`.
- [ ] **Step 2:** FAIL → implement (og:image = hero screenshot if present, else app icon) → PASS.
- [ ] **Step 3:** Rewrite README: run locally; where each piece of text lives; add a guide; add a screenshot (`src/assets/screenshots/<name>.png` + `image:` frontmatter); add a clip (`public/clips/<name>.mp4` + `video:`), with: `ffmpeg -i capture.mkv -vf "scale=1280:-2,fps=30" -c:v libx264 -crf 26 -preset slow -an -movflags +faststart public/clips/<name>.mp4`.
- [ ] **Step 4: Verify:** `npm test` all PASS; `npx astro check` 0 errors; `npm run build` clean; `npm run preview` and view at 375px and 1440px widths (screenshot via headless Chromium if available, otherwise hand to the user), Tab through tabs and FAQ by keyboard.
- [ ] **Step 5:** Commit `feat: meta tags and README`.
