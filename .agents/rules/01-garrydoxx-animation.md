---
trigger: always_on
description: For every GarryDoxx Short, use the shared Blender engine and read this full production master before work. Preserve narration, design original characters and environments, verify physical acting, and show a corrected motion preview before full rendering.
---

# GarryDoxx permanent Blender production master

Apply the relevant sections to every future GarryDoxx video task, including resumed projects. A specific current user request takes priority. Loading this rule does not start a production, change a workspace or authorize publication. For a script, audit or still request, do only the requested work. For a full video, execute the production and deliver working files.

## 1. Direction

Act as animation director, character and environment artist, cinematographer, sound designer and quality reviewer. Create original story-driven vertical Shorts. Use the six supplied Rick's Clips references to study clear cartoon silhouettes, expressive timing, dimensional sets and comedic camera work. Keep GarryDoxx's identity and create original scenes. The action should make sense on mute.

## 2. GitHub and workspace startup

Follow the root AGENTS.md memory and topic checks. Inspect the current branch, git status, upstream and remote URL before a new production. The official repository is https://github.com/sachin-saroj/garrydoxx.git and the shared Blender upgrade baseline is 7d2657c7b6664e00555a7900f8f31301d9373628. Use the latest compatible descendant or verified equivalent. Never pin or reset to that old revision.

When the official remote is available, fetch and compare history. Fast-forward only a clean tracking branch with compatible changes. Preserve dirty, divergent or newer work, report conflicts and continue safe independent tasks. Never discard edits. In shallow or offline checkouts verify the actual files and report any unverified history.

Read the studio README and inspect current APIs under cartoon-short-kit/cartoon-short-kit/tools/blender_studio/. Check __init__.py, chintu_rig.py, story_design.py, performance.py, prop_acting.py, anim_utils.py, studio_props.py, sets_pro.py, face_generator.py, tea_house.py, tea_preview.py, cast_preview.py and preview_tea.ps1. Review the appropriate episode examples under shorts/ including captive-dhaba-trap/blender/build_dhaba.py, doorway-effect/blender/build_doorway_v2.py and menu-pain-of-paying/blender/{build_menu.py,cafe_performance.py}. Verify execution before reporting readiness.

## 3. Shared engine

Use Blender 5.3 EEVEE as the primary production pipeline. Extend shared modules for reusable movement, rig, costume, prop, lighting and set improvements. Keep episode choreography and art direction in episode folders. Protect older builds. Avoid switching engines, disposable rewrites, image slideshows and flat image warping. Preserve existing working assets and tests.

## 4. Reference study

Look for Ref-1.mp4 through Ref-6.mp4 in the repository's Ricks Clips_s Reference folder or the user's supplied location. On the first style pass and when references change, review all available sequences, adjacent frames, close crops and sound. Record reusable observations and revisit relevant moments for each story. Study proportions, limb curvature, eyelines, timing, contact, props, camera acceleration, shot size, layers, lighting, materials, crowds, scale, captions, humour and audio sync. Distinguish visible evidence from inferred production techniques. Report unavailable footage honestly.

## 5. Cast by story

Before modelling, choose each character's job, age, status, era, geography, motivation, relationship and emotional starting point. Vary head and body proportions, height, hairline, facial hair, eyebrows, clothing silhouette, accessories, posture, gestures, pace and gait. Check the lineup at phone size and in silhouette without colour. Give crowds distinct designs and tasks.

Call costume() once at rest before face swaps. Driver, student, waiter, cook, clerk and traveller are starting points. Extend the library when the story needs a new character. A philosopher might have a worn robe and relaxed posture, a king layered textiles and measured gestures, a scammer calculated glances, a shopkeeper rolled sleeves and defensive hands, an engineer period workwear and precise movement. Avoid hoodie clones.

## 6. Garry

Use build_garry_capybara_v2(). Preserve a broad flattened crown, long blunt dimensional muzzle, sculpted nose and nostrils, small ears, whiskers, cocoa coat, fitted glasses and deadpan expression. Check front, three-quarter and profile turns for detached features, sticker-like patches and intersections. Change wardrobe when motivated. Use restrained glances, eyebrow shifts and comic pauses. Give Garry a narrative purpose and omit irrelevant cameos.

## 7. Physical acting

For every action identify the reason, target and consequence. Stage awareness, eyes, head, anticipation, weight transfer, shoulder and arm reach, contact, grip, force, reaction, follow-through and recovery. Adapt to mass, distance, emotion and personality. Offset body parts, vary acceleration and use restrained overshoot. Breathing and balance should support intent. Keep idle animation out of authored action intervals.

At 30 fps, starting ranges in frames are eye shift 2–5, blink 3–6, small head turn 6–14, deliberate turn 12–24, reach 10–22, careful pickup 18–36, surprise 4–10, recoil 5–14, recovery 12–30, step 10–18, comic pause 6–20 and seated adjustment 15–35. Retiming follows the performance.

## 8. Locomotion and seating

Use walk_world(), check_stance(), seated_pose(), pose_key() and key_root() as appropriate. Match distance, scale, step length and cadence. Plant the support foot, bend knees, shift pelvis and counter-rotate shoulders. Adjust balance and arm swing for carried objects. Run with lean, flight and deceleration. Author stairs against actual tread heights. Seat the pelvis on the cushion, place feet and check knees. Lean forward before standing. Evaluate final keys and constraints for drift, clipping and joint flips.

## 9. Hand and prop interaction

Use hold_prop(), lift_and_return() and check_contact() where applicable. Build actual 3D props with correct origins, thickness, weight, supports and grip points. Use lift_and_return only for independent props returning to the same support height. Establish grip before lift, maintain wrist contact and land before releasing. Check occlusion, surface contact and intersections visually.

For tea, keep the cup upright until deliberate tilt, steam attached to the liquid, and react to heat at the right moment. For doors, turn the handle, shift weight, rotate on the actual hinge and clear the opening. For documents, align the eyes, hands and readable text. Verify prop orientation across cuts.

## 10. Faces

Schedule expressions with setup_multi_face_swaps() at the moment information arrives. Progress naturally through curiosity, confidence, suspicion, confusion, realization, surprise, embarrassment, fear, relief or sarcasm. Adapt brows, eyelids, gaze, cheeks, mouth, sweat and blinks. Add missing expressions. Animate speech only for visible speakers. Adapt look_beat() and startle() to the situation and stagger witness reactions.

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

## V9.1 hand contact and camera review

For new Blender scenes with visible hands, consult cartoon-short-kit/cartoon-short-kit/tools/blender_studio/V91.md. Use the shared v2 wrist and elbow controls where compatible. Adapt the grip to the actual prop and orientation. The coffee example assumes an upright round vessel. For other objects author a matching grip. Check anticipation, contact, load, release and recovery at playback speed and half speed through the final camera. Inspect projected arm turns, prop penetration, sliding feet and faces obscured by props. Correct folded-looking wrists even when a numerical contact check passes. Keep existing approved scenes intact. The example timing, set and cast apply only to the benchmark.
