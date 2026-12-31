# Runner guide

Use Node.js 20 or newer and FFmpeg with ffprobe, libx264 and AAC. The included browser bundle exposes Three.js r170, RoundedBoxGeometry and mergeGeometries under window.Kit. The license is in assets/THREE-LICENSE.txt. The scene runs locally without network fetches. Leave Chromium sandboxing enabled where supported. Use a trusted executable through CHROME_PATH when needed.

From a fresh project folder with SKILL pointing to this directory, run

```sh
npm install playwright
npx playwright install chromium
cp "$SKILL/assets/example.json" plan.json
cp "$SKILL/scripts/scene.js" my-scene.js
node "$SKILL/scripts/reel.cjs" plan.json renders preview my-scene.js
node "$SKILL/scripts/reel.cjs" plan.json renders draft my-scene.js
node "$SKILL/scripts/reel.cjs" plan.json renders balanced my-scene.js
```

Use full in the last command for native HD. On PowerShell set $SKILL to the skill folder and use Copy-Item in place of cp. Keep the project on a drive with room for frames. A 50 second episode contains 1,200 frames. For slow machines preview the shots before committing to full. Run separate exports into separate output folders.

## Plan

Read assets/example.json. Seconds are measured from the start. Set title, series, part, optional handle, cover time and shots. Each shot is [start, name]. Start at zero and increase strictly. Use cut times on the 24 fps grid where possible. Shots should last at least one frame.

- Set voice to the narration filename relative to the plan. Remove duration for automatic timing. A supplied duration differing by more than 80 ms stops rendering. Without narration set duration in seconds. The runner accepts 0.5–300 seconds. Export rounds up to the next whole frame. If a compressed stream has inaccurate duration, decode it to PCM WAV first.
- Each caption is [start, end, text, optionalColor, optionalY]. Use gold, ice or white. Vertical position is in 1920-height coordinates from 200 through 1490. Cues cannot overlap. This runner does not transcribe speech. Write and check cues against the audio. Burned text uses uppercase and the SRT preserves original case.
- Each optional effects entry is [time, kind, optionalGain]. Choose hit, rush or ping. Start around 0.1–0.18. For an existing mixed WAV use voice and an empty effects array.
- Optional checks is an array of seconds for inspection. The first frame, shot starts, cover time and last frame are also included.

## Scene contract

The fourth argument is a trusted local JS file. Omitting it runs the sample scene. Define window.createScene(T, renderer) and return a synchronous function receiving {time, shot, progress, index, start, end, config}. Call renderer.render(world, camera) once per sample. Time is absolute seconds, progress is local to the current shot, and index is zero-based. Shot names are dispatched by your function. Use meshes, articulated groups, authored curves and material maps. Inline approved assets locally. Avoid asynchronous fetches or a free-running animation loop. Render identical poses for the same time, including when preview frames are requested out of order.

## Outputs

Each mode has its own folder. Preview creates a 360×640 still set, contact sheet, time map, cover and captions. Draft encodes at 360×640. Balanced upscales the 720×1280 scene under sharp 1080×1920 type. Full renders 1080×1920 with two temporal samples over a 180° shutter window. All video modes output story.mp4, cover.jpg, captions.srt, checks.jpg, checks.json and qa.json. These modes do not interpolate frames.

Frame folders are keyed to the plan, render code and mode. Rerun after interruption to reuse completed frames. Remove a damaged frame to regenerate it. For a new cut use a fresh output folder or archive the old final files first. Review frames flagged by the checker. Use the frame number divided by 24 to locate a problem. If intentional black or flash frames are reported, inspect and explain before accepting the result.
