# One Thread — study recreation + HexGrave identity layer

A self-hosted recreation of **https://ysuriadesign.co/** ("One Thread"): the same three.js r186 scene, shaders, scroll choreography, work modal, custom cursor, gate/loader and WebAudio engine, served entirely from this project's own files.

- **Live (HexGrave):** https://hexgrav.github.io/one-thread-hexgrave/
- **Deploy repo (dist):** https://github.com/hexgrav/one-thread-hexgrave

It was built frame by frame against the live site and verified with the `reanimate` toolkit (frame comparison, contact sheets, GPU trace comparison). See [docs/VERIFICATION.md](docs/VERIFICATION.md) for commands, numbers and evidence. Full project map: [docs/PROJECT-DOC.md](docs/PROJECT-DOC.md).

There are two modes, switched in **one config file** (`config/site.config.js`):

| Mode | What it is | Publishable? |
|------|-------------|--------------|
| `study` (default) | Pixel-faithful replica keeping the original author's identity, copy, project media and Awwwards badge, for private study and comparison | **No** — it is someone else's identity and work |
| `hexgrave` | The same experience re-branded to **HexGrave** (name, monogram, links, chapter titles, copy, work labels) | **Yes, after you replace the placeholder links and case studies** (see below) |

> The original recordings (`disrespectful.mp3`, `come-n-go.mp3`) are **not** included. The WebAudio engine is untouched; only the two songs it cycles through were replaced by royalty-free tracks of the same mood and intensity. See [public/media/audio/README.md](public/media/audio/README.md).

---

## Quick start

Requirements: Node 20+ (tested on Node 26.13) and npm, or Bun 1.5+ (tested).

```bash
npm install            # or: bun install
npm run dev            # Vite dev server (http://localhost:5173)
npm run build          # regenerates the patched runtime + builds dist/
npm run preview        # serves dist/ at http://127.0.0.1:4173
npm run verify         # post-build guard: dist/ is self-contained, no reference media host, no original MP3 names
```

`dev`, `build` and `preview` run `node scripts/patch-runtime.mjs` first; `verify` expects a fresh `dist/`.

Open the URL in a browser with WebGL2 + WebAudio. Best with headphones, as the gate says.

---

## Switching identity (study ↔ HexGrave)

Edit `config/site.config.js`:

```js
export const siteConfig = {
  identity: "study",        // ← change to "hexgrave"
  assetBase: "",            // "" = serve media from this project's /public folder
  audio: { tracks: [ ... ] },
  identities: { study: { ... }, hexgrave: { ... } },
};
```

You can also preview without editing the file: append `?identity=hexgrave` (or `?identity=study`) to the URL. The query override lives in `src/main.js`.

### What `hexgrave` changes

`src/identity.js` rewrites text nodes and the attributes `href`, `aria-label`, `title`, `alt`, `content`, `data-label`, longest match first, and keeps watching with a `MutationObserver` so runtime-created nodes (rail, index, chapter line/stats, work labels, work modal, frame tags) are caught too. The chapter title is the one exception: the runtime writes `#ch-title` as one `<span class="ch-char">` per letter, so `fixChapterTitle()` maps the joined phrase and rebuilds the word/char spans with sequential `--i` indices and an updated `aria-label`.

- **Title & meta description** from `identities.hexgrave.title` / `.description`.
- **Brand**: "Yogi Suria" → "HexGrave", monogram "YS" → "HG", author photo removed (`avatar: ""`), Awwwards badge hidden (`showAwwwards: false`).
- **Links**: `reachout@yogindersuria.live` → `hello@hexgrave.dev`; portfolio, X, LinkedIn and booking links remapped.
- **Chapters**: `One person` → `One studio`, `Design as we know it is dead` → `The old frame is gone`, `A new frame of mind` → `A sharper point of view`, plus the work/shipped lines and the stat cards (`$6B → $10B` → `Idea → launch`, `130+` → `01`, `40+` → `00`).
- **Selected work**: P2P.org / Kelp DAO / RedStone / LI.FI · Jumper → **Atlas / Northwind / Signal / Lumen**, with new tags and descriptions.

### What you must replace before publishing HexGrave

Everything below is marked `placeholder` in `config/site.config.js`:

1. **Links** — currently `https://cal.com/hexgrave/15min`, `https://www.linkedin.com/company/hexgrave`, `https://hexgrave.studio/`, `https://x.com/hexgrave`, `hello@hexgrave.dev`. Point them at real HexGrave destinations or remove them.
2. **Case studies** — Atlas, Northwind, Signal and Lumen and their descriptions are fictional placeholders.
3. **Case-study media stays the bundled reference media.** The 3D work panels and the modal still show the bundled cover images/videos and project accent colours; identity mode only rewrites text and attributes. For a real launch, replace the files under `public/media/work/` and `public/media/jumper/` (same file names) or edit the `tv` project array in the runtime. The audio tracks are already independent (config).
4. **The 3D scene itself is neutral** (rocks, light, a running figure, red thread) and carries no personal identity.

Screenshots of the final build in HexGrave mode (preview at `?identity=hexgrave`, 1440x900, software GL): `docs/evidence/stills/hex-gate.png`, `hex-intro.png`, `hex-ch3.png`, `hex-ch4.png`, `hex-work.png`, `hex-modal.png`, `hex-modal-video.png`, `hex-footer.png`. State-by-state observations are in [docs/VERIFICATION.md](docs/VERIFICATION.md#hexgrave-identity-layer).

---

## Music

The original site cycles two recordings through `[Audio] → lowpass (twelve-TET / chapter-linked cutoff) → peaking → gain → master → compressor`, with a convolver reverb send and procedural air, seam, rumble, stress and 41.2 Hz sub layers. **All of that is unchanged.** The playlist seam is `config.siteConfig.audio.tracks` (default two tracks; playback order = array order; the runtime advances on `ended`).

| Order | File (`public/media/audio/`) | Title (length) | Author | Source page | License |
|-------|------------------------------|----------------|--------|-------------|---------|
| 1 | `guitar-trap-beat-octosound.mp3` | Guitar Trap Beat (2:04) | OctoSound | https://pixabay.com/music/beats-guitar-trap-beat-353466/ | Pixabay Content License |
| 2 | `snow-panda-beats.mp3` | Snow \| trap/rap type beat "guitar" (1:32) | Panda-Beats | https://pixabay.com/music/beats-snow-traprap-type-beatfire-quotguitarquot-278877/ | Pixabay Content License |
| alt | `guitar-trap-beat-anton-vlasov.mp3` | Guitar Trap Beat (3:17) | Anton_Vlasov | https://pixabay.com/music/trap-guitar-trap-beat-108897/ | Pixabay Content License |

Downloaded directly from Pixabay's CDN on 2026-12-22; unmodified MP3s. MD5:

```
8dd5c01ebb224f0dced6c4033a9f2fec  guitar-trap-beat-octosound.mp3
d677aa198d97494bd7e932acfccb3073  snow-panda-beats.mp3
6518f808a28cdf553aa810d7f4c8d2d4  guitar-trap-beat-anton-vlasov.mp3
```

Pixabay Content License summary: free for commercial and non-commercial use, no attribution required, modification allowed (https://pixabay.com/service/license-summary/). The Pixabay pages mark these tracks as "Content ID registered" (a YouTube Content ID note from the authors); that does not affect this local page. To use other music, drop MP3s into `public/media/audio/` and update `audio.tracks`.

---

## How the recreation works

The production site ships everything (three.js r186, scene builders, shader materials, scroll timeline, audio engine, work modal, chapter copy, project metadata) in one ES module bundle. Re-implementing that by hand would change thousands of visual details, so the study recreation **reuses that public runtime bundle** and changes only what must change for self-hosting and for the two config seams.

`scripts/patch-runtime.mjs` reads `vendor/site.runtime.original.js` (the pristine public bundle `main-CL5Tt2vX.js`, 1,033,988 chars) and applies exactly two replacements:

| # | Original | Patched | Purpose |
|---|----------|---------|---------|
| 1 | `` $_=`https://ysuria-media.ysuria.workers.dev` `` | `$_=window.__OT_CONFIG.assetBase` | Media/font/model URLs resolve against this project (`""` → `/fonts/…`, `/models/…`, `/media/…`) |
| 2 | `` var Jy=[`${$_}/media/audio/disrespectful.mp3`,`${$_}/media/audio/come-n-go.mp3`],Yy= `` | `var Jy=window.__OT_CONFIG.audio.tracks,Yy=` | Royalty-free playlist from config |

The script asserts both seams exist exactly once and that no reference to `ysuria-media`, `disrespectful.mp3` or `come-n-go.mp3` survives, then writes `src/runtime/site.runtime.js` (generated; do not edit by hand). Everything else in the runtime is byte-identical — verified by reconstructing the original with the same two substitutions and comparing.

Other differences from the reference page, all minimal:

- `index.html`: `<script>`/`<link>`/font preload now point to local files; the author photo points to `/media/profile.jpg`. Markup is otherwise the reference HTML.
- `src/style.css`: the single `@font-face` URL points to `/fonts/geist-latin-var.woff`. All other rules are the reference CSS.
- `src/main.js`: publishes `window.__OT_CONFIG = siteConfig`, then dynamically imports the patched runtime, then applies the identity layer (no-op in `study`).
- `src/identity.js`, `config/site.config.js`, `scripts/*`: new, this project's code.

Self-hosted reference media in `public/` (copied from the reference site for study fidelity): Geist variable WOFF (40 KB), `figure.v2.glb` (1.16 MB), `profile.jpg`, 13 work covers/loops under `media/work/{1-p2p,2-redstone,3-kelp}`, 4 Jumper films under `media/jumper/`. Total media ≈ 19 MB + 13 MB of replacement audio.

### Config reference (`config/site.config.js`)

| Key | Meaning |
|-----|---------|
| `identity` | `"study"` or `"hexgrave"` (must exist in `identities`) |
| `assetBase` | Prefix for runtime asset URLs. `""` = same origin `/public`. Point it at a CDN/origin that mirrors the same folder layout if you host media elsewhere. Changing it requires editing the generated runtime (run `npm run build`) because the runtime bakes it in at patch time — `?identity=` only swaps identity. |
| `audio.tracks` | Ordered list of MP3 URLs (relative to site root, or absolute) for the playlist |
| `identities.study` | Title + meta description only; DOM stays as the reference runtime built it |
| `identities.hexgrave.name/monogram/title/description/avatar/showAwwwards` | Brand fields; `avatar: ""` removes the photo, `showAwwwards: false` hides the Awwwards badge |
| `identities.hexgrave.replacements` | `[from, to]` pairs applied longest-first to text nodes and attributes |

---

## Project layout

```
one-thread-clone/
├─ index.html                      # reference markup, local asset URLs
├─ package.json                    # dev / build / preview / verify scripts
├─ config/site.config.js           # identity, assetBase, audio playlist, copy map
├─ src/
│  ├─ main.js                      # boot: publish config, import runtime, apply identity
│  ├─ identity.js                  # text/attribute rewriter + MutationObserver
│  ├─ style.css                    # reference CSS, local font URL
│  └─ runtime/site.runtime.js      # GENERATED by scripts/patch-runtime.mjs
├─ vendor/site.runtime.original.js # pristine reference bundle (patch input)
├─ scripts/
│  ├─ patch-runtime.mjs            # applies the two seams, asserts no leftovers
│  └─ check-dist.mjs               # post-build self-containment guard
├─ public/
│  ├─ fonts/geist-latin-var.woff
│  ├─ models/figure.v2.glb
│  └─ media/{profile.jpg, work/…, jumper/…, audio/…}
├─ docs/
│  ├─ VERIFICATION.md              # commands, metrics, residual deviations
│  └─ evidence/                    # comparison sheets, reports, screenshots
└─ .reanimate/                     # raw captures / probes (gitignored, local only)
```

---

## Verification at a glance

Full details, commands and evidence links: **[docs/VERIFICATION.md](docs/VERIFICATION.md)**.

| Check | Tool | Result |
|-------|------|--------|
| Scroll sweep, 29 frames at 1 fps, 1440×900 (virtual clock, driven by the runtime's own `__rec`) | `compare.ts` | Mean pixel mismatch **0.20%** (threshold 2%), **28/29 frames at ≤0.01%**, one frame at 5.70%; motion timing error **0.0 s** → **PASS** |
| Full re-capture (second run of both sides) | `compare.ts` | **0.17%** mean; frame 14 at **4.81%**; all other frames 0.00%; timing error 0.0 s → **PASS** |
| Same capture, blurred 4 px | `compare.ts --blur 4` | **0.18%**; the single-frame outlier stays (5.25%, unblurred 5.70%) — it is a colour/content difference in one region, not grain |
| Contact sheets (reference vs clone, all 29 frames) | `sheet.ts compare` | 4 sheets, frames match visually; see `docs/evidence/sheets/` |
| GPU trace (shaders, programs, three.js scene, animated channels), open position | `gl.ts compare` | **3,973 animated channels, 0 failing**; 3,706 at 0.0% value error, 267 non-zero, max **4.7%** (`uGlowColor`, limit 5%); start/end error +0 ms; 119.7 draw calls on both sides |
| Real site vs local build (gate + after-enter), headed software GL | Playwright stills | Same gate layout, loader copy, title, page height (23,130 px); see `docs/evidence/stills/real-*.png` |
| Interactions | Playwright script | Enter muted/sound, sound toggle, playlist advance on `ended`, index jump to chapter 4, work modal open/next/close | 
| HexGrave mode | Playwright script + config | Title, meta, brand, monogram, badge hidden, links, chapters, work labels and modal rewritten; zero residual original brand strings found in `innerText`/attributes; audio uses the replacement playlist |
| Build self-containment | `npm run verify` | PASS: no reference media host or original MP3 names in `dist/`; HTML/CSS resources are local; all 22 self-hosted assets present |

---

## Known limitations and notes

- **One frame of 29 differs (frame 14, t = 14 s, 5.7% of pixels in run A, 4.8% in run B; 0.0–0.01% on every other frame).** The mismatch is confined to the right-edge vertical strip (x ≈ 1278–1439, y ≈ 58–609) — a blurred work panel seen edge-on and cut by the right edge of the viewport. In run A it is blue-gray on the reference capture and violet on the clone; in run B the tints are reversed. A second capture of the reference against itself differs at frame 14 by 5.2%, and a second capture of the local build against itself by 5.3%, so the strip's colour comes from a work-panel video texture that decodes on the real clock while the sweep runs on a virtual clock. Frame 14 is kept in all statistics. See [docs/VERIFICATION.md](docs/VERIFICATION.md#residual-deviation-at-frame-14) for the measurements.
- **Verification ran on a software GPU (ANGLE + SwiftShader), no ffmpeg.** Pixel, WebGL and timing checks are deterministic under the virtual clock. Real-time feel (loader fade, smooth scroll) is slow under SwiftShader (the 1.2 s loader fade finishes in ≈ 5–10 s, smooth scrolling takes several seconds) and is expected to be normal on a hardware GPU; no hardware-GPU run was made here, and no MP4 recording was produced (PNG frame sequences only).
- **The cycle on `ended` was verified by dispatching `ended` on the playing `[audio]` element**, not by waiting 2 minutes 4 seconds for the first track to finish. The element then advanced to `snow-panda-beats.mp3`, was not paused, `readyState` 4, no error.
- **Three.js (r186, MIT) is bundled** in the runtime chunk (~1.04 MB minified, ~293 KB gzip). Vite warns about the chunk size; it is expected and harmless.
- **The bundle is minified third-party app code** and is kept as-is for fidelity. It includes the site's `?rec` verification hooks (`window.__rec`, `window.__recReady`); they do nothing unless the URL has `?rec`.
- **Fonts/licensing**: Geist (SIL Open Font License 1.1) self-hosted; three.js MIT; replacement music under the Pixabay Content License. Reference media (project covers, films, profile photo, 3D figure) belong to their author and are included only for the study mode — do not publish `study` mode or its media.
- **HexGrave is a scaffold**: links and case-study copy are placeholders, and project visuals remain the bundled study media (see "What you must replace before publishing HexGrave").
- **`assetBase`** is a build-time seam: the runtime reads `window.__OT_CONFIG.assetBase` when it boots, so changing it in the config and rebuilding is enough; there is no runtime URL to change it without a rebuild.
