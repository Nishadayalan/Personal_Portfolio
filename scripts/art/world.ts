/**
 * Explore-mode street art (Phase 2 test street). Per theme:
 *   world/{theme}/ground.png   480×112  back pavement · curb · road · near curb · near pavement (tileable)
 *   world/{theme}/fg.png       480×64   foreground foliage silhouettes (tileable, parallax 1.25)
 *   world/{theme}/lamp.png     16×88    street lamp (pivot at base centre)
 *   world/{theme}/bench.png    40×24
 *   world/{theme}/vending.png  26×48
 *   world/{theme}/tree.png     72×104   sakura tree in a stone planter
 * Theme-independent:
 *   world/light.png            64×64    soft additive glow (lamps / lanterns / neon)
 */
import { Img, dither, mix, rng } from "./lib/img";
import type { Pal, Theme } from "./palettes";

export function worldGround(p: Pal, t: Theme): Img {
  const W = 480;
  const H = 112;
  const img = new Img(W, H);
  const pave = (y0: number, h: number) => {
    for (let y = y0; y < y0 + h; y++)
      for (let x = 0; x < W; x++) {
        const row = Math.floor((y - y0) / 8);
        const tx = (x + row * 10) % 20;
        let c = p.pave;
        if ((y - y0) % 8 === 0 || tx === 0) c = p.paveShade;
        else if ((y - y0) % 8 === 1 || tx === 1) c = p.paveHi;
        img.set(x, y, c);
      }
  };
  pave(0, 40); // back pavement
  for (let x = 0; x < W; x++) img.set(x, 36, x % 4 < 2 ? "#E8C33A" : "#C9A32A"); // tactile strip
  img.rect(0, 40, W, 4, p.curb);
  img.hline(0, W - 1, 40, mix(p.curb, p.paveHi, 0.4));
  img.rect(0, 44, W, 52, p.road); // road
  for (let y = 44; y < 96; y++)
    for (let x = 0; x < W; x++) if (dither(x, y, 0.12)) img.set(x, y, mix(p.road, p.roadLine, 0.15));
  for (let x = 0; x < W; x += 32) img.rect(x, 69, 16, 2, p.roadLine); // centre dashes
  img.rect(0, 96, W, 4, p.curb);
  img.hline(0, W - 1, 96, mix(p.curb, p.paveHi, 0.4));
  pave(100, 12); // near pavement
  if (p.wet) {
    const r = rng(19);
    for (let k = 0; k < 70; k++) {
      const x = Math.floor(r() * W);
      const y0 = 46 + Math.floor(r() * 44);
      const len = 3 + Math.floor(r() * 10);
      const c = r() > 0.5 ? "#35E3F2" : r() > 0.5 ? "#FF3EA5" : "#FFB648";
      for (let y = y0; y < Math.min(95, y0 + len); y++) if (dither(x, y, 0.5)) img.setWrap(x, y, mix(p.road, c, 0.4));
    }
  }
  if (t === "evening")
    for (let x = 0; x < W; x++)
      for (let y = 44; y < 96; y++) if (dither(x, y, 0.06)) img.set(x, y, mix(p.road, "#FFB648", 0.2));
  return img;
}

export function foreground(p: Pal, t: Theme): Img {
  const W = 480;
  const H = 64;
  const img = new Img(W, H);
  const dark = mix(p.leafDark, "#000000", t === "night" ? 0.55 : 0.35);
  const mid = mix(p.leaf, "#000000", t === "night" ? 0.5 : 0.3);
  // two bush clumps per tile, rising from the bottom edge
  for (const [cx, w, h] of [
    [70, 90, 40],
    [330, 120, 52],
  ] as const) {
    for (let x = cx - w / 2; x < cx + w / 2; x++) {
      const u = (x - (cx - w / 2)) / w;
      const top = H - Math.round(Math.sin(u * Math.PI) * h + Math.sin(x * 0.5) * 3);
      for (let y = top; y < H; y++) img.set(x, y, dither(x, y, 0.35) ? mid : dark);
    }
  }
  if (t !== "night") {
    const r = rng(5);
    for (let k = 0; k < 30; k++) img.set(Math.floor(r() * W), 30 + Math.floor(r() * 34), p.sakura);
  }
  return img;
}

export function lamp(p: Pal, t: Theme): Img {
  const img = new Img(16, 88);
  const pole = p.metalShade;
  img.rect(7, 12, 3, 74, pole);
  img.vline(7, 12, 85, mix(pole, "#FFFFFF", 0.25));
  img.rect(5, 84, 7, 4, mix(pole, "#000000", 0.25)); // base
  img.rect(3, 6, 11, 3, pole); // arm
  img.rect(1, 2, 15, 5, mix(pole, "#000000", 0.2)); // shade
  const on = t !== "day";
  img.rect(3, 7, 11, 2, on ? "#FFF1C9" : "#D8D8D0"); // bulb
  return img.outline(p.outline);
}

export function bench(p: Pal): Img {
  const img = new Img(40, 24);
  img.rect(1, 2, 38, 3, p.woodHi);
  img.rect(1, 5, 38, 1, p.woodDark);
  img.rect(1, 9, 38, 3, p.woodHi);
  img.rect(1, 12, 38, 2, p.woodDark);
  for (const x of [4, 33]) {
    img.rect(x, 2, 3, 20, p.metalShade);
    img.rect(x - 1, 21, 5, 2, p.metalShade);
  }
  return img.outline(p.outline);
}

export function vending(p: Pal, t: Theme): Img {
  const img = new Img(26, 48);
  const body = "#2E6FB0";
  img.rect(0, 0, 26, 48, body);
  img.rect(0, 0, 3, 48, mix(body, "#FFFFFF", 0.2));
  img.rect(23, 0, 3, 48, mix(body, "#000000", 0.25));
  const lit = t !== "day";
  img.rect(3, 3, 20, 22, lit ? "#E8F4FF" : "#F1ECE4");
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 5; c++)
      img.rect(4 + c * 4, 5 + r * 7, 3, 5, ["#E2463A", "#FFB648", "#4E8F4A", "#35A0D0", "#F6A9C4"][(r + c) % 5]);
  img.rect(3, 28, 20, 4, "#1B2737");
  img.rect(5, 36, 16, 7, mix(body, "#000000", 0.35));
  img.rect(19, 29, 2, 2, lit ? "#8FF0A4" : "#4E8F4A");
  return img.outline(p.outline);
}

export function tree(p: Pal): Img {
  const img = new Img(72, 104);
  const r = rng(31);
  // stone planter
  img.rect(22, 92, 28, 10, "#A7A39A");
  img.hline(22, 49, 92, "#C9C2B2");
  img.rect(22, 100, 28, 2, "#7A766E");
  // trunk + branches
  for (let y = 46; y < 94; y++) {
    const lean = Math.round((94 - y) * 0.08);
    for (let x = 0; x < 6; x++) img.set(33 + lean + x, y, x < 2 ? mix(p.trunk, p.woodHi, 0.4) : p.trunk);
  }
  img.line(36, 60, 18, 40, p.trunk);
  img.line(37, 60, 19, 40, p.trunk);
  img.line(38, 56, 56, 36, p.trunk);
  img.line(39, 56, 57, 36, p.trunk);
  // canopy puffs
  const puffs: [number, number, number][] = [
    [36, 28, 22],
    [16, 38, 14],
    [56, 36, 15],
    [26, 18, 13],
    [48, 18, 13],
    [36, 44, 14],
  ];
  for (const [x, y, rad] of puffs) img.ellipse(x + 2, y + 3, rad, rad * 0.75, p.sakuraShade);
  for (const [x, y, rad] of puffs) img.ellipse(x, y, rad * 0.92, rad * 0.68, p.sakura);
  const pink = p.sakura.toLowerCase();
  const isPink = (x: number, y: number) => {
    const h = img.hex(x, y);
    return h === pink || h === p.sakuraShade.toLowerCase();
  };
  for (let y = 0; y < 70; y++)
    for (let x = 0; x < 72; x++)
      if (img.hex(x, y) === pink && (!isPink(x, y - 2) || !isPink(x - 2, y - 1))) img.set(x, y, p.sakuraHi);
  for (let k = 0; k < 70; k++) {
    const x = Math.floor(r() * 72);
    const y = Math.floor(r() * 64);
    if (img.hex(x, y) !== pink) continue;
    const c = r() > 0.5 ? p.sakuraHi : p.sakuraShade;
    img.set(x, y, c);
    img.set(x + 1, y, c);
  }
  return img.outline(p.outline);
}

/** soft round glow for additive blending (white; tinted in-engine) */
export function light(): Img {
  const img = new Img(64, 64);
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 64; x++) {
      const d = Math.hypot(x + 0.5 - 32, y + 0.5 - 32) / 32;
      if (d >= 1) continue;
      const a = Math.round(Math.pow(1 - d, 2) * 200);
      img.set(x, y, "#FFFFFF" + a.toString(16).padStart(2, "0"));
    }
  return img;
}
