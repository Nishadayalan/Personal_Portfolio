/**
 * Tiny indexed-colour-ish raster for programmatic pixel art.
 * All coordinates are integer pixels; no anti-aliasing ever.
 */
import { PNG } from "pngjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export type RGBA = [number, number, number, number];
export type Color = string | null; // "#rrggbb" | "#rrggbbaa" | null (transparent)

const cache = new Map<string, RGBA>();
export function rgba(c: string): RGBA {
  let v = cache.get(c);
  if (!v) {
    const n = c.replace("#", "");
    v = [
      parseInt(n.slice(0, 2), 16),
      parseInt(n.slice(2, 4), 16),
      parseInt(n.slice(4, 6), 16),
      n.length >= 8 ? parseInt(n.slice(6, 8), 16) : 255,
    ];
    cache.set(c, v);
  }
  return v;
}

export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = rgba(a);
  const [r2, g2, b2] = rgba(b);
  const f = (x: number, y: number) =>
    Math.round(x + (y - x) * t)
      .toString(16)
      .padStart(2, "0");
  return `#${f(r1, r2)}${f(g1, g2)}${f(b1, b2)}`;
}

/** 4x4 Bayer matrix, values 0..15 */
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
/** true if pixel (x,y) should take colour B at blend level t (0..1). */
export function dither(x: number, y: number, t: number): boolean {
  return BAYER[y & 3][x & 3] < Math.round(t * 16);
}

/** Deterministic PRNG so art is reproducible across runs. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

export class Img {
  readonly data: Uint8Array;
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.data = new Uint8Array(w * h * 4);
  }

  set(x: number, y: number, c: Color) {
    if (c === null) return;
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const [r, g, b, a] = rgba(c);
    const i = (y * this.w + x) * 4;
    if (a === 255) {
      this.data[i] = r;
      this.data[i + 1] = g;
      this.data[i + 2] = b;
      this.data[i + 3] = 255;
    } else {
      // source-over
      const sa = a / 255;
      const da = this.data[i + 3] / 255;
      const oa = sa + da * (1 - sa);
      for (let k = 0; k < 3; k++)
        this.data[i + k] = Math.round(([r, g, b][k] * sa + this.data[i + k] * da * (1 - sa)) / (oa || 1));
      this.data[i + 3] = Math.round(oa * 255);
    }
  }
  /** wraps horizontally, for tileable layers */
  setWrap(x: number, y: number, c: Color) {
    this.set(((Math.round(x) % this.w) + this.w) % this.w, y, c);
  }
  put(x: number, y: number, c: Color, wrap = false) {
    if (wrap) this.setWrap(x, y, c);
    else this.set(x, y, c);
  }
  clear(x: number, y: number) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.data.fill(0, (y * this.w + x) * 4, (y * this.w + x) * 4 + 4);
  }
  alpha(x: number, y: number) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    return this.data[(y * this.w + x) * 4 + 3];
  }
  hex(x: number, y: number): string | null {
    if (!this.alpha(x, y)) return null;
    const i = (y * this.w + x) * 4;
    return "#" + [0, 1, 2].map((k) => this.data[i + k].toString(16).padStart(2, "0")).join("");
  }

  rect(x: number, y: number, w: number, h: number, c: Color, wrap = false) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.put(i, j, c, wrap);
  }
  /** rectangle filled with an ordered dither between a and b at level t */
  ditherRect(x: number, y: number, w: number, h: number, a: Color, b: Color, t: number, wrap = false) {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) {
        const c = dither(i, j, t) ? b : a;
        this.put(i, j, c, wrap);
      }
  }
  outlineRect(x: number, y: number, w: number, h: number, c: Color) {
    this.rect(x, y, w, 1, c);
    this.rect(x, y + h - 1, w, 1, c);
    this.rect(x, y, 1, h, c);
    this.rect(x + w - 1, y, 1, h, c);
  }
  hline(x0: number, x1: number, y: number, c: Color, wrap = false) {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) this.put(x, y, c, wrap);
  }
  vline(x: number, y0: number, y1: number, c: Color) {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) this.set(x, y, c);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: Color, wrap = false) {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.put(x0, y0, c, wrap);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }
  /** filled ellipse centred on (cx,cy) with radii rx, ry (pixel-centre test) */
  ellipse(cx: number, cy: number, rx: number, ry: number, c: Color, wrap = false) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.put(x, y, c, wrap);
      }
  }
  ellipseOutline(cx: number, cy: number, rx: number, ry: number, c: Color) {
    const inside = (x: number, y: number) => {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      return dx * dx + dy * dy <= 1;
    };
    for (let y = Math.floor(cy - ry) - 1; y <= Math.ceil(cy + ry) + 1; y++)
      for (let x = Math.floor(cx - rx) - 1; x <= Math.ceil(cx + rx) + 1; x++)
        if (inside(x, y) && (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)))
          this.set(x, y, c);
  }
  circle(cx: number, cy: number, r: number, c: Color, wrap = false) {
    this.ellipse(cx, cy, r, r, c, wrap);
  }
  /** fill polygon (even-odd, pixel centres) */
  poly(pts: [number, number][], c: Color) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[(i + 1) % pts.length];
        const yc = y + 0.5;
        if ((y0 <= yc && y1 > yc) || (y1 <= yc && y0 > yc)) xs.push(x0 + ((yc - y0) / (y1 - y0)) * (x1 - x0));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) this.set(x, y, c);
    }
  }

  /** copy `src` onto this image at (x,y). Transparent source pixels are skipped. */
  blit(src: Img, x: number, y: number, opts: { flipX?: boolean; wrap?: boolean; tint?: (hex: string) => string } = {}) {
    for (let j = 0; j < src.h; j++)
      for (let i = 0; i < src.w; i++) {
        const sx = opts.flipX ? src.w - 1 - i : i;
        const si = (j * src.w + sx) * 4;
        const a = src.data[si + 3];
        if (!a) continue;
        let c =
          "#" +
          [0, 1, 2].map((k) => src.data[si + k].toString(16).padStart(2, "0")).join("") +
          (a < 255 ? a.toString(16).padStart(2, "0") : "");
        if (opts.tint) c = opts.tint(c);
        this.put(x + i, y + j, c, opts.wrap);
      }
  }

  /** add a 1px outline of colour c around all opaque pixels (outside only). */
  outline(c: string): Img {
    const out = new Img(this.w, this.h);
    out.data.set(this.data);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (
          !this.alpha(x, y) &&
          (this.alpha(x - 1, y) || this.alpha(x + 1, y) || this.alpha(x, y - 1) || this.alpha(x, y + 1))
        )
          out.set(x, y, c);
    return out;
  }

  scaled(n: number): Img {
    const out = new Img(this.w * n, this.h * n);
    for (let y = 0; y < out.h; y++)
      for (let x = 0; x < out.w; x++) {
        const si = (Math.floor(y / n) * this.w + Math.floor(x / n)) * 4;
        out.data.set(this.data.subarray(si, si + 4), (y * out.w + x) * 4);
      }
    return out;
  }

  crop(x: number, y: number, w: number, h: number): Img {
    const out = new Img(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (x + i < 0 || y + j < 0 || x + i >= this.w || y + j >= this.h) continue;
        const si = ((y + j) * this.w + x + i) * 4;
        out.data.set(this.data.subarray(si, si + 4), (j * w + i) * 4);
      }
    return out;
  }

  toPNG(): Buffer {
    const png = new PNG({ width: this.w, height: this.h });
    png.data = Buffer.from(this.data);
    return PNG.sync.write(png, { colorType: 6 });
  }
  save(path: string) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, this.toPNG());
  }
}

/** Build an image from an ASCII map + char→colour legend ('.' / ' ' = transparent). */
export function ascii(rows: string[], legend: Record<string, Color>): Img {
  const w = Math.max(...rows.map((r) => r.length));
  const img = new Img(w, rows.length);
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === "." || ch === " ") return;
      const c = legend[ch];
      if (c === undefined) throw new Error(`ascii: no colour for '${ch}' (row ${y}: "${row}")`);
      img.set(x, y, c);
    }),
  );
  return img;
}

/** Mirror helper: each row is the LEFT half; the right half is its reverse. */
export function mirrorRows(left: string[]): string[] {
  return left.map((r) => r + [...r].reverse().join(""));
}

/** Stack frames horizontally into a strip. */
export function strip(frames: Img[]): Img {
  const w = frames[0].w;
  const h = frames[0].h;
  const out = new Img(w * frames.length, h);
  frames.forEach((f, i) => out.blit(f, i * w, 0));
  return out;
}
