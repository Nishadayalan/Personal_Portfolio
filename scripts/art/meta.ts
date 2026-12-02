/** Favicon set, OG card and pixel cursors. */
import { Img, ascii, mix } from "./lib/img";
import { text, textWidth } from "./lib/font";
import { PAL } from "./palettes";
import { sky, far, mid, ground } from "./backgrounds";
import { ramenya, techshop } from "./props";
import { idleFrames, waveFrames } from "./avatar";

/** Avatar head (beanie + face) cropped from the front idle frame. */
function head(): Img {
  return idleFrames()[0].crop(6, 0, 20, 21);
}

export function icon32(): Img {
  const img = new Img(32, 32);
  img.rect(1, 1, 30, 30, "#F6A9C4");
  img.rect(0, 2, 32, 28, "#F6A9C4");
  img.rect(2, 0, 28, 32, "#F6A9C4");
  img.rect(1, 22, 30, 9, "#E287AD");
  img.blit(head(), 6, 7);
  return img;
}

export function appleIcon(): Img {
  const img = new Img(180, 180);
  img.rect(0, 0, 180, 180, "#F6A9C4");
  img.rect(0, 120, 180, 60, "#E287AD");
  img.blit(head().scaled(7), 20, 16);
  return img;
}

/** Minimal ICO container embedding PNG images (supported by all modern browsers). */
export function ico(images: Img[]): Buffer {
  const pngs = images.map((i) => i.toPNG());
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach((im, k) => {
    const e = 6 + k * 16;
    header.writeUInt8(im.w >= 256 ? 0 : im.w, e);
    header.writeUInt8(im.h >= 256 ? 0 : im.h, e + 1);
    header.writeUInt8(0, e + 2);
    header.writeUInt8(0, e + 3);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(pngs[k].length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += pngs[k].length;
  });
  return Buffer.concat([header, ...pngs]);
}

/** 1200×630 Open Graph card: a 400×210 pixel scene at 3×. */
export function ogCard(): Img {
  const p = PAL.evening;
  const W = 400;
  const H = 210;
  const img = new Img(W, H);
  img.blit(sky(p, "evening").crop(0, 60, W, H), 0, 0);
  img.blit(far(p, "evening").crop(0, 0, W, 160), 0, H - 28 - 150 - 10);
  img.blit(mid(p, "evening").crop(40, 0, W, 150), 0, H - 28 - 150);
  img.blit(ground(p, "evening").crop(0, 0, W, 28), 0, H - 28);
  img.blit(ramenya(p, "evening"), 6, H - 28 - 120 + 4);
  img.blit(techshop(p, "evening"), 250, H - 28 - 140 + 4);
  img.blit(waveFrames()[0], 170, H - 28 - 44);
  // name board
  const bx = 120;
  const by = 22;
  const bw = 200;
  const bh = 62;
  img.rect(bx - 2, by - 2, bw + 4, bh + 4, p.outline);
  img.rect(bx, by, bw, bh, "#FADDB7");
  img.rect(bx, by + bh - 10, bw, 10, "#B25041");
  img.hline(bx, bx + bw - 1, by, "#FFF1C9");
  const name = "NISHA D";
  text(img, name, bx + Math.round((bw - textWidth(name, 5)) / 2), by + 8, "#27232E", 5);
  const kata = "ニシャ";
  text(img, kata, bx + Math.round((bw - textWidth(kata, 2)) / 2), by + 37, "#B25041", 2);
  const sub = "FULL-STACK DEVELOPER";
  text(img, sub, bx + Math.round((bw - textWidth(sub, 1)) / 2), by + bh - 8, "#FFF1C9", 1);
  // hanging chains
  img.vline(bx + 20, 0, by - 3, p.metalShade);
  img.vline(bx + bw - 20, 0, by - 3, p.metalShade);
  // tagline strip at the bottom
  const tag = "JAVA / SPRING BOOT / REACT / POSTGRESQL";
  img.rect(0, H - 12, W, 12, mix(p.outline, p.road, 0.4));
  text(img, tag, Math.round((W - textWidth(tag, 1)) / 2), H - 9, "#FFB648", 1);
  return img.scaled(3);
}

export function cursors(): { arrow: Img; hand: Img } {
  const L = { k: "#0D0A1F", w: "#FFF8EE", s: "#F6A9C4" };
  const arrow = ascii(
    [
      "k...............",
      "kk..............",
      "kwk.............",
      "kwwk............",
      "kwwwk...........",
      "kwwwwk..........",
      "kwwwwwk.........",
      "kwwwwwwk........",
      "kwwwwwwwk.......",
      "kwwwwwkkkk......",
      "kwwkwwk.........",
      "kwk.kwwk........",
      "kk..kwwk........",
      "k....kwwk.......",
      ".....kkk........",
      "................",
    ],
    L,
  );
  const hand = ascii(
    [
      "....kk..........",
      "...kwwk.........",
      "...kwwk.........",
      "...kwwk.........",
      "...kwwkkkk......",
      "...kwwkwwkkk....",
      ".kkkwwkwwkwwk...",
      "kwwkwwwwwwwwkk..",
      "kwwkwwwwwwwwwk..",
      ".kwwwwwwwwwwwk..",
      "..kwwwwwwwwwsk..",
      "..kwwwwwwwwsk...",
      "...kwwwwwwwsk...",
      "....kwwwwwwk....",
      "....kkkkkkkk....",
      "................",
    ],
    L,
  );
  return { arrow: arrow.scaled(2), hand: hand.scaled(2) };
}
