// Colour script: every act has its own sky, floor and light (storyboard frames, 30 fps).
import { interpolateColors } from "remotion";

type Look = { f: number; top: string; mid: string; low: string; far: string; near: string; grid: string; glow: string };
const NIGHT = { top: "#1b1f6b", mid: "#4a3fb5", low: "#b066d9", far: "#5a49c0", near: "#2c2a80", grid: "#8f86f2", glow: "#ff9be0" };
const MORNING = { top: "#1f7fe0", mid: "#4cc3f5", low: "#ffe3a3", far: "#3fc4c9", near: "#1c83a8", grid: "#a4f3ee", glow: "#fff0b0" };
const UNEASY = { top: "#4a23a8", mid: "#9b45d6", low: "#ff8fc4", far: "#a04fd0", near: "#5a2ca0", grid: "#e2a6ff", glow: "#ffc2e2" };
const FIGHT = { top: "#a3195b", mid: "#f0503c", low: "#ffc246", far: "#ef7a3a", near: "#b23a4e", grid: "#ffd08a", glow: "#fff08a" };
const BROKEN = { top: "#1d3a6e", mid: "#3d6fa5", low: "#8fb9d6", far: "#41739f", near: "#264a78", grid: "#8fc0e0", glow: "#c5e4f5" };
const FRIENDS = { top: "#5b2fc9", mid: "#ff5fa2", low: "#ffd76a", far: "#b14fd8", near: "#4f36c4", grid: "#ffc0f0", glow: "#fff3a8" };
const SLEEP = { top: "#14185c", mid: "#3a37a0", low: "#8a5fd0", far: "#4741ab", near: "#232470", grid: "#7f7be6", glow: "#ffb8e8" };

const LOOKS: Look[] = [
  { f: 0, ...NIGHT },
  { f: 200, ...NIGHT },
  { f: 300, ...MORNING },
  { f: 505, ...MORNING },
  { f: 560, ...UNEASY },
  { f: 750, ...UNEASY },
  { f: 785, ...FIGHT },
  { f: 1088, ...FIGHT },
  { f: 1125, ...BROKEN },
  { f: 1300, ...BROKEN },
  { f: 1345, ...MORNING },
  { f: 1390, ...MORNING },
  { f: 1420, ...FRIENDS },
  { f: 1612, ...FRIENDS },
  { f: 1665, ...SLEEP },
];
const FR = LOOKS.map((l) => l.f);
const track = (k: Exclude<keyof Look, "f">) => (frame: number) => interpolateColors(frame, FR, LOOKS.map((l) => l[k]));

const top = track("top"), mid = track("mid"), low = track("low"), far = track("far"), near = track("near"), grid = track("grid"), glow = track("glow");
export const look = (f: number) => ({ top: top(f), mid: mid(f), low: low(f), far: far(f), near: near(f), grid: grid(f), glow: glow(f) });

export type Tri = { light: string; mid: string; dark: string };
export const PAL: Record<"cyan" | "yellow" | "pink" | "green", Tri> = {
  cyan: { light: "#a8f4ff", mid: "#2fc4f0", dark: "#1583c4" },
  yellow: { light: "#fff2a0", mid: "#ffc928", dark: "#ee8f12" },
  pink: { light: "#ffd0ea", mid: "#ff4fa3", dark: "#b01f86" },
  green: { light: "#c8ff9a", mid: "#4fd65a", dark: "#1f9a5c" },
};
export const PARTY = ["#ff4fa3", "#ffc928", "#2fc4f0", "#4fd65a", "#ff7a2f", "#a56bff"];
