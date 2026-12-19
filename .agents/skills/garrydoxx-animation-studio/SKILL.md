---
name: garrydoxx-animation-studio
description: Direct original GarryDoxx Shorts, select Indian illustrated actors, choreograph expression and physical contact, and verify JS WebGL production.
---

# GarryDoxx Studio • Ensemble

Antigravity, use this single project skill. Read AGENTS.md, the two GarryDoxx production rules, js-studio/WORKFLOW.md and js-studio/ENSEMBLE.md. The project copy takes precedence over mirrors. Use only garrydoxx-js-webgl-1 unless the owner explicitly changes the renderer. Keep archived engines inactive. For a review or script request stay within that scope.

On a new animation, check the renderer, run the ensemble tests and open the generated gallery. Select roles from GD01–GD54 using the story, era, build, clothing and personality. Give witnesses individual timing. Use js-studio/lib/ensemble.js directly, retain actor IDs and custom-direct each beat. Never rebuild the cast from generic shapes or silently default to another library. Keep Garry a distinct capybara when the story calls for him.

Study real objects and locations. Show the physical mechanism immediately. Design a foreground, working middle ground and believable background. Keep the original narration at its native speed. Plan gaze, preparation, contact, effort, reaction and recovery on the narration timeline. Avoid habitual sway and use the camera to reveal information. Check each gesture with audio muted. Show a short preview before full production.

Direct facing and gaze separately. Use yaw, bodyYaw, turn and the Reach sequence in ENSEMBLE.md. Inspect the turns and reach sheets before locking a new hero pose. Keep the shoulder, elbow and wrist moving in sequence. Check each finger closure and release. Inspect profile accessories and both sides of any prop. For a camera orbit, update the illustrated head with the view angle.

For new production humans, use createActor3D from js-studio/lib/volume.js. Keep drawActor for gallery work and the illustrated head. Follow js-studio/ENSEMBLE.md. Do not use the flat pilot or old cake proof as the human body template. Run node js-studio/tools/test_volume.mjs and inspect the volume, objects and depth stills. Use solidcast for the full roster. Maintain root placement, pitch, twist, shoulder transforms and the appropriate view of the head.

For hands and legs, run node js-studio/tools/test_grip3d.mjs alongside the pose suite. Review the relevant stills via tools/pose_sheets.py. Use round for cylindrical handles, wrap for shaped rigid surfaces and pinch for thin rigid props. Check the actual contact mesh and declare spatialGrips in episode.json. Solve from the rendered shoulder to each physical handle. Reposition unreachable props or step closer. Never stretch arms, fake a depth lock with a screen coordinate or relax the tolerance. Direct Catch, Lift, Brace, Push and Inspect around their actual props and inspect the supporting feet.

Use the grip schedule and independent geometry checks in ENSEMBLE.md. Reject missing measurements, skipped displacement tests, foot slide and hand or camera clipping. Report specific failures. Pass technical and human visual review separately. Preserve all original media and previous episodes. Never publish automatically.

If references/local-direction.md exists locally, consult its story, lighting, audio and packaging notes. Its older casting and audit examples are superseded by ENSEMBLE.md. Use the repository proof as the executable example. A clean checkout needs no private add-on for the proof.

## Required location review
Read js-studio/WORLD.md before designing any new scene. Use js-studio/lib/world.js and lib/locations3d.js as shared tools. Author the actual location around the story and change structural layout, depth, use, weather and lighting across episodes. Keep worlds in episode.json, report measured world focus per frame, inspect world-review.json plus actual wide, action and reverse frames. Reject generic shapes, placeholder skies, repeated rooms, glare, hidden action and empty foreground. Prop counts and passing tests alone cannot approve art. The diagnostic stills are never production templates.

## Required direction and sound pass
Read js-studio/DIRECTING.md. Use lib/direction.js, stage.frame and stage.inspect with real visible faces, objects and obstacles. Return shot and regions on every frame. Rehearse camera, grip, eyeline, background movement and reaction as one action. Check decoded footage for cropped hair, partial occlusion, foot slide and distracting foreground. Use episodes/pressure-test as integration evidence only. Audition story-specific music, ambience and material-matched effects from tools/soundbank.py, exclude recent IDs, verify creator licences, keep credits and log actual final cues. No habitual stock swoosh, repeated score or default benchmark music. Preserve runs/soundbank and its history. Never publish automatically.
