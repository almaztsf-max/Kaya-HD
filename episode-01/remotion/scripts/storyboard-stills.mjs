// Renders storyboard panels (key frames of the episode) as PNGs.
// Usage: npm run stills            -> ../storyboard/panel_XXXX.png
//        node scripts/storyboard-stills.mjs out/check 100 340 452   (custom dir + frames)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const outDir = resolve(root, args[0] ?? "../storyboard");
const frames = args.length > 1 ? args.slice(1).map(Number) : [100, 270, 350, 452, 560, 720, 800, 850, 916, 975, 1060, 1092, 1210, 1285, 1340, 1393, 1475, 1560, 1670, 1760];
mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Episode01" });
const K = composition.fps / 30; // panel numbers are storyboard frames (30 fps)
for (const frame of frames) {
  const output = join(outDir, `panel_${String(frame).padStart(4, "0")}.png`);
  await renderStill({ composition, serveUrl, output, frame: Math.round(frame * K), scale: 0.5 });
  console.log("rendered", output);
}
