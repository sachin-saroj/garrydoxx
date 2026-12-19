# GarryDoxx JS production handoff

## Entry point

Read ENSEMBLE.md for the current actor library and mandatory per-frame evidence before starting an episode.

Use the repository root and read AGENTS.md, both .agents/rules production files and .agents/skills/garrydoxx-animation-studio/SKILL.md. Confirm the active renderer by running:

    python js-studio/studio.py check

The sole renderer for new work is garrydoxx-js-webgl-1. The approved pilot uses Three.js r187, WebGL, an illustrated Canvas puppet layer, Node and Chrome. The master uses FFmpeg. The common Python QA and memory tools under cartoon-short-kit are utilities only. Never auto-switch to an earlier renderer or old director skill. If dependencies, fonts or source are missing, diagnose the JS route and report blockers. Do not silently render another way.

## First machine or renderer change

Use a fresh output directory outside the source tree. Set CHROME to a trusted local Chrome executable when the default Windows location differs. Run the following from the repo root:

    python js-studio/studio.py proof --out js-studio/runs/proof-01
    python js-studio/studio.py pilot --out js-studio/runs/pilot-01

The second command is silent by default. On the original machine add --audio with the local approved sound.m4a path to compare the pilot mix. Audio and generated media stay outside Git. Record Node, browser, GPU, renderer, output dimensions and any change in the 225-frame sequence. An exact JPEG mismatch returns a nonzero exit even when GPU differences are tiny. Keep run.json, inspect changed frames, compare the hand/corner coordinates and crowd timing against motion.json and review the movie. Report exact differences and visual acceptability separately. Do not replace baselines to force success. Stop on unexplained differences.

## Episode plan

1. Bind original voice, mark word timing, research facts and define a visible consequence for each beat. Record actor and move IDs, object ownership, visible proof, expected contact range and sound. Use the local skill's scripts/studio.py plan and observe with episode-specific evidence. Never treat planned character briefs or synthetic fixtures as production assets.
2. Write a per-episode plan in shorts/<slug>/ with cast sheet, original art, lighting, setting, camera and state at cuts. Create a separate JS preview with python js-studio/studio.py new --episode <slug>. Keep the pilot immutable.
3. In js-studio/episodes/<slug>/ implement original market.js (set) and film.js (timeline), adapt cast.js, and inspect the resulting source. The filename market.js is the set entry even for interiors. Use the local vendor imports, index canvas, draw by frame, render protocol and evidence structure from the pilot. No extra network imports. Only the allowlisted runtime files are served. The preview launcher supports 225 frames at 30 fps. Provide a 7.5 s AAC excerpt preserving narration speed. For variable lengths use the episode command below.
4. Run python js-studio/studio.py preview --episode <slug> --audio <mix.m4a> --out js-studio/runs/<unique-name>. Review representative poses and the action at normal speed, half speed and muted. Correct contact, occlusion, identity, scale, gaze, queue behaviour, timing and framing. A matching anchor alone cannot establish real grip. Existing puppets are screen-projected and need authored depth handling.
5. Show the corrected motion test before full production. Keep intended episode narration, licenses and continuity. After approval, use the same JS episode route at 1080 × 1920 and 30 fps. Use per-shot checkpoints. Never promote preview media to final output.
6. Test the encoded master using the local skill movie command and cartoon-short-kit/cartoon-short-kit/tools/qa_gates.py. Preserve the file hash and report, check every requested action visually and review captions and audio. Any required FAIL or UNVERIFIED stays in review. Deliver editable sources and working files. Upload, scheduling, Git push and migration require the user's direction.

## Cleanup

Keep original narration, licensed assets, editable projects, source, masters and referenced media. Use unique scratch directories. Remove intermediate frame sequences only after checking source, final decode and production status. Never delete a tracked or unique file based on extension alone.
## Variable-length candidate
From the repository root run `python js-studio/studio.py new --episode <slug>`. Set frames in episode.json to the nearest integer to the measured AAC duration times 30. Keep fps 30 and the generated engine and slug. In market.js export renderer (Three.js WebGLRenderer). In film.js export draw(f) which paints a complete frame and returns {f, ...evidence}. Keep the 540 by 960 logical coordinate system. Omit the pilot startup loop. The launcher injects capture.js into a temporary copy and sets the output to 1080 by 1920.

Run `python js-studio/studio.py episode --episode <slug> --audio <single-track-AAC.m4a> --out <fresh-directory>`. Inspect candidate.mp4, run.json and audit.json. Verify the decoded motion and actual physical contacts separately. A successful encode is only a transport test. Add tested per-shot resume before long production. See ENSEMBLE.md.

## Required location review
Read js-studio/WORLD.md before designing any new scene. Use js-studio/lib/world.js and lib/locations3d.js as shared tools. Author the actual location around the story and change structural layout, depth, use, weather and lighting across episodes. Keep worlds in episode.json, report measured world focus per frame, inspect world-review.json plus actual wide, action and reverse frames. Reject generic shapes, placeholder skies, repeated rooms, glare, hidden action and empty foreground. Prop counts and passing tests alone cannot approve art. The diagnostic stills are never production templates.

## Required direction and sound pass
Read js-studio/DIRECTING.md. Use lib/direction.js, stage.frame and stage.inspect with real visible faces, objects and obstacles. Return shot and regions on every frame. Rehearse camera, grip, eyeline, background movement and reaction as one action. Check decoded footage for cropped hair, partial occlusion, foot slide and distracting foreground. Use episodes/pressure-test as integration evidence only. Audition story-specific music, ambience and material-matched effects from tools/soundbank.py, exclude recent IDs, verify creator licences, keep credits and log actual final cues. No habitual stock swoosh, repeated score or default benchmark music. Preserve runs/soundbank and its history. Never publish automatically.
