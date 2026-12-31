# Battleworld production workflow

This is the portable Three.js renderer from the saved Battleworld episodes, with material shaders, arena architecture, dinosaur, armor, camera tracking, portals, cosmos and masked ruler. The character source snapshot predates the final face revision: this implementation uses newly modeled original facial geometry (no photo textures). Included maps are 384px copies of the source packed material maps and imported original maps are supported. The visual style is retained, but exact pixel parity with past renders is not promised.

## One-time Windows setup
Open this Git repository in the **local** Antigravity IDE. From the repository root run:

```powershell
powershell -ExecutionPolicy RemoteSigned -File .\setup-antigravity.ps1
```

This installs missing free prerequisites with winget, Node dependencies, Chromium, a Python virtual environment and faster-whisper. The first transcription downloads the open Whisper model. Disk and internet are needed for setup/model installation; no paid generation API is called. Antigravity's own model quota still applies. For hardware rendering choose the high-performance GPU for Chromium in Windows graphics settings if needed. Default balanced fits the intended 8GB/RTX 3050 class; measured performance depends on hardware/drivers.

## Each new narration
1. Copy the attached file into private/ (or use an accessible local path).
2. Transcribe, locally, preserving word timestamps:
```powershell
.\.venv\Scripts\python.exe battleworld/transcribe.py private/voice.wav private/transcript.json
```
Use --language hi or en only when helpful; --model small for tougher speech if memory/time allow. Verify names and mixed Hindi/English against the voice. If ffprobe cannot decode the audio, convert with ffmpeg first. 
3. Create private/plan.json, using transcript duration and captions. See example.json and clips.json. All time values are seconds. `voice` can be relative to the plan or absolute. `title`, `series`, `part`, `handle`, `cover` control the cover. Caption rows are [start,end,text,color,optionalY]. No overlaps. `shots` rows are [start,clipName] or [start,clipName,{scene,from,to}]. Source scene files live in scenes/. Custom names require a scene and a continuous source interval. Do not span unrelated camera cuts or stretch action excessively; build additional shot-specific animation instead.
4. Review stills before final:
```powershell
node battleworld/render.cjs private/plan.json renders/my-reel preview
node battleworld/render.cjs private/plan.json renders/my-reel balanced
```
Use draft for motion tests and full for native 1080p if requested. Balanced default renders at 540x960 then composites at 1080x1920. Set `$env:REEL_WIDTH=720` for higher 3D detail if GPU memory permits. A 56s video has 1344 frames; rendering is real work and can take minutes. Reuse unchanged plan/scene/mode after interruption.
5. Review checks.jpg and qa.json, check the full MP4 for dialogue sync, and deliver story.mp4, cover.jpg and a short caption + relevant hashtags in chat. No ZIP, no automatic posting.

## Add new action/environment
The six scene scripts are complete standalone WebGL scenes. Each defines `window.start(maps)` and `window.draw(t)`. The renderer creates a canvas, loads the existing engine.js, supplies packed RGBA material maps, and calls draw with source time. Copy a relevant scene to a new trusted JS file in battleworld/scenes; adapt models, camera and choreography, add a continuous clip interval to clips.json or specify it in a plan override. Do not rewrite the whole renderer or use screen warps. Preserve deterministic poses, avoid client network calls and initialize/reset visibility per shot. This lets the model generate small patches for new visuals.

## Restore exact original material resolution (optional)
If you have your saved Battleworld-Character-Scenes.zip, import only the six material maps locally:
```powershell
.\.venv\Scripts\python.exe battleworld/import-maps.py "C:\path\Battleworld-Character-Scenes.zip" private/maps
$env:REEL_MAPS = (Resolve-Path private/maps).Path
```
No photos, voice tracks, or private source archive should be uploaded to the public repository. Original texture maps can improve high-resolution detail. The full revised facial meshes were not preserved in that archive. New faces are procedural.

No downloaded external soundtrack is used. Narration is kept; isolated procedural hits/rush/ping effects are optional. Assets and audio remain local.
