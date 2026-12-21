# Kaya HD — animated series

**YouTube channel:** Kaya HD
**Hero:** KAYA HD, an original stick figure in a red hoodie who lives inside the computer.

| Episode | Title | Length | Status |
|---|---|---|---|
| 1 | Hello, World | 60 s | Ready to render |

## Episode 1 — Hello, World
KAYA HD wakes up inside a 3D program, gets pushed around by the mouse Cursor, wins the fight, then fixes the broken Cursor and becomes its friend. No dialogue: action and sound only.

```
episode-01/
├── SCRIPT.md            1-minute script + beat sheet (frame-accurate)
├── STORYBOARD.md        storyboard with rendered panels
├── storyboard/          storyboard images (made with `npm run stills`)
├── blender/
│   ├── kaya_hd_ep01_scene.py   builds the 3D scene (run in Blender)
│   └── kaya_hd_ep01.blend      created when you run the script
└── remotion/            the video project (React + Remotion)
    ├── src/Episode.tsx         scene renderer
    ├── src/tracks.ts           all animation keyframes + camera
    ├── src/Sound.tsx           sound cue sheet
    ├── src/components/         KayaHD rig, Cursor, props, app UI
    ├── scripts/make-sfx.mjs    synthesizes all SFX + music (no licences needed)
    └── public/sfx/             .wav files, generated automatically before each render
```

## How to render Episode 1 (Mac)

You need **Node.js 18 or newer** (check with `node -v`). Open the **Terminal** app and run:

```bash
cd ~/path/to/Kaya-HD/episode-01/remotion
```

```bash
npm install
```

```bash
npm run render
```

The finished video is saved to `episode-01/remotion/out/kaya-hd-episode-01-final.mp4` (1920×1080, 60 fps, 60 s, with sound). The first render downloads a small headless browser and takes a few minutes.

### Preview and tweak in the browser (optional)
```bash
npm run studio
```
This opens Remotion Studio at http://localhost:3000. Click **Episode01** on the left, then press **Space** to play. To render from here, click **Render** (top right), keep the defaults (H.264), and click **Render video**.

### Change the sounds
Edit `scripts/make-sfx.mjs`, then run `npm run sfx` to rebuild every `.wav`.

## Blender scene
Open `episode-01/blender/kaya_hd_ep01.blend` in Blender 4.1+ and press **Space** to play the blocking animation. To rebuild it from the script: open Blender, go to **Scripting**, click **Open**, pick `kaya_hd_ep01_scene.py`, and click **Run Script** (▶).

To render the 3D version: **Render ▸ Render Animation** (Ctrl+F12). Frames go to `episode-01/blender/render/`.

## Tools used
- **lemo-opuscar**: film-direction rules (hook in 3 s, one subject/goal/turn, ending that echoes the opening, ≥4 camera moves, two silences before the peak)
- **video-shotcraft**: shot craft (max 3 camera slams, holds, one technique per shot, deterministic animation, a sound for every action)
- **claude-remotion-skill**: Remotion motion rules (eased/spring motion, timing from fps, one theme file)
- **mcp-for-blender**: the Blender scene script can be run through the Blender MCP add-on
- **Haru**: not used in Episode 1, because there's no dialogue. It's planned for KAYA HD's voice in later episodes.

## Rebuild the Blender file from the Terminal (optional)
```bash
"/Applications/Blender 2.app/Contents/MacOS/Blender" -b -P episode-01/blender/kaya_hd_ep01_scene.py -- --render-stills
```
This writes `episode-01/blender/kaya_hd_ep01.blend` and 9 storyboard stills in `episode-01/blender/stills/`.
