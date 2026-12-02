/**
 * Single asset manifest. Paths + native pixel sizes for every generated asset.
 * Replace a PNG in public/assets with final art of the SAME size and nothing
 * else needs to change. Sizes are documented in docs/ART_SPEC.md.
 */
import type { ThemeName } from "@/content/profile";

export const THEMES: ThemeName[] = ["day", "evening", "night"];

/** Read-mode props, drawn per theme (CSS var: --art-<key>). */
export const PROPS = {
  station: { w: 320, h: 120 },
  train: { w: 320, h: 72 },
  ramenya: { w: 152, h: 120 },
  arcade: { w: 168, h: 136 },
  techshop: { w: 144, h: 140 },
  torii: { w: 176, h: 140 },
  ema: { w: 160, h: 104 },
  postbox: { w: 28, h: 52 },
  "torii-gate": { w: 136, h: 128 },
} as const;
export type PropKey = keyof typeof PROPS;

export const LAYERS = {
  sky: { w: 480, h: 270 },
  far: { w: 960, h: 160 },
  mid: { w: 480, h: 150 },
  ground: { w: 480, h: 28 },
  platform: { w: 480, h: 40 },
  noren: { w: 96, h: 40 },
  celestial: { w: 40, h: 40 },
  // shrine-lake variant (Journey, Achievements)
  "shrine-far": { w: 960, h: 160 },
  "shrine-mid": { w: 480, h: 150 },
  "shrine-ground": { w: 480, h: 28 },
} as const;

export const themedAsset = (theme: ThemeName, key: string) => `/assets/read/${theme}/${key}.png`;

export const SPRITES = {
  avatarIdle: { src: "/assets/sprites/avatar-idle.png", frameW: 32, frameH: 48, frames: 4 },
  avatarWave: { src: "/assets/sprites/avatar-wave.png", frameW: 32, frameH: 48, frames: 4 },
  portrait: { src: "/assets/sprites/portrait.png", w: 64, h: 64 },
} as const;

export const ICON_SIZE = 32;
export const iconSrc = (iconKey: string) => `/assets/icons/${iconKey}.png`;

export const UI = {
  cursor: "/assets/ui/cursor.png",
  cursorHand: "/assets/ui/cursor-hand.png",
} as const;
