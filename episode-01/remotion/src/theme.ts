// One place for colours, sizes and timing (claude-remotion-skill rule).
export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const DURATION = 60 * FPS; // 1800 frames
export const s = (sec: number) => Math.round(sec * FPS); // seconds -> frames

export const C = {
  black: "#0d0d10",
  ink: "#141418",
  hoodie: "#e8262f",
  hoodieDark: "#b0161f",
  white: "#f6f6f2",
  eye: "#ffffff",
  // 3D app UI (original, generic dark theme)
  uiBg: "#232327",
  uiPanel: "#2d2d32",
  uiPanel2: "#36363c",
  uiLine: "#18181b",
  uiText: "#b9b9c0",
  uiTextDim: "#7c7c85",
  viewport: "#3a3a40",
  viewportTop: "#2b2b31",
  grid: "#4a4a52",
  gridMajor: "#55555e",
  axisX: "#d9434d",
  axisY: "#7fbf3f",
  axisZ: "#3f7fd9",
  select: "#ff9a1f",
  selectActive: "#ffcf5a",
  meshLight: "#c9c9cf",
  meshMid: "#a3a3ab",
  meshDark: "#7d7d86",
  sphere: "#b8b8c0",
  cone: "#b0b0b8",
  keyframe: "#e6c24a",
  playhead: "#4a8cff",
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
