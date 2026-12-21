import React from "react";
import { C } from "../theme";
import { hash } from "../anim";
import { PAL, PARTY, Tri } from "../color";

/** Low-poly cube seen in 3/4 view. (x,y) = bottom-centre on the floor. */
export const Cube: React.FC<{ x: number; y: number; size?: number; rot?: number; outline?: number; sy?: number; pal?: Tri }> = ({
  x,
  y,
  size = 100,
  rot = 0,
  outline = 0,
  sy = 1,
  pal = PAL.cyan,
}) => {
  const s = size / 2;
  const d = size * 0.32; // depth offset
  const front = `M${-s} 0 L${s} 0 L${s} ${-size} L${-s} ${-size} Z`;
  const top = `M${-s} ${-size} L${s} ${-size} L${s + d} ${-size - d * 0.6} L${-s + d} ${-size - d * 0.6} Z`;
  const side = `M${s} 0 L${s + d} ${-d * 0.6} L${s + d} ${-size - d * 0.6} L${s} ${-size} Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(1 ${sy})`}>
      <ellipse cx={d / 2} cy={2} rx={s + d} ry={8} fill="#000" opacity={0.18} />
      {outline > 0 && (
        <g opacity={outline} stroke={C.select} strokeWidth={9} strokeLinejoin="round" fill={C.select}>
          <path d={front} />
          <path d={top} />
          <path d={side} />
        </g>
      )}
      <path d={front} fill={pal.mid} stroke={C.uiLine} strokeWidth={2} strokeLinejoin="round" />
      <path d={top} fill={pal.light} stroke={C.uiLine} strokeWidth={2} strokeLinejoin="round" />
      <path d={side} fill={pal.dark} stroke={C.uiLine} strokeWidth={2} strokeLinejoin="round" />
      {outline > 0 && <circle cx={0} cy={-size / 2} r={4} fill={C.select} opacity={outline} />}
    </g>
  );
};

/** UV sphere. (x,y) = centre. */
export const Sphere: React.FC<{ x: number; y: number; r?: number; spin?: number }> = ({ x, y, r = 40, spin = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <radialGradient id="sph" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor={PAL.pink.light} />
        <stop offset="70%" stopColor={PAL.pink.mid} />
        <stop offset="100%" stopColor={PAL.pink.dark} />
      </radialGradient>
    </defs>
    <circle r={r} fill="url(#sph)" stroke={C.uiLine} strokeWidth={2} />
    <g transform={`rotate(${spin})`} stroke="#ffe3f2" strokeWidth={1.4} fill="none" opacity={0.7}>
      <ellipse rx={r} ry={r * 0.35} />
      <ellipse rx={r * 0.35} ry={r} />
      <line x1={-r} y1={0} x2={r} y2={0} />
    </g>
  </g>
);

/** Cone. (x,y) = base centre; rot around base. */
export const Cone: React.FC<{ x: number; y: number; h?: number; rot?: number }> = ({ x, y, h = 110, rot = 0 }) => {
  const r = h * 0.38;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M${-r} 0 L0 ${-h} L${r} 0 Z`} fill={PAL.green.mid} stroke={C.uiLine} strokeWidth={2} strokeLinejoin="round" />
      <path d={`M0 ${-h} L${r} 0 L${r * 0.3} 0 Z`} fill={PAL.green.dark} opacity={0.8} />
      <ellipse cx={0} cy={0} rx={r} ry={r * 0.28} fill={PAL.green.light} stroke={C.uiLine} strokeWidth={2} />
    </g>
  );
};

/** Move gizmo (red X arrow, green Y arrow, white centre). */
export const Gizmo: React.FC<{ x: number; y: number; s: number; hot?: "x" | null }> = ({ x, y, s, hot }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round">
    <line x1={0} y1={0} x2={95} y2={0} stroke={hot === "x" ? C.selectActive : C.axisX} strokeWidth={5} />
    <path d="M95 -10 L118 0 L95 10 Z" fill={hot === "x" ? C.selectActive : C.axisX} />
    <line x1={0} y1={0} x2={-55} y2={-55} stroke={C.axisY} strokeWidth={5} />
    <path d="M-62 -48 L-72 -72 L-48 -62 Z" fill={C.axisY} />
    <line x1={0} y1={0} x2={0} y2={-95} stroke={C.axisZ} strokeWidth={5} />
    <path d="M-10 -95 L0 -118 L10 -95 Z" fill={C.axisZ} />
    <circle r={9} fill="none" stroke={C.white} strokeWidth={3} />
  </g>
);

/** Right-click context menu. hover = index of highlighted item. */
export const ContextMenu: React.FC<{ x: number; y: number; s: number; hover: number }> = ({ x, y, s, hover }) => {
  const items = ["Add Mesh", "Duplicate", "Delete"];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fontFamily="Inter, Helvetica, Arial, sans-serif">
      <rect x={4} y={6} width={250} height={136} rx={8} fill="#000" opacity={0.35} />
      <rect width={250} height={136} rx={8} fill={C.uiPanel} stroke={C.uiLine} strokeWidth={2} />
      <text x={16} y={26} fontSize={15} fill={C.uiTextDim}>
        Object
      </text>
      {items.map((it, i) => (
        <g key={it} transform={`translate(0 ${40 + i * 31})`}>
          {hover === i && <rect x={6} y={0} width={238} height={28} rx={5} fill={C.playhead} />}
          <text x={18} y={20} fontSize={18} fill={hover === i ? "#fff" : C.uiText}>
            {it}
          </text>
          {i === 0 && (
            <text x={222} y={20} fontSize={16} fill={hover === i ? "#fff" : C.uiTextDim}>
              ▸
            </text>
          )}
        </g>
      ))}
    </g>
  );
};

/** Floating "z z Z". t = frames since start. */
export const Zzz: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fill={C.white}>
    {[0, 1, 2].map((i) => {
      const lt = (t - i * 14) % 42;
      if (t - i * 14 < 0) return null;
      const op = Math.sin((Math.PI * lt) / 42);
      return (
        <text key={i} x={x + lt * 0.9 + i * 6} y={y - lt * 1.5} fontSize={18 + i * 8} opacity={op}>
          {i === 2 ? "Z" : "z"}
        </text>
      );
    })}
  </g>
);

/** Comic "?!" pop bubble. */
export const Exclaim: React.FC<{ x: number; y: number; s: number; text?: string }> = ({ x, y, s, text = "?!" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34 -30 Q-40 -64 0 -66 Q40 -64 34 -30 Q30 -8 4 -8 L-6 6 L-8 -9 Q-30 -12 -34 -30 Z" fill={C.white} stroke={C.ink} strokeWidth={3} />
    <text x={0} y={-24} textAnchor="middle" fontSize={34} fontWeight={900} fontFamily="Arial Black, Arial, sans-serif" fill={C.hoodie}>
      {text}
    </text>
  </g>
);

/** Dust puff burst. t = frames since impact. */
export const Dust: React.FC<{ x: number; y: number; t: number; n?: number; spread?: number }> = ({ x, y, t, n = 10, spread = 1 }) => {
  if (t < 0 || t > 40) return null;
  const k = t / 40;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const a = Math.PI * (0.05 + 0.9 * hash(i + 3)) + Math.PI; // upward half
        const dist = (40 + 110 * hash(i + 9)) * spread * (1 - (1 - k) ** 3);
        const r = (14 + 18 * hash(i + 17)) * (1 - k * 0.6);
        return (
          <circle
            key={i}
            cx={x + Math.cos(a) * dist}
            cy={y + Math.sin(a) * dist * 0.45}
            r={r}
            fill={i % 3 ? "#fff3dc" : "#ffd9a0"}
            opacity={(1 - k) * 0.8}
          />
        );
      })}
    </g>
  );
};

/** Star sparkle burst. */
export const Sparkle: React.FC<{ x: number; y: number; t: number; n?: number; color?: string; size?: number }> = ({
  x,
  y,
  t,
  n = 8,
  color = C.selectActive,
  size = 1,
}) => {
  if (t < 0 || t > 30) return null;
  const k = t / 30;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + hash(i) * 0.4;
        const d = (30 + 70 * hash(i + 5)) * size * Math.sqrt(k);
        const r = 9 * size * (1 - k);
        const cx = x + Math.cos(a) * d;
        const cy = y + Math.sin(a) * d;
        return (
          <path
            key={i}
            d={`M${cx} ${cy - r * 1.6} L${cx + r * 0.4} ${cy - r * 0.4} L${cx + r * 1.6} ${cy} L${cx + r * 0.4} ${cy + r * 0.4} L${cx} ${cy + r * 1.6} L${cx - r * 0.4} ${cy + r * 0.4} L${cx - r * 1.6} ${cy} L${cx - r * 0.4} ${cy - r * 0.4} Z`}
            fill={i % 3 === 0 ? C.white : i % 3 === 1 ? color : PARTY[i % PARTY.length]}
          />
        );
      })}
    </g>
  );
};

/** Impact star (comic "BONK" flash). */
export const ImpactStar: React.FC<{ x: number; y: number; t: number; size?: number; label?: string }> = ({ x, y, t, size = 1, label }) => {
  if (t < 0 || t > 16) return null;
  const k = t / 16;
  const r1 = 60 * size * (0.6 + k * 0.6);
  const r2 = r1 * 0.5;
  const pts = Array.from({ length: 16 })
    .map((_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const r = i % 2 ? r2 : r1;
      return `${x + Math.cos(a) * r},${y + Math.sin(a) * r}`;
    })
    .join(" ");
  return (
    <g opacity={Math.min(1, (1 - k) * 2.5)}>
      <polygon points={pts} fill={C.selectActive} stroke={C.ink} strokeWidth={3} />
      {label && (
        <text x={x} y={y + 10} textAnchor="middle" fontSize={34 * size} fontWeight={900} fontFamily="Arial Black, Arial, sans-serif" fill="#fff" stroke={C.hoodieDark} strokeWidth={9 * size} paintOrder="stroke" strokeLinejoin="round">
          {label}
        </text>
      )}
    </g>
  );
};

/** Ripple ring on the grid floor. */
export const Ripple: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  if (t < 0 || t > 36) return null;
  return (
    <g fill="none" stroke={C.playhead}>
      {[0, 8, 16].map((d) => {
        const lt = t - d;
        if (lt < 0 || lt > 20) return null;
        return <ellipse key={d} cx={x} cy={y} rx={20 + lt * 16} ry={5 + lt * 4} strokeWidth={3} opacity={1 - lt / 20} />;
      })}
    </g>
  );
};

/** Speed lines behind a fast-moving object. */
export const SpeedLines: React.FC<{ x: number; y: number; angle: number; op: number }> = ({ x, y, angle, op }) =>
  op <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${angle})`} stroke={C.white} strokeLinecap="round" opacity={op}>
      {[-30, -12, 8, 26].map((o, i) => (
        <line key={i} x1={-60 - i * 15} y1={o} x2={-160 - i * 30} y2={o} strokeWidth={3} />
      ))}
    </g>
  );
