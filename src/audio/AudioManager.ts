/**
 * Loaded on demand (only when the visitor turns sound on).
 * Howler plays the sound effects; the procedural Music engine runs on Howler's
 * AudioContext and master gain, so Howler.mute / volume control everything.
 */
import { Howl, Howler } from "howler";
import type { ThemeName } from "@/content/profile";
import { Music, type MusicArea } from "./music";

export const SFX_NAMES = [
  "blip",
  "step",
  "step2",
  "open",
  "close",
  "interact",
  "bell",
  "thunk",
  "click",
  "on",
  "clack",
] as const;
export type SfxName = (typeof SFX_NAMES)[number];

const SFX_VOLUME: Partial<Record<SfxName, number>> = { step: 0.35, step2: 0.35, blip: 0.4, click: 0.5 };

export class AudioManager {
  private sfx: Record<SfxName, Howl>;
  private music: Music | null = null;
  private onGesture = () => this.resume();

  constructor(theme: ThemeName) {
    Howler.autoSuspend = false; // Howler can't see the music nodes; don't let it suspend the context
    this.sfx = Object.fromEntries(
      SFX_NAMES.map((n) => [
        n,
        new Howl({ src: [`/assets/audio/${n}.wav`], volume: SFX_VOLUME[n] ?? 0.7, preload: true }),
      ]),
    ) as Record<SfxName, Howl>;
    // Howler creates its AudioContext with the first Howl (when Web Audio is available)
    if (Howler.usingWebAudio && Howler.ctx && Howler.masterGain)
      this.music = new Music(Howler.ctx, Howler.masterGain, theme);
  }

  /** browsers keep audio suspended until a click / key press; retry on the next one */
  private resume() {
    const ctx = Howler.ctx;
    if (!ctx || ctx.state === "running") {
      window.removeEventListener("pointerdown", this.onGesture);
      window.removeEventListener("keydown", this.onGesture);
      return;
    }
    void ctx.resume();
  }

  start(area: MusicArea, ducked: boolean) {
    Howler.mute(false);
    this.resume();
    if (Howler.ctx?.state !== "running") {
      window.addEventListener("pointerdown", this.onGesture);
      window.addEventListener("keydown", this.onGesture);
    }
    this.music?.setArea(area);
    this.music?.start();
    this.music?.duck(ducked);
  }

  stop() {
    this.music?.stop();
    Howler.mute(true);
  }

  play(name: SfxName, rate = 1) {
    const h = this.sfx[name];
    const id = h.play();
    if (rate !== 1) h.rate(rate, id);
  }

  setTheme(t: ThemeName) {
    this.music?.setTheme(t);
  }
  setArea(a: MusicArea) {
    this.music?.setArea(a);
  }
  duck(on: boolean) {
    this.music?.duck(on);
  }
}
