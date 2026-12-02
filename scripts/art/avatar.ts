/**
 * Nisha's avatar (original design, placeholder art until final art lands).
 * Design (docs/ART_SPEC.md): light skin · black hair in a low braid over one shoulder ·
 * cream knit beanie with ribbed cuff + pink pom-pom (no band/logo) · white cable-knit
 * sleeveless sweater · light pink pleated skirt · white socks · brown shoes ·
 * vermilion lanyard with a small ID badge.
 * Frame size 32×48. This file currently produces the FRONT-facing frames used as
 * Read-mode decoration (idle ×4, wave ×4) and the 64×64 bust portrait.
 * The full 4-direction sheet is generated in Phase 2.
 */
import { Img, ascii, mirrorRows, mix, dither, type Color } from "./lib/img";

export const AV: Record<string, Color> = {
  k: "#2A1E2E",
  H: "#1E1B26",
  h: "#3D3852",
  W: "#F4EBDD",
  w: "#D8C9B2",
  P: "#F6A9C4",
  p: "#D97FA3",
  S: "#FBDCC8",
  s: "#E7B49C",
  r: "#F4A3A3",
  E: "#2B2440",
  e: "#FFFFFF",
  M: "#B65A5A",
  T: "#FFFFFF",
  t: "#DCD7E6",
  c: "#C6C0D6",
  K: "#F8C4D6",
  q: "#E597B6",
  Q: "#C97598",
  o: "#FFFFFF",
  b: "#6E3B2A",
  B: "#9A5A40",
  L: "#C2352B",
  D: "#35A0D0",
  d: "#F4F0E8",
};

// Left halves (16 cols). Right half = mirror. Asymmetric details are overlays.
const LEFT = [
  "................", // 0
  "..............kk", // 1
  ".............kPP", // 2
  ".............kpP", // 3
  "..........kkkkkk", // 4
  "........kkWWWWWW", // 5
  ".......kWWWwWWWW", // 6
  "......kWWWWwWWWW", // 7
  "......kwwwwwwwww", // 8
  "......kWwWwWwWwW", // 9
  "......kHHHHHHHHH", // 10
  ".....kHHHhHHHHSH", // 11
  ".....kHHSSHSSSSS", // 12
  ".....kHSSSkkSSSS", // 13
  ".....kHSSSEESSSS", // 14
  ".....kHSSSEeSSSS", // 15
  ".....kHsSrrSSSSS", // 16
  ".....kHHsSSSSSSM", // 17
  "......kHksssSSSS", // 18
  "......kHHkkkksss", // 19
  ".......kHk...kss", // 20
  ".........kkkkTTs", // 21
  "........kSkTTTTT", // 22
  ".......kSSkTTcTT", // 23
  ".......kSSkTTcTT", // 24
  ".......kSskTTcTT", // 25
  ".......kSsktTcTT", // 26
  ".......kSskTTcTT", // 27
  "......kSSsktTcTT", // 28
  "......kSSkkTTTTT", // 29
  "......kSSktttttt", // 30
  "......kSSkqKKKKK", // 31
  "......ksskqKKqKK", // 32
  ".......kkqKKKqKK", // 33
  ".......kqKKKKqKK", // 34
  ".......kQQQQQQQQ", // 35
  "..........kSSk..", // 36
  "..........kSsk..", // 37
  "..........kSsk..", // 38
  "..........kSsk..", // 39
  "..........kook..", // 40
  "..........kook..", // 41
  "..........kook..", // 42
  ".........kbbbk..", // 43
  ".........kBbbbk.", // 44
  ".........kkkkkk.", // 45
  "................", // 46
  "................", // 47
];

/** Sparse overlay applied on top of the mirrored base ('.' = keep). */
function overlay(base: string[], over: Record<number, string>): string[] {
  return base.map((row, y) => {
    const o = over[y];
    if (!o) return row;
    return [...row].map((ch, x) => (o[x] && o[x] !== "." ? o[x] : ch)).join("");
  });
}

// braid over the viewer's right shoulder + lanyard + badge
const DETAILS: Record<number, string> = {
  18: "....................kHk.........",
  19: "....................kHHk........",
  20: "....................kHhk........",
  21: ".............L....L.kHHk........",
  22: ".............L....LkhHk.........",
  23: "..............L..L.kHHk.........",
  24: "..............LddL.kHhk.........",
  25: "..............dDDd.kHHk.........",
  26: "..............dddd..kPk.........",
  27: "..............dddd..kHk.........",
  28: "....................khk.........",
  29: ".....................k..........",
};

export function baseRows(): string[] {
  return overlay(mirrorRows(LEFT), DETAILS);
}

/** Front rows without the braid/lanyard overlay (used to derive the back view). */
export function plainRows(): string[] {
  return mirrorRows(LEFT);
}

function frameFrom(rows: string[]) {
  return ascii(rows, AV);
}

function shiftHead(rows: string[], dy: number): string[] {
  // move rows 0..20 down by dy (breathing bob); body stays planted
  const out = [...rows];
  for (let y = 20; y >= 0; y--) out[y + dy] = rows[y];
  for (let y = 0; y < dy; y++) out[y] = ".".repeat(32);
  return out;
}

function blink(rows: string[]): string[] {
  return rows.map((r, y) => (y === 14 || y === 15 ? r.replace(/[Ee]/g, y === 15 ? "k" : "S") : r));
}

export function idleFrames(): Img[] {
  const b = baseRows();
  return [frameFrom(b), frameFrom(shiftHead(b, 1)), frameFrom(b), frameFrom(blink(b))];
}

/** Wave: the viewer's-left arm (character's right) raises; hand rocks over 4 frames. */
export function waveFrames(): Img[] {
  const frames: Img[] = [];
  const handX = [5, 4, 5, 6];
  for (let f = 0; f < 4; f++) {
    const rows = baseRows().map((r, y) => {
      if (y < 22 || y > 32) return r;
      // erase the hanging left arm (cols 6..9)
      return r.slice(0, 6) + "...." + (y >= 22 ? "k" : r[10]) + r.slice(11);
    });
    const img = frameFrom(rows);
    // raised arm: shoulder (9,22) → hand (handX, 11)
    const hx = handX[f];
    for (let y = 13; y <= 23; y++) {
      const t = (y - 13) / 10;
      const x = Math.round(hx + 1 + t * (8 - hx));
      img.set(x - 1, y, AV.k);
      img.set(x, y, AV.S);
      img.set(x + 1, y, y > 19 ? AV.s : AV.S);
      img.set(x + 2, y, AV.k);
    }
    // hand
    img.rect(hx, 9, 4, 4, AV.S);
    img.outlineRect(hx - 1, 8, 6, 6, AV.k);
    img.set(hx + 3, 12, AV.s);
    frames.push(img);
  }
  return frames;
}

// ---------------------------------------------------------------------------
/** 64×64 bust portrait ("HD pixel": soft light from upper-left, dithered shading). */
export function portrait(): Img {
  const img = new Img(64, 64);
  const C = AV as Record<string, string>;
  // hair back mass
  img.ellipse(32, 30, 20, 21, C.H);
  // shoulders + sweater
  img.ellipse(32, 66, 27, 16, C.T);
  for (let y = 52; y < 64; y++)
    for (let x = 4; x < 60; x++) if (img.hex(x, y) && x > 40 && dither(x, y, 0.5)) img.set(x, y, C.t);
  // cable stitch columns
  for (const cx of [22, 42])
    for (let y = 54; y < 64; y += 3) {
      img.set(cx, y, C.c);
      img.set(cx + 1, y + 1, C.c);
      img.set(cx, y + 2, C.c);
    }
  // bare shoulders (sleeveless)
  img.ellipse(8, 60, 6, 6, C.S);
  img.ellipse(56, 60, 6, 6, C.s);
  // neck + V
  img.rect(27, 44, 10, 10, C.S);
  img.rect(33, 44, 4, 10, C.s);
  img.poly(
    [
      [26, 52],
      [32, 60],
      [38, 52],
    ],
    C.S,
  );
  // lanyard
  img.line(26, 52, 30, 62, C.L);
  img.line(38, 52, 34, 62, C.L);
  // face
  img.ellipse(32, 31, 15, 16, C.S);
  img.poly(
    [
      [18, 34],
      [32, 47],
      [46, 34],
    ],
    C.S,
  );
  // soft shadow on the right side of the face (light from upper-left)
  for (let y = 18; y < 48; y++)
    for (let x = 36; x < 48; x++)
      if (img.hex(x, y) === C.S.toLowerCase() && dither(x, y, Math.min(1, (x - 36) / 10))) img.set(x, y, C.s);
  // blush
  img.rect(21, 37, 5, 2, C.r);
  img.rect(39, 37, 5, 2, C.r);
  // eyes (tall, gentle)
  for (const ex of [23, 37]) {
    img.rect(ex, 29, 5, 7, C.E);
    img.rect(ex, 33, 5, 3, "#5A4E8A");
    img.rect(ex + 1, 30, 2, 2, C.e);
    img.set(ex + 3, 34, C.e);
    img.hline(ex - 1, ex + 5, 28, C.k); // upper lash
  }
  // brows
  img.hline(22, 27, 25, C.H);
  img.hline(37, 42, 25, C.H);
  // nose + smile
  img.set(32, 37, C.s);
  img.hline(30, 34, 41, C.M);
  img.set(29, 40, C.M);
  img.set(35, 40, C.M);
  // bangs
  img.poly(
    [
      [15, 26],
      [18, 14],
      [32, 10],
      [46, 14],
      [49, 26],
      [44, 22],
      [41, 27],
      [36, 20],
      [32, 26],
      [28, 19],
      [23, 27],
      [20, 21],
    ],
    C.H,
  );
  img.line(22, 15, 26, 20, C.h);
  img.line(38, 14, 41, 19, C.h);
  // side hair framing face
  img.rect(15, 22, 4, 22, C.H);
  img.rect(45, 22, 4, 16, C.H);
  // braid over the viewer's right shoulder
  for (let k = 0; k < 6; k++) {
    const by = 36 + k * 4;
    img.ellipse(49 + (k % 2), by, 4, 2.6, C.H);
    img.hline(47 + (k % 2), 50 + (k % 2), by - 1, C.h);
  }
  img.rect(47, 60, 5, 2, C.P);
  // beanie: knit dome + ribbed cuff + pom
  img.ellipse(32, 15, 19, 12, C.W);
  img.rect(13, 15, 38, 1, C.W);
  for (let y = 4; y < 16; y++)
    for (let x = 13; x < 52; x++) {
      if (img.hex(x, y) !== C.W.toLowerCase()) continue;
      if (x % 5 === 0 && y % 2 === 0) img.set(x, y, C.w); // knit texture
      if (x > 38 && dither(x, y, 0.4)) img.set(x, y, C.w);
    }
  for (let x = 13; x < 52; x++) img.vline(x, 15, 20, x % 2 ? C.W : C.w);
  img.hline(13, 51, 20, mix(C.w, C.k, 0.3));
  img.circle(32, 3.5, 4.5, C.P);
  img.circle(30, 2.5, 1.5, "#FFD3E2");
  img.set(35, 6, C.p);
  img.set(34, 7, C.p);
  return img.outline(C.k);
}
