# Verification: One Thread recreation

How the local recreation was checked against the live site, what the numbers were, and what still differs.

- [Environment and method](#environment-and-method)
- [Frame sweep (29 frames)](#frame-sweep-29-frames)
- [Residual deviation at frame 14](#residual-deviation-at-frame-14)
- [Contact sheets](#contact-sheets)
- [GPU trace](#gpu-trace)
- [Real site vs clone stills](#real-site-vs-clone-stills)
- [Interactions, audio and self-containment](#interactions-audio-and-self-containment)
- [HexGrave identity layer](#hexgrave-identity-layer)
- [Easing fit (what was and was not measured)](#easing-fit-what-was-and-was-not-measured)
- [Evidence index](#evidence-index)

## Environment and method

| Item | Value |
|------|-------|
| Host | Windows, Node v26.13.1, Bun 1.5.0, Vite 6.4.6 |
| Browser | Playwright Chromium (headless shell) |
| GPU | Software: ANGLE + Vulkan 1.3 SwiftShader (`SwiftShader Device (Subzero)`) |
| Viewport | 1440 x 900 at device scale 1 |
| Reference | `https://ysuriadesign.co/` (study captures from 2026-12-22) |
| Clone | `http://127.0.0.1:4173` (`bun run build`, `bun run preview`) |

The software renderer runs the scene at roughly 3 to 4 fps. That makes real-time UI transitions slow (the loader fade can take 5 to 10 s, smooth scroll takes seconds), and screenshots of heavy scenes can take a minute or more. Frame comparisons use a virtual clock, which locks JS and three.js timing; the one part that still varies between runs is a real-clock video texture at frame 14 (see below). No hardware-GPU verification was made, and no MP4 recording was produced (frame sequences, still PNGs and GL traces only).

Commands below assume the workspace root contains `one-thread-clone/` and the reanimate toolkit at `skills/reanimate/scripts/`. Set `$R` to the absolute path of `skills/reanimate/scripts` and `$P` to `one-thread-clone`.

## Frame sweep (29 frames)

Reference and clone were driven through the runtime's own `window.__rec(pos, 1/60)` hook on a virtual clock: 29 positions, `pos = 0, 2, 4, ..., 54`, one position per second, 28 s capture after a 3 s pre-roll. Each step advances the scroll target and one fixed 1/60 s simulation step, so both sides see the same clock.

```powershell
# Reference (run A)
bun $R/capture.ts --url "https://ysuriadesign.co/?rec" --out "$P/.reanimate/one-thread/sweep" `
  --viewport 1440x900 --clock virtual --fps 1 --duration 28000 --wait-before 3000 --trigger none `
  --pre-js "$P/.reanimate/one-thread/drive-sweep.js"

# Clone (run A); same flags, local URL
bun $R/capture.ts --url "http://127.0.0.1:4173/?rec" --out "$P/.reanimate/one-thread/clone-sweep" `
  --viewport 1440x900 --clock virtual --fps 1 --duration 28000 --wait-before 3000 --trigger none `
  --pre-js "$P/.reanimate/one-thread/drive-sweep.js"

bun $R/compare.ts --ref "$P/.reanimate/one-thread/sweep/frames" --clone "$P/.reanimate/one-thread/clone-sweep/frames" `
  --out "$P/.reanimate/one-thread/verify/compare" --fps 1 --threshold 0.02
```

The capture log ends with an ffmpeg error after the PNG sequence is written because ffmpeg is absent; frames and reports are complete.

Both sides were captured twice on 2026-12-22 (A = `sweep` / `clone-sweep`, B = `sweep-b` / `clone-sweep-b`). `compare.ts` was run on the four pairs below; all used `--fps 1 --threshold 0.02` (2% mean pixel mismatch pass threshold, 0.08 s motion timing limit).

| Pair | Mean mismatch | Frame 14 (`t = 14 s`) | All other frames | Motion window | Timing errors | Result |
|------|---------------|-----------------------|------------------|---------------|---------------|--------|
| Ref A vs Clone A | **0.20%** (0.0020) | **5.70%** | 28 frames: #0 = 0.01%, rest 0.00% | ref 1-27 (peak #23), clone identical | 0 s start / end / peak / duration | PASS |
| Ref B vs Clone B | **0.17%** (0.0017) | **4.81%** | 28 frames: 0.00% | identical | 0 s | PASS |
| Ref A vs Ref B (same site, two captures) | 0.18% (0.0018) | **5.19%** | 28 frames: 0.00% | identical | 0 s | PASS |
| Clone A vs Clone B (same local build, two captures) | 0.18% (0.0018) | **5.27%** | #0 = 0.01%, rest 0.00% | identical | 0 s | PASS |

Blurred comparison (`--blur 4 --no-diffs`, Ref A vs Clone A): mean **0.18%**, unblurred mean on the same run 0.20%, frame 14 **5.25%** (unblurred 5.70%). Blurring barely changes frame 14, so the difference is not grain or particle noise; it is a large, smooth colour difference in one region.

Summary: both captures pass at roughly 0.2% mean mismatch against a 2% threshold; 28 of 29 frames are within 0.01%; the entire residual lives at frame 14, and the reference differs from itself at that frame by the same amount.

## Residual deviation at frame 14

- Frame 14 (0-based index 14, image `0015.png`, `t = 14 s`, sweep `pos = 28`) is the chapter 3 to 4 transition: the red cracked-orb / light-streak frame with the rail at `04/06` (`The work`).
- The differing pixels sit in one vertical strip at the right edge of the viewport, measured on run A at x = 1278-1439 and y = 58-609 for per-channel difference > 32 (run B: x = 1282-1439, y = 96-588). The strip is a blurred work panel seen nearly edge-on and cropped by the right edge. At its centre (x = 1358, y = 323) run A has reference RGB (99, 114, 142) blue-gray/teal against clone (94, 51, 92) violet; in run B the same spot has reference (130, 84, 126) violet against clone (151, 157, 162) blue-gray. Labels, rail, orb, streak lights, bottom buttons and the rest of the frame are pixel-identical.
- `frame14-diff.png` and `frame14-crop-ref-vs-clone.png` show the region; `frame14-recapture-diff.png` is the diff for the second full run.
- The two-capture runs separate the cause:
  - Reference A vs Reference B differ at frame 14 by **5.19%**, and nowhere else (0.00% on all other frames).
  - Clone A vs Clone B differ at frame 14 by **5.27%** (and 0.01% at frame 0), nowhere else.
  - Cross-pair mismatches are of the same size (0.20% run A, 0.17% run B mean; 5.70% / 4.81% at frame 14).
- Conclusion: that strip's tint is nondeterministic between capture runs on both the original site and the clone, consistent with the blurred work-panel video texture decoding on the real clock while rendering is stepped on a virtual clock. It is not a clone logic difference. Frame 14 is kept in every statistic; it is not excluded or masked.

## Contact sheets

```powershell
bun $R/sheet.ts compare --ref "$P/.reanimate/one-thread/sweep/frames" --clone "$P/.reanimate/one-thread/clone-sweep/frames" `
  --out "$P/.reanimate/one-thread/verify/sheets" --fps 1 --per-sheet 8 --width 420
```

Four sheets cover all 29 frames at 420 px per tile: `docs/evidence/sheets/compare-01.png` through `compare-04.png`. All four were inspected visually: layout, copy, titles, work labels, rail, HUD and the running figure follow the reference across intro, chapter transitions, shipped, next and the closing runner scene; the only visible difference is the right-edge strip tint at frame 14. The sweep ends on the `06/06` runner scene (#28), so the footer overlay is not part of the contact sheets or of the pixel statistics.

## GPU trace

Captured with the toolkit's WebGL/three.js tracer on both reference and clone at the open position (`?rec#pos=0`), virtual clock, one second at 1 fps, 3 s wait before, `pre-js` calling `window.__rec(0, 1/60)`.

```powershell
bun $R/capture.ts --url "https://ysuriadesign.co/?rec#pos=0" --out "$P/.reanimate/one-thread/ref-open-gl" `
  --viewport 1440x900 --fps 1 --duration 1000 --wait-before 3000 --trigger none --clock virtual `
  --pre-js "$P/.reanimate/one-thread/drive-rec.js" --gl
# same for http://127.0.0.1:4173/?rec#pos=0 -> clone-open-gl
bun $R/gl.ts compare --ref "$P/.reanimate/one-thread/ref-open-gl" --clone "$P/.reanimate/one-thread/clone-open-gl" `
  --out "$P/.reanimate/one-thread/verify/gl-compare.md"
```

| Check | Reference | Clone | Result |
|-------|-----------|-------|--------|
| Canvas / renderer | WebGL2 1440x900, antialias false, alpha true, premultipliedAlpha true; three.js r186 srgb, toneMapping 0, pixelRatio 1, clear [0,0,0] x 1 | same | match |
| Draw calls per traced frame | 119.7 (26 draw-structure buckets) | 119.7, identical per-bucket averages | match |
| Animated channels | 3973 | 3973 | 0 failing |
| Channel timing | - | start/end error +0 ms on all 3973 | pass (limit 80 ms) |
| Channel value error | - | 3706 channels at 0.0% of range; 267 non-zero; maximum 4.7% (`uGlowColor` channels); 0 above 5% | pass (limit 5%) |
| Shaders / programs | compiled program set recorded under `gl/` | same structure in report | see full report |

Full per-channel table: `docs/evidence/reports/gl-compare.md` (940 KB).

## Real site vs clone stills

Headed-style Playwright stills at 1440x900 under the same software GL settings, reference (`https://ysuriadesign.co/`) vs local build:

- `docs/evidence/stills/real-ref-gate.png` vs `real-clone-gate.png`: same gate layout and loader copy ("Best with headphones"), same brand block and enter buttons.
- `docs/evidence/stills/real-ref-after.png` vs `real-clone-after.png`: same intro layout, chapter index, rail and scroll-cue placement; both documents measure 23,130 px scroll height.
- Work modal: `docs/evidence/stills/ix-03-modal.png` (P2P.org modal, cover stage, 4 thumbs) and `ix-03b-modal-next.png` (after `#wm-next`: next thumb selected; the stage is still dark in this software-GL still, while the DOM check logged in `_test-modal2.out` reports the video element `/media/work/1-p2p/3.webm` playing and `paused=false`).

## Interactions, audio and self-containment

Playwright checks against the built clone (outputs in `.reanimate/` and scripts under `skills/reanimate/scripts/`):

| Check | Observed |
|-------|----------|
| Enter with sound | `Sound on` button, `aria-pressed="true"`; `new Audio` plays `/media/audio/guitar-trap-beat-octosound.mp3`; `paused=false`, `readyState=4`, `duration=124`, `error=null` |
| Sound toggle | Click `#sound-btn` -> `Sound off`, `paused=true`; click again -> `Sound on`, playing |
| Playlist advance on `ended` | Dispatching `ended` on the playing audio advances to `/media/audio/snow-panda-beats.mp3`; `paused=false`, `readyState=4`, `duration=92`, no error |
| Media responses | All 200/206: `profile.jpg`, `geist-latin-var.woff`, `figure.v2.glb`, work `.webp`/`.webm`, Jumper `.mp4`, both audio tracks |
| Work modal (study mode) | Active label `P2P.org`; modal opens with title `P2P.org`, reference description, 4 thumbs (first active, second labelled "Film"), stage `IMG /media/work/1-p2p/cover.webp`; `#wm-next` -> thumb index 1, stage `VIDEO /media/work/1-p2p/3.webm` playing; Escape -> `open=false`, `aria-hidden=true`, `html.modal-open` removed |
| Console errors | None on study or HexGrave pages; only earlier exploratory harness timeouts |

The `ended` handoff was verified by dispatching the event, not by waiting 2 min 4 s for the first track to end.

`bun run verify` (`node scripts/check-dist.mjs`) after the final build:

```
check-dist
  ok   scanned 4 built text files for original media endpoints
  ok   runtime chunk site.runtime-*.js exposes both config seams
  ok   index.html resource tags are local
  ok   CSS url() references are local
  ok   checked 22 self-hosted assets in dist
PASS  dist is self-contained and free of the original audio / media host
```

## HexGrave identity layer

Preview URL: `http://127.0.0.1:4173/?identity=hexgrave` (no config edit). The identity layer rewrites text nodes and the attributes `href`, `aria-label`, `title`, `alt`, `content`, `data-label` longest-first, and rebuilds the character-split chapter title: `#ch-title` uses one `<span class="ch-char">` per letter, so a phrase cannot be replaced in a single text node by the generic text pass. `fixChapterTitle()` maps the joined phrase and rebuilds the `.ch-word` / `.ch-char` spans with sequential `--i` indices and the matching `aria-label`.

All rows below were observed on the **final production build** served by `preview` at port 4173 (headless Chromium, 1440x900):

- **B** = `_test-hex-built.ts` / `_shot-hex-end.ts` / `_shots-hex.ts`: real page load (`?identity=hexgrave`, no `rec`), mute entry, real scroll (`scrollTo(0, 11115)` for the work chapter, bottom of page for the footer), DOM `.click()` on the active work label. The gate and intro screenshots (`hex-gate.png`, `hex-intro.png`) come from this real-load path.
- **F** = virtual-clock frame capture (`capture.ts --clock virtual --fps 1`, `drive-hex-shots.js` / `drive-hex-work.js`, 1440x900): visual snapshots of the same build in `?identity=hexgrave&rec`.
- **R** = `_test-hex-rec.ts`: `?identity=hexgrave&rec` DOM reads of the chapter title spans and the residual scan.

| Area | Observed | Source |
|------|----------|--------|
| Gate / meta | Title `HexGrave — Design Engineer`; meta description `HexGrave — a one-person design engineer and marketing motion designer. Brand, product, motion and code, from sketch to shipped.`; brand `HexGrave`; monogram `HG`; avatar photo removed; `#awwwards` computed `display: none`; `document.documentElement.dataset.identity = "hexgrave"` | B, real-load screenshot `hex-gate.png` |
| Intro | Intro line `HexGrave — design, motion and code, by one person.`; rail `01 One studio`, `02 The old frame is gone`, `03 A sharper point of view`, `04 The work`, `05 Shipped`, `06 What's next`; finale `One studio. One thread.` | B, F (intro frame 0001 of `hex-built-shots`; still `hex-intro.png` from real load) |
| Chapter 3 (refraction) | Visible title `A sharper point of view`, `aria-label` identical, 19 rebuilt `.ch-char` spans; line `Every cut, one frame.` | F (`hex-ch3.png`), R |
| Chapter 4 (work) | Title `The work`; line `Brand systems, product design, launch films and the web. Four projects, built end to end.`; labels `Atlas` (`Brand · Product · Web`), `Northwind` (`Product · UX · Design systems`), `Signal` (`Brand · Motion · Social`), `Lumen` (`Launch films · Web`), including their `aria-label`s; the on-screen project tag at virtual position 27/54 reads `03 — Brand · Motion · Social` / `Signal` / `View work ↗` | B, F (`hex-ch4.png`, `hex-work.png`) |
| Work modal | Opens on the active work label. In B (Atlas): title `Atlas`, placeholder description, cover `/media/work/1-p2p/cover.webp`; Escape closes. In F and R (Signal): title `Signal`, placeholder description `Signal — brand, social and motion for a fictional studio project. Placeholder copy; replace in config/site.config.js.`, stage `VIDEO /media/work/2-redstone/cover.webm` (first frame in `hex-modal.png`, a later frame in `hex-modal-video.png`), `html.modal-open`; Escape closes | B, F, R |
| Chapter 5 (Shipped) | At the footer state the chapter block carries stats `Idea → launch` / `one person, every discipline`, `Sketch → shipped` / `design, motion and code together`, line `Products, campaigns and launch films that ship the idea. And sites like this one.` | B |
| Chapter 6 (What's next) | At the footer state: title `What's next` (10 rebuilt char spans), stats `01` / `studio. No handoffs, no telephone game`, `00` / `handoffs between design and build`, line `Bring the idea. I'll take it all the way to launch.` | B |
| Footer | `scrollY = 22230`, `count = 06`; `body.footer-on` and `#finale.on` both set; finale line `One studio. One thread.`; mail `hello@hexgrave.dev` (`mailto:hello@hexgrave.dev?subject=Project%20enquiry`); `© 2026 HexGrave`; links `Portfolio ↗` → `hexgrave.studio`, `X ↗` → `x.com/hexgrave`, `LinkedIn ↗` → `linkedin.com/company/hexgrave`, `Book a call` → `cal.com/hexgrave/15min`; footer copy `Let's build what's next.` / `Begin again` | B, F (`hex-footer.png`) |
| Residual scan | Zero matches across all DOM text nodes (excluding script/style) and mapped attributes for: Yogi, ysuriadesign, yoginder, P2P, Kelp, RedStone, LI.FI, Jumper, the original chapter titles/lines (`Design as we know it is dead`, `A new frame of mind`, `One person`, `Every discipline, one frame.`), original stats (`$6B`, `$10M`, `$990M`, `$2B`, `130+`, `40+`) and original stat captions, at intro, chapters 3-4, work modal and footer | B, R |

Chapter 2 (`The old frame is gone`, 17 rebuilt `.ch-char` spans, `aria-label` identical, line hidden) and the chapter 3 line were also verified with R on the final build (output in `_test-hex-rec-built.out` / `_test-hex-rec.out`). R printed `LOGS []`.

Note on scroll timing under software rendering: the real-scroll run printed `BUILT-CH6 next-partial` (with `count: "05"`, title `Shipped`) because the smooth scroll to `scrollY = 19275` had not yet activated chapter 6 when the 90 s timeout expired; the state captured at the bottom of the page right after shows `count: "06"`, title `What's next`, both mapped stat cards and both footer classes, which is the state reported in the table. For the same reason the footer screenshot (`hex-footer.png`) was taken with a dedicated real-scroll script (`_shot-hex-end.ts`: real load, muted enter, `scrollTo` to the bottom, wait for `footer-on` + `finale-on` + `count = 06`, screenshot). Before the screenshot it logged `END-STATE` with `y: 22230`, `footerOn: true`, `finaleOn: true`, `RESIDUAL-END []`; after the 75 s screenshot `finale-on` had toggled off while the footer content stayed visible in the image. `window.__rec` stepping alone never reaches the footer overlay (the virtual-clock frames end on the `06/06` runner scene), so the footer is not part of the frame-sweep comparison.

What is **not** swapped by the identity layer:

- **Media files and media URLs remain the bundled reference media.** The 3D work panels and modal still show the original project covers/videos (including any branding baked into those images or videos), and paths under `/media/work/1-p2p/`, `2-redstone/`, `3-kelp/` and `/media/jumper/` still contain the original project folder names. Replace those files and, for a fully clean URL surface, the folder names and project array in the runtime before a real launch.
- **The minified runtime bundle itself** still contains the original strings as dead data (the identity layer rewrites the live DOM, not the JS source). Do not treat the bundled runtime as a white-label codebase.
- **Links and case studies in `config/site.config.js` are placeholders** (cal.com, LinkedIn, X, portfolio, email, Atlas/Northwind/Signal/Lumen and their descriptions). They are marked in the config file.

## Easing fit (what was and was not measured)

`easing.ts` was run against the existing DOM track (`inspect/track.json`) for `.enter-btn`, `#loader` and `.intro-title` opacity; under the slow software renderer those selectors showed no change in the sampled window (`verdict: "no motion"`), so no named easing curve could be fitted. The GL track contains two samples per run (pre-roll and trigger), below the four-sample minimum for a meaningful curve fit. Curve-level easing parity for individual tweens is therefore **not claimed**. What is measured: identical per-channel start/end timing (+0 ms) and mean value error (0.0% on 3706 channels, max 4.7% on 267) in the GL comparison, and identical motion windows/peak in the frame sweep.

## Evidence index

All paths are relative to `one-thread-clone/`.

| File | What it is |
|------|------------|
| `docs/evidence/sheets/compare-01.png` ... `compare-04.png` | Reference vs clone contact sheets, 29 frames, 8 per sheet |
| `docs/evidence/reports/compare-29f-report.md` / `.json` | Run A compare report (mean 0.20%, frame 14 5.70%) |
| `docs/evidence/reports/compare-29f-blur4-report.md` / `.json` | Run A with 4 px blur (mean 0.18%, frame 14 5.25%) |
| `docs/evidence/reports/compare-recapture-report.md` / `.json` | Run B compare report (mean 0.17%, frame 14 4.81%) |
| `docs/evidence/reports/compare-ref-vs-ref-report.md` / `.json` | Reference A vs Reference B (frame 14 5.19%) |
| `docs/evidence/reports/compare-clone-vs-clone-report.md` / `.json` | Clone A vs Clone B (frame 14 5.27%) |
| `docs/evidence/reports/gl-compare.md` | Full GPU/three.js trace comparison (3973 channels) |
| `docs/evidence/frame14-diff.png` | Run A diff overlay, frame 14 |
| `docs/evidence/frame14-recapture-diff.png` | Run B diff overlay, frame 14 |
| `docs/evidence/frame14-crop-ref-vs-clone.png` | Reference/clone crop of the frame 14 strip |
| `docs/evidence/stills/real-ref-gate.png`, `real-clone-gate.png` | Live reference vs local gate |
| `docs/evidence/stills/real-ref-after.png`, `real-clone-after.png` | Live reference vs local intro |
| `docs/evidence/stills/ix-03-modal.png`, `ix-03b-modal-next.png` | Study-mode work modal and video thumb |
| `docs/evidence/stills/hex-gate.png` | HexGrave gate screenshot (`built-hex-gate.png`, real load) |
| `docs/evidence/stills/hex-intro.png` | HexGrave intro screenshot (`built-hex-intro.png`, real load, mute entry) |
| `docs/evidence/stills/hex-ch3.png` | HexGrave chapter 3 at virtual position 18/54 (`hex-built-shots/frames/0003.png`) |
| `docs/evidence/stills/hex-ch4.png` | HexGrave chapter 4 orb frame at virtual position 30/54 (`hex-built-shots/frames/0008.png`) |
| `docs/evidence/stills/hex-work.png` | HexGrave work chapter at virtual position 27/54 with project label `03 — Brand · Motion · Social / Signal` (`hex-built-work/frames/0004.png`) |
| `docs/evidence/stills/hex-modal.png` | HexGrave case-study modal for `Signal`, first stage frame (`hex-built-work/frames/0007.png`) |
| `docs/evidence/stills/hex-modal-video.png` | Same modal, later stage frame (`hex-built-work/frames/0009.png`) |
| `docs/evidence/stills/hex-footer.png` | HexGrave footer at the bottom of the page, real scroll (`built-hex-footer.png`) |

Raw captures and test scripts live under `one-thread-clone/.reanimate/one-thread/` (gitignored) and `skills/reanimate/scripts/`: `_test-hex-built.ts` (B), `_test-hex-rec.ts` (R), `_shot-hex-end.ts` (footer screenshot), the virtual-clock captures `hex-built-shots` and `hex-built-work` (`drive-hex-shots.js`, `drive-hex-work.js`), plus `_test-modal2.ts`, `_test-interactions.ts`, `_test-hex-fix.ts` and `scripts/check-dist.mjs` (`npm run verify`).
