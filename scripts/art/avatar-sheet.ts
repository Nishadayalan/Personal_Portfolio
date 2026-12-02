/**
 * Full field sprite sheet for the Explore-mode avatar (Phase 2).
 * Frame 32×48, pivot at the feet (16, 46).
 * Rows: down, left, right, up, extra.  Columns per direction row:
 *   idle 0-3 | walk 0-5 | interact 0-2
 * Extra row: wave 0-3 (front) | look 0-3 (front, glances left/right after idle)
 * Output: sprites/avatar.png + sprites/avatar.json (TexturePacker JSON-hash + animations).
 */
import { Img, ascii, dither, type Color } from "./lib/img";
import { AV, baseRows, plainRows, waveFrames } from "./avatar";

export const FW = 32;
export const FH = 48;
export const DIRS = ["down", "left", "right", "up"] as const;
export type Dir = (typeof DIRS)[number];

const K = AV.k as string;

// ---------------------------------------------------------------------------
// helpers on ASCII rows
const blank = () => ".".repeat(FW);

/** shift rows [from..to] down by dy (bob), keeping everything below `to` planted */
function bob(rows: string[], dy: number, to = 35): string[] {
  if (!dy) return rows;
  const out = [...rows];
  for (let y = to; y >= 0; y--) out[y + dy] = rows[y];
  for (let y = 0; y < dy; y++) out[y] = blank();
  return out;
}

function eraseRows(rows: string[], y0: number, y1: number, x0 = 0, x1 = FW - 1): string[] {
  return rows.map((r, y) => (y < y0 || y > y1 ? r : r.slice(0, x0) + ".".repeat(x1 - x0 + 1) + r.slice(x1 + 1)));
}

/** front/back legs: two legs with independent lift (0..2) */
function drawFrontLegs(img: Img, liftL: number, liftR: number, back = false) {
  for (const [x0, lift] of [
    [10, liftL],
    [18, liftR],
  ] as const) {
    const top = 36;
    const foot = 45 - lift;
    // leg (skin) + sock + shoe, 4 px wide incl. outline
    for (let y = top; y <= foot; y++) {
      img.set(x0, y, K);
      img.set(x0 + 3, y, K);
      const isShoe = y >= foot - 2;
      const isSock = !isShoe && y >= foot - 5;
      img.set(x0 + 1, y, isShoe ? (y === foot - 2 ? AV.B : AV.b) : isSock ? AV.o : AV.S);
      img.set(x0 + 2, y, isShoe ? AV.b : isSock ? AV.o : back ? AV.S : AV.s);
    }
    img.hline(x0, x0 + 3, foot, K);
    if (!back) img.set(x0 - 1, foot - 1, K); // toe cap pokes out front-ish
  }
}

function frameFromRows(rows: string[]): Img {
  return ascii(rows, AV);
}

// ---------------------------------------------------------------------------
// FRONT (down)
const FRONT_WALK: [number, number, number][] = [
  // [bob, liftL, liftR]
  [0, 0, 2],
  [1, 0, 1],
  [0, 0, 0],
  [0, 2, 0],
  [1, 1, 0],
  [0, 0, 0],
];

function frontBase(): string[] {
  return baseRows();
}

function frontIdle(): Img[] {
  const b = frontBase();
  const blinkRows = b.map((r, y) => (y === 14 || y === 15 ? r.replace(/[Ee]/g, y === 15 ? "k" : "S") : r));
  return [frameFromRows(b), frameFromRows(bob(b, 1, 20)), frameFromRows(b), frameFromRows(blinkRows)];
}

function frontWalk(): Img[] {
  return FRONT_WALK.map(([dy, l, r], i) => {
    const rows = bob(eraseRows(frontBase(), 36, 47), dy);
    const img = frameFromRows(rows);
    drawFrontLegs(img, l, r);
    // arm swing: hands nudge opposite to the lifted leg
    const swing = i < 3 ? 1 : -1;
    img.set(7, 32 + dy + (swing > 0 ? 1 : 0), AV.s);
    img.set(24, 32 + dy + (swing < 0 ? 1 : 0), AV.s);
    return img;
  });
}

function frontInteract(): Img[] {
  const b = frontBase();
  const crouch = frameFromRows(bob(b, 1, 35)); // anticipation
  const reach = waveFrames()[1]; // arm up, reaching
  return [crouch, reach, reach];
}

/** look-around: eyes glance left, centre, right, centre */
function frontLook(): Img[] {
  const b = frontBase();
  const glance = (dx: number) =>
    b.map((r, y) => {
      if (y !== 14 && y !== 15) return r;
      const chars = [...r];
      // move each eye's pupil pixels by dx within the eye sockets (cols 10-11, 20-21)
      for (const ex of [10, 20]) {
        const pair = [chars[ex], chars[ex + 1]];
        if (dx < 0) {
          chars[ex] = pair[0] === "S" ? "S" : "E";
          chars[ex + 1] = "S";
        } else if (dx > 0) {
          chars[ex] = "S";
          chars[ex + 1] = "E";
        }
      }
      return chars.join("");
    });
  return [frameFromRows(glance(-1)), frameFromRows(b), frameFromRows(glance(1)), frameFromRows(b)];
}

// ---------------------------------------------------------------------------
// BACK (up): face → hair, no lanyard; braid seen over the viewer's left shoulder
function backBase(): string[] {
  let rows = plainRows().map((r, y) => {
    if (y >= 11 && y <= 19) return r.replace(/[SsEerM]/g, (c) => (c === "s" ? "h" : "H"));
    if (y === 20) return r.replace(/s/g, "H");
    return r;
  });
  // hair parting line + braid down the back-left
  rows = rows.map((r, y) => {
    const c = [...r];
    if (y >= 12 && y <= 18) c[15] = "h";
    if (y >= 18 && y <= 28) {
      c[11] = "k";
      c[12] = y % 2 ? "H" : "h";
      c[13] = y % 2 ? "h" : "H";
      c[14] = "k";
    }
    if (y === 26) {
      c[12] = "P";
      c[13] = "P";
    }
    if (y === 29) {
      c[12] = "k";
      c[13] = "k";
    }
    return c.join("");
  });
  return rows;
}

function backIdle(): Img[] {
  const b = backBase();
  return [frameFromRows(b), frameFromRows(bob(b, 1, 20)), frameFromRows(b), frameFromRows(b)];
}

function backWalk(): Img[] {
  return FRONT_WALK.map(([dy, l, r]) => {
    const img = frameFromRows(bob(eraseRows(backBase(), 36, 47), dy));
    drawFrontLegs(img, l, r, true);
    return img;
  });
}

function backInteract(): Img[] {
  const b = backBase();
  const crouch = frameFromRows(bob(b, 1, 35));
  const reach = frameFromRows(b);
  // both hands raised a little towards the thing in front
  for (const x of [6, 24]) {
    reach.rect(x, 18, 3, 4, AV.S);
    reach.outlineRect(x - 1, 17, 5, 6, K);
  }
  return [crouch, reach, reach];
}

// ---------------------------------------------------------------------------
// SIDE (right). Built from primitives, then outlined.
interface SidePose {
  bob: number; // 0/1
  near: number; // near-leg x offset (forward +)
  far: number; // far-leg x offset
  liftNear: number;
  liftFar: number;
  arm: number; // near-arm swing (forward +)
  blink?: boolean;
  reach?: boolean;
}

function side(p: SidePose): Img {
  const g = new Img(FW, FH);
  const by = p.bob;
  const C = AV as Record<string, string>;

  // far leg (shaded), then near leg
  const leg = (x: number, lift: number, shade: boolean) => {
    const foot = 45 - lift;
    g.rect(x, 36, 3, foot - 36 - 2, shade ? C.s : C.S);
    g.rect(x, foot - 5, 3, 3, C.o);
    g.rect(x, foot - 2, 5, 3, shade ? C.b : C.B); // shoe points forward (right)
    g.rect(x + 1, foot - 2, 4, 2, C.b);
  };
  leg(14 + p.far, p.liftFar, true);

  // braid behind the back
  for (let y = 18 + by; y <= 29 + by; y++) {
    g.set(10, y, y % 2 ? C.H : C.h);
    g.set(11, y, y % 2 ? C.h : C.H);
  }
  g.rect(10, 27 + by, 2, 1, C.P);

  // sweater (torso)
  g.rect(12, 21 + by, 9, 10, C.T);
  g.rect(12, 21 + by, 2, 10, C.t);
  for (let y = 22 + by; y < 30 + by; y += 2) g.set(18, y, C.c);
  // skirt flares toward the back
  g.poly(
    [
      [12, 30 + by],
      [21, 30 + by],
      [22, 36 + by],
      [10, 36 + by],
    ],
    C.K,
  );
  for (let x = 12; x < 22; x += 3) g.vline(x, 32 + by, 35 + by, C.q);
  g.hline(10, 22, 35 + by, C.Q);

  leg(15 + p.near, p.liftNear, false);

  // neck + head
  g.rect(15, 18 + by, 3, 4, C.S);
  g.ellipse(15, 13.5 + by, 7, 6.5, C.H); // hair mass
  g.ellipse(18, 14.5 + by, 4.6, 5, C.S); // face, forward
  g.rect(22, 14 + by, 1, 2, C.S); // nose tip
  g.poly(
    [
      [12, 9 + by],
      [22, 9 + by],
      [22, 12 + by],
      [19, 11 + by],
      [17, 13 + by],
      [14, 12 + by],
    ],
    C.H,
  ); // fringe
  g.set(13, 12 + by, C.h);
  // eye, blush, mouth
  if (p.blink) g.hline(19, 20, 15 + by, C.E);
  else {
    g.rect(19, 14 + by, 2, 2, C.E);
    g.set(19, 14 + by, C.e);
    g.hline(19, 21, 13 + by, C.k);
  }
  g.set(19, 17 + by, C.r);
  g.set(21, 18 + by, C.M);

  // lanyard + badge on the chest (front side)
  g.vline(20, 21 + by, 25 + by, C.L);
  g.rect(19, 25 + by, 3, 3, C.d);
  g.hline(19, 21, 25 + by, C.D);

  // beanie: dome + ribbed cuff + pom
  g.ellipse(15, 8 + by, 8, 5, C.W);
  g.rect(7, 8 + by, 17, 1, C.W);
  for (let x = 7; x <= 23; x++) {
    g.set(x, 9 + by, x % 2 ? C.W : C.w);
    g.set(x, 10 + by, C.w);
  }
  for (let x = 9; x < 22; x += 4) g.set(x, 6 + by, C.w);
  g.circle(14, 2.5 + by, 2.6, C.P);
  g.set(13, 1 + by, "#FFD3E2");

  // near arm (swings), or reaching forward
  if (p.reach) {
    g.rect(16, 22 + by, 8, 3, C.S);
    g.rect(24, 21 + by, 3, 4, C.S);
  } else {
    const ax = 15 + p.arm;
    g.rect(ax, 22 + by, 3, 8, C.S);
    g.rect(ax + 2, 22 + by, 1, 8, C.s);
    g.rect(ax, 30 + by, 3, 2, C.S);
  }

  const out = g.outline(K);
  // soft ground contact shade under shoes
  for (let x = 12; x < 22; x++) if (dither(x, 47, 0.5) && !out.alpha(x, 47)) out.set(x, 47, "#00000030");
  return out;
}

const SIDE_WALK: SidePose[] = [
  { bob: 0, near: 2, far: -2, liftNear: 0, liftFar: 0, arm: -2 },
  { bob: 1, near: 1, far: -1, liftNear: 0, liftFar: 1, arm: -1 },
  { bob: 0, near: 0, far: 0, liftNear: 0, liftFar: 2, arm: 0 },
  { bob: 0, near: -2, far: 2, liftNear: 0, liftFar: 0, arm: 2 },
  { bob: 1, near: -1, far: 1, liftNear: 1, liftFar: 0, arm: 1 },
  { bob: 0, near: 0, far: 0, liftNear: 2, liftFar: 0, arm: 0 },
];
const SIDE_STAND: SidePose = { bob: 0, near: 0, far: -1, liftNear: 0, liftFar: 0, arm: 0 };

function sideIdle(): Img[] {
  return [side(SIDE_STAND), side({ ...SIDE_STAND, bob: 1 }), side(SIDE_STAND), side({ ...SIDE_STAND, blink: true })];
}
function sideWalk(): Img[] {
  return SIDE_WALK.map(side);
}
function sideInteract(): Img[] {
  return [side({ ...SIDE_STAND, bob: 1 }), side({ ...SIDE_STAND, reach: true }), side({ ...SIDE_STAND, reach: true })];
}

function flip(img: Img): Img {
  const out = new Img(img.w, img.h);
  out.blit(img, 0, 0, { flipX: true });
  return out;
}

// ---------------------------------------------------------------------------
export interface SheetResult {
  png: Img;
  json: object;
}

export function avatarSheet(): SheetResult {
  const rows: Record<Dir | "extra", { anim: string; frames: Img[] }[]> = {
    down: [
      { anim: "idle_down", frames: frontIdle() },
      { anim: "walk_down", frames: frontWalk() },
      { anim: "interact_down", frames: frontInteract() },
    ],
    right: [
      { anim: "idle_right", frames: sideIdle() },
      { anim: "walk_right", frames: sideWalk() },
      { anim: "interact_right", frames: sideInteract() },
    ],
    left: [
      { anim: "idle_left", frames: sideIdle().map(flip) },
      { anim: "walk_left", frames: sideWalk().map(flip) },
      { anim: "interact_left", frames: sideInteract().map(flip) },
    ],
    up: [
      { anim: "idle_up", frames: backIdle() },
      { anim: "walk_up", frames: backWalk() },
      { anim: "interact_up", frames: backInteract() },
    ],
    extra: [
      { anim: "wave", frames: waveFrames() },
      { anim: "look", frames: frontLook() },
    ],
  };
  const order: (Dir | "extra")[] = ["down", "left", "right", "up", "extra"];
  const cols = 13;
  const png = new Img(cols * FW, order.length * FH);
  const frames: Record<string, unknown> = {};
  const animations: Record<string, string[]> = {};
  order.forEach((row, r) => {
    let c = 0;
    for (const { anim, frames: imgs } of rows[row]) {
      animations[anim] = [];
      imgs.forEach((img, i) => {
        const name = `${anim}_${i}`;
        png.blit(img, c * FW, r * FH);
        frames[name] = {
          frame: { x: c * FW, y: r * FH, w: FW, h: FH },
          rotated: false,
          trimmed: false,
          spriteSourceSize: { x: 0, y: 0, w: FW, h: FH },
          sourceSize: { w: FW, h: FH },
          anchor: { x: 0.5, y: 46 / FH },
        };
        animations[anim].push(name);
        c++;
      });
    }
  });
  const json = {
    frames,
    animations,
    meta: {
      app: "nisha-portfolio scripts/art",
      image: "avatar.png",
      format: "RGBA8888",
      size: { w: png.w, h: png.h },
      scale: "1",
    },
  };
  return { png, json };
}

/** 8×8 dust puff, 4 frames (32×8) */
export function dustStrip(): Img {
  const img = new Img(32, 8);
  const c: Color = "#E8E0D4";
  const cs: Color = "#B8AE9F";
  const r = [1.5, 2.5, 3.2, 3.5];
  r.forEach((rad, i) => {
    const cx = i * 8 + 4;
    img.circle(cx - 1, 5, rad * 0.7, cs);
    img.circle(cx, 4, rad * 0.8, i === 3 ? cs : c);
    if (i >= 2)
      for (let k = 0; k < 6; k++) if (dither(cx + k - 3, 3 + (k % 3), 0.5)) img.clear(cx + k - 3, 3 + (k % 3));
  });
  return img;
}
