---
name: cinematic-reels
description: Turn a single supplied voiceover into an edited cinematic 9:16 3D story Reel locally, using the recovered Battleworld renderer, original rigs, material maps, portals, 3D camera shots and exports. Use on all animatorpookie story animation requests.
---

# Voiceover to Reel (local)
Operate from the repository root. Read `battleworld/WORKFLOW.md` for commands. The user gives voiceover only; do not require script, storyboard, editing or manual asset preparation. Only ask if the file truly cannot be found/accessed or an irreducible creative decision is necessary.

- Use the local Windows IDE/workspace. First-time setup: run `setup-antigravity.ps1` in PowerShell. Do not repeatedly reinstall. Never spend paid video/image/audio API credits, replace the supplied narrator, or upload private inputs.
- Save all narration, transcription, project plans, temporary footage and exports under ignored `private/` or `renders/`. Read local audio, duration, word times and prior episode context. Transcribe using local Whisper; proofread against audio.
- Read `battleworld/clips.json` and use the closest relevant actual procedural scenes. For a fresh event, author or extend scene code using the recovered material, camera, rig and compositing techniques. Keep character identity continuous. Do not recycle an unrelated clip or merely swap its caption.
- Create one plan JSON from the word cues. Each shot maps to one continuous source interval, and must illustrate speech. Use hard cuts on the 24 fps grid. Start with meaningful action, clear faces and large readable visuals, short recap only for sequels, a reveal and cliffhanger. Do not invent confirmed movie news from fan theories.
- Render preview; inspect the contact sheet and fix motion, clipping, awkward faces, lighting, type, incorrect continuity. Then render draft if needed and final balanced for 8 GB/RTX 3050. Use full only if requested; the default is a 540x960 scene upscaled to 1080x1920. No external music. Use optional isolated foley lightly.
- Report actual percentage and rolling ETA from renderer logs, preserve cached frames on continuation. Read QA, review video and audio sync, and fix flagged issues. Deliver MP4 first, then cover and caption/hashtags. Never post automatically.
- Minimize model usage: use existing code and assets, make one plan and targeted changes. Do not repeatedly load all recovered JS files or embedded material maps into the model context. Run scripts instead of emitting regenerated code. Use no ZIP by default.
