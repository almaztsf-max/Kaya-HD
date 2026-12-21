import React from "react";
import { Composition } from "remotion";
import { Episode01 } from "./Episode";
import { FPS, RENDER_FPS, W, H, DURATION } from "./theme";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Episode01" component={Episode01} durationInFrames={(DURATION * RENDER_FPS) / FPS} fps={RENDER_FPS} width={W} height={H} />
  </>
);
