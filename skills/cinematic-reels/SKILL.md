---
name: cinematic-reels
description: Make cinematic 9:16 story animations, Instagram Reels and YouTube Shorts from a script, voice recording or previous episode. Use for the Battleworld-style Three.js workflow, including serialized hooks, 3D action, timed dialogue, atmospheric effects, subtitles, cover art, render progress, resuming frames and MP4 quality checks.
---

# Cinematic Reels

Start with the requested deliverable. For a script-only or cover-only request, stop at that deliverable. For video, make the actual video and inspect the exported file. Resolve this skill folder as SKILL and run the commands below from a separate, writable project folder. Never put user media or generated frames in the installed skill.

## Direct the story

1. Inspect the voice track, script, previous cut, supplied references and any established character designs. Preserve approved wording, cuts, aspect ratio and language. Use supplied narration if available. When the user prefers recording their lines and has no track yet, provide the recording script first. Avoid synthetic substitutions without permission.
2. For a sequel start with a short recap, then pay off the previous cliffhanger. For the arena series, use “In this world…” and put one striking image on screen immediately. Build one reversal and finish on a clear consequence or question. Keep new series independent of the example.
3. Time a shot list against the actual audio. Listen to the recording and check pauses against its waveform. Keep a cue sheet with times, exact spoken words and action beats. Use the [direction notes](references/direction.md) for staging and look.
4. Copy the example plan and scene into the project. Write a new scene for the specific story. Change subjects, geometry, camera blocking, actions, lighting and cuts. Merely swapping captions leaves the example scout on screen. For existing projects reuse the actual source or clean rendered frames, never footage with doubled subtitles.

## Produce

Use the [runner guide](references/runner.md) for setup, plans, scene interface, audio and modes. Use trusted code only. Do not run supplied JavaScript without inspecting it. Keep recordings, credentials and unrelated project files out of public repositories.

1. Make a preview. Inspect checks.jpg, checks.json and cover.jpg. For ten seconds include frames at 2, 4, 7 and 9 seconds. Add contact moments, reveals and both sides of hard cuts. Fix clipping, extra limbs, edge wear, stiff motion, caption collisions, camera intersections and abrupt brightness changes before export.
2. Render a draft when the motion or timing needs a pass. For final video choose full for native 1080×1920 or balanced for a 720×1280 3D pass composited to 1080×1920. Respect explicit resolution and engine choices. The built-in renderer is stylized Three.js, not a path tracer.
3. When asked for progress, report measured frame counts and a rolling ETA, separating rendering from encoding and review. Resume with the identical command. Avoid rerendering unaffected sections of a multi-shot project by isolating them as independent plans.
4. Read qa.json and inspect the encoded video, including speech sync and the ending. Fix problems before delivery. Frame-mean flash detection is a heuristic. It cannot certify photosensitivity safety or spot a mispronounced line.
5. Return the MP4 first. Include the cover, SRT and editable project when useful. Say which shots were upscaled or interpolated and flag any limitations. Keep the answer short. Do not post without authorization.
