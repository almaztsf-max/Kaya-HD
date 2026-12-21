import React from "react";
import { C } from "../theme";

/**
 * KAYA HD — original stick-figure hero in a red hoodie.
 * Local space: origin = hips, facing +x. Angles in degrees.
 * Limb angle 0 = pointing straight down, +90 = pointing forward, 180 = up.
 */
export type Eyes = "open" | "closed" | "angry" | "wide" | "sad" | "happy" | "x";

export type Pose = {
  x: number;
  y: number;
  rot: number; // whole-body rotation around hips
  scale: number; // uniform scale, pivot at feet
  sx: number; // squash/stretch around hips
  sy: number;
  face: number; // 1 = facing right, -1 = left (interpolates through 0 for a turn)
  torso: number; // lean, + = forward
  head: number; // head tilt, + = nod forward/down
  abS: number; // back arm shoulder
  abE: number; // back arm elbow (relative)
  afS: number; // front arm shoulder
  afE: number;
  lbH: number; // back leg hip
  lbK: number; // back leg knee (relative, negative = bend back)
  lfH: number;
  lfK: number;
  look: number; // pupil offset -1..1 (forward/back)
  lookY: number; // pupil offset -1 (up) .. 1 (down)
  outline: number; // selection outline 0..1
  eyes: Eyes;
};

export const LEN = { torso: 66, upper: 34, fore: 32, thigh: 40, shin: 40, head: 23 };
export const HIP_H = 79; // hip height above floor when standing

const rad = (d: number) => (d * Math.PI) / 180;
const dir = (a: number) => ({ x: Math.sin(rad(a)), y: Math.cos(rad(a)) });

type Stroke = { color?: string; extra: number };

const Limb: React.FC<{
  ox: number;
  oy: number;
  a1: number;
  a2: number;
  l1: number;
  l2: number;
  w1: number;
  w2: number;
  c1: string;
  c2: string;
  end?: "fist" | "foot";
  st: Stroke;
}> = ({ ox, oy, a1, a2, l1, l2, w1, w2, c1, c2, end, st }) => {
  const d1 = dir(a1);
  const mx = ox + d1.x * l1;
  const my = oy + d1.y * l1;
  const d2 = dir(a1 + a2);
  const ex = mx + d2.x * l2;
  const ey = my + d2.y * l2;
  const col = (c: string) => st.color ?? c;
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={mx} y1={my} x2={ex} y2={ey} stroke={col(c2)} strokeWidth={w2 + st.extra} />
      <line x1={ox} y1={oy} x2={mx} y2={my} stroke={col(c1)} strokeWidth={w1 + st.extra} />
      {end === "fist" && <circle cx={ex} cy={ey} r={6.5 + st.extra / 2} fill={col(C.ink)} />}
      {end === "foot" && (
        <line
          x1={ex}
          y1={ey}
          x2={ex + 9 * Math.cos(rad(a1 + a2))}
          y2={ey - 9 * Math.sin(rad(a1 + a2))}
          stroke={col(C.ink)}
          strokeWidth={8 + st.extra}
        />
      )}
    </g>
  );
};

const EyesView: React.FC<{ hx: number; hy: number; eyes: Eyes; look: number; lookY: number; head: number }> = ({
  hx,
  hy,
  eyes,
  look,
  lookY,
}) => {
  const ex = [hx + 5, hx + 15];
  const ey = hy - 3;
  const px = look * 2.2 + 1.2;
  const py = lookY * 2.5;
  const w = C.eye;
  return (
    <g>
      {ex.map((x, i) => {
        switch (eyes) {
          case "closed":
            return <path key={i} d={`M ${x - 4} ${ey + 1} Q ${x} ${ey + 4} ${x + 4} ${ey + 1}`} stroke={w} strokeWidth={2.4} fill="none" strokeLinecap="round" />;
          case "happy":
            return <path key={i} d={`M ${x - 4} ${ey + 2} Q ${x} ${ey - 5} ${x + 4} ${ey + 2}`} stroke={w} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
          case "x":
            return (
              <g key={i} stroke={w} strokeWidth={2.2} strokeLinecap="round">
                <line x1={x - 3.5} y1={ey - 3.5} x2={x + 3.5} y2={ey + 3.5} />
                <line x1={x + 3.5} y1={ey - 3.5} x2={x - 3.5} y2={ey + 3.5} />
              </g>
            );
          case "wide":
            return (
              <g key={i}>
                <ellipse cx={x} cy={ey - 1} rx={5.4} ry={7.4} fill={w} />
                <circle cx={x + px * 0.6} cy={ey - 1 + py} r={1.6} fill={C.ink} />
              </g>
            );
          default: {
            // open / angry / sad share the base eye
            const lid =
              eyes === "angry"
                ? i === 0
                  ? `M ${x - 6} ${ey - 9} L ${x + 6} ${ey - 9} L ${x + 6} ${ey - 1} Z`
                  : `M ${x - 6} ${ey - 9} L ${x + 6} ${ey - 9} L ${x - 6} ${ey - 1} Z`
                : eyes === "sad"
                ? i === 0
                  ? `M ${x - 6} ${ey - 9} L ${x + 6} ${ey - 9} L ${x - 6} ${ey - 2} Z`
                  : `M ${x - 6} ${ey - 9} L ${x + 6} ${ey - 9} L ${x + 6} ${ey - 2} Z`
                : null;
            return (
              <g key={i}>
                <ellipse cx={x} cy={ey} rx={4.4} ry={6} fill={w} />
                <circle cx={x + px} cy={ey + 0.5 + py} r={2.3} fill={C.ink} />
                {lid && <path d={lid} fill={C.ink} />}
              </g>
            );
          }
        }
      })}
    </g>
  );
};

const Figure: React.FC<{ p: Pose; st: Stroke }> = ({ p, st }) => {
  const t = dir(180 - p.torso); // torso points up, lean forward = +x
  const shx = t.x * LEN.torso;
  const shy = t.y * LEN.torso;
  const h = dir(180 - p.torso - p.head * 0.6);
  const hx = shx + h.x * (LEN.head + 8);
  const hy = shy + h.y * (LEN.head + 8);
  const col = (c: string) => st.color ?? c;
  const ex = st.extra;
  return (
    <g>
      {/* back limbs */}
      <Limb ox={shx} oy={shy} a1={p.abS} a2={p.abE} l1={LEN.upper} l2={LEN.fore} w1={13} w2={8} c1={C.hoodieDark} c2={C.ink} end="fist" st={st} />
      <Limb ox={0} oy={0} a1={p.lbH} a2={p.lbK} l1={LEN.thigh} l2={LEN.shin} w1={9} w2={9} c1={C.ink} c2={C.ink} end="foot" st={st} />
      {/* hood behind head */}
      <circle cx={hx - 4} cy={hy - 2} r={LEN.head + 8 + ex / 2} fill={col(C.hoodie)} />
      {/* torso = hoodie body */}
      <line x1={0} y1={0} x2={shx * 0.95} y2={shy * 0.95} stroke={col(C.hoodie)} strokeWidth={30 + ex} strokeLinecap="round" />
      {/* head */}
      <circle cx={hx + 1} cy={hy + 1} r={LEN.head + ex / 2} fill={col(C.ink)} />
      {!st.color && (
        <>
          {/* hood rim highlight */}
          <path
            d={`M ${hx - 22} ${hy + 12} A ${LEN.head + 6} ${LEN.head + 6} 0 0 1 ${hx + 12} ${hy - 25}`}
            stroke={C.hoodieDark}
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
          />
          {/* pocket */}
          <path d={`M ${shx * 0.25 - 2} ${shy * 0.25} q 8 -4 16 0`} stroke={C.hoodieDark} strokeWidth={3} fill="none" strokeLinecap="round" />
          {/* hood strings */}
          <line x1={shx + 6} y1={shy + 4} x2={shx * 0.72 + 7} y2={shy * 0.72 + 2} stroke={C.white} strokeWidth={2.4} strokeLinecap="round" />
          <line x1={shx + 13} y1={shy + 6} x2={shx * 0.74 + 13} y2={shy * 0.74 + 4} stroke={C.white} strokeWidth={2.4} strokeLinecap="round" />
          <EyesView hx={hx} hy={hy} eyes={p.eyes} look={p.look} lookY={p.lookY} head={p.head} />
        </>
      )}
      {/* front limbs */}
      <Limb ox={0} oy={0} a1={p.lfH} a2={p.lfK} l1={LEN.thigh} l2={LEN.shin} w1={9} w2={9} c1={C.ink} c2={C.ink} end="foot" st={st} />
      <Limb ox={shx} oy={shy} a1={p.afS} a2={p.afE} l1={LEN.upper} l2={LEN.fore} w1={13} w2={8} c1={C.hoodie} c2={C.ink} end="fist" st={st} />
    </g>
  );
};

/** World-space position of KAYA HD's front fist (for props held in hand). */
export function fistPos(p: Pose) {
  const t = dir(180 - p.torso);
  const shx = t.x * LEN.torso;
  const shy = t.y * LEN.torso;
  const d1 = dir(p.afS);
  const d2 = dir(p.afS + p.afE);
  let lx = shx + d1.x * LEN.upper + d2.x * LEN.fore;
  let ly = shy + d1.y * LEN.upper + d2.y * LEN.fore;
  lx *= p.face * p.sx;
  ly *= p.sy;
  const r = rad(p.rot);
  const rx = lx * Math.cos(r) - ly * Math.sin(r);
  const ry = lx * Math.sin(r) + ly * Math.cos(r);
  // scale about feet
  const S = p.scale;
  return { x: p.x + rx * S, y: p.y + HIP_H + (ry - HIP_H) * S, angle: p.afS + p.afE };
}

/** World-space head centre (for bubbles, z's, etc.). */
export function headPos(p: Pose) {
  const t = dir(180 - p.torso);
  let lx = t.x * (LEN.torso + LEN.head + 8);
  let ly = t.y * (LEN.torso + LEN.head + 8);
  lx *= p.face * p.sx;
  ly *= p.sy;
  const r = rad(p.rot);
  const rx = lx * Math.cos(r) - ly * Math.sin(r);
  const ry = lx * Math.sin(r) + ly * Math.cos(r);
  const S = p.scale;
  return { x: p.x + rx * S, y: p.y + HIP_H + (ry - HIP_H) * S };
}

export const KayaHD: React.FC<{ p: Pose }> = ({ p }) => {
  const flip = Math.abs(p.face) < 0.08 ? 0.08 * Math.sign(p.face || 1) : p.face;
  const tf = `translate(${p.x} ${p.y}) translate(0 ${HIP_H}) scale(${p.scale}) translate(0 ${-HIP_H}) rotate(${p.rot}) scale(${flip * p.sx} ${p.sy})`;
  return (
    <g transform={tf}>
      {p.outline > 0.01 && (
        <g opacity={p.outline}>
          <Figure p={p} st={{ color: C.select, extra: 7 }} />
        </g>
      )}
      {/* thin cream sticker rim so the ink limbs read on every background */}
      {p.outline < 0.99 && <Figure p={p} st={{ color: "#fff4e0", extra: 4.5 }} />}
      <Figure p={p} st={{ extra: 0 }} />
    </g>
  );
};

export const BASE_POSE: Pose = {
  x: 600,
  y: 641,
  rot: 0,
  scale: 1,
  sx: 1,
  sy: 1,
  face: 1,
  torso: 0,
  head: 0,
  abS: -10,
  abE: 8,
  afS: 10,
  afE: 10,
  lbH: -8,
  lbK: 0,
  lfH: 8,
  lfK: 0,
  look: 0,
  lookY: 0,
  outline: 0,
  eyes: "open",
};
