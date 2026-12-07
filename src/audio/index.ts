/**
 * Tiny, always-safe audio front end. Import this anywhere (game, components):
 * it costs nothing until the visitor turns sound on, then lazy-loads Howler +
 * the music engine. Every call is a no-op while sound is off.
 */
import type { ThemeName } from "@/content/profile";
import type { MusicArea } from "./music";
import type { AudioManager, SfxName } from "./AudioManager";

export type { MusicArea } from "./music";
export type { SfxName } from "./AudioManager";

let mgr: AudioManager | null = null;
let loading: Promise<AudioManager> | null = null;
let enabled = false;
const state: { theme: ThemeName; area: MusicArea; ducked: boolean } = { theme: "day", area: "read", ducked: false };
let lastBlip = 0;

async function load(): Promise<AudioManager> {
  if (mgr) return mgr;
  loading ??= import("./AudioManager").then((m) => (mgr = new m.AudioManager(state.theme)));
  return loading;
}

export const audio = {
  get enabled() {
    return enabled;
  },

  /** turn all sound on / off (on = load + start music; the first call must follow a click / key press) */
  async setEnabled(on: boolean, chime = false) {
    enabled = on;
    if (!on) {
      mgr?.stop();
      return;
    }
    const m = await load();
    if (!enabled) return; // switched off again while loading
    m.setTheme(state.theme);
    m.start(state.area, state.ducked);
    if (chime) m.play("on");
  },

  sfx(name: SfxName, rate = 1) {
    if (!enabled || !mgr) return;
    if (name === "blip") {
      // typewriter: at most one blip every 45 ms
      const now = performance.now();
      if (now - lastBlip < 45) return;
      lastBlip = now;
    }
    mgr.play(name, rate);
  },

  theme(t: ThemeName) {
    state.theme = t;
    mgr?.setTheme(t);
  },

  area(a: MusicArea) {
    if (state.area === a) return;
    state.area = a;
    mgr?.setArea(a);
  },

  duck(on: boolean) {
    state.ducked = on;
    mgr?.duck(on);
  },
};
