/**
 * Shrine-lake scene set (Journey + Achievements banners, later the game's shrine zone).
 * Mood: one great vermilion torii on a stone path, bamboo, a sakura tree, a lake with a
 * red arched bridge, misty layered mountains and a distant pagoda. Same layer contract
 * as the street set so SceneBanner can swap it in:
 *   shrine-far    960×160  misty mountain ranges + pagoda + mist bands
 *   shrine-mid    480×150  far shore, lake + reflections, arched bridge, sakura tree, bamboo, stone lantern
 *   shrine-ground 480×28   grass verge + stone-slab sandō path
 *   torii-gate    136×128  front-facing ō-torii (prop)
 */
import { Img, dither, mix, rng } from "./lib/img";
import type { Pal, Theme } from "./palettes";
import { FAR_W, LAYER_W } from "./backgrounds";

const wd = (a: number, b: number, w: number) => {
  const d = Math.abs(a - b) % w;
  return Math.min(d, w - d);
};

const water = (p: Pal, t: Theme) =>
  t === "day"
    ? { deep: "#6FB4D6", mid: "#8ED6F5", hi: "#D0ECF2" }
    : t === "evening"
      ? { deep: "#5A3F66", mid: "#B5545E", hi: "#F6A467" }
      : { deep: "#0C0D24", mid: "#1B2242", hi: "#494D81" };

// ---------------------------------------------------------------------------
export function shrineFar(p: Pal, t: Theme): Img {
  const W = FAR_W;
  const H = 160;
  const img = new Img(W, H);
  const ranges = [
    {
      haze: 0.55,
      base: H - 18,
      peaks: [
        { x: 120, h: 96, s: 0.9 },
        { x: 470, h: 138, s: 1.05 }, // the great peak
        { x: 760, h: 104, s: 0.85 },
      ],
    },
    {
      haze: 0.3,
      base: H - 6,
      peaks: [
        { x: 40, h: 62, s: 0.55 },
        { x: 300, h: 74, s: 0.6 },
        { x: 640, h: 58, s: 0.5 },
        { x: 860, h: 70, s: 0.6 },
      ],
    },
  ];
  for (const rg of ranges) {
    const c = mix(p.mountain, p.haze, rg.haze);
    const cSh = mix(mix(p.mountain, p.farShade, 0.5), p.haze, rg.haze);
    const cRim = mix(p.mountainRim, p.haze, rg.haze * 0.6);
    const mh = (x: number) => Math.max(...rg.peaks.map((pk) => pk.h - wd(x, pk.x, W) * pk.s));
    for (let x = 0; x < W; x++) {
      const top = rg.base - Math.round(mh(x));
      const leftLit = mh(x - 1) < mh(x);
      for (let y = Math.max(0, top); y < H; y++) {
        let col = leftLit ? c : dither(x, y, 0.5) ? cSh : c;
        if (y - top < 2 && leftLit) col = cRim;
        const great = rg.peaks.find((pk) => pk.h > 120 && wd(x, pk.x, W) < 30);
        if (great && y < rg.base - great.h + 18 + ((x * 5) % 4)) col = mix(p.snow, p.haze, rg.haze * 0.5);
        img.set(x, y, col);
      }
    }
  }
  // distant pagoda on the near ridge
  pagoda(img, mix(p.farShade, p.haze, 0.2), 650, H - 6 - 52);
  // mist bands (dithered, drifting look)
  const mist = mix(p.haze, "#FFFFFF", t === "day" ? 0.45 : t === "evening" ? 0.15 : 0.05);
  for (const [y0, hgt, dens] of [
    [H - 46, 8, 0.35],
    [H - 24, 10, 0.5],
    [H - 10, 10, 0.65],
  ] as const)
    for (let y = y0; y < y0 + hgt; y++)
      for (let x = 0; x < W; x++) {
        const wave = Math.sin(x * 0.02 + y0) * 0.25;
        if (img.alpha(x, y) && dither(x, y, Math.max(0, dens + wave - Math.abs(y - y0 - hgt / 2) / hgt)))
          img.set(x, y, mist);
      }
  return img;
}

function pagoda(img: Img, c: string, cx: number, baseY: number) {
  let y = baseY;
  for (let tier = 0; tier < 5; tier++) {
    const w = 26 - tier * 4;
    img.rect(cx - Math.floor(w / 2) + 3, y - 7, w - 6, 7, c);
    img.rect(cx - Math.floor(w / 2), y - 9, w, 2, c);
    img.set(cx - Math.floor(w / 2) - 1, y - 10, c);
    img.set(cx + Math.ceil(w / 2), y - 10, c);
    y -= 10;
  }
  img.vline(cx, y - 12, y, c);
}

// ---------------------------------------------------------------------------
export function shrineMid(p: Pal, t: Theme): Img {
  const W = LAYER_W;
  const H = 150;
  const img = new Img(W, H);
  const r = rng(t === "day" ? 61 : t === "evening" ? 63 : 67);
  const wc = water(p, t);
  const LAKE = 104; // lake surface starts here

  // far shore: low rounded bushes + tiny shrine roofs
  for (let x = 0; x < W; x++) {
    const h = 5 + Math.round((Math.sin(x * 0.11) + Math.sin(x * 0.037) * 1.3 + 2.3) * 2.2);
    for (let y = LAKE - h; y < LAKE; y++) img.set(x, y, mix(dither(x, y, 0.3) ? p.leaf : p.leafDark, p.haze, 0.35));
  }

  // lake with banded sky reflection + ripples
  for (let y = LAKE; y < H; y++) {
    const t01 = (y - LAKE) / (H - LAKE);
    for (let x = 0; x < W; x++) {
      const c = t01 < 0.15 ? wc.hi : dither(x, y, t01) ? wc.deep : wc.mid;
      img.set(x, y, c);
    }
  }
  for (let k = 0; k < 70; k++) {
    const x = Math.floor(r() * W);
    const y = LAKE + 3 + Math.floor(r() * (H - LAKE - 6));
    const len = 3 + Math.floor(r() * 10);
    img.hline(x, x + len, y, mix(wc.hi, "#FFFFFF", t === "night" ? 0 : 0.3), true);
  }
  // shore lip
  img.hline(0, W - 1, LAKE, mix(wc.hi, "#FFFFFF", 0.4));

  // arched taiko bridge (and its reflection)
  bridge(img, p, t, 300, LAKE + 8, 120);

  // sakura tree on the near bank
  sakura(img, p, t, 196, H, r);

  // bamboo grove at the left edge
  bamboo(img, p, t, 6, 44, H, r);

  // stone lantern beside the bamboo
  toro(img, p, t, 60, H);
  return img;
}

function bridge(img: Img, p: Pal, t: Theme, x0: number, deckY: number, span: number) {
  const red = p.vermilion;
  const sh = p.vermilionShade;
  const hi = p.vermilionHi;
  const arc = (x: number) => Math.round(Math.sin(((x - x0) / span) * Math.PI) * 14);
  const reflect = (x: number, y: number, c: string) => {
    const ry = deckY + (deckY - y) + 4;
    if (ry < img.h && img.alpha(x, ry) && dither(x, ry, 0.5)) img.set(x, ry, mix(c, img.hex(x, ry)!, 0.55));
  };
  for (let x = x0; x <= x0 + span; x++) {
    const top = deckY - arc(x);
    // deck
    for (let y = top; y < top + 4; y++) {
      const c = y === top ? hi : y === top + 3 ? sh : red;
      img.set(x, y, c);
      reflect(x, y, c);
    }
    // handrail
    img.set(x, top - 7, red);
    reflect(x, top - 7, red);
    // under-arch shadow / piers
    if ((x - x0) % 30 === 0) {
      for (let y = top + 4; y < deckY + 6; y++) {
        img.set(x, y, sh);
        img.set(x + 1, y, sh);
        reflect(x, y, sh);
      }
    }
    // rail posts with giboshi caps
    if ((x - x0) % 12 === 0) {
      for (let y = top - 9; y < top; y++) {
        img.set(x, y, red);
        reflect(x, y, red);
      }
      img.set(x, top - 10, t === "night" ? "#8A8FC0" : "#E8C33A");
    }
  }
}

function sakura(img: Img, p: Pal, t: Theme, cx: number, groundY: number, r: () => number) {
  // trunk + branches
  for (let y = groundY - 52; y < groundY; y++) {
    const lean = Math.round((groundY - y) * 0.12);
    const w = y > groundY - 8 ? 7 : 5;
    for (let x = 0; x < w; x++) img.set(cx + lean + x - 2, y, x < 2 ? mix(p.trunk, p.woodHi, 0.4) : p.trunk);
  }
  img.line(cx + 6, groundY - 46, cx + 30, groundY - 70, p.trunk);
  img.line(cx + 6, groundY - 45, cx + 30, groundY - 69, p.trunk);
  img.line(cx + 4, groundY - 40, cx - 22, groundY - 62, p.trunk);
  img.line(cx + 4, groundY - 39, cx - 22, groundY - 61, p.trunk);
  // canopy blobs: shade first, then body, then highlights (light from upper-left)
  const blobs: [number, number, number][] = [
    [cx + 8, groundY - 78, 22],
    [cx - 18, groundY - 66, 16],
    [cx + 32, groundY - 68, 17],
    [cx + 6, groundY - 60, 18],
    [cx - 4, groundY - 88, 14],
    [cx + 24, groundY - 90, 13],
  ];
  for (const [x, y, rad] of blobs) img.ellipse(x + 2, y + 3, rad, rad * 0.7, p.sakuraShade);
  for (const [x, y, rad] of blobs) img.ellipse(x, y, rad * 0.92, rad * 0.62, p.sakura);
  // light catches the upper-left rims of each puff; scattered blossom clusters give texture
  const isPink = (x: number, y: number) => {
    const h = img.hex(x, y);
    return h === p.sakura.toLowerCase() || h === p.sakuraShade.toLowerCase();
  };
  const pts: [number, number][] = [];
  for (let yy = groundY - 110; yy < groundY - 40; yy++)
    for (let xx = cx - 45; xx < cx + 55; xx++)
      if (img.hex(xx, yy) === p.sakura.toLowerCase() && (!isPink(xx, yy - 2) || !isPink(xx - 2, yy - 1)))
        pts.push([xx, yy]);
  for (const [xx, yy] of pts) img.set(xx, yy, p.sakuraHi);
  for (let k = 0; k < 60; k++) {
    const xx = cx - 35 + Math.floor(r() * 85);
    const yy = groundY - 104 + Math.floor(r() * 56);
    if (img.hex(xx, yy) !== p.sakura.toLowerCase()) continue;
    const c = r() > 0.5 ? p.sakuraHi : p.sakuraShade;
    img.set(xx, yy, c);
    img.set(xx + 1, yy, c);
    img.set(xx, yy + 1, c);
  }
  // fallen petals on the water / grass
  for (let k = 0; k < 24; k++) img.set(cx - 40 + Math.floor(r() * 110), groundY - 1 - Math.floor(r() * 40), p.sakuraHi);
}

function bamboo(img: Img, p: Pal, t: Theme, x0: number, w: number, groundY: number, r: () => number) {
  const stalk = t === "night" ? "#2E5450" : t === "evening" ? "#7A8A50" : "#7FB860";
  const stalkSh = mix(stalk, "#000000", 0.3);
  const stalkHi = mix(stalk, "#FFFFFF", 0.3);
  for (let x = x0; x < x0 + w; x += 7) {
    const sx = x + Math.floor(r() * 3);
    const top = Math.floor(r() * 12);
    for (let y = top; y < groundY; y++) {
      img.set(sx, y, stalkHi);
      img.set(sx + 1, y, stalk);
      img.set(sx + 2, y, stalk);
      img.set(sx + 3, y, stalkSh);
      if ((y + sx) % 16 === 0) img.hline(sx - 1, sx + 4, y, stalkSh); // node rings
    }
  }
  // leaf sprays near the top
  for (let k = 0; k < 40; k++) {
    const lx = x0 - 6 + Math.floor(r() * (w + 12));
    const ly = Math.floor(r() * 70);
    const c = r() > 0.5 ? p.leaf : r() > 0.5 ? p.leafHi : p.leafDark;
    img.line(lx, ly, lx + 5, ly + 2, c);
    img.line(lx, ly + 1, lx + 4, ly + 3, c);
  }
}

export function toro(img: Img, p: Pal, t: Theme, x: number, ground: number) {
  const stone = t === "night" ? "#4A4E72" : t === "evening" ? "#7A6A78" : "#A7A39A";
  const sh = mix(stone, "#000000", 0.3);
  const hi = mix(stone, "#FFFFFF", 0.25);
  const lit = t !== "day";
  img.rect(x, ground - 4, 16, 4, sh);
  img.rect(x + 5, ground - 18, 6, 14, stone);
  img.vline(x + 5, ground - 18, ground - 5, hi);
  img.rect(x + 2, ground - 21, 12, 3, stone);
  img.rect(x + 3, ground - 30, 10, 9, stone);
  img.rect(x + 5, ground - 28, 6, 5, lit ? p.lanternHi : sh);
  img.rect(x, ground - 33, 16, 3, stone);
  img.hline(x, x + 15, ground - 33, hi);
  img.rect(x + 6, ground - 36, 4, 3, stone);
}

// ---------------------------------------------------------------------------
export function shrineGround(p: Pal, t: Theme): Img {
  const W = LAYER_W;
  const H = 28;
  const img = new Img(W, H);
  const grass = t === "night" ? "#1E3A3A" : t === "evening" ? "#5A6A48" : "#6FAE55";
  const grassHi = mix(grass, "#FFFFFF", 0.22);
  const grassSh = mix(grass, "#000000", 0.25);
  const stone = t === "night" ? "#3A3D62" : t === "evening" ? "#9A8490" : "#C9C2B2";
  const stoneHi = mix(stone, "#FFFFFF", 0.25);
  const stoneSh = mix(stone, "#000000", 0.28);
  // grass verge
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) img.set(x, y, dither(x, y, 0.3) ? grassSh : grass);
  for (let x = 0; x < W; x += 3) img.vline(x + ((x * 7) % 2), 0, 1 + ((x * 13) % 3), grassHi); // tufts
  // stone slab path (two staggered courses)
  for (const [y0, off] of [
    [5, 0],
    [14, 15],
  ] as const)
    for (let x = off; x < W + 32; x += 30) {
      img.rect(x, y0, 27, 8, stone, true);
      img.hline(x, x + 26, y0, stoneHi, true);
      img.hline(x, x + 26, y0 + 7, stoneSh, true);
      img.setWrap(x + 7, y0 + 3, stoneSh);
      img.setWrap(x + 19, y0 + 5, stoneSh);
    }
  return img;
}

// ---------------------------------------------------------------------------
/** Front-facing ō-torii: kasagi with upturned ends, shimaki, gakuzuka plaque, nuki, kamaki bases. */
export function toriiGate(p: Pal, t: Theme): Img {
  const W = 136;
  const H = 128;
  const img = new Img(W, H);
  const red = p.vermilion;
  const sh = p.vermilionShade;
  const hi = p.vermilionHi;
  const black = p.outline;
  const cx = W / 2;

  // posts (slightly tapered: wider at the base), lit on the left
  for (const px of [30, 96]) {
    for (let y = 26; y < H; y++) {
      const extra = Math.round(((y - 26) / (H - 26)) * 2);
      const x0 = px - 5 - extra;
      const x1 = px + 5 + extra;
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / (x1 - x0);
        img.set(
          x,
          y,
          y >= H - 14 ? (u < 0.2 ? mix(black, "#FFFFFF", 0.12) : black) : u < 0.2 ? hi : u > 0.75 ? sh : red,
        );
      }
    }
  }
  // nuki (lower tie beam), protruding past the posts
  img.rect(12, 38, W - 24, 7, red);
  img.hline(12, W - 13, 38, hi);
  img.rect(12, 44, W - 24, 2, sh);
  // shimaki (beam under the cap)
  img.rect(6, 16, W - 12, 7, red);
  img.hline(6, W - 7, 16, hi);
  img.rect(6, 22, W - 12, 2, sh);
  // kasagi (black cap) with upturned ends
  for (let x = 0; x < W; x++) {
    const d = Math.abs(x - cx) / cx; // 0 centre → 1 ends
    const lift = Math.round(Math.pow(d, 3) * 7);
    for (let y = 9 - lift; y < 16 - Math.round(lift * 0.4); y++)
      img.set(x, y, y === 9 - lift ? mix(black, "#FFFFFF", 0.2) : black);
  }
  // gakuzuka strut + plaque
  img.rect(cx - 3, 24, 6, 14, red);
  img.rect(cx - 9, 25, 18, 13, black);
  img.rect(cx - 7, 27, 14, 9, t === "night" ? "#2E325F" : "#3A2A20");
  img.hline(cx - 5, cx + 4, 30, "#E8C33A");
  img.hline(cx - 5, cx + 4, 33, "#E8C33A");
  // soft ground shadow (drawn under the bases)
  for (const px of [30, 96])
    for (let x = px - 14; x <= px + 14; x++) if (dither(x, H - 1, 0.5)) img.set(x, H - 1, "#00000055");
  // evening / night: rim light from lanterns
  if (t !== "day")
    for (let y = 26; y < H - 14; y++)
      for (const px of [30, 96]) if (dither(px + 5, y, 0.4)) img.set(px + 6, y, mix(red, p.lanternHi, 0.5));
  return img;
}
