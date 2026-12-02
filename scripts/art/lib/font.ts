/** 3x5 pixel font (N/M/W are 4-5 wide for legibility) (Latin caps, digits, a few symbols) + a handful of 5x5 katakana for signs. */
import { Img, type Color } from "./img";

const F3: Record<string, string> = {
  A: "010101111101101",
  B: "110101110101110",
  C: "011100100100011",
  D: "110101101101110",
  E: "111100110100111",
  F: "111100110100100",
  G: "011100101101011",
  H: "101101111101101",
  I: "111010010010111",
  J: "001001001101010",
  K: "101101110101101",
  L: "100100100100111",
  M: "1000111011101011000110001",
  N: "10011101101110011001",
  O: "010101101101010",
  P: "110101110100100",
  Q: "010101101110011",
  R: "110101110101101",
  S: "011100010001110",
  T: "111010010010010",
  U: "101101101101111",
  V: "101101101101010",
  W: "1000110001101011101110001",
  X: "101101010101101",
  Y: "101101010010010",
  Z: "111001010100111",
  "0": "111101101101111",
  "1": "010110010010111",
  "2": "110001010100111",
  "3": "110001010001110",
  "4": "101101111001001",
  "5": "111100110001110",
  "6": "011100111101111",
  "7": "111001010010010",
  "8": "111101111101111",
  "9": "111101111001110",
  " ": "000000000000000",
  "-": "000000111000000",
  ".": "000000000000010",
  "/": "001001010100100",
  ":": "000010000010000",
  "!": "010010010000010",
  "+": "000010111010000",
  "'": "010010000000000",
};

/** 5x5 katakana (just what signs need). Rows top→bottom. */
const K5: Record<string, string[]> = {
  ラ: ["11110", "00000", "11111", "00010", "01100"],
  ー: ["00000", "00000", "11111", "00000", "00000"],
  メ: ["00010", "10010", "01100", "01010", "10001"],
  ン: ["10000", "01001", "00001", "00010", "11100"],
  ゲ: ["01011", "11110", "10010", "00010", "01100"],
  ム: ["00100", "00100", "01000", "01010", "11111"],
  ニ: ["00000", "01110", "00000", "11111", "00000"],
  シ: ["10000", "01001", "10001", "00010", "11100"],
  ャ: ["00000", "01000", "11110", "01010", "01000"],
  // Kanji are NOT drawn in 5x5 (illegible = incorrect Japanese). Use DOM text with DotGothic16 instead.
};

const gw = (ch: string) => (K5[ch] ? 5 : (F3[ch] ?? F3[" "]).length / 5);

export function textWidth(s: string, scale = 1) {
  let w = 0;
  for (const ch of s.toUpperCase()) w += (gw(ch) + 1) * scale;
  return Math.max(0, w - scale);
}

/** draw text; returns end x */
export function text(img: Img, s: string, x: number, y: number, c: Color, scale = 1): number {
  for (const ch of s.toUpperCase()) {
    const k = K5[ch];
    if (k) {
      k.forEach((row, j) =>
        [...row].forEach((b, i) => b === "1" && img.rect(x + i * scale, y + j * scale, scale, scale, c)),
      );
      x += 6 * scale;
      continue;
    }
    const g = F3[ch] ?? F3[" "];
    const w = g.length / 5;
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < w; i++) if (g[j * w + i] === "1") img.rect(x + i * scale, y + j * scale, scale, scale, c);
    x += (w + 1) * scale;
  }
  return x;
}

/** vertical text (one glyph per line), for shop signs */
export function vtext(img: Img, s: string, x: number, y: number, c: Color, scale = 1) {
  for (const ch of s) {
    text(img, ch, x, y, c, scale);
    y += 6 * scale;
  }
}
