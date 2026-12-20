import React from "react";
import { C } from "../theme";

export type CursorVariant = "arrow" | "hand" | "busy" | "bent";
export type CursorState = {
  x: number; // tip position (world)
  y: number;
  rot: number;
  scale: number;
  squash: number; // 1 = normal, <1 = squashed on click
  variant: CursorVariant;
  opacity: number;
};

// Classic arrow, tip at (0,0)
const ARROW = "M0 0 L0 46 L11 35 L19 53 L27 49 L19 32 L34 32 Z";
// Arrow body without the tip triangle (for the bent variant)
const ARROW_BODY = "M0 14 L0 46 L11 35 L19 53 L27 49 L19 32 L34 32 L14 14 Z";
const ARROW_TIP = "M0 0 L0 15 L15 15 Z";
// Pointing-hand cursor, fingertip at (0,0)
const HAND =
  "M-4 2 Q0 -3 4 2 L4 20 Q8 16 12 20 L12 24 Q16 20 20 24 L20 28 Q24 24 28 28 L28 44 Q28 56 18 58 L2 58 Q-6 56 -10 46 L-18 32 Q-20 26 -14 26 L-4 34 Z";

export const Cursor: React.FC<{ c: CursorState; frame: number }> = ({ c, frame }) => {
  const S = 1.7 * c.scale;
  const tf = `translate(${c.x} ${c.y}) rotate(${c.rot}) scale(${S * (2 - c.squash)} ${S * c.squash})`;
  return (
    <g transform={tf} opacity={c.opacity}>
      {/* soft shadow */}
      <g transform="translate(4 5)" opacity={0.25}>
        {c.variant === "hand" ? <path d={HAND} fill="#000" /> : c.variant === "busy" ? <circle cx={17} cy={26} r={20} fill="#000" /> : <path d={ARROW} fill="#000" />}
      </g>
      {c.variant === "arrow" && <path d={ARROW} fill={C.white} stroke={C.black} strokeWidth={2.4} strokeLinejoin="round" />}
      {c.variant === "bent" && (
        <g>
          <path d={ARROW_BODY} fill="#d8d8d8" stroke={C.black} strokeWidth={2.4} strokeLinejoin="round" />
          <g transform="translate(2 15) rotate(55) translate(-2 -15)">
            <path d={ARROW_TIP} fill="#d8d8d8" stroke={C.black} strokeWidth={2.4} strokeLinejoin="round" />
          </g>
        </g>
      )}
      {c.variant === "hand" && <path d={HAND} fill={C.white} stroke={C.black} strokeWidth={2.4} strokeLinejoin="round" />}
      {c.variant === "busy" && (
        <g transform={`translate(17 26) rotate(${frame * 24})`}>
          <circle r={19} fill={C.white} stroke={C.black} strokeWidth={2.4} />
          {Array.from({ length: 8 }).map((_, i) => (
            <line
              key={i}
              x1={0}
              y1={-7}
              x2={0}
              y2={-15}
              stroke={C.playhead}
              strokeWidth={4}
              strokeLinecap="round"
              opacity={0.25 + (i / 8) * 0.75}
              transform={`rotate(${i * 45})`}
            />
          ))}
        </g>
      )}
    </g>
  );
};
