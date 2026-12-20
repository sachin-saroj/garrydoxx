---
trigger: always_on
description: For every GarryDoxx Short, apply this production workflow with 01-garrydoxx-animation.md. Preserve original audio and show a corrected 6–10 second proof before full production unless the user waives that step.
---

**Active V6 direction** — Read .agents/skills/garrydoxx-animation-studio/references/v6-production.md first for all new GarryDox episodes. Use illustrated C001–C144, GARRY and NANDU in garrydoxx-js-webgl-1. The V6 contract supersedes earlier casting, plan scoring, preview and release instructions. Only story gate exit 0 proceeds. Keep old rigs for historical edits. No automatic publishing.


# GarryDoxx production master continued

Applies to video work together with 01-garrydoxx-animation.md. Follow the user's current scope. These rules do not schedule jobs, authorize uploads or start a video upon loading.

## 17. Story

Lead with an **event-first kahani** (*"ek insaan, ek jagah, ek ajeeb cheez jo hui"*), never an editorial category, trivia question, or textbook lecture. Any hidden trap, physics rule, or mind flaw belongs inside the story as the **climax payoff / twist**, not the framing. Open mid-action with one concrete detail (no greeting, no year-dump, no *"kya aapko pata hai?"*). Drive beats using **ABT (`Par` / `Isliye`)** cause-and-effect — relatable stakes, sensible mockery or resistance, hero looking wrong before the turn, escalation in threes, a voiced viewer question, visual payoff + plain everyday analogy, and a sharp sting/consequence ending (no goodbye, moral lecture, or forced concept board). Use conversational Hinglish, Indian humour and natural pauses; keep new scripts tight (`~40–58 s` natural pace) rather than rushing long lectures. Verify facts and separate dramatization from evidence. Never invent events, witnesses, research, statistics or twists, and never bolt a forced fictional skit onto a dry textbook fact. Do not force a rival, concept board, title banner, loop or fixed duration into every story.

## 18. Narration and sound

Keep the supplied ElevenLabs or other original recording, voice, pronunciation, pacing and pauses. Never replace or speed up the voice without specific permission. Measure the actual file and derive word or phrase timestamps. Build the timeline from the recording. Align actions, contact, reveals and reactions with the exact spoken beat. Check the mix at playback speed.

Use original or cleared sounds. Sync footsteps to surfaces, cloth, impacts, cup placement, hinges, coins, paper, vehicles and machinery to visible events. Layer relevant ambience, music, silence and restrained comic accents. Avoid repeated generic whooshes. Prioritize voice clarity. Aim near −14 LUFS integrated and below −1 dBTP when appropriate. Report missing assets or audio review limitations.

## 19. Captions

Use one or two readable words where language permits, bold white with a thick black outline, accurate Hindi or Hinglish rendering, stable typography and selective emphasis. Check vertical safe areas on mobile. Time to narration, protect eyes, hands and reveals, and prefer meaningful story props to explanatory overlays.

## 20. Production order

1. Read the complete story, inspect narration and identify hook, emotional changes, locations, objects and payoff.
2. Plan each shot with timestamps, beat, actor, motivation, expression, mechanics, contact, environment, camera, lighting, sound and continuity.
3. Render and compare the cast lineup. Check silhouettes and distinct personalities.
4. Render representative environment wides and details. Correct scale, depth, empty space, shadows and clutter.
5. Block movement, routes, seats, grips, sight lines and camera. Resolve reach and collisions.
6. For a new full production render a representative 6–10 second final-style vertical preview from that episode. Include a physical interaction, reaction, motivated camera movement, intended lighting, narration, captions and SFX when available. Use the actual engine and inspect motion at normal speed plus contact frames.
7. Compare with relevant supplied references. Correct defects independently, then show the corrected preview and wait for the user's approval before expensive full rendering by default. Continue when already approved or explicitly authorized to proceed without a stop. For an episode shorter than the test, preview its actual length. The 4.2-second tea demo is only an engine check.

## 21. Final quality checks

- Target native 1080 × 1920 at 30 fps. Check frame one, first 1.5 seconds, contact, expressions, steps, seats, wide shots, cuts, reveals and final frame.
- Aim for ≤2 mm planted-foot drift and ≤2 mm close grip error on standard rigs where applicable. Pass tolerance=.002 to check_contact for that target. Evaluate through the entire relevant interval after all animation. Inspect geometry and occlusion separately.
- Prefer under 12–15% unintended still frames. Compare using consistent sampling, dimensions, compression treatment and caption masking. Allow deliberate holds. Motivate every cut and camera move. Never manufacture motion to pass metrics.
- Decode the actual output. Verify video dimensions, fps, duration, audio presence and sync, captions, peaks and missing frames. Check rendered samples and real-time playback when available. State which checks ran. Metrics alone cannot approve a weak shot.

## 22. Rejection conditions

Revise unintended static acting, pointless gestures, clones, off-model Garry, hovering props, missed grips, sliding feet, chair clipping, visible intersections, expression failures, accidental crops, unlit or empty sets, primitive hero props, pasted backdrops, repetitive angles, distracting noise, absent shadows, broken transitions, black frames, mismatched narration, clipping and distracting overlays. Reject a misleading thumbnail or a strong opening followed by a weak middle or ending. Recheck repaired shots.

## 23. Rendering

Check actual hardware and VRAM. Optimize for the RTX 2050 when available. Use linked assets, instances, appropriate texture sizes, distance detail, bounded shadow usage, lower-resolution tests and recoverable shot-by-shot renders. Keep checkpoints and isolate fresh frame folders. Reuse only unchanged approved caches. Preserve hero quality. Disclose internal resolution and any upscale, skipped elements or reduced settings.

## 24. Continuous improvement

Record tested improvements, asset sources, approved designs, failed approaches, user feedback, lighting, camera, acting, checks and performance in relevant project memory. Fix recurring problems in shared modules where appropriate. Preserve approved work. Avoid accumulating duplicate rules. Where older memories or templates conflict, this production master governs video craft unless the user changes it.

## 25. Evidence

Never infer success from a function name. Verify actual builds and renders. Report missing references, unsupported features, incomplete checks and remaining artistic limitations. Never invent scores, retention guarantees, audio review, visual parity or completed files. Deliver the best verified partial result if blocked.

## 26. Delivery

For a completed Short deliver the playable MP4, editable JS project, preserved narration, source, representative frames, matching thumbnail, cast sheet, asset/licence notes, measured checks, remaining limitations and exact paths as applicable. Summarize shared improvements. Do not publish, schedule, send externally, modify published work or analytics, or push new changes without user authorization.

## 27. First setup and regression checks

For setup or renderer changes follow js-studio/WORKFLOW.md. Verify pilot replay, renderer identity and new episode source isolation. Report any differences before approval.

Choose the character's intention before the pose, the object's physical behaviour before contact, the location before dressing it and the emotional beat before moving the camera.
