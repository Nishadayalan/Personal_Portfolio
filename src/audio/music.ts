/**
 * Procedural, adaptive background music (Web Audio; no audio files).
 * A soft, melodic, original score generated in the browser:
 *  - THEME picks key, scale, tempo and a composed 4-bar melody
 *      day     D "Yo" pentatonic, 84 bpm, light and hopeful
 *      evening A major pentatonic, 72 bpm, warm and nostalgic
 *      night   E minor pentatonic, 62 bpm, slow and dreamy
 *  - AREA fades instrument layers in/out
 *      read    melody + pad + soft bass
 *      street  + a very light heartbeat kick and shaker
 *      shrine  no drums; quiet koto plucks + breathy flute under the melody
 *  - DUCK dips and darkens the mix while a dialogue / modal is open
 * The melody voice (sine + soft triangle an octave up, gentle vibrato) runs through a
 * feedback echo; the whole mix sits under a warm low-pass so nothing is harsh.
 * Notes are scheduled a little ahead with a look-ahead timer (steady timing even if frames drop).
 *
 * Smoothness rules:
 *  - a theme change fades the music out (~0.4 s), then restarts the new tune from its first note
 *    at the new tempo, fading back in: no waiting, no clashing keys
 *  - if the timer stalls (background tab, busy main thread) missed notes are dropped, never
 *    played in a burst
 *  - every voice fully fades before it is stopped (no clicks); stop() fades instead of cutting
 */
import type { ThemeName } from "@/content/profile";

export type MusicArea = "read" | "street" | "shrine";
type Layer = "pad" | "bass" | "lead" | "drums" | "koto" | "flute";

/** [scale degree or null (rest), length in 16th-note steps]; each preset's melody is 4 bars (64 steps) */
type Phrase = [number | null, number][];

interface Preset {
  bpm: number;
  root: number; // MIDI
  scale: number[]; // semitones
  progression: number[]; // scale degree of each bar's chord root
  melody: Phrase;
  /** second half of an 8-bar tune (answers the first) */
  answer: Phrase;
}

const PRESETS: Record<ThemeName, Preset> = {
  day: {
    bpm: 84,
    root: 62,
    scale: [0, 2, 5, 7, 9],
    progression: [0, 3, 1, 4],
    melody: [
      [4, 4],
      [5, 2],
      [7, 2],
      [6, 4],
      [4, 4],
      [5, 4],
      [4, 2],
      [2, 2],
      [3, 8],
      [4, 4],
      [5, 2],
      [7, 2],
      [8, 4],
      [7, 2],
      [6, 2],
      [5, 4],
      [4, 4],
      [2, 4],
      [null, 4],
    ],
    answer: [
      [7, 4],
      [6, 2],
      [5, 2],
      [4, 8],
      [5, 4],
      [6, 4],
      [7, 8],
      [8, 4],
      [7, 2],
      [6, 2],
      [5, 4],
      [4, 4],
      [5, 6],
      [4, 2],
      [5, 8],
    ],
  },
  evening: {
    bpm: 72,
    root: 57,
    scale: [0, 2, 4, 7, 9],
    progression: [0, 2, 3, 1],
    melody: [
      [2, 6],
      [4, 2],
      [5, 8],
      [4, 4],
      [2, 4],
      [1, 4],
      [2, 4],
      [0, 6],
      [1, 2],
      [2, 4],
      [4, 4],
      [2, 8],
      [null, 8],
    ],
    answer: [
      [5, 6],
      [6, 2],
      [7, 8],
      [6, 4],
      [5, 4],
      [4, 8],
      [2, 6],
      [4, 2],
      [5, 4],
      [4, 4],
      [5, 12],
      [null, 4],
    ],
  },
  night: {
    bpm: 62,
    root: 52,
    scale: [0, 3, 5, 7, 10],
    progression: [0, 3, 2, 4],
    melody: [
      [4, 8],
      [3, 4],
      [2, 4],
      [1, 12],
      [null, 4],
      [2, 6],
      [3, 2],
      [4, 4],
      [5, 4],
      [4, 12],
      [null, 4],
    ],
    answer: [
      [7, 8],
      [6, 4],
      [5, 4],
      [4, 12],
      [null, 4],
      [3, 6],
      [2, 2],
      [1, 4],
      [2, 4],
      [0, 12],
      [null, 4],
    ],
  },
};

const MIX: Record<MusicArea, Record<Layer, number>> = {
  read: { pad: 0.9, bass: 0.6, lead: 1, drums: 0, koto: 0, flute: 0 },
  street: { pad: 0.8, bass: 0.8, lead: 1, drums: 1, koto: 0, flute: 0 },
  shrine: { pad: 1, bass: 0.5, lead: 0.85, drums: 0, koto: 0.8, flute: 0.7 },
};

const LAYER_VOL: Record<Layer, number> = { pad: 0.035, bass: 0.07, lead: 0.08, drums: 0.05, koto: 0.045, flute: 0.03 };
const LOOKAHEAD = 0.15; // seconds scheduled ahead
const TICK_MS = 25;
const WARM_CUTOFF = 4200; // the whole mix sits under this low-pass

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

/** flatten a phrase into per-step note starts: step → [degree, length] */
function index(phrase: Phrase): Map<number, [number, number]> {
  const m = new Map<number, [number, number]>();
  let s = 0;
  for (const [deg, len] of phrase) {
    if (deg !== null) m.set(s, [deg, len]);
    s += len;
  }
  return m;
}

export class Music {
  private master: GainNode;
  /** theme-change fader (separate from master so ducking / start / stop don't fight it) */
  private fader: GainNode;
  private filter: BiquadFilterNode;
  private layers = {} as Record<Layer, GainNode>;
  private noise: AudioBuffer;
  private preset: Preset;
  private pending: Preset | null = null;
  private switchAt = 0;
  private tune: Map<number, [number, number]>[];
  private area: MusicArea = "read";
  private step = 0; // 16th-note counter
  private nextTime = 0;
  private timer: number | null = null;

  constructor(
    private ctx: AudioContext,
    out: AudioNode,
    theme: ThemeName,
  ) {
    this.preset = PRESETS[theme];
    this.tune = [index(this.preset.melody), index(this.preset.answer)];
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.filter = ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = WARM_CUTOFF;
    this.filter.Q.value = 0.3;
    this.fader = ctx.createGain();
    this.fader.gain.value = 1;
    this.master.connect(this.fader).connect(this.filter).connect(out);

    for (const l of Object.keys(LAYER_VOL) as Layer[]) {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(this.master);
      this.layers[l] = g;
    }

    // soft echo on the melody (and a little on the plucks) for a spacious, gentle feel
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.36;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2200;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    delay.connect(tone).connect(feedback).connect(delay);
    tone.connect(wet).connect(this.master);
    this.layers.lead.connect(delay);
    this.layers.koto.connect(delay);

    // 1 s of white noise for the shaker / breath
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  get playing() {
    return this.timer !== null;
  }

  start() {
    if (this.timer !== null) return;
    const now = this.ctx.currentTime;
    if (this.pending) this.adopt(this.pending); // a theme chosen while stopped: start in it directly
    this.nextTime = now + 0.1;
    this.step = 0;
    this.applyMix(0.01);
    this.fader.gain.cancelScheduledValues(now);
    this.fader.gain.setValueAtTime(1, now);
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.setTargetAtTime(1, now, 1.2); // slow, gentle fade-in
    this.timer = window.setInterval(() => this.schedule(), TICK_MS);
  }

  /** fade out (≈0.6 s) and stop scheduling */
  stop() {
    if (this.timer === null) return;
    window.clearInterval(this.timer);
    this.timer = null;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.setTargetAtTime(0, now, 0.15);
  }

  /** after the tab comes back: continue from "now" instead of catching up */
  resync() {
    if (this.timer !== null) this.nextTime = this.ctx.currentTime + 0.05;
  }

  /** switch key / tempo / melody: quick fade-out, then the new tune starts fresh */
  setTheme(theme: ThemeName) {
    const next = PRESETS[theme];
    if (next === (this.pending ?? this.preset)) return;
    if (this.timer === null) {
      this.pending = next; // applied on the next start()
      return;
    }
    const now = this.ctx.currentTime;
    if (!this.pending) {
      this.fader.gain.cancelScheduledValues(now);
      this.fader.gain.setValueAtTime(this.fader.gain.value, now);
      this.fader.gain.setTargetAtTime(0, now, 0.1); // ≈ silent after 0.4 s
      this.switchAt = now + 0.45;
    }
    this.pending = next; // rapid clicks just retarget; the fade already running is reused
  }

  private adopt(p: Preset) {
    this.preset = p;
    this.tune = [index(p.melody), index(p.answer)];
    this.pending = null;
  }

  /** crossfade instrument layers for the visitor's surroundings */
  setArea(area: MusicArea) {
    if (area === this.area) return;
    this.area = area;
    this.applyMix(1.5);
  }

  /** dip + muffle the music while a dialogue / modal is open */
  duck(on: boolean) {
    const t = this.ctx.currentTime;
    this.filter.frequency.cancelScheduledValues(t);
    this.filter.frequency.setValueAtTime(this.filter.frequency.value, t);
    this.filter.frequency.setTargetAtTime(on ? 900 : WARM_CUTOFF, t, 0.15);
    if (this.timer === null) return; // stopped: don't fade the master back up
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.setTargetAtTime(on ? 0.45 : 1, t, 0.2);
  }

  private applyMix(seconds: number) {
    const t = this.ctx.currentTime;
    for (const l of Object.keys(this.layers) as Layer[])
      this.layers[l].gain.setTargetAtTime(MIX[this.area][l] * LAYER_VOL[l], t, seconds / 3);
  }

  // ---------------------------------------------------------------------------
  private schedule() {
    const now = this.ctx.currentTime;
    // stalled (background tab, long task): drop the missed notes rather than play them all at once
    if (this.nextTime < now - 0.1) this.nextTime = now + 0.05;
    while (this.nextTime < now + LOOKAHEAD) {
      if (this.pending) {
        if (this.switchAt > now + LOOKAHEAD) return; // fading out: wait in silence
        this.adopt(this.pending);
        this.step = 0;
        this.nextTime = Math.max(this.nextTime, this.switchAt);
        this.fader.gain.cancelScheduledValues(this.nextTime);
        this.fader.gain.setValueAtTime(0, this.nextTime);
        this.fader.gain.setTargetAtTime(1, this.nextTime, 0.35); // new tune fades in
      }
      const stepDur = 60 / this.preset.bpm / 4; // per step: correct right after a tempo change
      const s = this.step % 128; // an 8-bar tune: melody (4 bars) + answer (4 bars)
      this.playStep(s, this.nextTime, stepDur);
      this.nextTime += stepDur;
      this.step++;
    }
  }

  private note(deg: number, octave = 0) {
    const sc = this.preset.scale;
    const o = Math.floor(deg / sc.length);
    const i = ((deg % sc.length) + sc.length) % sc.length;
    return this.preset.root + sc[i] + 12 * (o + octave);
  }

  private playStep(s: number, t: number, dur: number) {
    const bar = Math.floor(s / 16);
    const inBar = s % 16;
    const chord = this.preset.progression[bar % this.preset.progression.length];

    // melody: the composed tune (first half, then its answer)
    const half = s < 64 ? 0 : 1;
    const n = this.tune[half].get(s % 64);
    if (n) this.melody(hz(this.note(n[0])), t, n[1] * dur);

    // pad: the chord, held for the bar, slow swell
    if (inBar === 0) for (const d of [chord, chord + 2, chord + 4]) this.pad(hz(this.note(d, -1)), t, dur * 16);

    // bass: one round note per half bar
    if (inBar === 0 || inBar === 8) this.bass(hz(this.note(chord, -2)), t, dur * 7);

    // street: a soft heartbeat kick and a quiet shaker
    if (inBar === 0 || inBar === 10) this.kick(t);
    if (inBar === 4 || inBar === 12) this.shaker(t);

    // shrine: sparse koto plucks between melody notes, flute every other bar
    if ((inBar === 6 || inBar === 14) && !n) this.pluck(hz(this.note(chord + 4, 1)), t);
    if (inBar === 0 && bar % 2 === 1) this.flute(hz(this.note(chord + 2)), t, dur * 20);
  }

  /** music-box / soft flute voice: sine + quiet triangle an octave up, gentle vibrato */
  private melody(freq: number, t: number, len: number) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + 0.05);
    g.gain.setTargetAtTime(0.55, t + 0.06, 0.25); // settle
    g.gain.setTargetAtTime(0, t + len * 0.85, 0.18); // soft release
    g.connect(this.layers.lead);
    const vib = this.ctx.createOscillator();
    vib.frequency.value = 4.5;
    const vibAmt = this.ctx.createGain();
    vibAmt.gain.setValueAtTime(0, t);
    vibAmt.gain.linearRampToValueAtTime(freq * 0.006, t + Math.min(0.6, len));
    vib.connect(vibAmt);
    const voices: [OscillatorType, number, number][] = [
      ["sine", freq, 1],
      ["triangle", freq * 2, 0.12],
    ];
    const stopAt = t + len + 1;
    for (const [type, f, vol] of voices) {
      const o = this.ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      vibAmt.connect(o.frequency);
      const v = this.ctx.createGain();
      v.gain.value = vol;
      o.connect(v).connect(g);
      o.start(t);
      o.stop(stopAt);
    }
    vib.start(t);
    vib.stop(stopAt);
  }

  private pad(freq: number, t: number, len: number) {
    const o = this.ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = freq;
    const f = this.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 1100;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + len * 0.35);
    g.gain.setTargetAtTime(0, t + len * 0.75, len * 0.12);
    o.connect(f).connect(g).connect(this.layers.pad);
    o.start(t);
    o.stop(t + len * 1.6);
  }

  private bass(freq: number, t: number, len: number) {
    const o = this.ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + 0.03);
    g.gain.setTargetAtTime(0, t + len * 0.5, len * 0.2);
    o.connect(g).connect(this.layers.bass);
    o.start(t);
    o.stop(t + len * 1.5);
  }

  private pluck(freq: number, t: number) {
    const o = this.ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(freq * 1.008, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.06);
    const f = this.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 2400;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.9, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
    o.connect(f).connect(g).connect(this.layers.koto);
    o.start(t);
    o.stop(t + 1);
  }

  private flute(freq: number, t: number, len: number) {
    const o = this.ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = freq;
    const vib = this.ctx.createOscillator();
    vib.frequency.value = 4.8;
    const vibAmt = this.ctx.createGain();
    vibAmt.gain.setValueAtTime(0, t);
    vibAmt.gain.linearRampToValueAtTime(freq * 0.01, t + 1);
    vib.connect(vibAmt).connect(o.frequency);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + 0.6);
    g.gain.setTargetAtTime(0, t + len * 0.7, len * 0.15);
    const n = this.ctx.createBufferSource();
    n.buffer = this.noise;
    n.loop = true;
    const nf = this.ctx.createBiquadFilter();
    nf.type = "bandpass";
    nf.frequency.value = freq * 2;
    const ng = this.ctx.createGain();
    ng.gain.value = 0.08;
    n.connect(nf).connect(ng).connect(g);
    o.connect(g).connect(this.layers.flute);
    for (const src of [o, vib, n]) {
      src.start(t);
      src.stop(t + len * 1.6 + 0.5); // release has fully decayed by then (no click)
    }
  }

  /** soft "heartbeat" kick: low sine thump, no click */
  private kick(t: number) {
    const o = this.ctx.createOscillator();
    o.frequency.setValueAtTime(80, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.8, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    o.connect(g).connect(this.layers.drums);
    o.start(t);
    o.stop(t + 0.3);
  }

  /** quiet shaker: band-passed noise with a soft attack */
  private shaker(t: number) {
    const n = this.ctx.createBufferSource();
    n.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 5000;
    f.Q.value = 0.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.25, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    n.connect(f).connect(g).connect(this.layers.drums);
    n.start(t, Math.random() * 0.5);
    n.stop(t + 0.14);
  }
}
