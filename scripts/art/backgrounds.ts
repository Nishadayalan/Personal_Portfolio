/**
 * Tileable parallax layers (480 px wide, repeat-x), one set per theme:
 * sky (480×270) · far (480×160) · mid (480×150) · ground (480×28) · platform (480×40) · noren (96×40)
 */
import { Img, dither, mix, rng } from "./lib/img";
import type { Pal, Theme } from "./palettes";

export const LAYER_W = 480;
/** far layer is twice as wide so the hero mountain / tower appear once per screen */
export const FAR_W = 960;

/** periodic wrapped distance */
const wd = (a: number, b: number, w = LAYER_W) => {
  const d = Math.abs(a - b) % w;
  return Math.min(d, w - d);
};

// ---------------------------------------------------------------------------
// SKY
// ---------------------------------------------------------------------------
/**
 * Sky layer. `layer` picks what is drawn so the sun / moon can sit BETWEEN them:
 *   "sky"    gradient + stars only (back)
 *   "clouds" clouds only, on transparency (front)
 *   "all"    both (used for the OG card / previews)
 * The random sequence is consumed identically in every mode, so the split layers line up exactly.
 */
export function sky(p: Pal, theme: Theme, layer: "all" | "sky" | "clouds" = "all"): Img {
  const W = LAYER_W;
  const H = 270;
  const out = new Img(W, H);
  const scratch = new Img(W, H); // receives whatever this mode doesn't draw
  let img = layer === "clouds" ? scratch : out;
  const n = p.sky.length - 1;
  for (let y = 0; y < H; y++) {
    const f = (y / (H - 1)) * n;
    const i = Math.min(n - 1, Math.floor(f));
    // quantise the in-band blend to 5 steps → visible bands with dithered seams
    const t = Math.round((f - i) * 4) / 4;
    for (let x = 0; x < W; x++) img.set(x, y, dither(x, y, t) ? p.sky[i + 1] : p.sky[i]);
  }

  const r = rng(theme === "day" ? 11 : theme === "evening" ? 23 : 37);

  if (p.star) {
    for (let k = 0; k < 140; k++) {
      const x = Math.floor(r() * W);
      const y = Math.floor(r() * 170);
      const big = r() > 0.92;
      img.set(x, y, r() > 0.6 ? p.star : mix(p.star, p.sky[1], 0.5));
      if (big) {
        img.set(x - 1, y, mix(p.star, p.sky[1], 0.6));
        img.set(x + 1, y, mix(p.star, p.sky[1], 0.6));
        img.set(x, y - 1, mix(p.star, p.sky[1], 0.6));
        img.set(x, y + 1, mix(p.star, p.sky[1], 0.6));
      }
    }
  }

  // clouds
  const clouds: { x: number; y: number; w: number; h: number }[] =
    theme === "day"
      ? [
          { x: 40, y: 70, w: 90, h: 26 },
          { x: 190, y: 40, w: 60, h: 18 },
          { x: 300, y: 95, w: 120, h: 30 },
          { x: 420, y: 30, w: 50, h: 14 },
          { x: 120, y: 140, w: 70, h: 18 },
        ]
      : theme === "evening"
        ? [
            { x: 30, y: 60, w: 140, h: 10 },
            { x: 230, y: 90, w: 180, h: 12 },
            { x: 380, y: 45, w: 90, h: 8 },
            { x: 110, y: 130, w: 160, h: 9 },
          ]
        : [
            { x: 60, y: 80, w: 110, h: 14 },
            { x: 280, y: 55, w: 140, h: 16 },
            { x: 400, y: 120, w: 80, h: 10 },
          ];
  img = layer === "sky" ? scratch : out;
  for (const c of clouds) cloud(img, p, c.x, c.y, c.w, c.h, r, theme);
  return out;
}

function cloud(img: Img, p: Pal, cx: number, base: number, w: number, h: number, r: () => number, theme: Theme) {
  const mask = new Img(LAYER_W, 270);
  const puffs = Math.max(3, Math.round(w / 18));
  for (let k = 0; k < puffs; k++) {
    const t = k / (puffs - 1);
    const px = cx - w / 2 + t * w;
    const edge = 1 - Math.abs(t - 0.5) * 2; // taller in the middle
    const rad = h * (0.45 + edge * 0.6) * (theme === "evening" ? 0.6 : 1) * (0.8 + r() * 0.4);
    mask.ellipse(px, base - rad * 0.6, rad * (theme === "evening" ? 2.2 : 1.1), rad, "#ffffff", true);
  }
  const on = (x: number, y: number) => y < base && mask.alpha(((x % LAYER_W) + LAYER_W) % LAYER_W, y) > 0;
  for (let y = 0; y < base; y++)
    for (let x = 0; x < LAYER_W; x++) {
      if (!on(x, y)) continue;
      let c = p.cloud;
      if (!on(x, y + 2)) c = p.cloudDeep;
      else if (!on(x, y + 4) || (!on(x + 3, y + 3) && dither(x, y, 0.5))) c = p.cloudShade;
      if (theme === "evening" && on(x, y + 3) && !on(x, y - 1)) c = p.cloudDeep; // dark tops, lit undersides
      if (theme === "evening" && !on(x, y + 2)) c = p.cloud;
      img.setWrap(x, y, c);
    }
}

// ---------------------------------------------------------------------------
// SUN / MOON (separate sprites so they don't repeat with the tiled sky)
// ---------------------------------------------------------------------------
export function celestial(p: Pal, theme: Theme): Img {
  if (theme === "night") {
    const img = new Img(40, 40);
    img.circle(20, 20, 19, mix(p.sky[2], p.star!, 0.15));
    img.circle(20, 20, 16, mix(p.sky[2], p.star!, 0.28));
    img.circle(20, 20, 12, "#FFF1C9");
    img.circle(16, 17, 3, "#EADBB0");
    img.circle(24, 24, 2, "#EADBB0");
    img.circle(22, 15, 1.5, "#EADBB0");
    for (let y = 0; y < 40; y++)
      for (let x = 0; x < 40; x++) {
        const d = Math.hypot(x + 0.5 - 20, y + 0.5 - 20);
        if (d < 12 && x + y > 46 && dither(x, y, 0.5)) img.set(x, y, "#E8D6A6");
      }
    return img;
  }
  if (theme === "evening") {
    const img = new Img(56, 56);
    img.circle(28, 28, 27, "#F6A46740");
    img.circle(28, 28, 22, "#FAD1A060");
    img.circle(28, 28, 16, "#FFD9A0");
    img.circle(28, 28, 13, "#FFE9C4");
    // horizontal haze bands across the sun
    for (const y of [30, 34, 37]) img.hline(10, 46, y, "#F6A46790");
    return img;
  }
  const img = new Img(40, 40);
  img.circle(20, 20, 19, "#FFFFFF30");
  img.circle(20, 20, 14, "#FFFFFF60");
  img.circle(20, 20, 9, "#FFFDF2");
  return img;
}

// ---------------------------------------------------------------------------
// FAR layer: mountains + distant skyline
// ---------------------------------------------------------------------------
export function far(p: Pal, theme: Theme): Img {
  const W = FAR_W;
  const H = 160;
  const img = new Img(W, H);
  const r = rng(theme === "day" ? 3 : theme === "evening" ? 5 : 7);

  // mountain ridge (periodic)
  const peaks =
    theme === "evening"
      ? [
          { x: 150, h: 128, s: 0.95 },
          { x: 330, h: 70, s: 0.6 },
          { x: 470, h: 84, s: 0.7 },
          { x: 700, h: 62, s: 0.5 },
          { x: 840, h: 76, s: 0.62 },
        ]
      : theme === "night"
        ? [
            { x: 120, h: 112, s: 0.78 },
            { x: 360, h: 60, s: 0.5 },
            { x: 640, h: 54, s: 0.45 },
            { x: 820, h: 70, s: 0.55 },
          ]
        : [
            { x: 80, h: 56, s: 0.4 },
            { x: 260, h: 66, s: 0.45 },
            { x: 400, h: 50, s: 0.38 },
            { x: 620, h: 60, s: 0.42 },
            { x: 820, h: 52, s: 0.4 },
          ];
  const mh = (x: number) => Math.max(...peaks.map((pk) => pk.h - wd(x, pk.x, W) * pk.s));
  for (let x = 0; x < W; x++) {
    const top = H - Math.round(mh(x));
    for (let y = Math.max(0, top); y < H; y++) {
      let c = p.mountain;
      // rim light on the sun-facing (left) slope
      const left = mh(x - 1) < mh(x);
      if (y - top < 2 && left) c = p.mountainRim;
      // snow cap on tall peaks
      const tall = peaks.find((pk) => pk.h > 100 && wd(x, pk.x, W) < 26);
      if (tall && y < H - tall.h + 22 + ((x * 7) % 5) && theme !== "day") c = p.snow;
      if (theme === "evening" && !left && y - top < 30 && dither(x, y, 0.5)) c = mix(p.mountain, p.farShade, 0.5);
      img.set(x, y, c);
    }
  }

  // distant skyline: blocks of varying height, wrapping
  const baseY = H;
  let x = 0;
  while (x < W) {
    const bw = 10 + Math.floor(r() * 22);
    const bh = (theme === "evening" ? 16 : 26) + Math.floor(r() * (theme === "evening" ? 30 : 58));
    const col = r() > 0.5 ? p.far : p.farShade;
    img.rect(x, baseY - bh, bw, bh, col, true);
    // roof details
    if (r() > 0.6) img.rect(x + 2, baseY - bh - 3, 2, 3, col, true);
    // windows
    for (let wy = baseY - bh + 3; wy < baseY - 4; wy += 4)
      for (let wx = x + 2; wx < x + bw - 2; wx += 3) {
        const lit = theme === "day" ? r() > 0.55 : r() > (theme === "night" ? 0.72 : 0.85);
        if (lit) img.setWrap(wx, wy, p.farWin[Math.floor(r() * p.farWin.length)]);
      }
    x += bw + (r() > 0.7 ? 2 : 0);
  }

  // original lattice broadcast tower (day + night) — not a copy of any real tower
  if (theme !== "evening") towerAt(img, p, 340, baseY, theme);
  // pagoda silhouette (evening)
  if (theme === "evening") pagoda(img, p, 300, baseY);

  // tree line at the base
  for (let tx = 0; tx < W; tx += 3) {
    const th = 4 + Math.round((Math.sin(tx * 0.21) + Math.sin(tx * 0.07)) * 2 + 3);
    img.rect(tx, baseY - th, 3, th, mix(p.leafDark, p.haze, theme === "day" ? 0.35 : 0.15), true);
  }
  return img;
}

function towerAt(img: Img, p: Pal, cx: number, baseY: number, theme: Theme) {
  const H = 120;
  const red = theme === "night" ? "#3A2440" : "#D9503E";
  const white = theme === "night" ? "#2E325F" : "#F1ECE4";
  for (let y = 0; y < H; y++) {
    const half = Math.round(1 + Math.pow(y / H, 2.2) * 18);
    const yy = baseY - H + y;
    const band = Math.floor(y / 12) % 2 === 0 ? red : white;
    // lattice: outline legs + cross bracing
    img.set(cx - half, yy, band);
    img.set(cx + half, yy, band);
    if (half > 3 && (y % 6 === 0 || (y + Math.round(half)) % 6 === 0)) img.hline(cx - half, cx + half, yy, band);
    if (half > 3 && y % 6 < 3) {
      img.set(cx - half + (y % 6), yy, band);
      img.set(cx + half - (y % 6), yy, band);
    }
    if (half <= 3) img.hline(cx - half, cx + half, yy, band);
  }
  // observation decks
  img.rect(cx - 7, baseY - 70, 15, 4, white);
  img.rect(cx - 7, baseY - 70, 15, 1, red);
  img.rect(cx - 4, baseY - 96, 9, 3, white);
  img.vline(cx, baseY - H - 10, baseY - H, white);
  if (theme === "night") {
    img.set(cx, baseY - H - 11, "#FF3E3E");
    img.set(cx - 7, baseY - 70, "#FFB648");
    img.set(cx + 7, baseY - 70, "#FFB648");
  }
}

function pagoda(img: Img, p: Pal, cx: number, baseY: number) {
  const c = p.farShade;
  let y = baseY - 8;
  for (let tier = 0; tier < 5; tier++) {
    const w = 22 - tier * 3;
    img.rect(cx - w / 2 + 3, y - 6, w - 6, 6, c);
    img.rect(cx - w / 2, y - 7, w, 2, c);
    img.set(cx - w / 2 - 1, y - 8, c);
    img.set(cx + w / 2, y - 8, c);
    y -= 9;
  }
  img.vline(cx, y - 10, y, c);
}

// ---------------------------------------------------------------------------
// MID layer: neighbourhood buildings + power lines (hazed for depth)
// ---------------------------------------------------------------------------
export function mid(p: Pal, theme: Theme): Img {
  const W = LAYER_W;
  const H = 150;
  const img = new Img(W, H);
  const r = rng(theme === "day" ? 101 : theme === "evening" ? 202 : 303);
  const hz = (c: string) => mix(c, p.haze, theme === "day" ? 0.28 : 0.18);

  let x = 0;
  let kind = 0;
  while (x < W - 30) {
    const bw = 44 + Math.floor(r() * 40);
    const bh = 56 + Math.floor(r() * 56);
    const w = Math.min(bw, W - x);
    if (kind % 3 === 0) machiya(img, p, hz, x, H, w, Math.min(bh, 78), r, theme);
    else if (kind % 3 === 1) apartment(img, p, hz, x, H, w, bh, r, theme);
    else shopfront(img, p, hz, x, H, w, Math.min(bh, 90), r, theme);
    x += w + 3 + Math.floor(r() * 6);
    kind++;
  }

  // utility poles + sagging wires (wrap-aware)
  const poles = [70, 230, 390];
  const pole = hz(p.metalShade);
  for (const px of poles) {
    img.rect(px, H - 118, 2, 118, pole);
    img.rect(px - 6, H - 112, 14, 1, pole);
    img.rect(px - 4, H - 104, 10, 1, pole);
    img.rect(px + 2, H - 100, 3, 4, hz(p.metal)); // transformer
  }
  for (let i = 0; i < poles.length; i++) {
    const a = poles[i];
    const b = poles[(i + 1) % poles.length] + (i === poles.length - 1 ? W : 0);
    for (const [yOff, sag] of [
      [-112, 7],
      [-104, 9],
    ] as const) {
      for (let wx = a; wx <= b; wx++) {
        const t = (wx - a) / (b - a);
        img.setWrap(wx, H + yOff + Math.round(Math.sin(t * Math.PI) * sag), mix(pole, p.sky[0], 0.15));
      }
    }
  }
  return img;
}

type Hz = (c: string) => string;

function roofTiles(img: Img, p: Pal, hz: Hz, x: number, y: number, w: number, overhang = 3) {
  img.rect(x - overhang, y, w + overhang * 2, 5, hz(p.roof));
  img.hline(x - overhang, x + w + overhang - 1, y, hz(p.roofHi));
  for (let i = x - overhang; i < x + w + overhang; i += 3) img.vline(i, y + 1, y + 4, hz(p.roofDark));
  img.hline(x - overhang, x + w + overhang - 1, y + 5, hz(p.roofDark));
}

function machiya(
  img: Img,
  p: Pal,
  hz: Hz,
  x: number,
  ground: number,
  w: number,
  h: number,
  r: () => number,
  theme: Theme,
) {
  const top = ground - h;
  img.rect(x, top, w, h, hz(p.wood));
  img.rect(x, top, 2, h, hz(p.woodDark));
  // upper floor plaster with mushiko lattice windows
  img.rect(x + 2, top + 6, w - 4, Math.floor(h / 2) - 10, hz(p.plaster));
  for (let wx = x + 6; wx < x + w - 10; wx += 14) {
    img.rect(wx, top + 10, 8, 8, hz(p.woodDark));
    const lit = theme !== "day" && r() > 0.4;
    for (let k = 0; k < 8; k += 2) img.vline(wx + k + 1, top + 10, top + 17, hz(lit ? p.winLit : p.wood));
  }
  roofTiles(img, p, hz, x, top, w);
  // middle eave
  const midY = top + Math.floor(h / 2) - 4;
  roofTiles(img, p, hz, x, midY, w, 2);
  // ground floor: koshi lattice + doorway
  for (let lx = x + 3; lx < x + w - 3; lx += 2)
    img.vline(lx, midY + 7, ground - 1, hz(lx % 4 === 1 ? p.woodDark : p.woodHi));
  const dx = x + Math.floor(w / 2) - 5;
  img.rect(dx, ground - 16, 10, 16, hz(theme === "day" ? p.woodDark : p.winLit));
  // small lantern
  if (p.lanternOn) {
    img.rect(x + w - 8, midY + 8, 3, 4, p.lantern);
    img.set(x + w - 7, midY + 9, p.lanternHi);
  }
}

function apartment(
  img: Img,
  p: Pal,
  hz: Hz,
  x: number,
  ground: number,
  w: number,
  h: number,
  r: () => number,
  theme: Theme,
) {
  const top = ground - h;
  img.rect(x, top, w, h, hz(p.wall));
  img.rect(x + w - 3, top, 3, h, hz(p.wallShade));
  img.rect(x, top, w, 2, hz(p.wallShade));
  // balconies + windows
  for (let fy = top + 6; fy < ground - 14; fy += 12) {
    for (let wx = x + 4; wx < x + w - 10; wx += 10) {
      const lit = theme !== "day" ? r() > 0.45 : false;
      img.rect(wx, fy, 6, 6, hz(lit ? (r() > 0.5 ? p.winLit : p.winLit2) : p.win));
      img.hline(wx, wx + 5, fy, hz(p.wallShade));
      if (theme === "day") img.set(wx + 1, fy + 1, hz(p.winLit2));
    }
    img.hline(x + 2, x + w - 4, fy + 8, hz(p.metal));
    if (r() > 0.6) img.rect(x + w - 9, fy + 2, 4, 3, hz(p.metal)); // AC unit
  }
  // roof water tank
  if (r() > 0.5) {
    img.rect(x + 6, top - 6, 8, 6, hz(p.metal));
    img.hline(x + 6, x + 13, top - 6, hz(p.metalShade));
  }
}

function shopfront(
  img: Img,
  p: Pal,
  hz: Hz,
  x: number,
  ground: number,
  w: number,
  h: number,
  r: () => number,
  theme: Theme,
) {
  const top = ground - h;
  img.rect(x, top, w, h, hz(p.plaster));
  img.rect(x, top, w, 2, hz(p.wallShade));
  for (let fy = top + 6; fy < ground - 30; fy += 11)
    for (let wx = x + 4; wx < x + w - 6; wx += 9)
      img.rect(wx, fy, 5, 6, hz(theme !== "day" && r() > 0.5 ? p.winLit : p.win));
  // vertical sign
  const sc = r() > 0.5 ? p.neonA : p.neonB;
  img.rect(x + w - 8, top + 8, 6, 34, theme === "day" ? hz(p.vermilion) : sc);
  for (let k = 0; k < 4; k++) img.rect(x + w - 6, top + 12 + k * 8, 2, 4, theme === "day" ? hz(p.paper) : p.outline);
  // awning
  const aw = ground - 24;
  for (let ax = x; ax < x + w; ax++)
    img.vline(ax, aw, aw + 4, hz(Math.floor((ax - x) / 4) % 2 ? p.vermilion : p.paper));
  img.hline(x, x + w - 1, aw + 5, hz(p.vermilionShade));
  img.rect(x + 2, aw + 6, w - 4, 18, hz(theme === "day" ? p.win : p.winLit));
  for (let k = x + 4; k < x + w - 4; k += 6) img.rect(k, ground - 8, 4, 8, hz(p.wood));
}

// ---------------------------------------------------------------------------
// GROUND strip: pavement → curb → road
// ---------------------------------------------------------------------------
export function ground(p: Pal, theme: Theme): Img {
  const W = LAYER_W;
  const H = 28;
  const img = new Img(W, H);
  // pavement (14px) with offset tiles
  for (let y = 0; y < 14; y++)
    for (let x = 0; x < W; x++) {
      const row = Math.floor(y / 7);
      const tx = (x + row * 8) % 16;
      let c = p.pave;
      if (y % 7 === 0 || tx === 0) c = p.paveShade;
      else if (y % 7 === 1 || tx === 1) c = p.paveHi;
      img.set(x, y, c);
    }
  // tactile strip
  for (let x = 0; x < W; x++) img.set(x, 12, x % 4 < 2 ? p.paveShade : p.pave);
  img.rect(0, 14, W, 2, p.curb);
  img.hline(0, W - 1, 14, mix(p.curb, p.paveHi, 0.4));
  img.rect(0, 16, W, 12, p.road);
  for (let x = 0; x < W; x += 24) img.rect(x, 22, 12, 1, p.roadLine);
  if (p.wet) {
    // neon reflections smeared on the wet road
    const r = rng(9);
    for (let k = 0; k < 40; k++) {
      const x = Math.floor(r() * W);
      const len = 3 + Math.floor(r() * 9);
      const c = r() > 0.5 ? "#35E3F2" : r() > 0.5 ? "#FF3EA5" : "#FFB648";
      for (let y = 17; y < 17 + len && y < H; y++) if (dither(x, y, 0.5)) img.setWrap(x, y, mix(p.road, c, 0.45));
    }
  }
  if (theme === "evening") for (let x = 0; x < W; x++) if (dither(x, 16, 0.25)) img.set(x, 16, p.paveShade);
  return img;
}

// ---------------------------------------------------------------------------
// PLATFORM strip (hero): concrete platform edge with yellow tactile line
// ---------------------------------------------------------------------------
export function platform(p: Pal): Img {
  const W = LAYER_W;
  const H = 40;
  const img = new Img(W, H);
  const conc = mix(p.pave, p.metal, 0.35);
  img.rect(0, 0, W, 26, conc);
  for (let x = 0; x < W; x += 32) img.vline(x, 0, 25, mix(conc, p.outline, 0.2));
  img.rect(0, 4, W, 3, "#E8C33A");
  for (let x = 0; x < W; x += 2) img.set(x, 5, "#C9A32A");
  img.rect(0, 0, W, 1, mix(conc, p.paveHi, 0.6));
  img.rect(0, 26, W, 3, p.paveHi);
  img.rect(0, 29, W, 11, p.outline);
  // rails glimpse
  img.rect(0, 33, W, 1, p.metal);
  img.rect(0, 37, W, 1, p.metal);
  return img;
}

// ---------------------------------------------------------------------------
// NOREN divider (96×40 tile): wooden rod + three split fabric panels with a sakura mon
// ---------------------------------------------------------------------------
export function noren(p: Pal, theme: Theme): Img {
  const img = new Img(96, 40);
  const cloth = theme === "day" ? "#2E4A7A" : theme === "evening" ? "#8A2C26" : "#2A2766";
  const clothShade = mix(cloth, "#000000", 0.25);
  const clothHi = mix(cloth, "#ffffff", 0.12);
  img.rect(0, 0, 96, 3, p.wood);
  img.hline(0, 95, 0, p.woodHi);
  for (let k = 0; k < 3; k++) {
    const x0 = k * 32 + 1;
    img.rect(x0, 3, 30, 36, cloth);
    img.vline(x0, 3, 38, clothHi);
    img.vline(x0 + 29, 3, 38, clothShade);
    img.hline(x0, x0 + 29, 38, clothShade);
    // hem fold
    img.hline(x0, x0 + 29, 6, clothShade);
    // 5-petal sakura mon, centred on panel
    const cx = x0 + 15;
    const cy = 21;
    const mon = theme === "night" ? "#FFF1C9" : "#F8F2E6";
    for (let a = 0; a < 5; a++) {
      const ang = (a / 5) * Math.PI * 2 - Math.PI / 2;
      img.circle(cx + Math.cos(ang) * 4, cy + Math.sin(ang) * 4, 2.6, mon);
    }
    img.circle(cx, cy, 1.5, cloth);
  }
  return img;
}
