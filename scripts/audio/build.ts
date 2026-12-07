/**
 * Generates the site's sound effects (all original, synthesised here; no samples).
 * Output: public/assets/audio/*.wav (16-bit PCM, mono, 22.05 kHz; each a few KB).
 * Usage: npm run audio
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const RATE = 22050;
const OUT = join(process.cwd(), "public", "assets", "audio");

type Wave = "square" | "triangle" | "sine" | "noise";

function osc(wave: Wave, phase: number): number {
  const p = phase - Math.floor(phase);
  switch (wave) {
    case "square":
      return p < 0.5 ? 1 : -1;
    case "triangle":
      return 4 * Math.abs(p - 0.5) - 1;
    case "sine":
      return Math.sin(p * Math.PI * 2);
    case "noise":
      return Math.random() * 2 - 1;
  }
}

interface Tone {
  wave: Wave;
  /** start / end frequency (Hz); linear slide */
  f0: number;
  f1?: number;
  dur: number;
  at?: number;
  vol?: number;
  /** attack / release in seconds */
  a?: number;
  r?: number;
  /** 0..1 lowpass smoothing (higher = darker), for noise */
  lp?: number;
}

function render(tones: Tone[], total: number): Float32Array {
  const buf = new Float32Array(Math.ceil(total * RATE));
  for (const t of tones) {
    const start = Math.floor((t.at ?? 0) * RATE);
    const n = Math.floor(t.dur * RATE);
    const a = (t.a ?? 0.004) * RATE;
    const r = (t.r ?? t.dur * 0.6) * RATE;
    let phase = 0;
    let lpPrev = 0;
    for (let i = 0; i < n && start + i < buf.length; i++) {
      const k = i / n;
      const f = t.f0 + ((t.f1 ?? t.f0) - t.f0) * k;
      phase += f / RATE;
      let s = osc(t.wave, phase);
      if (t.lp) {
        lpPrev = lpPrev * t.lp + s * (1 - t.lp);
        s = lpPrev;
      }
      const env = Math.min(1, i / a) * Math.min(1, (n - i) / r);
      buf[start + i] += s * env * (t.vol ?? 0.5);
    }
  }
  return buf;
}

function wav(samples: Float32Array): Buffer {
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    data.writeInt16LE(Math.round(v * 32767), i * 2);
  }
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); // PCM
  h.writeUInt16LE(1, 22); // mono
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

// Notes (Hz)
const N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, E6: 1318.5, G4: 392 };

const SFX: Record<string, { tones: Tone[]; total: number }> = {
  // dialogue typing blip (very short square chirp)
  blip: { total: 0.05, tones: [{ wave: "square", f0: 880, f1: 960, dur: 0.04, vol: 0.18, r: 0.03 }] },
  // two footsteps (soft filtered noise thumps, slightly different pitch)
  step: { total: 0.08, tones: [{ wave: "noise", f0: 0, dur: 0.06, vol: 0.35, lp: 0.86, r: 0.05 }] },
  step2: { total: 0.08, tones: [{ wave: "noise", f0: 0, dur: 0.055, vol: 0.3, lp: 0.9, r: 0.045 }] },
  // opening a place: bright rising chime (G5 → C6 → E6)
  open: {
    total: 0.42,
    tones: [
      { wave: "triangle", f0: N.G5, dur: 0.14, vol: 0.35 },
      { wave: "triangle", f0: N.C6, dur: 0.14, at: 0.08, vol: 0.35 },
      { wave: "triangle", f0: N.E6, dur: 0.3, at: 0.16, vol: 0.32, r: 0.25 },
    ],
  },
  // closing: falling two-note
  close: {
    total: 0.28,
    tones: [
      { wave: "triangle", f0: N.E5, dur: 0.12, vol: 0.3 },
      { wave: "triangle", f0: N.C5, dur: 0.2, at: 0.08, vol: 0.28 },
    ],
  },
  // interact "tap" (anticipation click)
  interact: { total: 0.07, tones: [{ wave: "square", f0: 1200, f1: 700, dur: 0.06, vol: 0.2 }] },
  // shrine bell when a gate lights (inharmonic partials, long ring)
  bell: {
    total: 1.6,
    tones: [
      { wave: "sine", f0: N.A5, dur: 1.5, vol: 0.32, r: 1.3 },
      { wave: "sine", f0: N.A5 * 2.76, dur: 0.9, vol: 0.12, r: 0.8 },
      { wave: "sine", f0: N.A5 * 5.4, dur: 0.4, vol: 0.06, r: 0.35 },
    ],
  },
  // letter dropped in the post box: low thunk + a small rattle
  thunk: {
    total: 0.35,
    tones: [
      { wave: "sine", f0: 150, f1: 60, dur: 0.22, vol: 0.7, r: 0.18 },
      { wave: "noise", f0: 0, dur: 0.12, at: 0.02, vol: 0.25, lp: 0.75 },
      { wave: "square", f0: 880, dur: 0.05, at: 0.2, vol: 0.08 },
    ],
  },
  // wooden ema plaque knocking on its rail: hollow wood "tok" + a smaller second bump
  clack: {
    total: 0.22,
    tones: [
      { wave: "triangle", f0: 520, f1: 380, dur: 0.07, vol: 0.55, a: 0.001, r: 0.06 },
      { wave: "noise", f0: 0, dur: 0.03, vol: 0.35, lp: 0.55, a: 0.001, r: 0.025 },
      { wave: "triangle", f0: 610, f1: 470, dur: 0.05, at: 0.09, vol: 0.28, a: 0.001, r: 0.045 },
      { wave: "noise", f0: 0, dur: 0.02, at: 0.09, vol: 0.18, lp: 0.6, a: 0.001, r: 0.018 },
    ],
  },
  // UI click (buttons, toggles)
  click: { total: 0.04, tones: [{ wave: "square", f0: 1500, f1: 1100, dur: 0.03, vol: 0.14 }] },
  // sound switched on: tiny "power up" arpeggio
  on: {
    total: 0.36,
    tones: [
      { wave: "square", f0: N.C5, dur: 0.08, vol: 0.18 },
      { wave: "square", f0: N.E5, dur: 0.08, at: 0.07, vol: 0.18 },
      { wave: "square", f0: N.G5, dur: 0.08, at: 0.14, vol: 0.18 },
      { wave: "square", f0: N.C6, dur: 0.14, at: 0.21, vol: 0.16 },
    ],
  },
};

mkdirSync(OUT, { recursive: true });
for (const [name, s] of Object.entries(SFX)) {
  writeFileSync(join(OUT, `${name}.wav`), wav(render(s.tones, s.total)));
}
console.log(`wrote ${Object.keys(SFX).length} sound effects to public/assets/audio`);
