// One place for colours, sizes and timing (claude-remotion-skill rule).
export const FPS = 30; // storyboard clock: all keyframes and cues are written in these frames
export const RENDER_FPS = 60; // output frame rate (motion is sampled between storyboard frames)
export const W = 1920;
export const H = 1080;
export const DURATION = 60 * FPS; // 1800 frames
export const s = (sec: number) => Math.round(sec * FPS); // seconds -> frames

export const C = {
  black: "#0d0d10",
  ink: "#141418",
  hoodie: "#ff2b3a",
  hoodieDark: "#c2122a",
  white: "#f6f6f2",
  eye: "#ffffff",
  // 3D app UI (original, generic dark theme)
  uiBg: "#2a2760",
  uiPanel: "#37337a",
  uiPanel2: "#4a45a0",
  uiLine: "#17153a",
  uiText: "#e4e2ff",
  uiTextDim: "#a7a2e0",
  viewport: "#3a3a40",
  viewportTop: "#2b2b31",
  grid: "#4a4a52",
  gridMajor: "#55555e",
  axisX: "#ff4d5e",
  axisY: "#7be84a",
  axisZ: "#3f9bff",
  select: "#ff9a1f",
  selectActive: "#ffcf5a",
  meshLight: "#c9c9cf",
  meshMid: "#a3a3ab",
  meshDark: "#7d7d86",
  sphere: "#b8b8c0",
  cone: "#b0b0b8",
  keyframe: "#ffd23f",
  playhead: "#2f9bff",
};

export const FLOOR_Y = 720; // characters stand on this world line
export const HORIZON_Y = 330;
// UI layout (world coordinates == 1080p app window)
export const UI = {
  top: 48, // header bar height
  toolW: 64, // left toolbar width
  rightX: 1600, // properties/outliner panel starts here
  timelineY: 850, // timeline panel top
};
