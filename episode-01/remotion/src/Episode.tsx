import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { C, W, H, FLOOR_Y, FPS } from "./theme";
import { kf, prog, E, hash } from "./anim";
import { KayaHD, headPos, fistPos, HIP_H } from "./components/KayaHD";
import { Cursor } from "./components/Cursor";
import { Viewport, AppChrome } from "./components/AppUI";
import { Cube, Sphere, Cone, Gizmo, ContextMenu, Zzz, Exclaim, Dust, Sparkle, ImpactStar, Ripple, SpeedLines } from "./components/Props";
import { kayaPose, cursorState, sphereState, coneState, cube1State, cube2State, camera } from "./tracks";
import { beat, danceW } from "./tracks";
import { Disco, Confetti, Motes } from "./components/Party";
import { look, PAL, PARTY } from "./color";
import { Sound } from "./Sound";

const FONT_DISPLAY = "Arial Black, Helvetica Neue, Arial, sans-serif";

const World: React.FC<{ frame: number }> = ({ frame }) => {
  const kaya = kayaPose(frame);
  const cur = cursorState(frame);
  const sph = sphereState(frame);
  const cone = coneState(frame);
  const cube1 = cube1State(frame);
  const cube2 = cube2State(frame);
  const head = headPos(kaya);
  const playing = frame >= 1393;
  const gizmoS = kf(frame, [[540, 0], [547, 1, E.back], [762, 1], [770, 0]]);
  const menuS = kf(frame, [[833, 0], [839, 1, E.back], [865, 1], [869, 0]]);
  const exclaimS = kf(frame, [[449, 0], [455, 1, E.back], [506, 1], [512, 0]]);
  const speed = kf(frame, [[1036, 0], [1040, 1], [1086, 1], [1091, 0]]);
  const c1 = cursorState(frame - 2);

  return (
    <g>
      <Viewport frame={frame} ripple={frame >= 280 && frame < 330 ? frame - 280 : 0} />
      <Motes frame={frame} color={look(frame).glow} />
      <Disco b={beat(frame)} op={0.85 * kf(frame, [[1404, 0], [1424, 1], [1606, 1], [1630, 0]])} />
      <AppChrome
        playFrame={playing ? frame - 1393 : 0}
        playing={playing}
        playPressed={frame >= 1393 && frame < 1398}
        kayaInOutliner={kaya.outline}
        friendTag={kf(frame, [[1488, 0], [1500, 1]])}
      />

      {/* floor contact shadows */}
      {kaya.rot === 0 && kaya.y < FLOOR_Y && (
        <ellipse cx={kaya.x} cy={kaya.y + HIP_H + 2} rx={34 * kaya.scale} ry={7 * kaya.scale} fill="#000" opacity={0.2} />
      )}

      <Cube x={cube1.x} y={cube1.y} rot={cube1.rot} outline={cube1.outline} />
      {cube2 && <Cube x={cube2.x} y={cube2.y} size={80} rot={cube2.rot} sy={cube2.sy} pal={PAL.yellow} />}
      {sph && <Sphere x={sph.x} y={sph.y} spin={sph.spin} />}
      {cone && frame < 949 && <Cone x={cone.x} y={cone.y} rot={cone.rot} />}

      <Ripple x={kaya.x + 12} y={FLOOR_Y} t={frame - 280} />
      <Dust x={kaya.x} y={FLOOR_Y} t={frame - 384} n={6} spread={0.5} />
      <Dust x={830} y={FLOOR_Y} t={frame - 820} n={8} spread={0.8} />
      <Dust x={790} y={FLOOR_Y} t={frame - 885} n={6} spread={0.6} />
      <Dust x={850} y={1018} t={frame - 1092} n={16} spread={1.8} />
      <Dust x={kaya.x} y={FLOOR_Y} t={frame - 1415} n={6} spread={0.5} />

      {gizmoS > 0.01 && <Gizmo x={kaya.x} y={kaya.y} s={gizmoS} hot={frame >= 580 && frame < 640 ? "x" : null} />}

      <SpeedLines x={kaya.x} y={kaya.y - 60} angle={(Math.atan2(cur.y - c1.y, cur.x - c1.x) * 180) / Math.PI} op={speed} />

      {frame >= 1650 && <Cursor c={cur} frame={frame} /> /* pillow: under his head */}
      <KayaHD p={kaya} />
      {cone && frame >= 949 && <Cone x={cone.x} y={cone.y} rot={cone.rot} h={cone.h ?? 110} />}

      {menuS > 0.01 && <ContextMenu x={910} y={430} s={menuS} hover={frame >= 850 && frame < 866 ? 0 : -1} />}

      {frame < 1650 && <Cursor c={cur} frame={frame} />}

      {/* comic effects */}
      {frame >= 40 && frame < 160 && <Zzz x={head.x - 10} y={head.y - 30} t={frame - 40} />}
      {frame >= 1668 && <Zzz x={head.x - 10} y={head.y - 30} t={frame - 1668} />}
      {exclaimS > 0.01 && <Exclaim x={head.x + 10} y={head.y - 38} s={exclaimS} />}
      <ImpactStar x={790} y={650} t={frame - 885} size={0.6} />
      <ImpactStar x={690} y={700} t={frame - 900} size={0.6} />
      <ImpactStar x={head.x} y={head.y - 30} t={frame - 916} size={0.9} label="BONK" />
      <ImpactStar x={752} y={590} t={frame - 975} size={1.4} label="CRACK!" />
      <ImpactStar x={950} y={440} t={frame - 990} size={1.0} label="BONK" />
      <ImpactStar x={860} y={1000} t={frame - 1092} size={2.0} label="CRASH!" />
      <Confetti t={frame - 1475} />
      <Sparkle x={cur.x + 6} y={cur.y + 6} t={frame - 1305} n={8} />
      <Sparkle x={760} y={500} t={frame - 1475} n={14} size={1.6} color={C.hoodie} />
      {frame >= 1475 && frame < 1490 && (
        <circle cx={760} cy={500} r={30 + (frame - 1475) * 9} fill="none" stroke={C.white} strokeWidth={6 * (1 - (frame - 1475) / 15)} />
      )}
    </g>
  );
};

/** Title card 1710-1800 */
const Title: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame - 1710;
  if (t < 0) return null;
  const s1 = interpolate(t, [0, 10], [0.6, 1], { easing: E.back, extrapolateRight: "clamp" });
  const o2 = prog(frame, 1724, 1740, E.out);
  const o3 = prog(frame, 1745, 1760, E.out);
  // mini KAYA HD icon pose
  const icon = { ...kayaPose(1419), x: 0, y: 0, face: 1, eyes: "happy" as const, afS: -25, afE: 10, abS: 140 + Math.sin(frame * 0.35) * 14, abE: 15, outline: 0, scale: 1, sx: 1, sy: 1, rot: 0 };
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="tbg" cx="50%" cy="46%" r="75%">
            <stop offset="0" stopColor="#ff7ab0" />
            <stop offset="0.45" stopColor="#8a3fd6" />
            <stop offset="1" stopColor="#2a1f86" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#tbg)" opacity={prog(frame, 1710, 1718, E.out)} />
        {PARTY.concat(PARTY, PARTY).map((c, i) => (
          <circle key={i} cx={hash(i + 31) * W} cy={hash(i + 77) * H + Math.sin(frame * 0.05 + i) * 18} r={(8 + hash(i + 5) * 22) * prog(frame, 1710 + i, 1726 + i, E.back)} fill={c} opacity={0.55} />
        ))}
        <g transform={`translate(${W / 2 - 120} 470) scale(${s1})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={180} fill="#ffd23f" stroke={C.uiLine} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round" letterSpacing={10}>
            KAYA HD
          </text>
          <g transform="translate(600 -105) scale(1.35)">
            <KayaHD p={icon} />
          </g>
        </g>
        <text x={W / 2} y={600} textAnchor="middle" fontFamily="Helvetica Neue, Arial, sans-serif" fontSize={52} fill={C.white} opacity={o2}>
          Episode 1 — Hello, World
        </text>
        <text x={W / 2} y={690} textAnchor="middle" fontFamily="Helvetica Neue, Arial, sans-serif" fontStyle="italic" fontSize={32} fill="#ffe3f2" opacity={o3}>
          to be continued…  ·  Kaya HD
        </text>
      </svg>
    </AbsoluteFill>
  );
};

export const Episode01: React.FC = () => {
  const { fps } = useVideoConfig();
  const frame = (useCurrentFrame() * FPS) / fps; // storyboard time, fractional at 60 fps
  const cam = camera(frame);

  // CRT power on (f20-40) / off (f1680-1708): animated screen mask
  let maskH = H;
  let maskW = W;
  let flash = 0;
  if (frame < 20) maskH = 0;
  else if (frame < 32) maskH = interpolate(frame, [20, 23, 32], [3, 6, H], { easing: E.out });
  if (frame >= 20 && frame < 40) flash = interpolate(frame, [20, 24, 40], [0, 0.9, 0]);
  if (frame >= 1680) {
    maskH = interpolate(frame, [1680, 1690], [H, 4], { easing: E.in, extrapolateRight: "clamp" });
    maskW = interpolate(frame, [1690, 1700], [W, 6], { easing: E.in, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    flash = interpolate(frame, [1684, 1692, 1706], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }
  const dotFade = frame >= 1700 ? interpolate(frame, [1700, 1708], [1, 0], { extrapolateRight: "clamp" }) : 1;

  // boot glitch (f28-46): seeded horizontal jitter
  const glitch = frame >= 28 && frame < 46 ? (hash(Math.floor(frame)) - 0.5) * 30 : 0;

  const worldTf = `translate(${W / 2 + glitch} ${H / 2}) rotate(${cam.rot}) scale(${cam.zoom}) translate(${-cam.x} ${-cam.y})`;

  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      {frame < 1710 && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <clipPath id="crt">
              <rect x={(W - maskW) / 2} y={(H - maskH) / 2} width={maskW} height={maskH} />
            </clipPath>
            <radialGradient id="vig" cx="50%" cy="50%" r="75%">
              <stop offset="60%" stopColor="#000" stopOpacity={0} />
              <stop offset="100%" stopColor="#000" stopOpacity={0.22} />
            </radialGradient>
          </defs>
          <g clipPath="url(#crt)" opacity={dotFade}>
            <g transform={worldTf}>
              <World frame={frame} />
            </g>
            {glitch !== 0 && (
              <g opacity={0.35}>
                <rect x={0} y={hash(Math.floor(frame) + 1) * H} width={W} height={18} fill="#ff3b5c" />
                <rect x={0} y={hash(Math.floor(frame) + 2) * H} width={W} height={10} fill="#33e0ff" />
              </g>
            )}
            <rect width={W} height={H} fill="url(#vig)" />
            <rect width={W} height={H} fill="#fff" opacity={flash} />
          </g>
        </svg>
      )}
      <Title frame={frame} />
      <Sound />
    </AbsoluteFill>
  );
};

export { fistPos };
