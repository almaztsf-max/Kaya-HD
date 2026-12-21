import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { FPS, RENDER_FPS } from "./theme";

const K = RENDER_FPS / FPS; // storyboard frames -> output frames

// [frame, sfx file, volume] — every visible action gets a sound.
// Silences: f480-510 and f1100-1200 (the crash rumble rings into the second one = L-cut).
export const CUES: [number, string, number][] = [
  [20, "boot", 0.7],
  [55, "snore", 0.5],
  [112, "snore", 0.5],
  [218, "yawn", 0.5],
  [241, "blink", 0.5],
  [251, "blink", 0.4],
  [264, "blink", 0.4],
  [280, "ping", 0.6],
  [306, "step", 0.5],
  [315, "step", 0.5],
  [324, "step", 0.5],
  [333, "step", 0.5],
  [346, "click", 0.7],
  [362, "swish", 0.5],
  [384, "step", 0.7],
  [376, "whoosh", 0.7], // J-cut: starts before the reveal
  [450, "pop", 0.8],
  [511, "swish", 0.5],
  [540, "click", 0.9],
  [580, "click", 0.8],
  [584, "scrape", 0.6],
  [652, "squeak_down", 0.5],
  [700, "squeak_up", 0.5],
  [742, "boing", 0.7],
  [764, "growl", 0.6],
  [792, "whoosh", 0.7],
  [800, "swish", 0.5],
  [820, "thud", 0.9],
  [832, "click", 0.8],
  [834, "pop", 0.6],
  [862, "click", 0.8],
  [872, "whoosh", 0.5],
  [885, "bonk", 0.7],
  [892, "whoosh", 0.5],
  [900, "bonk", 0.7],
  [916, "bonk", 0.9],
  [946, "click", 0.7],
  [960, "whoosh", 0.7],
  [975, "crack", 1.0],
  [990, "bonk", 0.9],
  [1000, "whirr", 0.6],
  [1023, "whoosh", 0.7],
  [1036, "whoosh", 0.6],
  [1046, "whoosh", 0.6],
  [1056, "whoosh", 0.6],
  [1066, "whoosh", 0.6],
  [1076, "whoosh", 0.7],
  [1089, "crash", 1.0],
  [1205, "sadblip", 0.6],
  [1222, "groan", 0.5],
  [1242, "step", 0.4],
  [1251, "step", 0.4],
  [1305, "pop", 0.9],
  [1305, "sparkle", 0.6],
  [1336, "chirp", 0.7],
  [1365, "swish", 0.5],
  [1393, "click", 0.9],
  [1401, "whoosh", 0.5],
  [1415, "step", 0.6],
  [1475, "clap", 1.0],
  [1476, "sparkle", 0.7],
  [1626, "yawn", 0.5],
  [1645, "swish", 0.4],
  [1672, "snore", 0.4],
  [1680, "powerdown", 0.6],
  [1712, "ding", 0.7],
];

const Hum: React.FC<{ from: number; to: number; vol: number }> = ({ from, to, vol }) => (
  <Sequence from={from * K} durationInFrames={(to - from) * K}>
    <Audio
      src={staticFile("sfx/hum.wav")}
      loop
      volume={(f) => interpolate(f / K, [0, 20, to - from - 6, to - from], [0, vol, vol, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
  </Sequence>
);

export const Sound: React.FC = () => (
  <>
    <Hum from={0} to={480} vol={0.22} />
    <Hum from={510} to={1090} vol={0.2} />
    <Hum from={1215} to={1400} vol={0.15} />
    {CUES.map(([f, name, vol], i) => (
      <Sequence key={i} from={f * K} durationInFrames={120 * K} name={name}>
        <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
      </Sequence>
    ))}
    {/* the reward: music only plays after the friendship turn */}
    <Sequence from={1400 * K} durationInFrames={300 * K} name="music">
      <Audio
        src={staticFile("sfx/music.wav")}
        volume={(f) => interpolate(f / K, [0, 4, 220, 280], [0, 0.6, 0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
    </Sequence>
  </>
);
