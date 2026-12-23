// Post-build guard: the built site must be self-contained.
// Run after `npm run build`:  node scripts/check-dist.mjs
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const failures = [];
const ok = [];

if (!existsSync(join(dist, "index.html"))) {
  console.error("dist/ not found. Run `npm run build` first.");
  process.exit(1);
}

// 1. No reference to the original media host or original recordings in built text assets.
const FORBIDDEN = [/ysuria-media\.ysuria\.workers\.dev/g, /disrespectful\.mp3/g, /come-n-go\.mp3/g];
const assetsDir = join(dist, "assets");
const textFiles = [join(dist, "index.html"), ...readdirSync(assetsDir).filter((f) => /\.(js|css)$/.test(f)).map((f) => join(assetsDir, f))];
for (const file of textFiles) {
  const text = readFileSync(file, "utf8");
  for (const pattern of FORBIDDEN) {
    const hits = text.match(pattern);
    if (hits) failures.push(`${file.slice(dist.length + 1)} still contains ${pattern} (${hits.length}x)`);
  }
}
ok.push(`scanned ${textFiles.length} built text files for original media endpoints`);

// 2. The patched runtime reads both seams from window.__OT_CONFIG.
const runtimeFile = readdirSync(assetsDir).find((f) => /^site\.runtime-.*\.js$/.test(f));
if (!runtimeFile) failures.push("runtime chunk not found in dist/assets");
else {
  const runtime = readFileSync(join(assetsDir, runtimeFile), "utf8");
  if (!runtime.includes("window.__OT_CONFIG.assetBase")) failures.push("runtime does not read window.__OT_CONFIG.assetBase");
  if (!runtime.includes("window.__OT_CONFIG.audio.tracks")) failures.push("runtime does not read window.__OT_CONFIG.audio.tracks");
  ok.push(`runtime chunk ${runtimeFile} exposes both config seams`);
}

// 3. Resource-loading tags in index.html must be local (relative or data:).
const html = readFileSync(join(dist, "index.html"), "utf8");
for (const m of html.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"]+)"/g)) {
  const url = m[1];
  if (!/^(\/|data:|\.\/)/.test(url)) failures.push(`index.html loads a non-local resource: ${url}`);
}
for (const m of html.matchAll(/<link\b[^>]*?\bhref="(https?:\/\/[^"]+)"/g)) {
  failures.push(`index.html links an external stylesheet/preload: ${m[1]}`);
}
ok.push("index.html resource tags are local");

// 4. CSS url(...) references must be local.
for (const cssFile of readdirSync(assetsDir).filter((f) => f.endsWith(".css"))) {
  const css = readFileSync(join(assetsDir, cssFile), "utf8");
  for (const m of css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) {
    if (!/^(\/|data:|\.\/|#)/.test(m[2])) failures.push(`${cssFile} references a non-local url(): ${m[2]}`);
  }
}
ok.push("CSS url() references are local");

// 5. Every self-hosted asset the runtime can request must exist in dist.
const required = [
  "fonts/geist-latin-var.woff",
  "models/figure.v2.glb",
  "media/profile.jpg",
  "media/audio/guitar-trap-beat-octosound.mp3",
  "media/audio/snow-panda-beats.mp3",
  "media/audio/guitar-trap-beat-anton-vlasov.mp3",
  "media/work/1-p2p/cover.webp",
  "media/work/1-p2p/2.webp",
  "media/work/1-p2p/3.webm",
  "media/work/1-p2p/4.webp",
  "media/work/2-redstone/cover.webm",
  "media/work/2-redstone/2.webp",
  "media/work/2-redstone/3.webm",
  "media/work/2-redstone/4.webm",
  "media/work/3-kelp/cover.webp",
  "media/work/3-kelp/2.webp",
  "media/work/3-kelp/3.webp",
  "media/work/3-kelp/4.webm",
  "media/jumper/advanced-v2.mp4",
  "media/jumper/advanced-v2-loop.mp4",
  "media/jumper/base.mp4",
  "media/jumper/base-loop.mp4",
];
for (const rel of required) {
  const p = join(dist, rel);
  if (!existsSync(p) || statSync(p).size === 0) failures.push(`missing or empty in dist: ${rel}`);
}
ok.push(`checked ${required.length} self-hosted assets in dist`);

// 6. Replacement playlist: neither original recording file name is present in public/.
for (const name of ["disrespectful.mp3", "come-n-go.mp3"]) {
  if (existsSync(join(root, "public/media/audio", name))) failures.push(`original recording present in public: ${name}`);
}

console.log("check-dist");
for (const line of ok) console.log("  ok   " + line);
if (failures.length) {
  for (const line of failures) console.error("  FAIL " + line);
  process.exit(1);
}
console.log("PASS  dist is self-contained and free of the original audio / media host");
