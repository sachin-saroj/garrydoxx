# GarryDox V6 production contract

**Physical performance and location checks** - Read references/shot-life.md before staging. Use the shared V6 physical cues, planted steps, named mapped landmarks and independent set motion. Check the lead inside each shot and record actual moving props. Run python js-studio/tools/test_shot_life.py from the repo. Resolve shot_life failures before review. Never replace studio.py with a custom capture or count camera drift as acting.


The project copy is authoritative. Use the existing garrydoxx-js-webgl-1 renderer. New stories use illustrated V6 cast and dimensional WebGL sets. Older GD/volume human defaults, archived examples, skill-side render wrappers, alternate puppets and raw encoders cannot substitute for production. Preserve historical projects. Never use a generated still as an animated character.

## Start here

Read AGENTS.md and both production rules. From the repo run python js-studio/studio.py check and python js-studio/tools/test_production_lock.py --render. In js-studio/character-v6 run npm test, node run.cjs audit, node verify.cjs --audit, node run.cjs test and python sheet.py. Inspect board.jpg against reference.jpg, particularly the opposing grips, box weight and independent crowd responses. Use references/ink146 for visual casting. The old browser only lists historical looks. If dependencies are unavailable report them and ask before downloading. No auto-fallback. The reference runner is a rehearsal, never a delivery path.

## Story and pacing

Use episodes/shopping-cart-fake-crowd as the worked structure. Verify the incident by reading sources. Record exact supported claims and article URLs in both plan and RESEARCH_EVIDENCE.md. Cite two independent sources, flag inventions and separate dramatization. Use the SHA-256 of UTF-8 evidence after normalizing line endings to LF and stripping any BOM. Set verified only after reading. A checksum records which notes were used. It cannot verify truth. Never fill fields just to pass. Reject fake incidents, quiz packaging, spoilers and made-up time claims.

At 1.0x time the native voice. Mark the actual start and end of each beat, keep total seconds aligned to the 30 fps timeline, and listen for rushed delivery. Stay near 40–58s and 110–170 words. A documented pacing exception can explain an unusually short or long story. Review any beat above 220 WPM or average above 195. Re-record or rewrite when needed. Do not speed up the voice. Give 3–15 seconds two visible changes of situation after the hook. Describe what the actor does and what changes in the world. No opening lecture, money board or detached narrator gesture.

Run python js-studio/tools/story_gate.py js-studio/episodes/SLUG/plan.json. Only exit 0 proceeds. It checks structure, never comedy or truth. Run python js-studio/studio.py new --episode SLUG once. It can initialize a plan-only folder. Keep audio assets, modules and artwork stable before preview. Author film.js and market.js. Read PERFORMANCE.md, WORLD.md and DIRECTING.md. Maintain the renderer sample contract, direction probes, performance, world and spatialGrips evidence. Do not copy CHIK choreography.

## Visual direction

Create each actor once with inkVolume(scene, id) from cast.js. At each sample call actor.pose(seconds, score, opts, hands) before WebGL render. Use the same scene and camera for the set, the real props and the characters. Root units are design units with Y up. Use a parent group for world scale and rotation. Set a unique ID per simultaneous actor. The old act(ctx, ...) drawing API is internal and for historical rehearsals only. Read cinema.md for the current renderer and rehearsal commands. Old scene.mjs, viewer and plane examples show timing or historical work only. Follow the dimensional proof for visual approval.

The eyes find the object before the head turns. Anchor neck to torso. Shift hips over the supporting foot before reaching. Close fingers around the correct side of the prop before lift. Track the prop under camera movement. Release only once the second hand or surface supports it. A projected target alone cannot prove physical contact. Validate with independent sockets, perturbation tests and close-ups. Adapt projection when the drawing plane moves. Never claim universal gripping from the CHIK carton example. Give each witness a job, target and delayed response. Motivate camera travel with the actor's decision. Show the key contact uncut. Compare footage with sound and muted.

## Review and release

Use a 225-frame preview config with matching shots and 7.5s AAC from the final mix. Render under js-studio/runs/RUN using python js-studio/studio.py preview --episode SLUG --audio MIX.m4a --out js-studio/runs/RUN. Then python js-studio/tools/preview_hook_qa.py SLUG --video js-studio/runs/RUN/preview.mp4. Exit 2 means pending review. Inspect the whole motion at 1x, not just keyframes. Separately inspect the 3–15s plan against narration. Show the owner the preview. Do not approve your own work.

Only after explicit owner acceptance, record preview_qa/approval.json in the episode with run (directory name), reviewer, approved true, movie_sha256 and creative_sha256 from run.json, plus individual substantive notes for sources, hook_sync, retention_3_15, acting_contact, camera_world, muted and normal_speed. Keep approval records local. Changing creative files invalidates review. Extend episode.json to full frames and matching shots while keeping seed and fps. Keep identical opening picture and sound. Use studio.py episode with a fresh run and full AAC. No final delivery until the opening matches and measured and visual checks pass.

Use python js-studio/tools/delivery_guard.py js-studio/episodes/SLUG js-studio/runs/FULL DEST.mp4 with the required visual-review.json. Keep DEST.mp4.release.json beside the exact export. Never bypass release with a renamed preview or raw FFmpeg output. Owner approval for publication is separate. Never publish automatically. After authorized publication log 24h, 72h and 7d performance including swipe data when available, 3–15s watch ratios, midpoint, finish, shares and subscribers per thousand. No early deletion.
