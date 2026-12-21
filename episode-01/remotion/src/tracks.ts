// All keyframed performance for Episode 1, in absolute frames (30 fps).
// See ../SCRIPT.md for the beat sheet these numbers come from.
import { BASE_POSE, Pose, Eyes, fistPos, HIP_H } from "./components/KayaHD";
import { CursorVariant } from "./components/Cursor";
import { E, Ease, Key, kf, step, prog, arc } from "./anim";
import { FLOOR_Y } from "./theme";
import { TIMELINE_FLOOR, PLAY_BUTTON } from "./components/AppUI";

const FY = FLOOR_Y;
const STAND_Y = FY - HIP_H; // 641
const LIE_Y = FY - 12;
const TL_STAND = TIMELINE_FLOOR - HIP_H; // standing on the timeline panel
const TL_LIE = TIMELINE_FLOOR - 12;
export const CUBE1_X = 1150;

type PoseKey = { f: number; e?: Ease } & Partial<Pose>;

const stand: Partial<Pose> = { rot: 0, torso: 0, head: 0, abS: -10, abE: 8, afS: 10, afE: 10, lbH: -8, lbK: 0, lfH: 8, lfK: 0, sx: 1, sy: 1 };
const lieBack: Partial<Pose> = { rot: -90, torso: 0, head: 0, abS: 130, abE: 70, afS: 120, afE: 80, lbH: 4, lbK: 0, lfH: -4, lfK: 0 };
const crouch: Partial<Pose> = { rot: 0, torso: 15, lbH: 30, lbK: -60, lfH: 40, lfK: -70, abS: -30, abE: 8, afS: 30, afE: 10 };
const sit: Partial<Pose> = { rot: 0, torso: 25, head: 0, lbH: 90, lbK: 0, lfH: 88, lfK: 0, abS: -40, abE: 0, afS: -30, afE: 0 };

// ---------------- KAYA HD ----------------
const KAYA_KEYS: PoseKey[] = [
  { f: 0, ...BASE_POSE, ...lieBack, x: 600, y: LIE_Y, eyes: "closed" },
  { f: 150 },
  { f: 153, sy: 1.06, e: E.snap },
  { f: 157, sy: 1 },
  { f: 168, head: 18 }, // anticipation: chin tucks
  { f: 190, ...sit, y: LIE_Y, e: E.back },
  { f: 200 },
  { f: 210, ...crouch, y: 655 },
  { f: 222, ...stand, y: STAND_Y },
  { f: 236, abS: 175, abE: 0, afS: 185, afE: 0, sy: 1.08, torso: -6, head: -10, e: E.out }, // stretch
  { f: 240, eyes: "wide", e: E.snap },
  { f: 246, abS: -10, abE: 8, afS: 10, afE: 10, sy: 1, torso: 0, head: 0, e: E.snap },
  { f: 252, face: -1, look: 1 },
  { f: 258 },
  { f: 264, face: 1 },
  { f: 270, look: 0, eyes: "open" },
  { f: 275, lfH: 38, lfK: -45, torso: -5 },
  { f: 280, lfH: 8, lfK: 0, torso: 0, e: E.snap }, // stomp -> ping
  { f: 300, x: 600 },
  { f: 340, x: 1060, e: E.linear }, // walk to the cube
  { f: 345, afS: 95, afE: 0, torso: 8, e: E.snap }, // poke
  { f: 352 },
  { f: 357, afS: 10, afE: 10, torso: 0 },
  { f: 362, eyes: "wide", sy: 0.88, y: 652, e: E.snap },
  { f: 373, x: 1010, y: 560, sy: 1.1, abS: 160, afS: 200, e: E.out }, // startled hop back
  { f: 384, x: 950, y: STAND_Y, sy: 0.85, e: E.in },
  { f: 390, sy: 1, abS: -10, afS: 10, e: E.back },
  { f: 404, head: -18, lookY: -1, look: 0.3 }, // looks up as the world is revealed
  { f: 450 },
  { f: 452, sy: 1.1, e: E.snap },
  { f: 458, sy: 1 },
  { f: 515 },
  { f: 532, head: -5, lookY: -0.6, look: 1 },
  { f: 540, outline: 1, sy: 1.06, e: E.snap }, // CLICK: selected
  { f: 546, sy: 1 },
  { f: 552, head: 20, lookY: 1, look: 0.6, afS: 70, afE: 20 },
  { f: 560, abS: 60, abE: 30 },
  { f: 565, abS: 40, abE: 55 },
  { f: 570, abS: 60, abE: 30 },
  { f: 575, abS: 40, abE: 55 },
  { f: 580, head: 0, lookY: 0, look: 1, abS: -10, abE: 8, afS: 10, afE: 10, eyes: "wide" },
  { f: 584, torso: 22, lfH: 32, lbH: 5, abS: 150, afS: 120, x: 950, e: E.snap }, // dragged, resisting
  { f: 640, x: 560, e: E.inOut },
  { f: 646, torso: 0, lfH: 8, lbH: -8, abS: -10, afS: 10 },
  { f: 700, scale: 0.35, e: E.inOut }, // shrink
  { f: 740, scale: 1.7, e: E.inOut }, // balloon
  { f: 752, scale: 0.85, e: E.snap },
  { f: 760, scale: 1, e: E.back, eyes: "angry" },
  { f: 764, sy: 1.08, outline: 0.6 },
  { f: 770, outline: 0 }, // shakes off the selection
  { f: 772, ...crouch, y: 655, afS: 150, afE: 40, sy: 1 }, // fist up
  { f: 790, y: 665, sy: 0.9, torso: 22 },
  { f: 800, x: 680, y: 470, torso: 30, afS: 150, afE: 0, abS: -40, lbH: -20, lbK: -30, lfH: 40, lfK: -50, sy: 1.1, e: E.out }, // leap punch
  { f: 806 },
  { f: 820, x: 790, y: LIE_Y, rot: 90, torso: 0, afS: 170, abS: 170, afE: 0, abE: 0, lbH: 0, lfH: 0, lbK: 0, lfK: 0, sy: 0.9, eyes: "x", e: E.in }, // faceplant
  { f: 824, sy: 1 },
  { f: 846, eyes: "closed" },
  { f: 852, ...crouch, x: 790, y: 655, eyes: "open" },
  { f: 862, ...stand, y: STAND_Y, eyes: "wide", look: 1, head: -10 },
  { f: 870 },
  { f: 876, x: 740, y: 590, abS: 150, afS: 190, e: E.out }, // dodge sphere
  { f: 882, x: 690, y: STAND_Y, abS: -10, afS: 10, e: E.in },
  { f: 890 },
  { f: 894, x: 730, y: 600, abS: 150, afS: 190, e: E.out }, // dodge cone
  { f: 900, x: 770, y: STAND_Y, abS: -10, afS: 10, e: E.in },
  { f: 914, head: -15, lookY: -1 },
  { f: 916, sy: 0.75, eyes: "x", head: 0, lookY: 0, e: E.snap }, // cube on head
  { f: 922, sy: 1 },
  { f: 926, rot: -7 },
  { f: 931, rot: 7 },
  { f: 936, rot: 0, eyes: "angry" },
  { f: 940, x: 770 },
  { f: 949, x: 728, torso: 32, afS: 50, afE: 10, e: E.inOut }, // pick up cone
  { f: 957, torso: 0, abS: -60, abE: -30, afS: -70, afE: -20 }, // bat stance
  { f: 968, torso: -10, abS: -85, afS: -95, y: 648 }, // wind up
  { f: 975, torso: 20, abS: 110, afS: 120, afE: 0, abE: 0, y: STAND_Y, e: E.snap }, // CRACK
  { f: 985, torso: 10, abS: 150, afS: 160 },
  { f: 996, ...stand, x: 728, y: STAND_Y, eyes: "happy" },
  { f: 1010, eyes: "wide" },
  { f: 1020, ...crouch, y: 660 },
  { f: 1036, abS: 175, abE: 0, afS: 185, afE: 0, torso: 0, lbH: -20, lfH: 30, lbK: -20, lfK: -20, eyes: "wide", e: E.out }, // grabs the cursor (attached)
  { f: 1090 },
  { f: 1092, ...lieBack, x: 760, y: TL_LIE, eyes: "x", sx: 1.25, sy: 0.75, e: E.snap }, // CRASH
  { f: 1098, sx: 1, sy: 1 },
  { f: 1170 },
  { f: 1188, ...sit, y: TL_LIE, eyes: "closed", e: E.back },
  { f: 1192, afS: 165, afE: 70, head: 10 },
  { f: 1196, afE: 45 },
  { f: 1200, afE: 70 },
  { f: 1204, afE: 45 },
  { f: 1208, afE: 70 },
  { f: 1214, eyes: "open", afS: -30, afE: 0, head: 0, look: 1 },
  { f: 1224, ...crouch, y: TL_STAND + 14 },
  { f: 1234, ...stand, y: TL_STAND, eyes: "sad", x: 760 },
  { f: 1254, x: 850, e: E.linear },
  { f: 1268, y: TL_STAND + 31, torso: 25, head: 25, lfH: 80, lfK: -100, lbH: -10, lbK: -140, abS: 20, afS: 30, lookY: 1, look: 1 }, // kneel
  { f: 1280, afS: 120, afE: 85, head: 10, lookY: 0, look: 0.6 }, // looks at his fist...
  { f: 1292, afS: 62, afE: 10, head: 25, lookY: 1, look: 1 }, // ...then reaches out
  { f: 1300, afS: 50, afE: -12 },
  { f: 1305, afS: 72, afE: 22, e: E.snap }, // POP: fixes the tip
  { f: 1314, eyes: "happy", head: 5, lookY: 0 },
  { f: 1338, ...stand, y: TL_STAND },
  { f: 1380 },
  { f: 1392, head: -12, lookY: -1 },
  { f: 1401, y: TL_STAND + 12, sy: 0.85, head: 0, lookY: 0 },
  { f: 1409, x: 800, y: 560, sy: 1.1, abS: 160, afS: 200, e: E.out }, // hop back into the viewport
  { f: 1415, x: 760, y: STAND_Y, sy: 0.88, abS: -10, afS: 10, e: E.in },
  { f: 1419, sy: 1, eyes: "happy" },
  { f: 1462 },
  { f: 1468, afS: 175, afE: 0, torso: -5, abS: -20, face: 1 }, // high five
  { f: 1475, sy: 0.92, e: E.snap },
  { f: 1480, sy: 1 },
  { f: 1488, afS: 10, afE: 10, torso: 0 },
  { f: 1620, ...stand, y: STAND_Y, eyes: "closed" },
  { f: 1632, abS: 175, afS: 185, abE: 0, afE: 0, sy: 1.07, torso: -6 }, // yawn
  { f: 1644, abS: -10, afS: 10, abE: 8, afE: 10, sy: 1, torso: 0 },
  { f: 1652, ...crouch, y: 660 },
  { f: 1664, ...lieBack, x: 855, y: LIE_Y, eyes: "closed", e: E.inOut }, // sleeps on the cursor pillow
];

// Pre-compute cumulative full poses
const FULL: { f: number; e?: Ease; p: Pose }[] = [];
{
  let cur: Pose = { ...BASE_POSE };
  for (const k of KAYA_KEYS) {
    const { f, e, ...rest } = k;
    cur = { ...cur, ...rest };
    FULL.push({ f, e, p: { ...cur } });
  }
}
const NUM_FIELDS = Object.keys(BASE_POSE).filter((k) => k !== "eyes") as (keyof Pose)[];

function keyedPose(frame: number): Pose {
  if (frame <= FULL[0].f) return FULL[0].p;
  for (let i = 1; i < FULL.length; i++) {
    const a = FULL[i - 1];
    const b = FULL[i];
    if (frame < b.f) {
      const t = (b.e ?? E.inOut)((frame - a.f) / (b.f - a.f));
      const out = { ...a.p } as Record<string, unknown>;
      for (const k of NUM_FIELDS) out[k] = (a.p[k] as number) + ((b.p[k] as number) - (a.p[k] as number)) * t;
      out.eyes = a.p.eyes;
      return out as Pose;
    }
  }
  return FULL[FULL.length - 1].p;
}

// procedural layers
const walkW = (f: number) => kf(f, [[298, 0], [302, 1], [337, 1], [341, 0], [1233, 0], [1236, 1], [1251, 1], [1255, 0], [1520, 0]]);
export const danceW = (f: number) => kf(f, [[1418, 0], [1421, 1], [1461, 1], [1467, 0], [1484, 0], [1490, 1], [1612, 1], [1618, 0]]);
const attachW = (f: number) => kf(f, [[1029, 0], [1036, 1, E.out], [1090, 1], [1091, 0, E.linear]]);
export const BEAT0 = 1400; // music starts; one beat = 15 frames (120 BPM)
export const beat = (f: number) => (f - BEAT0) / 15;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function kayaPose(frame: number): Pose {
  const p = keyedPose(frame);
  // walk cycle (footfall every 9 frames)
  const w = walkW(frame);
  if (w > 0) {
    const ph = (frame * Math.PI) / 9;
    const sn = Math.sin(ph);
    p.lfH += sn * 28 * w;
    p.lbH -= sn * 28 * w;
    p.lfK -= Math.max(0, -sn) * 30 * w;
    p.lbK -= Math.max(0, sn) * 30 * w;
    p.afS -= sn * 25 * w;
    p.abS += sn * 25 * w;
    p.y -= Math.abs(Math.cos(ph)) * 5 * w;
    p.torso += 6 * w;
  }
  // angry fist shake
  if (frame >= 772 && frame < 790) p.afE += Math.sin(frame * 1.7) * 25;
  // rodeo: hang from the cursor, legs flailing
  const a = attachW(frame);
  if (a > 0) {
    const c = cursorState(frame);
    p.x = mix(p.x, c.x + 22, a);
    p.y = mix(p.y, c.y + 175, a);
    p.lbH += Math.sin(frame * 0.8) * 40 * a;
    p.lfH -= Math.sin(frame * 0.8 + 1) * 40 * a;
    p.torso += Math.sin(frame * 0.4) * 10 * a;
  }
  // dance
  const d = danceW(frame);
  if (d > 0) {
    const b = beat(frame);
    const ph = b - Math.floor(b);
    const wv = (Math.sin(Math.PI * b) + 1) / 2;
    p.abS = mix(p.abS, mix(-30, 165, wv), d);
    p.afS = mix(p.afS, mix(160, 15, wv), d);
    p.abE = mix(p.abE, 20, d);
    p.afE = mix(p.afE, 20, d);
    p.torso = mix(p.torso, Math.sin(Math.PI * b) * 12, d);
    p.head = mix(p.head, Math.sin(Math.PI * b + 0.6) * 10, d);
    p.lfH = mix(p.lfH, 10 + Math.sin(Math.PI * b * 2) * 22, d);
    p.lbH = mix(p.lbH, -10 + Math.sin(Math.PI * b * 2 + Math.PI) * 22, d);
    p.y -= Math.abs(Math.sin(Math.PI * ph)) * 20 * d;
    p.sy = mix(p.sy, ph < 0.15 ? 0.92 : 1.02, d);
    const turn = Math.max(-1, Math.min(1, Math.cos((Math.PI * b) / 4) * 3));
    p.face = mix(p.face, turn, d);
  }
  return p;
}

// ---------------- CURSOR ----------------
type CKey = { f: number; x?: number; y?: number; rot?: number; scale?: number; squash?: number; opacity?: number; e?: Ease };
const CURSOR_KEYS: CKey[] = [
  { f: 0, x: 1700, y: 120, rot: 0, scale: 1, squash: 1, opacity: 0 },
  { f: 508, opacity: 0 },
  { f: 511, opacity: 1 },
  { f: 525, x: 1250, y: 300, e: E.inOut },
  { f: 538, x: 985, y: 596, e: E.out },
  { f: 540, squash: 0.75, e: E.snap },
  { f: 545, squash: 1 },
  { f: 560, x: 985, y: 596 },
  { f: 578, x: 1066, y: 643 }, // grab red arrow
  { f: 580, squash: 0.75, e: E.snap },
  { f: 584, squash: 1, x: 1066, y: 643 },
  { f: 640, x: 676, y: 643, e: E.inOut }, // drag
  { f: 652, x: 650, y: 500 },
  { f: 654, squash: 0.8 },
  { f: 657, squash: 1 },
  { f: 700, x: 600, y: 610, e: E.inOut }, // pull in: shrink
  { f: 740, x: 760, y: 360, e: E.inOut }, // pull out: balloon
  { f: 742, squash: 0.8 },
  { f: 746, squash: 1 },
  { f: 760, x: 700, y: 455 },
  { f: 796, x: 700, y: 455 },
  { f: 802, x: 790, y: 300, e: E.snap }, // dodge the punch
  { f: 822, x: 900, y: 420 },
  { f: 832, squash: 0.75, e: E.snap }, // right click
  { f: 836, squash: 1 },
  { f: 850, x: 1012, y: 488 },
  { f: 862, squash: 0.75, e: E.snap }, // "Add Mesh"
  { f: 866, squash: 1 },
  { f: 885, x: 1010, y: 300 },
  { f: 935, x: 1000, y: 330 },
  { f: 944, x: 885, y: 642 }, // grab sphere
  { f: 946, squash: 0.8 },
  { f: 949, squash: 1 },
  { f: 956, x: 930, y: 540 },
  { f: 960, x: 960, y: 430, e: E.snap }, // fling
  { f: 989, x: 945, y: 425 },
  { f: 1005, x: 1120, y: 300, rot: 720, e: E.out }, // BONK, spins out
  { f: 1022, x: 1120, y: 300 },
  { f: 1032, x: 760, y: 470, e: E.in }, // charge
  { f: 1036, x: 760, y: 470 },
  { f: 1045, x: 1260, y: 290, e: E.inOut }, // rodeo
  { f: 1055, x: 470, y: 250, e: E.inOut },
  { f: 1065, x: 1300, y: 480, e: E.inOut },
  { f: 1075, x: 900, y: 170, e: E.inOut },
  { f: 1091, x: 880, y: 1000, rot: 720 + 100, e: E.in }, // dive into the timeline
  { f: 1092, x: 905, y: TIMELINE_FLOOR - 16, rot: 720 + 100 },
  { f: 1310, x: 905, y: TIMELINE_FLOOR - 16, rot: 720 + 100 },
  { f: 1330, x: 905, y: 940, rot: 720, e: E.back }, // revived
  { f: 1360, x: 920, y: 930 },
  { f: 1390, x: PLAY_BUTTON.x + 2, y: PLAY_BUTTON.y + 2, e: E.inOut },
  { f: 1393, squash: 0.75, e: E.snap }, // PLAY
  { f: 1397, squash: 1 },
  { f: 1416, x: 900, y: 540, e: E.out },
  { f: 1462, x: 900, y: 540 },
  { f: 1468, x: 820, y: 400, rot: 900 },
  { f: 1475, x: 760, y: 500, rot: 900, e: E.in }, // HIGH FIVE (hand flipped, fingertip on the fist)
  { f: 1490, x: 900, y: 540, rot: 720, e: E.out },
  { f: 1625, x: 900, y: 540 },
  { f: 1645, x: 800, y: 600, scale: 1, rot: 720 },
  { f: 1664, x: 705, y: 724, rot: 720 - 95, scale: 1.1, e: E.inOut }, // pillow
];
const C_FIELDS = ["x", "y", "rot", "scale", "squash", "opacity"] as const;
const C_TRACKS: Record<(typeof C_FIELDS)[number], Key[]> = { x: [], y: [], rot: [], scale: [], squash: [], opacity: [] };
for (const k of CURSOR_KEYS) for (const fld of C_FIELDS) if (k[fld] !== undefined) C_TRACKS[fld].push([k.f, k[fld] as number, k.e]);

const variantAt = (f: number): CursorVariant =>
  step<CursorVariant>(f, [
    [0, "arrow"],
    [1000, "busy"],
    [1092, "bent"],
    [1305, "arrow"],
    [1336, "hand"],
    [1640, "arrow"],
  ]);

export function cursorState(frame: number) {
  const c = {
    x: kf(frame, C_TRACKS.x),
    y: kf(frame, C_TRACKS.y),
    rot: kf(frame, C_TRACKS.rot),
    scale: kf(frame, C_TRACKS.scale),
    squash: kf(frame, C_TRACKS.squash),
    opacity: kf(frame, C_TRACKS.opacity),
    variant: variantAt(frame),
  };
  // idle hover bob
  if (frame < 1092 || frame > 1330) c.y += Math.sin(frame * 0.15) * 3;
  if (frame >= 750 && frame < 796) c.rot += Math.sin(frame * 0.5) * 16; // taunt
  if (frame >= 806 && frame < 830) c.rot += Math.sin(frame * 0.9) * 12; // laughing
  if (frame >= 1005 && frame < 1022) c.x += Math.sin(frame * 3) * 4; // angry jitter
  if (frame >= 1200 && frame < 1226) c.opacity = frame % 6 < 3 ? 0.35 : 1; // flicker
  if (frame >= 1336 && frame < 1358) c.rot += Math.sin(frame * 0.8) * 22; // happy wiggle
  const d = danceW(frame);
  if (d > 0) {
    const b = beat(frame);
    c.x += Math.sin(Math.PI * b) * 30 * d;
    c.y -= Math.abs(Math.sin(Math.PI * b)) * 25 * d;
    c.rot += Math.sin(Math.PI * b + 1) * 15 * d;
  }
  return c;
}

// ---------------- PROPS ----------------
export function sphereState(frame: number) {
  if (frame < 870) return null;
  const r = 40;
  if (frame < 885) return { x: 790, y: kf(frame, [[870, -100], [885, FY - r, E.in]]), spin: 0 };
  if (frame < 900) {
    const t = prog(frame, 885, 900, E.linear);
    const p = arc(t, 790, FY - r, 830, FY - r, 55);
    return { x: p.x, y: p.y, spin: t * 90 };
  }
  if (frame < 944) {
    const x = kf(frame, [[900, 830], [920, 885, E.out]]);
    return { x, y: FY - r, spin: 90 + (x - 830) * 2 };
  }
  if (frame < 960) {
    const c = cursorState(frame);
    return { x: c.x + 6, y: c.y + 46, spin: 200 };
  }
  if (frame < 975) {
    const t = prog(frame, 960, 975, E.in);
    const c0 = cursorState(960);
    return { x: c0.x + 6 + (752 - c0.x - 6) * t, y: c0.y + 46 + (590 - c0.y - 46) * t, spin: 200 + t * 300 };
  }
  if (frame < 990) {
    const t = prog(frame, 975, 990, E.out);
    return { x: 752 + (950 - 752) * t, y: 590 + (455 - 590) * t, spin: 500 + t * 500 };
  }
  if (frame < 1012) {
    const t = prog(frame, 990, 1012, E.linear);
    const p = arc(t, 950, 455, 1010, FY - r, -80);
    return { x: p.x, y: Math.min(p.y + t * t * 60, FY - r), spin: 1000 + t * 200 };
  }
  const bounce = danceBounce(frame, 0.5);
  return { x: 1010, y: FY - r - bounce, spin: 1200 };
}

export function coneState(frame: number) {
  if (frame < 886) return null;
  if (frame < 900) return { x: 690, y: kf(frame, [[886, -120], [900, FY, E.in]]), rot: 0 };
  if (frame < 949) return { x: 690, y: FY - 2, rot: kf(frame, [[901, 0], [910, -82, E.in]]) };
  if (frame < 990) {
    const p = kayaPose(frame);
    const fp = fistPos(p);
    const ang = fp.angle;
    return { x: fp.x, y: fp.y, rot: 180 - ang, h: 120 };
  }
  const fp = fistPos(kayaPose(990));
  const t = prog(frame, 990, 1006, E.in);
  const p = arc(t, fp.x, fp.y, 560, FY - 2, 40);
  const b = danceBounce(frame, 0.25);
  return { x: p.x, y: p.y - b, rot: kf(frame, [[990, 180 - fp.angle], [1006, -82 - 360, E.in]]) };
}

export function cube2State(frame: number) {
  if (frame < 904) return null;
  if (frame < 915) return { x: 770, y: kf(frame, [[904, -120], [915, 520, E.in]]), rot: 0, sy: 1 };
  if (frame < 923) {
    const p = kayaPose(frame);
    return { x: p.x, y: 520 + (1 - p.sy) * 100, rot: 0, sy: frame < 918 ? 0.85 : 1 };
  }
  if (frame < 936) {
    const t = prog(frame, 923, 936, E.in);
    const p = arc(t, 770, 520, 640, FY, 30);
    return { x: p.x, y: p.y, rot: -40 * Math.sin(Math.PI * t), sy: 1 };
  }
  return { x: 640, y: FY - danceBounce(frame, 0.75), rot: 0, sy: 1 };
}

/** Props hop on the music beat after PLAY is pressed. */
export function danceBounce(frame: number, offset = 0) {
  if (frame < BEAT0 + 4 || frame > 1640) return 0;
  const b = beat(frame) + offset;
  const fade = kf(frame, [[1400, 0], [1412, 1], [1615, 1], [1640, 0]]);
  return Math.abs(Math.sin(Math.PI * b)) * 26 * fade;
}

export function cube1State(frame: number) {
  const outline = kf(frame, [[346, 0], [348, 1, E.snap], [376, 1], [386, 0]]);
  const t = frame - 346;
  const rot = t > 0 && t < 30 ? Math.sin(t * 0.9) * 7 * (1 - t / 30) : 0;
  return { x: CUBE1_X, y: FY - danceBounce(frame, 0), rot, outline };
}

// ---------------- CAMERA ----------------
type CamKey = [number, number, number, number, Ease?]; // f, x, y, zoom
const CAM: CamKey[] = [
  [0, 590, 650, 2.7],
  [150, 610, 650, 2.45, E.linear], // slow drift (move 1)
  [235, 640, 600, 2.15],
  [300, 690, 590, 2.0],
  [340, 1000, 590, 1.9, E.linear], // tracking follow (move 2)
  [384, 1030, 590, 1.9],
  [452, 960, 540, 1.0, E.inOut], // SIGNATURE: zoom-out reveal (move 3)
  [512, 960, 540, 1.0],
  [545, 920, 560, 1.35],
  [584, 900, 560, 1.35],
  [640, 700, 560, 1.35, E.inOut],
  [700, 620, 540, 1.45],
  [760, 640, 520, 1.45],
  [790, 600, 560, 1.65], // angry push-in
  [806, 720, 500, 1.25, E.out],
  [835, 820, 540, 1.15],
  [930, 800, 540, 1.15],
  [960, 790, 570, 1.4],
  [990, 820, 540, 1.3],
  [1030, 860, 500, 1.15],
  [1045, 1120, 400, 1.2, E.inOut], // whip pans (move 4)
  [1055, 640, 380, 1.2, E.inOut],
  [1065, 1150, 500, 1.2, E.inOut],
  [1075, 900, 360, 1.2, E.inOut],
  [1092, 860, 860, 1.25, E.in],
  [1140, 850, 880, 1.35],
  [1240, 850, 900, 1.4],
  [1292, 880, 960, 2.4, E.inOut], // held breath push-in (move 5)
  [1318, 880, 960, 2.4],
  [1360, 870, 840, 1.3, E.inOut],
  [1395, 860, 820, 1.25],
  [1418, 820, 580, 1.3, E.out],
  [1600, 800, 560, 1.5, E.linear],
  [1625, 760, 600, 1.5],
  [1690, 790, 640, 1.85, E.inOut],
];
const SLAMS = [975, 1092, 1475]; // max 3 whole-frame slams

/** Camera track averaged over a short window so moves glide through keys instead of stopping on them. */
const glide = (frame: number, keys: Key[], r = 5) => {
  let sum = 0;
  let ws = 0;
  for (let i = -r; i <= r; i++) {
    const w = 1 + Math.cos((Math.PI * i) / (r + 1));
    sum += kf(frame + i, keys) * w;
    ws += w;
  }
  return sum / ws;
};
const CAM_X = CAM.map(([f, x, , , e]) => [f, x, e] as Key);
const CAM_Y = CAM.map(([f, , y, , e]) => [f, y, e] as Key);
const CAM_Z = CAM.map(([f, , , z, e]) => [f, z, e] as Key);

export function camera(frame: number) {
  const x = glide(frame, CAM_X);
  const y = glide(frame, CAM_Y);
  let zoom = glide(frame, CAM_Z);
  let sx = 0;
  let sy = 0;
  let rot = 0;
  for (const s of SLAMS) {
    const t = frame - s;
    if (t >= 0 && t < 16) {
      const k = 1 - t / 16;
      const amp = s === 1092 ? 38 : 24;
      sx += Math.sin(t * 2.9 + s) * amp * k * k;
      sy += Math.cos(t * 3.4 + s) * amp * k * k;
      rot += Math.sin(t * 2.1) * 1.4 * k * k;
      zoom *= 1 + 0.09 * k * k * k;
    }
  }
  // keep the view inside the app window
  const hw = 960 / zoom;
  const hh = 540 / zoom;
  const cx = Math.min(Math.max(x, hw), 1920 - hw);
  const cy = Math.min(Math.max(y, hh), 1080 - hh);
  return { x: cx + sx / zoom, y: cy + sy / zoom, zoom, rot };
}

export const eyesAt = (f: number): Eyes => kayaPose(f).eyes;
