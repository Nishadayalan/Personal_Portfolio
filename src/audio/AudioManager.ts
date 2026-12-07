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
  private on = false;
  private muteTimer: number | undefined;
  private onGesture = () => this.resume();
  /** pause everything while the tab is hidden; continue from "now" when it's back */
  private onVisibility = () => {
    const ctx = Howler.ctx;
    if (!ctx || !this.on) return;
    if (document.hidden) void ctx.suspend();
    else
      void ctx.resume().then(() => {
        this.music?.resync();
      });
  };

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
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  private dropGestureListeners() {
    window.removeEventListener("pointerdown", this.onGesture);
    window.removeEventListener("keydown", this.onGesture);
  }

  /** browsers keep audio suspended until a click / key press; retry on the next one */
  private resume() {
    const ctx = Howler.ctx;
    if (!ctx || ctx.state === "running") return this.dropGestureListeners();
    if (document.hidden) return; // resumed by onVisibility when the tab is shown
    void ctx.resume().then(() => {
      if (ctx.state === "running") {
        this.dropGestureListeners();
        this.music?.resync();
      }
    });
  }

  start(area: MusicArea, ducked: boolean) {
    this.on = true;
    window.clearTimeout(this.muteTimer); // turned back on during the fade-out
    Howler.mute(false);
    if (Howler.ctx?.state !== "running") {
      window.addEventListener("pointerdown", this.onGesture);
      window.addEventListener("keydown", this.onGesture);
    }
    this.resume();
    this.music?.setArea(area);
    this.music?.start();
    this.music?.duck(ducked);
  }

  /** fade the music out, then mute (no hard cut) */
  stop() {
    this.on = false;
    this.music?.stop();
    window.clearTimeout(this.muteTimer);
    this.muteTimer = window.setTimeout(() => {
      if (!this.on) Howler.mute(true);
    }, 700);
  }

  play(name: SfxName, rate = 1) {
    if (!this.on) return;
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
