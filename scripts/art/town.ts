/**
 * Phase 3 town art (Explore mode).
 * Per theme (world/{theme}/…):
 *   shrine-ground.png 480×112  grass verge · stone-slab sandō · gravel (tileable)
 *   toro.png          16×38    stone lantern (lit at evening/night)
 *   departures.png    60×56    departures board on two posts (Contact)
 * Shared (world/…):
 *   cabinet-{vermilion|cyan|moss|magenta}.png 26×46  arcade cabinets (one per project)
 *   keycap.png  26×13  "E" interact prompt, 2 frames of 13×13 (up / pressed)
 *   bubble.png  18×11  "!" over the avatar, 2 frames of 9×11
 */
import { Img, dither, mix } from "./lib/img";
import { text } from "./lib/font";
import type { Pal, Theme } from "./palettes";
import { toro as drawToro } from "./shrine";

export function shrineWorldGround(p: Pal, t: Theme): Img {
  const W = 480;
  const H = 112;
  const img = new Img(W, H);
  const grass = t === "night" ? "#1E3A3A" : t === "evening" ? "#5A6A48" : "#6FAE55";
  const grassHi = mix(grass, "#FFFFFF", 0.22);
  const grassSh = mix(grass, "#000000", 0.25);
  const stone = t === "night" ? "#3A3D62" : t === "evening" ? "#9A8490" : "#C9C2B2";
  const stoneHi = mix(stone, "#FFFFFF", 0.25);
  const stoneSh = mix(stone, "#000000", 0.28);
  const gravel = mix(stone, grass, 0.35);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) img.set(x, y, dither(x, y, 0.3) ? grassSh : grass);
  for (let x = 0; x < W; x += 3) img.vline(x, 0, 1 + ((x * 13) % 3), grassHi);
  // gravel bed under the path
  for (let y = 30; y < 92; y++)
    for (let x = 0; x < W; x++) {
      const n = (x * 7 + y * 13) % 5;
      img.set(x, y, n === 0 ? stoneHi : n === 1 ? stoneSh : gravel);
    }
  // three courses of stone slabs (the sandō)
  for (const [y0, off] of [
    [36, 0],
    [54, 16],
    [72, 6],
  ] as const)
    for (let x = off; x < W + 40; x += 34) {
      img.rect(x, y0, 30, 14, stone, true);
      img.hline(x, x + 29, y0, stoneHi, true);
      img.hline(x, x + 29, y0 + 13, stoneSh, true);
      for (let y = y0; y < y0 + 14; y++) img.setWrap(x + 29, y, stoneSh);
      img.setWrap(x + 8, y0 + 5, stoneSh);
      img.setWrap(x + 20, y0 + 9, stoneSh);
    }
  for (let x = 0; x < W; x++) for (const y of [30, 31, 91, 92]) if (dither(x, y, 0.5)) img.set(x, y, grassSh);
  return img;
}

export function toroSprite(p: Pal, t: Theme): Img {
  const img = new Img(16, 38);
  drawToro(img, p, t, 0, 38);
  return img.outline(p.outline);
}

export function departuresBoard(p: Pal, t: Theme): Img {
  const img = new Img(60, 56);
  const post = p.metalShade;
  img.rect(6, 20, 3, 36, post);
  img.rect(51, 20, 3, 36, post);
  img.rect(1, 1, 58, 28, "#0A0812");
  img.outlineRect(0, 0, 60, 30, p.outline);
  img.hline(1, 58, 1, "#2B2645");
  const amber = t === "day" ? "#E8A23A" : "#FFB648";
  text(img, "DEPARTURES", 6, 4, "#FFF1C9");
  for (let r = 0; r < 3; r++) {
    const y = 12 + r * 6;
    img.hline(4, 12, y + 2, amber);
    img.hline(16, 40, y + 2, amber);
    img.rect(46, y + 1, 8, 3, r === 2 ? "#FF8FAE" : "#8FF0A4");
  }
  return img.outline(p.outline);
}

const CAB_COLORS = {
  vermilion: "#C2352B",
  cyan: "#1F7FA3",
  moss: "#3F7A3C",
  magenta: "#B8346F",
} as const;
export type CabColor = keyof typeof CAB_COLORS;
export const CAB_KEYS = Object.keys(CAB_COLORS) as CabColor[];

export function cabinet(color: CabColor): Img {
  const c = CAB_COLORS[color];
  const hi = mix(c, "#FFFFFF", 0.25);
  const sh = mix(c, "#000000", 0.35);
  const img = new Img(26, 46);
  // body with a slanted control deck
  img.rect(2, 4, 22, 42, c);
  img.rect(2, 4, 3, 42, hi);
  img.rect(21, 4, 3, 42, sh);
  // marquee
  img.rect(2, 0, 22, 6, "#0D0A1F");
  for (let x = 4; x < 23; x += 3) img.set(x, 2 + (x % 2), x % 6 === 1 ? "#FF3EA5" : "#FFB648"); // marquee bulbs
  // screen (bezel + glowing CRT)
  img.rect(4, 8, 18, 15, "#1B1730");
  img.rect(6, 10, 14, 11, "#9AF4FB");
  for (let y = 10; y < 21; y += 2) img.hline(6, 19, y, "#7FE0EA");
  img.rect(8, 13, 4, 3, "#FFF1C9");
  img.rect(14, 15, 3, 3, "#FF3EA5");
  // control deck: joystick + buttons
  img.rect(2, 24, 22, 6, sh);
  img.vline(8, 22, 25, "#1B1730");
  img.circle(8, 22, 1.5, "#E2463A");
  img.set(14, 26, "#FFB648");
  img.set(17, 26, "#35E3F2");
  img.set(20, 26, "#FF3EA5");
  // coin door
  img.rect(10, 34, 6, 6, sh);
  img.rect(12, 35, 2, 2, "#FFB648");
  return img.outline("#0D0A1F");
}

export function keycap(): Img {
  const img = new Img(26, 13);
  for (const [fx, pressed] of [
    [0, false],
    [13, true],
  ] as const) {
    const dy = pressed ? 1 : 0;
    img.rect(fx + 1, dy, 11, 11, "#FFF8EE");
    img.rect(fx + 1, 9 + dy, 11, 2, "#D2BBA5");
    img.outlineRect(fx, dy, 13, 12, "#1B2737");
    text(img, "E", fx + 5, 2 + dy, "#1B2737");
  }
  return img;
}

export function bubble(): Img {
  const img = new Img(18, 11);
  for (const fx of [0, 9]) {
    const dy = fx ? 1 : 0;
    img.rect(fx + 1, dy, 7, 8, "#FFFFFF");
    img.outlineRect(fx, dy, 9, 9, "#1B2737");
    img.set(fx + 4, 9 + dy, "#1B2737"); // tail
    img.vline(fx + 4, 1 + dy, 4 + dy, "#E2463A");
    img.set(fx + 4, 6 + dy, "#E2463A");
  }
  return img;
}

/** Tall bamboo grove that stands on the street ↔ shrine seam (hides the background switch). */
export function bambooGrove(p: Pal, t: Theme): Img {
  const W = 56;
  const H = 200;
  const img = new Img(W, H);
  const stalk = t === "night" ? "#2E5450" : t === "evening" ? "#7A8A50" : "#7FB860";
  const back = mix(stalk, t === "night" ? "#000000" : "#2E3A34", 0.45);
  const sh = mix(stalk, "#000000", 0.3);
  const hi = mix(stalk, "#FFFFFF", 0.3);
  // back row (darker), then front row
  for (const [x0, col, step] of [
    [2, back, 6],
    [0, stalk, 7],
  ] as const)
    for (let x = x0; x < W - 3; x += step) {
      const top = (x * 37) % 24;
      for (let y = top; y < H; y++) {
        img.set(x, y, col === back ? back : hi);
        img.set(x + 1, y, col);
        img.set(x + 2, y, col === back ? back : sh);
        if ((y + x * 3) % 18 === 0) img.hline(x - 1, x + 3, y, sh);
      }
    }
  // leaf sprays, denser near the top
  for (let k = 0; k < 160; k++) {
    const lx = (k * 29) % W;
    const ly = Math.floor(((k * 53) % 100) * (k % 3 === 0 ? 1.6 : 0.9));
    const c = k % 3 === 0 ? p.leafDark : k % 3 === 1 ? p.leaf : p.leafHi;
    img.line(lx - 3, ly, lx + 3, ly + 2, c);
    img.line(lx - 2, ly + 1, lx + 2, ly + 3, c);
  }
  // grassy base
  for (let x = 0; x < W; x++) img.vline(x, H - 6 + ((x * 7) % 3), H - 1, x % 2 ? p.leaf : p.leafDark);
  return img.outline(p.outline);
}

/** 48×112 dithered blend from the street ground (left) into the shrine ground (right). */
export function groundSeam(street: Img, shrine: Img): Img {
  const W = 48;
  const img = new Img(W, 112);
  for (let y = 0; y < 112; y++)
    for (let x = 0; x < W; x++) {
      const t = x / (W - 1);
      const src = dither(x, y, t) ? shrine : street;
      const c = src.hex(x, y);
      if (c) img.set(x, y, c);
    }
  return img;
}
