import React from "react";
import { hash } from "../anim";
import { PARTY } from "../color";
import { FLOOR_Y, UI } from "../theme";

const VCX = (UI.toolW + UI.rightX) / 2;

/** Slow drifting light motes in the viewport air. */
export const Motes: React.FC<{ frame: number; color: string }> = ({ frame, color }) => (
  <g>
    {Array.from({ length: 46 }).map((_, i) => {
      const w = UI.rightX - UI.toolW;
      const x = UI.toolW + ((hash(i) * w + frame * (0.15 + hash(i + 50) * 0.4)) % w);
      const y = UI.top + 20 + hash(i + 100) * 560 + Math.sin(frame * 0.03 + i) * 12;
      const tw = 0.35 + 0.35 * Math.sin(frame * 0.08 + i * 1.9);
      return <circle key={i} cx={x} cy={y} r={1.5 + hash(i + 200) * 3} fill={i % 4 ? "#ffffff" : color} opacity={tw} />;
    })}
  </g>
);

/** Disco beams + coloured pools of light on the floor. b = beat position. */
export const Disco: React.FC<{ b: number; op: number }> = ({ b, op }) =>
  op <= 0.01 ? null : (
    <g opacity={op} style={{ mixBlendMode: "screen" }}>
      <defs>
        {PARTY.map((c, i) => (
          <linearGradient key={i} id={`beam${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c} stopOpacity={0.75} />
            <stop offset="1" stopColor={c} stopOpacity={0.05} />
          </linearGradient>
        ))}
      </defs>
      {PARTY.map((c, i) => {
        const x0 = VCX - 560 + i * 224;
        const pulse = 0.55 + 0.45 * Math.cos(Math.PI * (b + i / 3)) ** 2;
        const xb = x0 + Math.sin((Math.PI * b) / 4 + i * 1.1) * 260;
        return (
          <g key={i} opacity={pulse}>
            <path d={`M${x0 - 8} ${UI.top} L${x0 + 8} ${UI.top} L${xb + 110} ${FLOOR_Y + 20} L${xb - 110} ${FLOOR_Y + 20} Z`} fill={`url(#beam${i})`} />
            <ellipse cx={xb} cy={FLOOR_Y + 20} rx={112} ry={24} fill={c} opacity={0.45} />
          </g>
        );
      })}
    </g>
  );

/** Falling confetti. t = frames since the high five. */
export const Confetti: React.FC<{ t: number; n?: number }> = ({ t, n = 110 }) => {
  if (t < 0 || t > 190) return null;
  const fade = Math.min(1, (190 - t) / 30);
  return (
    <g opacity={fade}>
      {Array.from({ length: n }).map((_, i) => {
        const lt = t - hash(i + 7) * 70;
        if (lt < 0) return null;
        const y = UI.top - 20 + lt * (3.4 + hash(i + 3) * 3);
        if (y > FLOOR_Y + 90) return null;
        const x = 260 + hash(i) * 1140 + Math.sin(lt * 0.09 + i) * 26;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${lt * (4 + hash(i + 9) * 7)}) scale(1 ${Math.cos(lt * 0.22 + i)})`}>
            <rect x={-6} y={-4} width={12} height={8} rx={1.5} fill={PARTY[i % PARTY.length]} />
          </g>
        );
      })}
    </g>
  );
};

