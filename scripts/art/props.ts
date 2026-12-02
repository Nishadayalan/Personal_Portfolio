/**
 * Section "hero props": the buildings / objects each Read-mode banner (and later
 * the game town) is built around. All original designs. Drawn per theme so
 * lighting (lit windows, lanterns, neon) changes with time of day.
 */
import { Img, dither, mix } from "./lib/img";
import { text, textWidth, vtext } from "./lib/font";
import type { Pal, Theme } from "./palettes";

const glow = (img: Img, cx: number, cy: number, r: number, c: string) => {
  // dithered radial halo: density falls off with distance (pixel-art "bloom");
  // real additive glow is done by the game's lighting layer.
  r *= 0.6;
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
      if (d < 1 && dither(x, y, (1 - d) * 0.5)) img.set(x, y, c + "55");
    }
};

function lanternAt(img: Img, p: Pal, x: number, y: number, h = 10) {
  if (p.lanternOn) glow(img, x + 3, y + h / 2, 14, p.lantern.slice(0, 7));
  img.rect(x + 1, y - 1, 4, 1, p.woodDark);
  img.rect(x, y, 7, h, p.lantern);
  img.rect(x, y, 1, h, mix(p.lantern, p.outline, 0.3));
  img.rect(x + 2, y + 1, 2, h - 2, p.lanternHi);
  for (let k = y + 2; k < y + h; k += 3) img.hline(x, x + 6, k, mix(p.lantern, p.outline, 0.25));
  img.rect(x + 1, y + h, 5, 1, p.woodDark);
  img.vline(x + 3, y - 4, y - 2, p.woodDark);
}

// ---------------------------------------------------------------------------
export function ramenya(p: Pal, theme: Theme): Img {
  const W = 152;
  const H = 120;
  const img = new Img(W, H);
  const lit = theme !== "day";
  // upper floor
  img.rect(18, 20, 116, 42, p.wall);
  img.rect(18, 20, 116, 2, p.wallShade);
  img.rect(130, 20, 4, 42, p.wallShade);
  // upper windows
  for (const wx of [28, 64, 100]) {
    img.rect(wx, 30, 24, 16, p.woodDark);
    img.rect(wx + 1, 31, 22, 14, lit ? p.winLit : p.win);
    for (let k = 4; k < 22; k += 5) img.vline(wx + 1 + k, 31, 44, p.woodDark);
    img.hline(wx + 1, wx + 22, 38, p.woodDark);
    if (!lit) img.rect(wx + 2, 32, 4, 2, p.winLit2);
  }
  // top roof (gabled, slanted)
  img.poly(
    [
      [8, 22],
      [76, 4],
      [144, 22],
    ],
    p.roof,
  );
  for (let x = 12; x < 140; x += 4) img.line(x, 22, 76, 6, p.roofDark);
  img.hline(6, 145, 22, p.roofHi);
  img.rect(4, 23, 144, 3, p.roofDark);
  // main eave
  img.rect(4, 60, 144, 6, p.roof);
  for (let x = 4; x < 148; x += 3) img.vline(x, 61, 65, p.roofDark);
  img.hline(4, 147, 60, p.roofHi);
  img.hline(4, 147, 66, p.outline);
  // ground floor frame
  img.rect(14, 67, 124, 53, p.wood);
  img.rect(14, 67, 3, 53, p.woodDark);
  img.rect(135, 67, 3, 53, p.woodDark);
  // shop window (warm interior)
  const inner = lit ? p.winLit : mix(p.win, p.wood, 0.25);
  img.rect(20, 72, 112, 40, inner);
  if (lit) {
    img.rect(20, 72, 112, 6, p.winLit2);
    glow(img, 76, 96, 70, p.winLit.slice(0, 7));
  }
  // counter + stools + bowls silhouettes
  img.rect(20, 100, 112, 4, p.woodHi);
  img.rect(20, 104, 112, 8, p.woodDark);
  for (const sx of [34, 58, 82, 106]) {
    img.rect(sx, 108, 8, 2, p.outline);
    img.vline(sx + 4, 110, 116, p.outline);
  }
  for (const bx of [30, 54, 78, 102, 120]) {
    img.rect(bx, 97, 6, 3, p.paper);
    img.hline(bx + 1, bx + 4, 96, mix(p.paper, p.outline, 0.2));
  }
  // noren with ラーメン
  const cloth = "#F8F2E6";
  for (let k = 0; k < 4; k++) {
    const nx = 26 + k * 25;
    img.rect(nx, 70, 23, 20, cloth);
    img.vline(nx + 22, 70, 89, mix(cloth, p.outline, 0.2));
    img.hline(nx, nx + 22, 89, mix(cloth, p.outline, 0.25));
  }
  const word = "ラーメン";
  // katakana at 2× for legibility, one glyph per noren panel
  [...word].forEach((ch, i) => {
    img.rect(26 + i * 25 + 5, 74, 13, 13, cloth);
    text(img, ch, 26 + i * 25 + 6, 75, "#C2352B", 2);
  });
  // door slat
  img.rect(14, 112, 124, 8, p.woodDark);
  // red lanterns either side
  lanternAt(img, p, 4, 70, 14);
  lanternAt(img, p, 141, 70, 14);
  // little sign board
  img.rect(60, 50, 32, 9, p.woodDark);
  img.rect(61, 51, 30, 7, p.paper);
  text(img, "RAMEN", 66, 52, p.vermilion);
  return img;
}

// ---------------------------------------------------------------------------
export function arcade(p: Pal, theme: Theme): Img {
  const W = 168;
  const H = 136;
  const img = new Img(W, H);
  const night = theme === "night";
  const lit = theme !== "day";
  // body: modern concrete block
  img.rect(8, 22, 152, 114, p.wall);
  img.rect(8, 22, 152, 3, p.wallShade);
  img.rect(154, 22, 6, 114, p.wallShade);
  // marquee board
  const signBg = night ? "#140C2E" : theme === "evening" ? "#2A1E3A" : p.outline;
  img.rect(14, 28, 140, 30, signBg);
  img.outlineRect(14, 28, 140, 30, lit ? p.neonB : p.metal);
  const word = "GAMES";
  const sc = 4;
  const tw = textWidth(word, sc);
  const tx = 14 + Math.floor((140 - tw) / 2);
  if (lit) {
    glow(img, 84, 43, 60, p.neonA.slice(0, 7));
    text(img, word, tx + 1, 34, mix(p.neonA, "#000000", 0.4), sc);
  }
  text(img, word, tx, 33, lit ? p.neonA : "#E2463A", sc);
  // bulbs around marquee
  for (let bx = 16; bx < 152; bx += 6) {
    img.set(bx, 30, lit ? "#FFE3A8" : p.paper);
    img.set(bx, 55, lit ? "#FFE3A8" : p.paper);
  }
  // upper windows
  for (let wx = 18; wx < 150; wx += 16) {
    img.rect(wx, 64, 10, 10, lit ? (wx % 32 === 18 ? p.neonB : p.winLit) : p.win);
    img.hline(wx, wx + 9, 64, p.wallShade);
  }
  // ground floor glass front with cabinet silhouettes
  img.rect(14, 82, 140, 54, lit ? "#1A1236" : mix(p.win, p.outline, 0.3));
  for (let k = 0; k < 4; k++) {
    const cx = 24 + k * 34;
    const cab = [p.vermilion, "#1F7FA3", "#3F7A3C", "#B8346F"][k];
    img.rect(cx, 96, 20, 40, cab);
    img.rect(cx + 3, 100, 14, 11, lit ? (k % 2 ? p.neonB : "#9AF4FB") : "#2B2440");
    img.rect(cx + 2, 114, 16, 4, mix(cab, "#000000", 0.35));
    img.set(cx + 6, 115, "#FFE3A8");
    img.set(cx + 12, 115, p.neonA);
    img.rect(cx, 92, 20, 4, mix(cab, "#ffffff", 0.2));
    if (lit) glow(img, cx + 10, 105, 16, k % 2 ? p.neonB.slice(0, 7) : "#9AF4FB");
  }
  // window mullions + door
  for (let mx = 14; mx < 154; mx += 35) img.vline(mx, 82, 135, p.metalShade);
  img.hline(14, 153, 82, p.metalShade);
  // side vertical neon "ゲーム"
  img.rect(0, 60, 10, 46, signBg);
  img.outlineRect(0, 60, 10, 46, lit ? p.neonB : p.metal);
  [..."ゲーム"].forEach((ch, i) => text(img, ch, 2, 64 + i * 13, lit ? p.neonB : p.paper, 1));
  // roof edge + antenna
  img.rect(4, 18, 160, 4, p.roofDark);
  img.vline(140, 4, 18, p.metalShade);
  img.hline(136, 144, 8, p.metalShade);
  if (night) img.set(140, 3, "#FF3E3E");
  return img;
}

// ---------------------------------------------------------------------------
export function techshop(p: Pal, theme: Theme): Img {
  const W = 144;
  const H = 140;
  const img = new Img(W, H);
  const lit = theme !== "day";
  img.rect(12, 8, 120, 132, p.plaster);
  img.rect(12, 8, 120, 3, p.wallShade);
  img.rect(126, 8, 6, 132, p.wallShade);
  // floors of windows
  for (let fy = 16; fy < 84; fy += 17)
    for (let wx = 20; wx < 118; wx += 18) {
      img.rect(wx, fy, 12, 10, lit ? (fy % 34 === 16 ? p.winLit : p.neonB) : p.win);
      img.hline(wx, wx + 11, fy + 10, p.wallShade);
      if (!lit) img.rect(wx + 1, fy + 1, 3, 2, p.winLit2);
    }
  // vertical sign with T E C H
  const signC = lit ? p.neonB : "#1F5FA8";
  if (lit) glow(img, 6, 50, 26, p.neonB.slice(0, 7));
  img.rect(0, 14, 12, 72, mix(signC, "#000000", lit ? 0.75 : 0.1));
  img.outlineRect(0, 14, 12, 72, signC);
  vtext(img, "TECH", 2, 19, lit ? signC : "#FFFFFF", 2);
  // awning
  for (let ax = 8; ax < 136; ax++) img.vline(ax, 88, 94, Math.floor((ax - 8) / 6) % 2 ? "#1F5FA8" : "#F1ECE4");
  img.hline(8, 135, 95, mix("#1F5FA8", "#000000", 0.3));
  // storefront with shelves of colourful boxes
  img.rect(14, 96, 116, 44, lit ? p.winLit2 : mix(p.win, p.paper, 0.4));
  for (let sy = 104; sy < 136; sy += 10) {
    img.hline(16, 127, sy + 6, p.woodDark);
    for (let bx = 18; bx < 124; bx += 7) {
      const c = ["#E2463A", "#35A0D0", "#FFB648", "#4E8F4A", "#F6A9C4", "#6E5AA8"][(((bx + sy) / 7) % 6) | 0];
      img.rect(bx, sy, 5, 6, c);
      img.set(bx, sy, mix(c, "#ffffff", 0.4));
    }
  }
  img.vline(72, 96, 139, p.metalShade);
  // price tags
  text(img, "SALE", 98, 82, p.vermilion);
  return img;
}

// ---------------------------------------------------------------------------
/** Torii stairway vignette: nested gates receding up a stone stair, forest around. */
export function torii(p: Pal, theme: Theme): Img {
  const W = 176;
  const H = 140;
  const img = new Img(W, H);
  // forest backdrop
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const n = Math.sin(x * 0.31 + y * 0.17) + Math.sin(x * 0.13 - y * 0.29) + Math.sin((x + y) * 0.07);
      const c = n > 1 ? p.leafHi : n > -0.2 ? p.leaf : p.leafDark;
      img.set(x, y, c);
    }
  // light shafts (day/evening)
  if (theme !== "night")
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const s = (x - y * 0.6 + 400) % 60;
        if (s < 8 && dither(x, y, 0.25)) img.set(x, y, mix(p.leafHi, theme === "evening" ? "#FFB648" : "#FFFDE0", 0.5));
      }
  // stairs (trapezoid perspective)
  const cx = 88;
  for (let y = 40; y < H; y++) {
    const t = (y - 40) / (H - 40);
    const half = Math.round(6 + t * 34);
    const step = Math.floor(Math.pow(t, 0.8) * 22) % 2 === 0;
    img.hline(cx - half, cx + half, y, step ? p.paveShade : p.pave);
    img.set(cx - half, y, p.outline);
    img.set(cx + half, y, p.outline);
  }
  // gates from far to near
  const gates = [
    { y: 46, s: 0.25 },
    { y: 56, s: 0.36 },
    { y: 70, s: 0.52 },
    { y: 90, s: 0.74 },
    { y: 118, s: 1.0 },
  ];
  for (const g of gates) gate(img, p, cx, g.y + 20, g.s, theme);
  // lanterns at the base (night/evening glow)
  if (p.lanternOn) {
    lanternAt(img, p, 20, 112, 12);
    lanternAt(img, p, 150, 112, 12);
  }
  return img;
}

function gate(img: Img, p: Pal, cx: number, baseY: number, s: number, theme: Theme) {
  const w = Math.round(120 * s);
  const h = Math.round(110 * s);
  const post = Math.max(2, Math.round(8 * s));
  const red = p.vermilion;
  const shade = p.vermilionShade;
  const top = baseY - h;
  // posts
  for (const px of [cx - w / 2 + post, cx + w / 2 - post * 2]) {
    img.rect(px, top + 4 * s, post, h - 4 * s, red);
    img.rect(px + post - Math.max(1, Math.round(post / 3)), top + 4 * s, Math.max(1, Math.round(post / 3)), h, shade);
    img.rect(px, baseY - Math.round(10 * s), post, Math.round(10 * s), p.outline); // black base
  }
  // kasagi (top beam, slightly curved) + nuki (lower beam)
  const beamH = Math.max(2, Math.round(7 * s));
  for (let x = Math.round(cx - w / 2 - 6 * s); x <= Math.round(cx + w / 2 + 6 * s); x++) {
    const t = (x - cx) / (w / 2 + 6 * s);
    const lift = Math.round(t * t * 4 * s);
    img.vline(x, top - lift, top - lift + beamH - 1, theme === "night" ? p.outline : p.outline);
    img.vline(x, top - lift + beamH, top - lift + beamH * 2 - 1, red);
  }
  img.rect(Math.round(cx - w / 2), Math.round(top + 18 * s), w, Math.max(1, Math.round(5 * s)), red);
  img.rect(Math.round(cx - w / 2), Math.round(top + 18 * s + 5 * s), w, 1, shade);
  // gakuzuka plaque
  if (s > 0.5)
    img.rect(cx - Math.round(4 * s), Math.round(top + beamH * 2), Math.round(8 * s), Math.round(10 * s), p.outline);
}

// ---------------------------------------------------------------------------
/** Ema board: small roofed wooden rack. Plaques are DOM elements in Read mode. */
export function emaBoard(p: Pal): Img {
  const W = 160;
  const H = 104;
  const img = new Img(W, H);
  // roof
  img.poly(
    [
      [0, 18],
      [16, 4],
      [144, 4],
      [160, 18],
    ],
    p.roof,
  );
  img.hline(0, 159, 18, p.roofDark);
  img.hline(16, 143, 4, p.roofHi);
  for (let x = 6; x < 154; x += 4) img.vline(x, 8, 17, p.roofDark);
  // posts
  img.rect(10, 19, 6, 85, p.wood);
  img.rect(144, 19, 6, 85, p.wood);
  img.rect(14, 19, 2, 85, p.woodDark);
  img.rect(148, 19, 2, 85, p.woodDark);
  // rails
  for (const ry of [30, 58, 86]) {
    img.rect(10, ry, 140, 3, p.woodHi);
    img.hline(10, 149, ry + 3, p.woodDark);
  }
  // a few generic plaques (pentagon) hanging on rails
  for (const [ry, xs] of [
    [33, [24, 48, 92, 116]],
    [61, [36, 70, 104]],
    [89, [28, 60, 124]],
  ] as const)
    for (const x of xs) {
      img.poly(
        [
          [x, ry + 4],
          [x + 7, ry],
          [x + 14, ry + 4],
          [x + 14, ry + 14],
          [x, ry + 14],
        ],
        mix(p.wood, p.paper, 0.55),
      );
      img.hline(x + 2, x + 12, ry + 8, mix(p.ink, p.wood, 0.3));
      img.hline(x + 2, x + 9, ry + 11, mix(p.ink, p.wood, 0.3));
      img.vline(x + 7, ry - 2, ry, "#E2463A");
    }
  return img;
}

// ---------------------------------------------------------------------------
/** Red post box (original design: rounded top, two slots, white label). */
export function postbox(p: Pal): Img {
  const img = new Img(28, 52);
  const red = "#D43A2F";
  const redS = "#9E2A22";
  const redH = "#F06A55";
  img.ellipse(14, 9, 11, 7, red);
  img.rect(3, 9, 22, 36, red);
  img.rect(21, 4, 4, 41, redS);
  img.rect(4, 6, 2, 36, redH);
  img.rect(7, 14, 14, 2, p.outline); // slot
  img.rect(7, 16, 14, 1, redS);
  img.rect(8, 22, 12, 9, "#F4F0E8"); // label
  img.hline(9, 18, 24, red);
  img.hline(9, 16, 27, red);
  img.rect(10, 34, 8, 5, redS); // door
  img.rect(2, 44, 24, 3, redS);
  img.rect(5, 47, 18, 5, p.metalShade); // pedestal
  return img.outline(p.outline);
}

// ---------------------------------------------------------------------------
/** Station canopy + name board frame (the station name itself is DOM text). */
export function station(p: Pal, theme: Theme): Img {
  const W = 320;
  const H = 120;
  const img = new Img(W, H);
  // canopy roof
  img.rect(0, 6, W, 8, p.roof);
  img.hline(0, W - 1, 6, p.roofHi);
  img.rect(0, 14, W, 2, p.roofDark);
  // canopy underside lights
  for (let x = 20; x < W; x += 60) {
    img.rect(x, 16, 16, 2, theme === "day" ? p.paper : "#FFF1C9");
    if (theme !== "day") {
      for (let y = 18; y < 110; y++)
        for (let k = -Math.floor((y - 18) / 4); k < 16 + Math.floor((y - 18) / 4); k++)
          if (dither(x + k, y, 0.12)) img.set(x + k, y, "#FFF1C960");
    }
  }
  // pillars
  for (const x of [40, 160, 280]) {
    img.rect(x, 16, 6, 104, p.metal);
    img.rect(x + 4, 16, 2, 104, p.metalShade);
  }
  // name board hanging (blank; DOM overlays the name)
  img.rect(110, 26, 100, 30, p.outline);
  img.rect(112, 28, 96, 26, p.paper);
  img.rect(112, 46, 96, 3, theme === "night" ? "#35E3F2" : "#3F7A3C");
  img.vline(130, 18, 26, p.metalShade);
  img.vline(190, 18, 26, p.metalShade);
  // bench
  img.rect(214, 98, 44, 4, p.woodHi);
  img.rect(214, 102, 44, 2, p.woodDark);
  img.rect(216, 104, 3, 12, p.metalShade);
  img.rect(253, 104, 3, 12, p.metalShade);
  img.rect(214, 88, 44, 3, p.woodHi);
  // vending machine
  const vm = theme === "night" ? "#E8F4FF" : "#F1ECE4";
  if (theme !== "day") glow(img, 74, 96, 26, "#9AF4FB");
  img.rect(60, 72, 28, 48, "#2E6FB0");
  img.rect(63, 75, 22, 22, vm);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 5; c++)
      img.rect(64 + c * 4, 77 + r * 7, 3, 5, ["#E2463A", "#FFB648", "#4E8F4A", "#35A0D0", "#F6A9C4"][(r + c) % 5]);
  img.rect(63, 100, 22, 4, "#1B2737");
  img.rect(66, 108, 16, 6, mix("#2E6FB0", "#000000", 0.3));
  return img;
}

/** Original commuter train car (side view), cream body + accent stripe, doors open-able in code. */
export function train(p: Pal, theme: Theme): Img {
  const W = 320;
  const H = 72;
  const img = new Img(W, H);
  const body = theme === "night" ? "#C9C6D8" : "#EDE8DE";
  const shade = mix(body, p.outline, 0.25);
  const stripe = "#3F7A3C";
  const stripe2 = "#F6A9C4";
  img.rect(6, 6, W - 12, 58, body);
  img.ellipse(10, 12, 8, 8, body);
  img.ellipse(W - 10, 12, 8, 8, body);
  img.rect(2, 12, W - 4, 52, body);
  img.rect(2, 58, W - 4, 6, shade);
  img.rect(2, 44, W - 4, 4, stripe);
  img.rect(2, 48, W - 4, 2, stripe2);
  img.rect(10, 2, W - 20, 4, p.metal); // roof unit
  // windows + doors
  const win = theme === "day" ? "#9ED3E8" : "#FFE3A8";
  for (let k = 0; k < 4; k++) {
    const dx = 20 + k * 78;
    // door pair
    img.rect(dx, 14, 24, 46, shade);
    img.rect(dx + 1, 15, 11, 44, body);
    img.rect(dx + 12, 15, 11, 44, body);
    img.rect(dx + 3, 18, 7, 16, win);
    img.rect(dx + 14, 18, 7, 16, win);
    // windows between doors
    if (k < 3) {
      img.rect(dx + 30, 16, 42, 20, p.outline);
      img.rect(dx + 31, 17, 40, 18, win);
      if (theme === "day") img.line(dx + 33, 33, dx + 45, 18, "#FFFFFF");
    }
  }
  // bogies
  for (const bx of [30, 250]) {
    img.rect(bx, 64, 40, 6, p.outline);
    img.circle(bx + 8, 69, 3, p.metalShade);
    img.circle(bx + 32, 69, 3, p.metalShade);
  }
  return img.outline(p.outline);
}
