import React from "react";
import { C, UI, W, H, HORIZON_Y } from "../theme";
import { look, PARTY } from "../color";

const FONT = "Inter, Helvetica, Arial, sans-serif";
const VP = { x0: UI.toolW, y0: UI.top, x1: UI.rightX, y1: UI.timelineY };
const VCX = (VP.x0 + VP.x1) / 2;

/** Viewport background + perspective grid (drawn under the characters). */
export const Viewport: React.FC<{ frame: number; ripple?: number }> = ({ frame, ripple = 0 }) => {
  const L = look(frame);
  const lines: React.ReactNode[] = [];
  // receding lines toward vanishing point
  for (let i = -26; i <= 26; i++) {
    const xb = VCX + i * 120;
    lines.push(<line key={"r" + i} x1={VCX + i * 6} y1={HORIZON_Y} x2={xb} y2={VP.y1 + 40} stroke={L.grid} opacity={i % 5 === 0 ? 0.6 : 0.3} strokeWidth={i % 5 === 0 ? 2 : 1.2} />);
  }
  // horizontal lines at perspective depths
  for (let n = 0; n < 70; n++) {
    const y = HORIZON_Y + 900 / (n * 0.55 + 1.6);
    if (y > VP.y1 + 40) continue;
    const wob = ripple ? Math.sin(n * 1.3 - ripple * 0.5) * Math.max(0, 6 - ripple * 0.15) : 0;
    lines.push(<line key={"h" + n} x1={VP.x0} y1={y + wob} x2={VP.x1} y2={y + wob} stroke={L.grid} opacity={(n % 4 === 0 ? 0.55 : 0.3) * Math.min(1, (y - HORIZON_Y) / 90)} strokeWidth={1.2} />);
  }
  return (
    <g>
      <defs>
        <linearGradient id="vpbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={L.top} />
          <stop offset="0.62" stopColor={L.mid} />
          <stop offset="1" stopColor={L.low} />
        </linearGradient>
        <linearGradient id="floorbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={L.low} />
          <stop offset="0.12" stopColor={L.far} />
          <stop offset="1" stopColor={L.near} />
        </linearGradient>
        <radialGradient id="hglow">
          <stop offset="0" stopColor={L.glow} stopOpacity={0.95} />
          <stop offset="0.35" stopColor={L.glow} stopOpacity={0.45} />
          <stop offset="1" stopColor={L.glow} stopOpacity={0} />
        </radialGradient>
        <clipPath id="vpclip">
          <rect x={VP.x0} y={VP.y0} width={VP.x1 - VP.x0} height={VP.y1 - VP.y0} />
        </clipPath>
      </defs>
      {/* outside the app window */}
      <rect x={-2000} y={-2000} width={W + 4000} height={H + 4000} fill={C.black} />
      <rect x={VP.x0} y={VP.y0} width={VP.x1 - VP.x0} height={HORIZON_Y - VP.y0 + 1} fill="url(#vpbg)" />
      <g clipPath="url(#vpclip)">
        <ellipse cx={VCX} cy={HORIZON_Y} rx={620} ry={210} fill="url(#hglow)" />
        <rect x={VP.x0} y={HORIZON_Y} width={VP.x1 - VP.x0} height={VP.y1 - HORIZON_Y} fill="url(#floorbg)" />
        <ellipse cx={VCX} cy={HORIZON_Y} rx={760} ry={90} fill="url(#hglow)" opacity={0.55} />
        {lines}
        {/* red X axis + green Y axis */}
        <line x1={VP.x0} y1={690} x2={VP.x1} y2={690} stroke={C.axisX} strokeWidth={2.5} opacity={0.85} />
        <line x1={VCX} y1={HORIZON_Y} x2={VCX + 40} y2={VP.y1 + 40} stroke={C.axisY} strokeWidth={2.5} opacity={0.85} />
      </g>
      {/* viewport overlay text */}
      <text x={VP.x0 + 18} y={VP.y0 + 32} fontFamily={FONT} fontSize={17} fill={C.uiText}>
        User Perspective
      </text>
      <text x={VP.x0 + 18} y={VP.y0 + 54} fontFamily={FONT} fontSize={15} fill={C.uiTextDim}>
        (1) Collection | Cube
      </text>
      {/* navigation gizmo */}
      <g transform={`translate(${VP.x1 - 70} ${VP.y0 + 80})`} fontFamily={FONT} fontSize={13} fontWeight={700} textAnchor="middle">
        <circle r={46} fill="#000" opacity={0.12} />
        <line x1={0} y1={0} x2={30} y2={10} stroke={C.axisX} strokeWidth={3} />
        <line x1={0} y1={0} x2={-14} y2={24} stroke={C.axisY} strokeWidth={3} />
        <line x1={0} y1={0} x2={0} y2={-32} stroke={C.axisZ} strokeWidth={3} />
        <circle cx={30} cy={10} r={10} fill={C.axisX} />
        <text x={30} y={15} fill="#111">X</text>
        <circle cx={-14} cy={24} r={10} fill={C.axisY} />
        <text x={-14} y={29} fill="#111">Y</text>
        <circle cx={0} cy={-32} r={10} fill={C.axisZ} />
        <text x={0} y={-27} fill="#111">Z</text>
      </g>
    </g>
  );
};

/** Header, toolbar, outliner/properties and timeline chrome. */
export const AppChrome: React.FC<{
  playFrame: number; // frame number shown on the timeline
  playing: boolean;
  playPressed: boolean;
  kayaInOutliner: number; // 0..1 highlight
  friendTag: number; // 0..1
}> = ({ playFrame, playing, playPressed, kayaInOutliner, friendTag }) => {
  const tabs = ["Layout", "Modeling", "Sculpting", "UV Editing", "Shading", "Animation", "Rendering"];
  const menu = ["File", "Edit", "Render", "Window", "Help"];
  const tlX0 = 200;
  const tlX1 = UI.rightX - 40;
  const totalF = 250;
  const phX = tlX0 + ((playFrame % totalF) / totalF) * (tlX1 - tlX0);
  const outliner = ["Camera", "Cube", "Light", "KAYA HD", "Cursor"];
  return (
    <g fontFamily={FONT}>
      {/* header */}
      <rect x={0} y={0} width={W} height={UI.top} fill={C.uiBg} />
      <line x1={0} y1={UI.top} x2={W} y2={UI.top} stroke={C.uiLine} strokeWidth={2} />
      <g transform="translate(22 16)">
        <rect width={18} height={18} rx={4} fill={C.select} />
        <circle cx={9} cy={9} r={4} fill={C.uiBg} />
      </g>
      {menu.map((m, i) => (
        <text key={m} x={60 + i * 70} y={31} fontSize={17} fill={C.uiText}>
          {m}
        </text>
      ))}
      {tabs.map((t, i) => (
        <g key={t} transform={`translate(${440 + i * 120} 8)`}>
          {i === 0 && <rect width={110} height={32} rx={6} fill={C.uiPanel2} />}
          <text x={55} y={22} textAnchor="middle" fontSize={16} fill={i === 0 ? "#fff" : C.uiTextDim}>
            {t}
          </text>
        </g>
      ))}
      <text x={W - 24} y={31} textAnchor="end" fontSize={15} fill={C.uiTextDim}>
        untitled.3d — Scene
      </text>

      {/* left toolbar */}
      <rect x={0} y={UI.top} width={UI.toolW} height={UI.timelineY - UI.top} fill={C.uiPanel} />
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i} transform={`translate(14 ${UI.top + 18 + i * 52})`}>
          <rect width={36} height={36} rx={6} fill={i === 0 ? C.playhead : C.uiPanel2} />
          <rect x={10} y={10} width={16} height={16} rx={3} fill="none" stroke={i === 0 ? "#fff" : PARTY[i % PARTY.length]} strokeWidth={2.6} transform={i % 2 ? "rotate(45 18 18)" : undefined} />
        </g>
      ))}

      {/* right panel: outliner + properties */}
      <rect x={UI.rightX} y={UI.top} width={W - UI.rightX} height={H - UI.top} fill={C.uiPanel} />
      <line x1={UI.rightX} y1={UI.top} x2={UI.rightX} y2={H} stroke={C.uiLine} strokeWidth={2} />
      <text x={UI.rightX + 20} y={UI.top + 34} fontSize={16} fill={C.uiText}>
        Scene Collection
      </text>
      <text x={UI.rightX + 34} y={UI.top + 64} fontSize={15} fill={C.uiText}>
        ▾ Collection
      </text>
      {outliner.map((o, i) => {
        const isKaya = o === "KAYA HD";
        const isCursor = o === "Cursor";
        const y = UI.top + 96 + i * 30;
        return (
          <g key={o}>
            {isKaya && kayaInOutliner > 0 && <rect x={UI.rightX + 6} y={y - 20} width={W - UI.rightX - 12} height={28} rx={4} fill={C.select} opacity={0.35 * kayaInOutliner} />}
            <circle cx={UI.rightX + 62} cy={y - 6} r={6} fill={isKaya ? C.hoodie : isCursor ? C.white : C.select} opacity={0.9} />
            <text x={UI.rightX + 78} y={y} fontSize={15} fill={isKaya && kayaInOutliner > 0.5 ? "#fff" : C.uiText}>
              {o}
            </text>
            {isKaya && (
              <text x={W - 20} y={y} textAnchor="end" fontSize={13} fill={C.select}>
                ⚠ unknown object
              </text>
            )}
            {isCursor && friendTag > 0 && (
              <text x={W - 20} y={y} textAnchor="end" fontSize={14} fill={C.hoodie} opacity={friendTag}>
                ♥ friend
              </text>
            )}
          </g>
        );
      })}
      <line x1={UI.rightX} y1={UI.top + 270} x2={W} y2={UI.top + 270} stroke={C.uiLine} strokeWidth={2} />
      {["Transform", "Location   0.00 m", "Rotation   0°", "Scale      1.000", "Visibility", "Viewport Display"].map((t, i) => (
        <text key={t} x={UI.rightX + 24} y={UI.top + 308 + i * 34} fontSize={15} fill={i === 0 || i === 4 ? C.uiText : C.uiTextDim}>
          {t}
        </text>
      ))}

      {/* timeline */}
      <rect x={0} y={UI.timelineY} width={UI.rightX} height={H - UI.timelineY} fill={C.uiBg} />
      <line x1={0} y1={UI.timelineY} x2={UI.rightX} y2={UI.timelineY} stroke={C.uiLine} strokeWidth={3} />
      <text x={24} y={UI.timelineY + 28} fontSize={15} fill={C.uiText}>
        Playback ▾   Keying ▾   View   Marker
      </text>
      {/* transport */}
      <g transform={`translate(832 ${UI.timelineY + 20})`}>
        {[-90, -54, 54, 90].map((dx) => (
          <rect key={dx} x={dx - 14} y={-14} width={28} height={28} rx={5} fill={C.uiPanel2} />
        ))}
        <g transform={`scale(${playPressed ? 0.85 : 1})`}>
          <rect x={-18} y={-16} width={36} height={32} rx={6} fill={playing ? C.playhead : C.uiPanel2} />
          {playing ? (
            <g fill="#fff">
              <rect x={-7} y={-8} width={5} height={16} />
              <rect x={3} y={-8} width={5} height={16} />
            </g>
          ) : (
            <path d="M-6 -9 L9 0 L-6 9 Z" fill="#fff" />
          )}
        </g>
      </g>
      <rect x={1180} y={UI.timelineY + 8} width={120} height={26} rx={5} fill={C.uiPanel2} />
      <text x={1240} y={UI.timelineY + 27} textAnchor="middle" fontSize={15} fill="#fff">
        {Math.floor(playFrame % totalF) + 1}
      </text>
      <text x={1330} y={UI.timelineY + 27} fontSize={15} fill={C.uiTextDim}>
        Start 1   End 250
      </text>
      {/* ruler */}
      <rect x={0} y={UI.timelineY + 44} width={UI.rightX} height={30} fill={C.uiPanel} />
      {Array.from({ length: 11 }).map((_, i) => {
        const x = tlX0 + (i / 10) * (tlX1 - tlX0);
        return (
          <g key={i}>
            <line x1={x} y1={UI.timelineY + 62} x2={x} y2={H} stroke={C.uiLine} strokeWidth={1.5} />
            <text x={x} y={UI.timelineY + 64} textAnchor="middle" fontSize={13} fill={C.uiTextDim}>
              {i * 25}
            </text>
          </g>
        );
      })}
      {/* keyframe diamonds */}
      {[0, 40, 75, 120, 160, 210].map((f, i) => {
        const x = tlX0 + (f / totalF) * (tlX1 - tlX0);
        return <rect key={i} x={x - 7} y={UI.timelineY + 100} width={14} height={14} fill={PARTY[i % PARTY.length]} stroke="#fff" strokeWidth={1.2} transform={`rotate(45 ${x} ${UI.timelineY + 107})`} />;
      })}
      {/* playhead */}
      <line x1={phX} y1={UI.timelineY + 44} x2={phX} y2={H} stroke={C.playhead} strokeWidth={2.5} />
      <rect x={phX - 22} y={UI.timelineY + 46} width={44} height={22} rx={5} fill={C.playhead} />
      <text x={phX} y={UI.timelineY + 62} textAnchor="middle" fontSize={13} fill="#fff" fontWeight={700}>
        {Math.floor(playFrame % totalF) + 1}
      </text>
    </g>
  );
};

export const PLAY_BUTTON = { x: 832, y: UI.timelineY + 20 };
export const TIMELINE_FLOOR = H - 62; // where things land inside the timeline panel
