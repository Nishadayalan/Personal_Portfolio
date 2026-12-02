/**
 * WCAG contrast check for every text/surface pair in all three themes.
 * Usage: npm run contrast   (exits 1 if any pair fails)
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

const css = readFileSync(join(process.cwd(), "src/styles/tokens.css"), "utf8");

function block(theme: string): Record<string, string> {
  const re = new RegExp(`\\[data-theme="${theme}"\\]\\s*\\{([^}]*)\\}`, "g");
  const vars: Record<string, string> = {};
  for (const m of css.matchAll(re))
    for (const v of m[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) vars[v[1]] = v[2];
  return vars;
}

const lin = (c: number) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const L = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const ratio = (a: string, b: string) => {
  const [x, y] = [L(a), L(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// [foreground, background, minimum]
const pairs: [string, string, number][] = [
  ["text", "surface", 4.5],
  ["text", "surface-2", 4.5],
  ["text", "surface-sunk", 4.5],
  ["text-muted", "surface", 4.5],
  ["text-muted", "surface-2", 4.5],
  ["text", "bg", 4.5],
  ["text", "bg-deep", 4.5],
  ["link", "surface", 4.5],
  ["accent-ink", "accent", 4.5],
  ["accent-ink", "accent-hi", 4.5],
  ["accent-2-ink", "accent-2", 4.5],
  ["sign-ink", "sign", 4.5],
  ["ok", "surface", 4.5],
  ["err", "surface", 4.5],
  ["focus", "surface", 3],
  ["focus", "bg", 3],
];
const white = "#ffffff";
let failed = 0;
for (const theme of ["day", "evening", "night"]) {
  const v = block(theme);
  console.log(`\n${theme.toUpperCase()}`);
  for (const [fg, bg, min] of pairs) {
    if (!v[fg] || !v[bg]) {
      console.log(`  ?? missing ${fg} / ${bg}`);
      failed++;
      continue;
    }
    const r = ratio(v[fg], v[bg]);
    const ok = r >= min;
    if (!ok) failed++;
    console.log(`  ${ok ? "ok  " : "FAIL"} ${fg.padEnd(13)} on ${bg.padEnd(13)} ${r.toFixed(2)} (min ${min})`);
  }
  for (const cab of ["cab-vermilion", "cab-cyan", "cab-moss", "cab-magenta"]) {
    const r = ratio(white, v[cab]);
    const ok = r >= 4.5;
    if (!ok) failed++;
    console.log(`  ${ok ? "ok  " : "FAIL"} white         on ${cab.padEnd(13)} ${r.toFixed(2)} (min 4.5)`);
  }
}
console.log(failed ? `\n${failed} failing pair(s)` : "\nAll pairs pass WCAG AA.");
process.exit(failed ? 1 : 0);
