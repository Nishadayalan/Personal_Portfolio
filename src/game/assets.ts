/**
 * Explore-mode asset loading. Everything goes through Pixi `Assets` so the
 * loading screen shows real progress. Per-theme textures are loaded on demand
 * (the current theme first; others when the visitor switches).
 */
import { Assets, Spritesheet, Texture, TextureStyle } from "pixi.js";
import type { ThemeName } from "@/content/profile";

// crisp pixels everywhere (must run before any texture is created)
TextureStyle.defaultOptions.scaleMode = "nearest";

export const THEMED = {
  // backgrounds (street + shrine segments)
  sky: "/assets/read/{t}/sky.png",
  clouds: "/assets/read/{t}/clouds.png",
  celestial: "/assets/read/{t}/celestial.png",
  far: "/assets/read/{t}/far.png",
  mid: "/assets/read/{t}/mid.png",
  shrineFar: "/assets/read/{t}/shrine-far.png",
  shrineMid: "/assets/read/{t}/shrine-mid.png",
  ground: "/assets/world/{t}/ground.png",
  shrineGround: "/assets/world/{t}/shrine-ground.png",
  groundSeam: "/assets/world/{t}/ground-seam.png",
  fg: "/assets/world/{t}/fg.png",
  // props
  lamp: "/assets/world/{t}/lamp.png",
  bench: "/assets/world/{t}/bench.png",
  vending: "/assets/world/{t}/vending.png",
  tree: "/assets/world/{t}/tree.png",
  toro: "/assets/world/{t}/toro.png",
  bamboo: "/assets/world/{t}/bamboo.png",
  departures: "/assets/world/{t}/departures.png",
  station: "/assets/read/{t}/station.png",
  ramenya: "/assets/read/{t}/ramenya.png",
  arcade: "/assets/read/{t}/arcade.png",
  techshop: "/assets/read/{t}/techshop.png",
  postbox: "/assets/read/{t}/postbox.png",
  toriiGate: "/assets/read/{t}/torii-gate.png",
  ema: "/assets/read/{t}/ema.png",
} as const;
export type ThemedKey = keyof typeof THEMED;

const SHARED_TEX = {
  pet: "/assets/sprites/pet-idle.png",
  petWalk: "/assets/sprites/pet-walk.png",
  dust: "/assets/sprites/dust.png",
  light: "/assets/world/light.png",
  keycap: "/assets/world/keycap.png",
  bubble: "/assets/world/bubble.png",
  cab_vermilion: "/assets/world/cabinet-vermilion.png",
  cab_cyan: "/assets/world/cabinet-cyan.png",
  cab_moss: "/assets/world/cabinet-moss.png",
  cab_magenta: "/assets/world/cabinet-magenta.png",
} as const;
type SharedTexKey = keyof typeof SHARED_TEX;
const AVATAR_ATLAS = "/assets/sprites/avatar.json";

/** anything a prop can be drawn with */
export type PropKey = ThemedKey | Extract<SharedTexKey, `cab_${string}`>;

export type ThemeTextures = Record<ThemedKey, Texture>;

const themedUrl = (k: ThemedKey, t: ThemeName) => THEMED[k].replace("{t}", t);

export interface LoadedAssets {
  avatar: Spritesheet;
  shared: Record<SharedTexKey, Texture>;
  themes: Partial<Record<ThemeName, ThemeTextures>>;
}

/** Load shared assets + one theme. `onProgress` receives 0..1. */
export async function loadInitial(theme: ThemeName, onProgress: (p: number) => void): Promise<LoadedAssets> {
  const keys = Object.keys(THEMED) as ThemedKey[];
  const sharedKeys = Object.keys(SHARED_TEX) as SharedTexKey[];
  const urls = [AVATAR_ATLAS, ...Object.values(SHARED_TEX), ...keys.map((k) => themedUrl(k, theme))];
  const res = (await Assets.load(urls, onProgress)) as Record<string, unknown>;
  return {
    avatar: res[AVATAR_ATLAS] as Spritesheet,
    shared: Object.fromEntries(sharedKeys.map((k) => [k, res[SHARED_TEX[k]] as Texture])) as Record<
      SharedTexKey,
      Texture
    >,
    themes: {
      [theme]: Object.fromEntries(keys.map((k) => [k, res[themedUrl(k, theme)] as Texture])) as ThemeTextures,
    },
  };
}

export async function loadTheme(assets: LoadedAssets, theme: ThemeName): Promise<ThemeTextures> {
  const cached = assets.themes[theme];
  if (cached) return cached;
  const keys = Object.keys(THEMED) as ThemedKey[];
  const res = (await Assets.load(keys.map((k) => themedUrl(k, theme)))) as Record<string, Texture>;
  const tex = Object.fromEntries(keys.map((k) => [k, res[themedUrl(k, theme)]])) as ThemeTextures;
  assets.themes[theme] = tex;
  return tex;
}

/** texture for a prop key in the current theme (cabinets are theme-independent) */
export function propTexture(assets: LoadedAssets, tex: ThemeTextures, key: PropKey): Texture {
  return key.startsWith("cab_") ? assets.shared[key as SharedTexKey] : tex[key as ThemedKey];
}
