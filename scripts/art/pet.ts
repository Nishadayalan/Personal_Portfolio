/**
 * Nisha's pet: an original chibi kitsune (white fox spirit), front-facing.
 * V-shaped face tapering to a pointed chin with a black nose, tall pointed ears,
 * side cheek tufts, slanted eyes, six separately-outlined fluffy tails fanned out
 * on both sides with crimson tips.
 * Kitsune details: red inner ears, forehead mark, eye liner, cheek marks.
 * Frame 44×32, idle strip of 4 frames (tails sway, ear twitch, blink).
 */
import { Img, dither, strip } from "./lib/img";

const C = {
  out: "#3A2340",
  white: "#FFFFFF",
  shade: "#DCD6EE",
  deep: "#B9AED6",
  red: "#D9466F",
  redDark: "#A82D52",
  redHi: "#F07A9A",
  eye: "#2B1B33",
};

const FW = 44;
const FH = 32;
const CX = 22;
const W = C.white.toLowerCase();

/** draw a part on its own layer, outline it, then stack it on the frame (keeps parts distinct) */
function layer(dst: Img, draw: (g: Img) => void) {
  const g = new Img(FW, FH);
  draw(g);
  dst.blit(g.outline(C.out), 0, 0);
}

function plume(g: Img, bx: number, by: number, angle: number, len: number) {
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = bx + Math.cos(angle) * len * t;
    const y = by + Math.sin(angle) * len * t - Math.sin(t * Math.PI) * 2; // gentle upward curl
    const r = 1.3 + Math.sin(Math.min(1, t * 1.15) * Math.PI) * 2.3;
    g.circle(x, y, r, t > 0.7 ? C.red : C.white);
  }
  // shade the underside, highlight the tip
  for (let y = 0; y < FH; y++)
    for (let x = 0; x < FW; x++) if (g.hex(x, y) === W && !g.alpha(x, y + 2) && dither(x, y, 0.6)) g.set(x, y, C.shade);
  g.set(Math.round(bx + Math.cos(angle) * len * 0.86), Math.round(by + Math.sin(angle) * len * 0.86) - 2, C.redHi);
}

function frame(phase: number, blink: boolean, twitch: boolean): Img {
  const img = new Img(FW, FH);
  const sway = Math.sin(phase) * 0.09;

  // --- six tails fanned behind the body (outer → inner so inner ones overlap)
  for (const [a, len] of [
    [-2.95, 17],
    [-0.19, 17],
    [-2.5, 16],
    [-0.64, 16],
    [-2.05, 13],
    [-1.09, 13],
  ] as const)
    layer(img, (g) => plume(g, CX + (Math.cos(a) < 0 ? -2 : 2), 25, a + sway, len));

  // --- sitting body: chest + two front legs with paws
  layer(img, (g) => {
    g.ellipse(CX, 24, 5.5, 5.5, C.white);
    g.rect(CX - 4, 25, 3, 6, C.white);
    g.rect(CX + 1, 25, 3, 6, C.white);
    for (let y = 21; y < 31; y++)
      for (let x = CX + 1; x < CX + 7; x++) if (g.hex(x, y) === W && dither(x, y, 0.5)) g.set(x, y, C.shade);
    g.vline(CX, 27, 30, C.deep); // gap between the legs
    g.set(CX - 3, 30, C.deep);
    g.set(CX + 2, 30, C.deep);
  });

  // --- tall pointed ears with red inner (twitch = right ear tip tilts out)
  layer(img, (g) => {
    for (const dir of [-1, 1] as const) {
      const tip = dir === 1 && twitch ? 1 : 0;
      g.poly(
        [
          [CX + dir * 2, 8],
          [CX + dir * (7 + tip), 0],
          [CX + dir * 9, 9],
        ],
        C.white,
      );
      g.poly(
        [
          [CX + dir * 4, 7],
          [CX + dir * (7 + tip), 2.5],
          [CX + dir * 7.6, 7.5],
        ],
        C.red,
      );
    }
  });

  // --- V-shaped fox face: wide cheeks tapering to a pointed chin, with side tufts
  layer(img, (g) => {
    g.ellipse(CX, 10, 7.5, 4.5, C.white); // crown
    g.poly(
      [
        [CX - 8.5, 9],
        [CX + 8.5, 9],
        [CX + 10.5, 13.5],
        [CX + 2, 19.5],
        [CX - 2, 19.5],
        [CX - 10.5, 13.5],
      ],
      C.white,
    );
    g.poly(
      [
        [CX - 9, 12],
        [CX - 13, 16],
        [CX - 7, 15.5],
      ],
      C.white,
    );
    g.poly(
      [
        [CX + 9, 12],
        [CX + 13, 16],
        [CX + 7, 15.5],
      ],
      C.white,
    );
    for (let y = 9; y < 20; y++)
      for (let x = CX + 4; x < CX + 14; x++) if (g.hex(x, y) === W && dither(x, y, 0.45)) g.set(x, y, C.shade);
  });

  // --- face details (on top of the outlines)
  img.set(CX - 2, 14, C.deep); // snout bridge V
  img.set(CX - 1, 15, C.deep);
  img.set(CX + 2, 14, C.deep);
  img.set(CX + 1, 15, C.deep);
  img.rect(CX - 1, 17, 2, 2, C.eye); // black nose at the muzzle point
  for (const dir of [-1, 1] as const) {
    const ex = CX + dir * 4;
    if (blink) {
      img.hline(ex - 1, ex + 1, 13, C.eye);
    } else {
      img.set(ex - dir, 13, C.eye); // inner corner lower → slanted fox eye
      img.set(ex, 13, C.eye);
      img.set(ex, 12, C.white); // catch-light
      img.set(ex + dir, 12, C.eye); // outer corner higher
      img.set(ex + dir, 13, C.eye);
    }
    img.set(ex + dir * 2, 11, C.red); // upswept liner
    img.set(ex + dir * 3, 10, C.red);
    img.set(ex + dir * 3, 15, C.redHi); // cheek mark
  }
  img.set(CX, 7, C.red); // forehead mark (small diamond)
  img.set(CX - 1, 8, C.red);
  img.set(CX, 8, C.redDark);
  img.set(CX + 1, 8, C.red);
  img.set(CX, 9, C.red);
  return img;
}

/** 176×32 idle strip: 4 frames of 44×32 */
export function petIdle(): Img {
  return strip([
    frame(0, false, false),
    frame(Math.PI / 2, false, true),
    frame(Math.PI, false, false),
    frame(Math.PI * 1.5, true, false),
  ]);
}
