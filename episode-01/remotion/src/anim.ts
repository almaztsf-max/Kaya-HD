import { Easing, interpolate } from "remotion";

export type Ease = (t: number) => number;
export const E = {
  linear: (t: number) => t,
  inOut: Easing.bezier(0.45, 0, 0.25, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1), // easeOutExpo-ish
  in: Easing.bezier(0.6, 0, 0.9, 0.4),
  back: Easing.bezier(0.34, 1.56, 0.64, 1), // overshoot
  snap: Easing.bezier(0.2, 0.9, 0.1, 1),
};

/** Keyframes: [frame, value, easeIntoThisKey?] */
export type Key = [number, number, Ease?];

/** Piecewise interpolation over keyframes; holds outside the range. */
export function kf(frame: number, keys: Key[]): number {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1, ease] = keys[i];
    const [f0, v0] = keys[i - 1];
    if (frame <= f1) {
      if (f1 === f0) return v1;
      return interpolate(frame, [f0, f1], [v0, v1], {
        easing: ease ?? E.inOut,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }
  return keys[keys.length - 1][1];
}

/** Step value: last key at or before frame. */
export function step<T>(frame: number, keys: [number, T][]): T {
  let v = keys[0][1];
  for (const [f, val] of keys) if (frame >= f) v = val;
  return v;
}

/** 0..1 progress of frame within [a,b] with easing. */
export function prog(frame: number, a: number, b: number, ease: Ease = E.inOut) {
  return interpolate(frame, [a, b], [0, 1], {
    easing: ease,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/** Decaying shake impulse that starts at `at`. Deterministic. */
export function shake(frame: number, at: number, amp: number, len = 14) {
  const t = frame - at;
  if (t < 0 || t > len) return { x: 0, y: 0 };
  const k = 1 - t / len;
  return {
    x: Math.sin(t * 2.7 + at) * amp * k * k,
    y: Math.cos(t * 3.3 + at * 0.7) * amp * k * k,
  };
}

/** Is frame inside [a,b)? */
export const within = (frame: number, a: number, b: number) => frame >= a && frame < b;

/** Seeded pseudo random from an integer (no Math.random). */
export function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Simple parabolic arc between two points. */
export function arc(t: number, x0: number, y0: number, x1: number, y1: number, height: number) {
  return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * height };
}
