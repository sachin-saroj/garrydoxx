# GarryDoxx JS production handoff

**Physical performance and location checks** - Read .agents/skills/garrydoxx-animation-studio/references/shot-life.md before staging. Use the shared V6 physical cues, planted steps, named mapped landmarks and independent set motion. Check the lead inside each shot and record actual moving props. Run python js-studio/tools/test_shot_life.py from the repo. Resolve shot_life failures before review. Never replace studio.py with a custom capture or count camera drift as acting.


**Active V6 direction** — Read .agents/skills/garrydoxx-animation-studio/references/v6-production.md first for all new GarryDox episodes. Use illustrated C001–C144, GARRY and NANDU in garrydoxx-js-webgl-1. The V6 contract supersedes earlier casting, plan scoring, preview and release instructions. Only story gate exit 0 proceeds. Keep old rigs for historical edits. No automatic publishing.


## Entry point

Read character-v6/README.md for the current actor library and mandatory per-frame evidence before starting an episode.

Use the repository root and read AGENTS.md, both .agents/rules production files and .agents/skills/garrydoxx-animation-studio/SKILL.md. Confirm the active renderer by running:

    python js-studio/studio.py check

The sole renderer for new work is garrydoxx-js-webgl-1. The approved pilot uses Three.js r187, WebGL, an illustrated Canvas puppet layer, Node and Chrome. The master uses FFmpeg. The common Python QA and memory tools under cartoon-short-kit are utilities only. Never auto-switch to an earlier renderer or old director skill. If dependencies, fonts or source are missing, diagnose the JS route and report blockers. Do not silently render another way.

## First machine or renderer change

Use a fresh output directory outside the source tree. Set CHROME to a trusted local Chrome executable when the default Windows location differs. Run the following from the repo root:

    python js-studio/studio.py proof --out js-studio/runs/proof-01
    python js-studio/studio.py pilot --out js-studio/runs/pilot-01

The second command is silent by default. On the original machine add --audio with the local approved sound.m4a path to compare the pilot mix. Audio and generated media stay outside Git. Record Node, browser, GPU, renderer, output dimensions and any change in the 225-frame sequence. An exact JPEG mismatch returns a nonzero exit even when GPU differences are tiny. Keep run.json, inspect changed frames, compare the hand/corner coordinates and crowd timing against motion.json and review the movie. Report exact differences and visual acceptability separately. Do not replace baselines to force success. Stop on unexplained differences.

## Hook Gate (Mandatory — Before Preview/Render)

Run this editorial + visual-hook gate **before** building `market.js`/`film.js` or rendering any preview (`hook_gate.py` delegates to `story_gate.py`, single source of truth):

```powershell
python js-studio/tools/hook_gate.py js-studio/episodes/<slug>/plan.json
```

Use `js-studio/episodes/_template/plan.json` as the schema baseline. Every new episode plan MUST clear all checks below (`exit 0` clean pass, `exit 2` requires corrections before rendering, `exit 1` BLOCKED — fix plan before preview):

1. **Concrete subject + 2s paradox:** One event-first incident (*"Ek aadmi/cheez, ek jagah, ek ajeeb ghatna"*); internal twist lenses only. Must show a visually renderable hero object/person/place (`concrete_subject_in_frame: true`) + detectable contradiction in 0–2s (`paradox_detected_in_2s: true`), `<= 14` words.
2. **Triple Hook (0–3s):** `triple_hook` must specify all three: **`context`** (immediate audio + visual + caption same event promise), **`lean`** (curiosity direction), and **`snapback`** (contrarian turn/twist tension — always truthful, never invented).
3. **Natural Hinglish lock:** Audio, title, hook, description, and captions stay in Roman-Hindi/Hinglish for India (93%+ viewers). No pure-English clone titles, no literal `"You see,"` translations (use *"Dekho hua kya..."* / *"Asli baat yahan hai..."* or cut straight into action), and **no `$` mixed with `Lakh/Crore/Rupee`** — use Indian currency (`₹`, `Lakh`, `Crore`, `Rupee`) consistently.
4. **Forbidden explainer phrases (hard block in hook):** `hidden logic`, `kyun hota hai`, `case study`, `how companies`, `the truth about`, `explained`, `secret behind`, `why this works`.
5. **Frame 0 mid-action + second beat `<= 2.5s`:** `frame0_mid_action: true` (no establishing shot, empty set, text card, or fade-from-black), `camera_moving_at_frame0: true` (motivated pan/zoom/push — no random jitter), and `second_visual_beat_sec <= 2.5` (reveal, impact, glow, or follow-object by frame 75 @ 30fps). *Note: plan JSON only gates design — confirm visually in the 6–10s preview render.*
6. **Story-Frame thumbnail:** `thumbnail_hero_object: true` (1 clear lit object + optional scale figure, readable at `120px`), `thumbnail_text` **`0–2` words max** (`> 2` words = BLOCKED). No giant `₹` poster text or question titles.
7. **Physical-image ending:** `ending_type` must be `"physical_image"`. Last `2–4s` cuts on a sharp visual image/reaction — no summary, moral, `"isliye yaad rakho"`, or `"like/subscribe/comment"` CTA inside the story ending.
8. **Shot rhythm (v2 gate):** Target `55–65s` total with `2.5–4.5s` average shot length (`12–16` beat-motivated shots). Every cut must follow a story beat — **never** add fake choppy hard cuts just to hit a number.
9. **Anti-duplicate check:** Also pass `python "cartoon-short-kit\cartoon-short-kit\tools\memory_sync.py" check-topic "<keywords>"` before committing the episode.

## Fact-Check Gate (Mandatory — Before Final Render/Upload)

Every episode making real-world claims (`claim_type: "real_event"` or `"real_system"`) MUST carry:
- `fact_check_status: "verified"` (`"pending"` blocks render/upload inside `story_gate.py` / `hook_gate.py`).
- `research_evidence_path` pointing to an existing `js-studio/episodes/<slug>/RESEARCH_EVIDENCE.md` separating documented facts (with real sources) from `dramatized_for_story` details and any `needs_verification` notes.
- Missing evidence file or `"pending"` status = **render BLOCKED**.

## Preview Visual QA Gate (Mandatory — Between Preview & Final Render)

Metadata gates alone CANNOT approve Frame 0 motion, camera push, `<= 2.5s` second visual beat, or audio-visual-caption sync. After rendering the `6–10s` preview, run:

```powershell
python js-studio/tools/preview_hook_qa.py <slug> --video <preview.mp4>
```

This extracts keyframes at `0.0s`, `1.0s`, `second_visual_beat_sec`, and `2.5s` + builds `contact_sheet.jpg` and `js-studio/episodes/<slug>/preview_qa/PREVIEW_QA_REPORT.md`. **Final render is blocked until every checklist item is `Y` with human sign-off.** If no preview MP4 exists yet, the script outputs `MANUAL_SIGNOFF_REQUIRED` with exact render commands (never fake frames or PASS results).

---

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

## Shot direction and performance review
For new plans use direction_version 2 and shots. Give each shot integer at and exclusive end at 30 fps, kind, focus, depth, lighting, cue (spoken words), action and reason. Match the unmodified narration. For holds over 4.5 seconds explain hold_intent. Choose changes of view for information, scale or emotion. An insert can show the prop alone. Keep screen direction and the moving socket consistent across cuts. Group appendages under the torso, offset eyes before reach and animate support and recovery. Use a distinct witness reaction. Never add charts or arbitrary cuts to fill a quota.
Use the shared direction.mjs exports and see .agents/skills/garrydoxx-animation-studio/references/cinema.md. Test the mouth, silhouette, exposure, prop contact, feet, background path and shot transitions in the actual MP4. Compare the full trace against intended action. Do not accept camera motion as acting. A technical benchmark never grants production sign-off.

## Environment, Lighting & Animation Detail Gate (Mandatory before Preview/Render)

Use direction_version 2 in both plan.json and episode.json. This supersedes previous shot advice. Read DIRECTING.md. Copy the schema from episodes/mango/plan.json, author fresh content and remove visual_rehearsal only for a separately researched production. Do not copy rehearsal locks, timing, sets or cast into a story by default. Keep native voice timing. Match each spoken phrase and operative word to the action or reaction it motivates, including listening and pauses. Record exact frame ranges and movement arcs, actor intent, gaze, expression, prop socket, weight transfer, secondary reaction, foreground, background, light source, lens, camera height, transition, audio cue and continuity.

Every shots entry requires at, exclusive end, kind, show, focus, reason, cue, action, depth and time-ordered keys. Keys contain absolute seconds, target x/y/z, vertical span, yaw, elevation and field of view. Only an insert may omit actors.
- environment_detail requires materials, wear, clutter, fg, mg, bg and diegetic_props. Set primitive_geometry, empty_foreground and flat_wall_sign false only after checking the actual scene.
- lighting requires key_direction, palette, color_temp in kelvin, key_power above fill_power, positive rim_light, shadows, atmosphere_fx, color_grade, dof and vignette_grain.
- animation_detail requires anticipation, follow_through, prop_physics, secondary_motion, ambient_env_motion, camera_motion and drift. Give each field a specific cue.

From js-studio run python tools/visual_gate.py episodes/SLUG/plan.json and python tools/story_gate.py episodes/SLUG/plan.json. Both must exit 0 before production preview or render. Scores measure schema coverage only. Old missing plans fail closed. No release from visual_rehearsal. Use python tools/render_world_preview.py mango for an isolated silent lighting study. Exit 2 means review pending.

Use the same WebGL renderer and V6 modules as the current checkout. Load the shot list from the actual reviewed plan. Build artDepartment(scene,renderer,{custom:true,location,time,seed}) and optics(renderer,width,height). Keep all environment geometry under art.root. Run sequence each frame, then world({scene,art,camera,fx},setId).update(t,shot) using a persistent set instance. For a bespoke set, animate the skyline offset and world layers and call lightShot(art,fx,camera,shot,t) once after camera blocking. Finish with fx.sample(scene,camera,0,focus) and fx.finish(false). See character-v6/world-preview.mjs for the order. Use the production renderer, film.js and market.js for delivery. Keep actor, contact and performance probes enabled.

Review the 225-frame preview at speed and muted. Check depth, shadow attachment, independent motion, clipping, face and hand readability across cuts. Frustum counts and edge motion can include occlusion and camera travel. Require visual review of the actual MP4. Never fabricate worldProof, approval or a new baseline. No release on an unexplained mismatch.
