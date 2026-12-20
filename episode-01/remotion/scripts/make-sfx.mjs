// Synthesizes every sound effect + the music loop for KAYA HD Episode 1.
// Pure Node, no dependencies, fully deterministic (seeded noise).
// Output: public/sfx/*.wav (44.1 kHz, 16-bit, mono)
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SR = 44100;
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "sfx");
mkdirSync(OUT, { recursive: true });

// ---------- helpers ----------
let seed = 1234567;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => rnd() * 2 - 1;
const buf = (sec) => new Float32Array(Math.round(sec * SR));
const TAU = Math.PI * 2;

function env(t, a, d, total) {
  // attack a, exponential-ish decay d, hard stop at total
  if (t < 0 || t > total) return 0;
  if (t < a) return t / a;
  return Math.exp(-(t - a) / d);
}

function writeWav(name, data, gain = 0.9) {
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  const norm = peak > 0 ? gain / peak : 1;
  const n = data.length;
  const b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0);
  b.writeUInt32LE(36 + n * 2, 4);
  b.write("WAVE", 8);
  b.write("fmt ", 12);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    // tiny fade in/out to avoid clicks
    const edge = Math.min(1, i / 64, (n - 1 - i) / 64);
    const s = Math.max(-1, Math.min(1, data[i] * norm * edge));
    b.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  writeFileSync(join(OUT, name + ".wav"), b);
}

// one-pole lowpass
function lowpass(data, cutoff) {
  const k = 1 - Math.exp((-TAU * cutoff) / SR);
  let y = 0;
  for (let i = 0; i < data.length; i++) {
    y += k * (data[i] - y);
    data[i] = y;
  }
  return data;
}
function highpass(data, cutoff) {
  const lp = lowpass(Float32Array.from(data), cutoff);
  for (let i = 0; i < data.length; i++) data[i] -= lp[i];
  return data;
}
// state-variable bandpass with time-varying cutoff fn(t)
function bandSweep(data, fn, q = 0.4) {
  let low = 0, band = 0;
  for (let i = 0; i < data.length; i++) {
    const f = 2 * Math.sin((Math.PI * Math.min(fn(i / SR), SR / 6)) / SR);
    low += f * band;
    const high = data[i] - low - q * band;
    band += f * high;
    data[i] = band;
  }
  return data;
}
// oscillator with time-varying frequency fn(t)
function sweepOsc(sec, fn, shape = "sine", ampFn = () => 1) {
  const d = buf(sec);
  let ph = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / SR;
    ph += fn(t) / SR;
    const p = ph % 1;
    let v;
    if (shape === "sine") v = Math.sin(TAU * p);
    else if (shape === "square") v = p < 0.5 ? 1 : -1;
    else if (shape === "saw") v = 2 * p - 1;
    else v = 1 - 4 * Math.abs(p - 0.5); // triangle
    d[i] = v * ampFn(t);
  }
  return d;
}
const mix = (...arrs) => {
  const n = Math.max(...arrs.map((a) => a.length));
  const o = new Float32Array(n);
  for (const a of arrs) for (let i = 0; i < a.length; i++) o[i] += a[i];
  return o;
};
const scale = (a, g) => a.map((v) => v * g);
const noiseBuf = (sec, ampFn) => {
  const d = buf(sec);
  for (let i = 0; i < d.length; i++) d[i] = noise() * ampFn(i / SR);
  return d;
};

// ---------- sounds ----------
// computer fan hum (17 s, used under scenes 1-4)
writeWav(
  "hum",
  mix(
    sweepOsc(17, () => 60, "sine", () => 0.5),
    sweepOsc(17, () => 120, "sine", () => 0.25),
    lowpass(noiseBuf(17, () => 0.35), 400)
  ),
  0.5
);

// boot chime: rising arpeggio
{
  const notes = [523.25, 659.25, 783.99, 1046.5];
  writeWav(
    "boot",
    mix(
      ...notes.map((f, k) => {
        const d = buf(1.6);
        for (let i = 0; i < d.length; i++) {
          const t = i / SR - k * 0.09;
          d[i] = t > 0 ? Math.sin(TAU * f * t) * env(t, 0.005, 0.5, 1.5) * 0.6 + Math.sin(TAU * f * 2 * t) * env(t, 0.005, 0.2, 1.5) * 0.2 : 0;
        }
        return d;
      })
    ),
    0.7
  );
}

// snore: filtered noise swell
writeWav(
  "snore",
  bandSweep(noiseBuf(1.3, (t) => Math.sin((Math.PI * t) / 1.3) ** 2), (t) => 300 + 200 * Math.sin(t * 30), 0.3),
  0.5
);

// yawn: wobbly sine up then down
writeWav(
  "yawn",
  sweepOsc(1.2, (t) => 220 + 260 * Math.sin((Math.PI * t) / 1.2) + 8 * Math.sin(t * 40), "triangle", (t) => Math.sin((Math.PI * t) / 1.2)),
  0.5
);

// blink / pop
writeWav("blink", sweepOsc(0.08, (t) => 1800 - t * 9000, "sine", (t) => env(t, 0.002, 0.02, 0.08)), 0.5);
writeWav("pop", sweepOsc(0.15, (t) => 400 + t * 6000, "sine", (t) => env(t, 0.002, 0.04, 0.15)), 0.8);

// ping (grid tap)
writeWav(
  "ping",
  mix(sweepOsc(1.0, () => 1760, "sine", (t) => env(t, 0.002, 0.25, 1)), sweepOsc(1.0, () => 2640, "sine", (t) => 0.3 * env(t, 0.002, 0.12, 1))),
  0.6
);

// footstep
writeWav("step", mix(sweepOsc(0.12, (t) => 140 - t * 500, "sine", (t) => env(t, 0.002, 0.03, 0.12)), lowpass(noiseBuf(0.05, (t) => env(t, 0.001, 0.01, 0.05)), 2000)), 0.6);

// mouse click
writeWav("click", highpass(noiseBuf(0.03, (t) => env(t, 0.0005, 0.004, 0.03)), 2000), 0.7);

// whoosh (bandpass sweep)
writeWav("whoosh", bandSweep(noiseBuf(0.6, (t) => Math.sin((Math.PI * t) / 0.6) ** 2), (t) => 300 + 3000 * (t / 0.6), 0.5), 0.8);
writeWav("swish", bandSweep(noiseBuf(0.35, (t) => Math.sin((Math.PI * t) / 0.35) ** 2), (t) => 2500 - 2000 * (t / 0.35), 0.6), 0.5);

// scrape (skidding feet)
writeWav("scrape", bandSweep(noiseBuf(1.9, (t) => (0.6 + 0.4 * Math.sin(t * 70)) * Math.min(1, t * 8, (1.9 - t) * 4)), () => 900, 0.8), 0.5);

// squeaks
writeWav("squeak_down", sweepOsc(1.6, (t) => 1400 * Math.pow(0.15, t / 1.6), "square", (t) => 0.3 * Math.min(1, t * 20, (1.6 - t) * 8)), 0.4);
writeWav("squeak_up", sweepOsc(1.2, (t) => 200 * Math.pow(7, t / 1.2), "square", (t) => 0.3 * Math.min(1, t * 20, (1.2 - t) * 8)), 0.4);

// boing
writeWav("boing", sweepOsc(0.7, (t) => 180 + 120 * Math.exp(-t * 6) * Math.sin(t * 60), "sine", (t) => env(t, 0.003, 0.25, 0.7)), 0.7);

// growl (angry buzz)
writeWav("growl", lowpass(sweepOsc(1.0, (t) => 85 + 10 * Math.sin(t * 25), "saw", (t) => (0.6 + 0.4 * Math.sin(t * 45)) * Math.min(1, t * 6, (1 - t) * 5)), 900), 0.6);

// thud
writeWav("thud", mix(sweepOsc(0.4, (t) => 90 - t * 120, "sine", (t) => env(t, 0.002, 0.1, 0.4)), lowpass(noiseBuf(0.15, (t) => env(t, 0.001, 0.03, 0.15)), 800)), 0.9);

// bonk (cartoon hit)
writeWav("bonk", mix(sweepOsc(0.35, (t) => 520 * Math.exp(-t * 8) + 140, "triangle", (t) => env(t, 0.001, 0.08, 0.35)), lowpass(noiseBuf(0.06, (t) => env(t, 0.0005, 0.01, 0.06)), 3000)), 0.85);

// crack (bat hit)
writeWav("crack", mix(highpass(noiseBuf(0.25, (t) => env(t, 0.0005, 0.03, 0.25)), 1200), sweepOsc(0.3, (t) => 900 * Math.exp(-t * 15) + 100, "sine", (t) => env(t, 0.001, 0.05, 0.3))), 1.0);

// whirr (busy spinner)
writeWav("whirr", lowpass(sweepOsc(1.4, (t) => 200 + t * 350, "saw", (t) => (0.5 + 0.5 * Math.sin(t * TAU * (12 + t * 10))) * Math.min(1, t * 5, (1.4 - t) * 5)), 2500), 0.5);

// big crash with long rumble tail (L-cut into silence)
writeWav(
  "crash",
  mix(
    lowpass(noiseBuf(2.5, (t) => env(t, 0.002, 0.5, 2.5)), 600),
    highpass(noiseBuf(0.5, (t) => env(t, 0.001, 0.08, 0.5)), 1500),
    sweepOsc(1.5, (t) => 70 - t * 25, "sine", (t) => env(t, 0.002, 0.4, 1.5))
  ),
  1.0
);

// groan
writeWav("groan", lowpass(sweepOsc(1.1, (t) => 140 - 40 * t + 6 * Math.sin(t * 30), "saw", (t) => Math.sin((Math.PI * t) / 1.1)), 600), 0.45);

// sad blip: two descending square notes
{
  const a = sweepOsc(0.9, (t) => (t < 0.35 ? 660 : 440 - (t - 0.35) * 200), "square", (t) => 0.3 * (t < 0.33 ? 1 : t < 0.37 ? 0 : Math.exp(-(t - 0.37) * 3)));
  writeWav("sadblip", lowpass(a, 3000), 0.4);
}

// sparkle: deterministic high arpeggio
{
  const fs = [2093, 2637, 3136, 3951, 3136, 4186];
  writeWav(
    "sparkle",
    mix(
      ...fs.map((f, k) => {
        const d = buf(1.0);
        for (let i = 0; i < d.length; i++) {
          const t = i / SR - k * 0.05;
          d[i] = t > 0 ? Math.sin(TAU * f * t) * env(t, 0.002, 0.12, 0.8) * 0.4 : 0;
        }
        return d;
      })
    ),
    0.45
  );
}

// happy chirp
writeWav("chirp", sweepOsc(0.45, (t) => (t < 0.18 ? 700 + t * 3000 : 1100 + (t - 0.18) * 4000), "triangle", (t) => (t < 0.16 ? 1 : t < 0.2 ? 0 : 1) * Math.min(1, (0.45 - t) * 10)), 0.6);

// clap (high five)
writeWav("clap", mix(bandSweep(noiseBuf(0.3, (t) => env(t, 0.001, 0.05, 0.3)), () => 1500, 0.9), bandSweep(noiseBuf(0.3, (t) => env(t - 0.012, 0.001, 0.04, 0.3) * (t > 0.012 ? 1 : 0)), () => 1100, 0.9)), 1.0);

// power down zip
writeWav("powerdown", sweepOsc(0.9, (t) => 1200 * Math.pow(0.04, t / 0.9), "sine", (t) => Math.min(1, (0.9 - t) * 6)), 0.6);

// title ding (bell)
writeWav(
  "ding",
  mix(...[880, 1760 * 1.01, 2640 * 0.99].map((f, k) => sweepOsc(2.5, () => f, "sine", (t) => env(t, 0.002, 0.8 / (k + 1), 2.5) / (k + 1)))),
  0.6
);

// ---------- music: 120 BPM chiptune loop, 10 s (20 beats) ----------
// At 30 fps one beat = 15 frames, so the video bounces props every 15 frames.
{
  const BPM = 120, beat = 60 / BPM, sec = 10.5;
  const d = buf(sec);
  const chords = [
    [130.81, 261.63, 329.63, 392.0], // C
    [98.0, 246.94, 293.66, 392.0], // G
    [110.0, 261.63, 329.63, 440.0], // Am
    [87.31, 261.63, 349.23, 440.0], // F
  ];
  const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 783.99, 987.77, 783.99, 659.25, 783.99, 880, 783.99, 698.46, 880, 1046.5, 880];
  for (let i = 0; i < d.length; i++) {
    const t = i / SR;
    const b = t / beat;
    const bi = Math.floor(b);
    const bf = b - bi;
    const ch = chords[Math.floor(bi / 4) % 4];
    let v = 0;
    // kick on every beat
    const kt = bf * beat;
    v += Math.sin(TAU * (50 + 120 * Math.exp(-kt * 30)) * kt) * Math.exp(-kt * 12) * 0.9;
    // offbeat hat
    const ht = ((b + 0.5) % 1) * beat;
    v += noise() * Math.exp(-ht * 60) * 0.18;
    // snare on 2 and 4
    if (bi % 2 === 1) v += noise() * Math.exp(-kt * 18) * 0.35;
    // bass: root, eighth notes
    const et = (b * 2) % 1;
    v += ((t * ch[0]) % 1 < 0.5 ? 1 : -1) * 0.18 * Math.exp(-et * 2.5);
    // chord pad (triangle)
    for (let k = 1; k < 4; k++) {
      const p = (t * ch[k]) % 1;
      v += (1 - 4 * Math.abs(p - 0.5)) * 0.06;
    }
    // melody, eighth notes
    const mi = Math.floor(b * 2) % melody.length;
    const mp = (t * melody[mi]) % 1;
    v += (mp < 0.25 ? 1 : -1) * 0.1 * Math.exp(-et * 4);
    d[i] = v * Math.min(1, (sec - t) * 2);
  }
  writeWav("music", lowpass(d, 6000), 0.75);
}

console.log("SFX written to", OUT);
