# Cinematic Reels

An agent skill for turning a script or a recorded voice into a vertical 3D story. The agent writes a shot plan and scene, then a local Three.js and FFmpeg runner renders the frames, mixes audio, typesets captions and checks the exported MP4.

![Four shots from The Last Gate, the original sample scene](docs/frames.jpg)

## Try it with an agent

Copy [skills/cinematic-reels](skills/cinematic-reels) into your agent's skills directory. For a Codex project, put the complete directory at `.agents/skills/cinematic-reels`. You can also ask a coding agent to read [SKILL.md](skills/cinematic-reels/SKILL.md) directly.

> Use $cinematic-reels to turn my recording into a 9:16 3D short. Start with a brief recap. Stage the chase in a sunlit arena and make the final reveal readable without audio. Inspect the frames at 2, 4, 7 and 9 seconds. Deliver the MP4, subtitles, cover and editable scene.

The included ten-second example, *The Last Gate*, follows a mechanical scout. A new story needs its own scene choreography. The runner takes a timed plan and scene code. It does not infer a 3D scene or transcribe a recording on its own.

## Render the example

Install Node.js 20+, npm and FFmpeg with ffprobe, libx264 and AAC. Run these commands at the repository root. Chromium requires WebGL 2. Software rendering works but is slower.

```sh
npm install
npx playwright install chromium
npm test
npm run preview
npm run draft
```

Check `renders/preview/checks.jpg` and `renders/draft/story.mp4`. For a native 1080×1920 export with two temporal samples per frame run `npm run render`. To use the lighter 720p scene pass with full-resolution captions, run

```sh
node skills/cinematic-reels/scripts/reel.cjs skills/cinematic-reels/assets/example.json renders balanced
```

## Adapt the style

- Edit a copy of [example.json](skills/cinematic-reels/assets/example.json). Set `voice` to your narration path relative to the plan and remove `duration` to use the audio length. Set `handle` for branding.
- Copy [scene.js](skills/cinematic-reels/scripts/scene.js). Change the meshes, shot names and actions to match your script. Pass the new scene as the fourth argument after the plan, output directory and mode.
- Run the same command after an interruption to reuse completed frames. The render prints the frame count and estimated time. Encoding and checks follow.
- Review `qa.json` and the finished movie. The checks cover format, duration, decoded frame count, black frames and single-frame brightness spikes. Listen for dialogue timing separately.

See [direction notes](skills/cinematic-reels/references/direction.md) and [runner guide](skills/cinematic-reels/references/runner.md) for the camera, lighting, sound, captions and scene interface.

## Privacy and dependencies

Run trusted scene code only. Use a separate working directory for private recordings and outputs. Publishing is separate from rendering. This example includes no personal recordings, character footage or API keys. The browser bundle contains Three.js r170 and geometry helpers under the [Three.js MIT license](skills/cinematic-reels/assets/THREE-LICENSE.txt).


## Antigravity — voiceover-only local pipeline

Open this repository in the **local Windows Antigravity IDE**. The `.agents/skills/cinematic-reels/SKILL.md` skill triggers from `/cinematic-reels`. Ask the agent to run `setup-antigravity.ps1` once. Then attach a voiceover and say `/cinematic-reels render my voiceover`.

The `battleworld/` folder contains recovered procedural 3D scenes (arena, dinosaur chase, armored hero, portal traveler, cosmic world fragments and masked ruler), the original shader pipeline, portable material-map copies, word-timed local Whisper transcription, reusable clip catalog, typography, progress/resume and MP4 QA. It generates an original scene plan or targeted code changes for each story. No paid generation API is required; Antigravity model usage limits still apply. See [the workflow](battleworld/WORKFLOW.md). The archived scene predates the final face revision, so this release uses newly modeled faces and compact default texture maps. Full-resolution original maps can be imported privately. It is not a pixel-identical recreation of the final reel.

