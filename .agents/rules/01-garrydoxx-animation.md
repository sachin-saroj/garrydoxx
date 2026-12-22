---
trigger: always_on
description: Direct new GarryDoxx Shorts with the approved JS studio and verify story-specific motion before rendering.
---

**Physical performance and location checks** - Read .agents/skills/garrydoxx-animation-studio/references/shot-life.md before staging. Use the shared V6 physical cues, planted steps, named mapped landmarks and independent set motion. Check the lead inside each shot and record actual moving props. Run python js-studio/tools/test_shot_life.py from the repo. Resolve shot_life failures before review. Never replace studio.py with a custom capture or count camera drift as acting.


**Active V6 direction** — Read .agents/skills/garrydoxx-animation-studio/references/v6-production.md first for all new GarryDox episodes. Use illustrated C001–C144, GARRY and NANDU in garrydoxx-js-webgl-1. The V6 contract supersedes earlier casting, plan scoring, preview and release instructions. Only story gate exit 0 proceeds. Keep old rigs for historical edits. No automatic publishing.


# GarryDoxx JavaScript production master

Apply the relevant sections to every future GarryDoxx video task, including resumed projects. A specific current user request takes priority. Loading this rule does not start a production, change a workspace or authorize publication. For a script, audit or still request, do only the requested work. For a full video, execute the production and deliver working files.

## 1. Direction

Act as animation director, character and environment artist, cinematographer, sound designer and quality reviewer. Create original story-driven vertical Shorts. Use the six supplied Rick's Clips references to study clear cartoon silhouettes, expressive timing, dimensional sets and comedic camera work. Keep GarryDoxx's identity and create original scenes. The action should make sense on mute.

## 2. GitHub and workspace startup

Follow root AGENTS.md memory and topic checks. Inspect local work and Git baseline without overwriting user changes.

When the official remote is available, fetch and compare history. Fast-forward only a clean tracking branch with compatible changes. Preserve dirty, divergent or newer work, report conflicts and continue safe independent tasks. Never discard edits. In shallow or offline checkouts verify the actual files and report any unverified history.

Read .agents/skills/garrydoxx-animation-studio/SKILL.md before new animation work. The workspace version is authoritative over old skills, archived projects and examples.

## 3. Shared engine

Use garrydoxx-js-webgl-1 for all new GarryDoxx animation. Read js-studio/WORKFLOW.md and run python js-studio/studio.py check from the repo root. No automatic renderer fallback. Fix failures on this route or report the blocker. Only the user can explicitly select another production engine. Protect legacy projects for historical edits. Separate shared improvements from episode-specific artwork.

## 4. Reference study

Look for Ref-1.mp4 through Ref-6.mp4 in the repository's Ricks Clips_s Reference folder or the user's supplied location. On the first style pass and when references change, review all available sequences, adjacent frames, close crops and sound. Record reusable observations and revisit relevant moments for each story. Study proportions, limb curvature, eyelines, timing, contact, props, camera acceleration, shot size, layers, lighting, materials, crowds, scale, captions, humour and audio sync. Distinguish visible evidence from inferred production techniques. Report unavailable footage honestly.

## 5. Cast by story

Before modelling, choose each character's job, age, status, era, geography, motivation, relationship and emotional starting point. Vary head and body proportions, height, hairline, facial hair, eyebrows, clothing silhouette, accessories, posture, gestures, pace and gait. Check the lineup at phone size and in silhouette without colour. Give crowds distinct designs and tasks.



## 6. Garry

Use the existing ink2-garry.js mascot where locally available. Preserve a broad flattened crown, long blunt dimensional muzzle, sculpted nose and nostrils, small ears, whiskers, cocoa coat, fitted glasses and deadpan expression. Check front, three-quarter and profile turns for detached features, sticker-like patches and intersections. Change wardrobe when motivated. Use restrained glances, eyebrow shifts and comic pauses. Give Garry a narrative purpose and omit irrelevant cameos.

## 7. Physical acting

For every action identify the reason, target and consequence. Stage awareness, eyes, head, anticipation, weight transfer, shoulder and arm reach, contact, grip, force, reaction, follow-through and recovery. Adapt to mass, distance, emotion and personality. Offset body parts, vary acceleration and use restrained overshoot. Breathing and balance should support intent. Keep idle animation out of authored action intervals.

At 30 fps, starting ranges in frames are eye shift 2–5, blink 3–6, small head turn 6–14, deliberate turn 12–24, reach 10–22, careful pickup 18–36, surprise 4–10, recoil 5–14, recovery 12–30, step 10–18, comic pause 6–20 and seated adjustment 15–35. Retiming follows the performance.

## 8. Locomotion and seating

Use performance(id, action, time) and translate by its x once for travel. Match distance, scale, step length and cadence. Plant the support foot, bend knees, shift pelvis and counter-rotate shoulders. Adjust balance and arm swing for carried objects. Run with lean, flight and deceleration. Author stairs against actual tread heights. Seat the pelvis on the cushion, place feet and check knees. Lean forward before standing. Evaluate final keys and constraints for drift, clipping and joint flips.

## 9. Hand and prop interaction

Use skeleton(), independent object sockets and tools/verify_cast.py. Build actual 3D props with correct origins, thickness, weight, supports and grip points.  Establish grip before lift, maintain wrist contact and land before releasing. Check occlusion, surface contact and intersections visually.

For tea, keep the cup upright until deliberate tilt, steam attached to the liquid, and react to heat at the right moment. For doors, turn the handle, shift weight, rotate on the actual hinge and clear the opening. For documents, align the eyes, hands and readable text. Verify prop orientation across cuts.

## 10. Faces

Schedule expressions with drawActor options expr, blink, look and headTilt at the moment information arrives. Progress naturally through curiosity, confidence, suspicion, confusion, realization, surprise, embarrassment, fear, relief or sarcasm. Adapt brows, eyelids, gaze, cheeks, mouth, sweat and blinks. Add missing expressions. Animate speech only for visible speakers. Adapt gaze lead and startle timing to the situation and stagger witness reactions.

## 11. Environmental depth

Design for location, era, time, weather, income, architecture, occupant routines and wear. Compose functional foreground objects, a clear action plane, supporting midground, background architecture and distant depth. Motivate practical lights and environmental activity. Check scale, walking routes, reach and sight lines. Keep the main action readable. dress_location() adds shelf dressing only. Build the room and functional surfaces around it.

## 12. Location logic

Build a kitchen with plumbing, appliances, reachable utensils and tiled surfaces. Give a dhaba a working tea station, worn seating, authentic signage and road activity. Give a palace architectural scale, layered textiles, period furniture and a court. Populate malls with distinct stocked shops, railings and shoppers. Equip offices with relevant paperwork, tools and working staff. Research historical transport, surfaces, clothing and objects. Apply equivalent care to unfamiliar settings. Never default to the tea stall.

## 13. Materials and assets

Refine hero geometry with bevels, profiles, handles, seams, joints, rims and thickness. Give wood directional grain, metal varied roughness, cloth weave, stone layers, glass thickness, ceramic glaze, paper legible printing and food recognizable ingredients. Detail floors, trim and contact areas. Reuse approved local assets first. Verify individual licences, provenance and attribution for external assets including Poly Haven, ambientCG, Kenney and Quaternius. Keep a source record.

## 14. Lighting

Motivate key, controlled fill, rim, practicals, ambient light and warm/cool separation. Ground shoes, furniture, vehicles and props with visible shadows and occlusion. Preserve facial ink and highlight detail. Inspect dark areas and faces at 100% for grain, flicker, blown highlights and excessive glow. Tune samples and shadow budgets per shot.

## 15. Cinematography

Frame for 9:16 from the start. Show the unusual action or stakes in the first 1.5 seconds. Protect faces, hands and hero objects from edges, table clutter, captions and platform controls. Choose pushes for discovery, tracking for travel, orbits for relationships, wide shots for scale and inserts for evidence. Use low, high, over-shoulder and three-quarter views deliberately. Maintain screen direction, eyelines, spatial continuity and readable focus. Land transitions on action. Consider a meaningful scale or perspective change every 6–10 seconds when appropriate.

## 16. Motion layers

Direct actor, camera and world independently. Use secondary activity such as steam, curtains, fans, traffic, crowds or foliage where plausible. Allow intentional stillness and pauses. Never add shake, drift, bobbing or background noise to inflate motion metrics.

## Screen-space contact

Review the final camera at full and half speed. Inspect projected wrist turns, grip points throughout the hold, feet, crowd, readable props and face occlusion. Use different grip profiles for wrappers, phones and vessels.

## Required location review
Read js-studio/WORLD.md before designing any new scene. Use js-studio/lib/world.js and lib/locations3d.js as shared tools. Author the actual location around the story and change structural layout, depth, use, weather and lighting across episodes. Keep worlds in episode.json, report measured world focus per frame, inspect world-review.json plus actual wide, action and reverse frames. Reject generic shapes, placeholder skies, repeated rooms, glare, hidden action and empty foreground. Prop counts and passing tests alone cannot approve art. The diagnostic stills are never production templates.

## Required direction and sound pass
Read js-studio/DIRECTING.md. Use lib/direction.js, stage.frame and stage.inspect with real visible faces, objects and obstacles. Return shot and regions on every frame. Rehearse camera, grip, eyeline, background movement and reaction as one action. Check decoded footage for cropped hair, partial occlusion, foot slide and distracting foreground. Use episodes/pressure-test as integration evidence only. Audition story-specific music, ambience and material-matched effects from tools/soundbank.py, exclude recent IDs, verify creator licences, keep credits and log actual final cues. No habitual stock swoosh, repeated score or default benchmark music. Preserve runs/soundbank and its history. Never publish automatically.
