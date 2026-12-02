/**
 * Palette extraction from the reference images (dev-only tool).
 * Usage: npm run palette
 * Reads references/*.jpg, runs a small k-means per image region (sky = top
 * third, ground = bottom third, all), writes docs/palettes.json.
 * The numbers inform the hand-tuned tokens in src/styles/tokens.css.
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import jpeg from "jpeg-js";

type RGB = [number, number, number];

const ROOT = process.cwd();
const REF_DIR = join(ROOT, "references");
const OUT = join(ROOT, "docs", "palettes.json");

const hex = ([r, g, b]: RGB) =>
  "#" +
  [r, g, b]
    .map((v) => Math.round(v).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();

function sample(data: Uint8Array, w: number, y0: number, y1: number, step = 3): RGB[] {
  const px: RGB[] = [];
  for (let y = y0; y < y1; y += step)
    for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4;
      px.push([data[i], data[i + 1], data[i + 2]]);
    }
  return px;
}

function kmeans(px: RGB[], k: number, iters = 12): { color: RGB; share: number }[] {
  // deterministic init: evenly spaced by luminance
  const sorted = [...px].sort((a, b) => lum(a) - lum(b));
  let cents: RGB[] = Array.from({ length: k }, (_, i) => sorted[Math.floor(((i + 0.5) / k) * sorted.length)]);
  let counts = new Array(k).fill(0);
  for (let it = 0; it < iters; it++) {
    const sums = Array.from({ length: k }, () => [0, 0, 0]);
    counts = new Array(k).fill(0);
    for (const p of px) {
      let best = 0;
      let bd = Infinity;
      for (let c = 0; c < k; c++) {
        const d = (p[0] - cents[c][0]) ** 2 + (p[1] - cents[c][1]) ** 2 + (p[2] - cents[c][2]) ** 2;
        if (d < bd) {
          bd = d;
          best = c;
        }
      }
      sums[best][0] += p[0];
      sums[best][1] += p[1];
      sums[best][2] += p[2];
      counts[best]++;
    }
    cents = cents.map((c, i) =>
      counts[i] ? [sums[i][0] / counts[i], sums[i][1] / counts[i], sums[i][2] / counts[i]] : c,
    );
  }
  return cents
    .map((color, i) => ({ color, share: counts[i] / px.length }))
    .filter((c) => c.share > 0.005)
    .sort((a, b) => b.share - a.share);
}

function lum([r, g, b]: RGB) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const result: Record<string, Record<string, { hex: string; share: number }[]>> = {};
for (const file of readdirSync(REF_DIR).filter((f) => /\.jpe?g$/i.test(f))) {
  if (/^1[34]_/.test(file)) continue; // character refs: proportions only
  const img = jpeg.decode(readFileSync(join(REF_DIR, file)), { useTArray: true });
  const { width: w, height: h, data } = img;
  const regions = {
    sky: sample(data, w, 0, Math.floor(h / 3)),
    ground: sample(data, w, Math.floor((2 * h) / 3), h),
    all: sample(data, w, 0, h, 4),
  };
  result[file] = Object.fromEntries(
    Object.entries(regions).map(([name, px]) => [
      name,
      kmeans(px, name === "all" ? 12 : 6).map((c) => ({ hex: hex(c.color), share: +c.share.toFixed(3) })),
    ]),
  );
  console.log(file);
  for (const [name, cols] of Object.entries(result[file]))
    console.log("  " + name.padEnd(7), cols.map((c) => `${c.hex}(${Math.round(c.share * 100)}%)`).join(" "));
}
mkdirSync(join(ROOT, "docs"), { recursive: true });
writeFileSync(OUT, JSON.stringify(result, null, 2));
console.log(`\nwrote ${OUT}`);
