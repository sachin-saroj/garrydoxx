# Camera, blocking and audio

**Physical performance and location checks** - Read .agents/skills/garrydoxx-animation-studio/references/shot-life.md before staging. Use the shared V6 physical cues, planted steps, named mapped landmarks and independent set motion. Check the lead inside each shot and record actual moving props. Run python js-studio/tools/test_shot_life.py from the repo. Resolve shot_life failures before review. Never replace studio.py with a custom capture or count camera drift as acting.


**Active V6 direction** — Read .agents/skills/garrydoxx-animation-studio/references/v6-production.md first for all new GarryDox episodes. Use illustrated C001–C144, GARRY and NANDU in garrydoxx-js-webgl-1. The V6 contract supersedes earlier casting, plan scoring, preview and release instructions. Only story gate exit 0 proceeds. Keep old rigs for historical edits. No automatic publishing.


Keep the GarryDoxx renderer, original voice timing and WORLD.md and ENSEMBLE.md contracts. Use episodes/pressure-test as the integrated, wordless example. Its shot timing and music belong to this joke. Never duplicate that kitchen or score by default.

## Direct a beat

0. **Hook Gate & Frame 0 Visual Lock (Mandatory before blocking):**
   - Pass `python js-studio/tools/hook_gate.py js-studio/episodes/<slug>/plan.json` (see `WORKFLOW.md`).
   - **Frame 0 mid-action:** Concrete hero object visible, motivated camera already moving (pan/zoom/push — zero random shake).
   - **No slow openers:** ZERO establishing shot, empty set, text card, fade-from-black, or idle slow push at `0.0s`.
   - **Second visual beat `<= 2.5s` (frame 75 @ 30fps):** Deliver a visible reveal, impact, glow, or follow-object beat.
   - **Triple-channel match:** Audio, visual, and on-screen caption MUST promise the exact same event in `0–3s`.
   - Target `55–65 s` total with `~3–5 s` beat-motivated shots (rhythm guide, never a fake cut quota). End on a sharp `physical_image` / visual reaction — zero summary, moral, or CTA.
1. Mark the visible cause, consequence, witness eyeline, target object, grip and release frames, screen direction, camera travel and sound before dressing the set. Block bodies on separate depth planes with walkable routes. Leave negative space on the side of travel. Give each character a job and a delayed response. Position furniture and practical lights around actual sight lines. Show enough geography to understand the stakes.
2. Import direction from ./lib/direction.js. Initialise direction(T,camera,shots) once. Use adjacent inclusive frames with a unique id, start, end, from and to arrays of seven numbers (camera xyz, aim xyz, vertical FOV degrees), and optional horizontal arc in metres. Call stage.frame(f) before actor.update. Use one motivated move per beat. Keep cuts on the action or eyeline, preserve direction. Avoid generic shakes and arbitrary speed targets. For an insert cut explicitly to its object, then back to the actor. Update camera matrices before measuring any follow offset.
3. After blocking, call stage.inspect on the visible story subjects with unique id, kind face or object, actual world point and positive radius in metres. Include the witness in a two-shot. Pass the actual opaque obstacles, including moving props, excluding the subject itself. The ray checks centres. The conservative screen circles cannot see hair, hands, thin edges or partial occlusion. Check decoded frames for those. Use clearance.probe with actor boxes and actual blocking meshes. Handle floors by foot height separately. Physical noncollision alone cannot protect composition.
4. Return shot and regions from these calls in every draw result alongside world, camera, clearance and grip evidence. New world checks reject missing targets, cropped circles and overlapping face circles. Run node js-studio/tools/test_direction.mjs and python js-studio/tools/test_world.py. Inspect the full move on mute and at half speed, including first and last frame of every shot and the worst occlusion. Correct any unmotivated hold, clipping, wrong gaze, disappearing asset, sliding foot or camera jump. Protect important action from the Shorts UI and captions beyond the 3.5 percent basic margin.

## Score the story

Keep the narration at native speed. Choose an emotional progression and actual surface for each beat. Audition three appropriate music cues against speech. Silence is valid. Use location ambience, sourced object sounds and restrained accents. Trim leading silence, match material, distance and room reflections. Place transients on visible contacts. Vary real takes for repeated hits. Avoid piercing stock pings, constant swishes, exaggerated bass and mechanically repeated pops. Duck music under speech and leave room before the payoff. Check the final AAC on phone speakers and headphones where available. Measure loudness and peaks after mux. Aim around -14 LUFS integrated and below -1 dBTP where appropriate.

Run from js-studio. The full index is catalogue/audio.csv. Local audio, the integrity report and usage history live in runs/soundbank, kept out of git. Preserve this cache during cleanup. The seed list in catalogue/studio-bank.json records files checked on the author's machine, not proof of installation elsewhere.

    python tools/soundbank.py list --kind fx --query "rustle|paper"
    python tools/soundbank.py fetch --kind ambience
    python tools/soundbank.py fetch --kind music --query "casual-afternoon|hot-spring-town"
    python tools/check_soundbank.py
    python tools/soundbank.py pick --kind music --query "piano|town|afternoon" --limit 3
    python tools/soundbank.py pick --kind fx --query "metal_hit|metal_sheet" --limit 4
    python tools/score.py original-voice.m4a runs/my-episode/cues.json runs/my-episode/mix.m4a
    python tools/soundbank.py record --cues runs/my-episode/cues.json

For score.py use a JSON array with hash, frame (integer at 30fps), gain (dB from -60 to -3), seconds (trim duration), optional seek (seconds), licence, attribution and reason per cue. The separate wordless benchmark has its own mix script. Do not feed its cue log to the voice mixer. Verify AAC timing, gain and credits before delivery. Use source tracks long enough for the requested trim.

Only fetch what is needed with owner download authorization. To rebuild the checked subset on another workstation use python tools/soundbank.py fetch --seed-bank then run check_soundbank.py. Check validates pinned file identity and decodes up to the first second. Audition actual clips before selection. Pick excludes the last 60 logged IDs and unverified downloads. Choose by ear, not randomly. Save each actual library cue's hash, source path, licence URL, attribution, frame, gain, edit notes and reason in a JSON array. Record the accepted mix, not rejected takes. Never reset history to force a match. This is a selection aid, not automatic sound recognition.

## Rights and reproducibility

- SFX, ambience and 25 music beds come from https://github.com/Robj1925/free-sfx-library/tree/813cc8a0956de622a273504a2d173e1462894e3b . Its CATALOG.csv metadata is CC0. See its LICENSE-NOTES.md, individual licenses and each original author. Collection claims include CC0, public domain and Unlicense.
- 302 music entries are limited to the freepd.com folder at https://github.com/SoundSafari/CC0-1.0-Music/tree/655388f987eacf6d08d73080fcc3e727f267bfde/freepd.com . Treat every entry as a candidate. Check the exact recording with its creator before publishing. If unclear skip it. Check Content ID separately. Different encodes and alternate titles can share a composition.
- For the benchmark, include episodes/pressure-test/CREDITS.txt with any upload. The composer lists CC BY 4.0, despite the collection label. Keep the credit, licence link and edit disclosure. The author-approved local cache is separate from the catalogue. No third-party sound files are committed.

## Recreate this test only

    python tools/popcorn_mix.py runs/pop.m4a
    python studio.py episode --episode pressure-test --audio runs/pop.m4a --out runs/pop-proof --chunk-size 120

The mix script fetches ten pinned audio assets if missing. It requires NumPy and FFmpeg. Attach the credits to distributions. The shot is a visual and Foley test without narration, subtitles or an upload request.

## Local review and release

For a new episode, use the shared direction module and call stage.frame and stage.inspect with actual visible targets. Include actor heads in the lines of sight to inserts. Mouse through the first, action, release and last frame of each shot. Check that the background tells the viewer where the story takes place and that a second visit shows a consequence. A repeated set or board requires an explicit visual review. A high mesh count or a motion score alone cannot approve a scene.

For a full episode, show a representative proof first and honour the existing preview approval rule. Run studio.py into a fresh review directory outside final. Keep candidate.mp4 in review until the owner approves the exact cut. A technical failure or missing approval blocks promotion. Never copy a candidate by hand to bypass the checks.

From js-studio, the local promotion command is

    python tools/delivery_guard.py episodes/SLUG runs/REVIEW ../shorts/SLUG/final/SLUG.mp4

Supply visual-review.json inside the review directory only after review. Include movie_sha256 from run.json, reviewer, the actual approved boolean and a shots object mapping each measured camera shot ID to a specific observation. Record the review as text in location_variety, explanatory_boards, grip_visibility, audio_rights and normal_speed_playback. These are human judgments. Never populate them from counts or infer user approval. The tool repeats measured QA and refuses a failed cut, missing evidence, stale approval or an existing destination. It never posts online. Historical replays remain separate.


## Performance revision 4
Before blocking or resuming an episode read PERFORMANCE.md. Apply its performance evidence and opening lock at render and release. For pepsi-vs-john also read PEPSI-REVIEW.md.

## Shot direction and performance review
For new plans use direction_version 2 and shots. Give each shot integer at and exclusive end at 30 fps, kind, focus, depth, lighting, cue (spoken words), action and reason. Match the unmodified narration. For holds over 4.5 seconds explain hold_intent. Choose changes of view for information, scale or emotion. An insert can show the prop alone. Keep screen direction and the moving socket consistent across cuts. Group appendages under the torso, offset eyes before reach and animate support and recovery. Use a distinct witness reaction. Never add charts or arbitrary cuts to fill a quota.
Use the shared direction.mjs exports and see .agents/skills/garrydoxx-animation-studio/references/cinema.md. Test the mouth, silhouette, exposure, prop contact, feet, background path and shot transitions in the actual MP4. Compare the full trace against intended action. Do not accept camera motion as acting. A technical benchmark never grants production sign-off.

## Environment Realism Rule

Design a location around the action. Reject a bare box or plane as a finished set, blank tiling, a floating title board, or an empty foreground. Place a near occluder, a playable middle distance and a far landmark at believable scale. Use at least two textured surfaces, joints, hardware, wear where people touch, irregular stock or debris and story-specific working props. Attach signs to supports with bolts, paint wear or a moving hanger. Check negative space around faces and hands at phone size.

## Lighting & Atmosphere Rule

Plan each shot around time, a motivated key, cooler or warmer bounce, a separating rim and cast plus contact shadows. Track direction across cuts. Give dust, haze, wind, precipitation, steam or practical lights a source. Use depth-aware focus, AO, restrained glow, grade, vignette and grain. Keep white faces and practical lamps below clipping. Reject uniform ambient light and obscured contact.

## Animation Detailing Rule

Block gaze before reach, weight transfer into the action, socket contact through load, release, follow-through and recovery. Plant feet and let the torso breathe. Let friction, gravity and impact drive spin, stagger, compression and settling. Animate one independent environmental layer and one secondary reaction per setup. Check muted playback for cause and effect. Reject sliding feet, a frozen background, identical cast timing or props moving before contact without an external cause.

## Camera Life Rule

At 30 fps plan 75–135 frames per setup. Explain longer holds with hold_intent and keep the camera motivated. Plan at least 12 shots, 12–16 at 55–65 seconds. Include a macro insert, low and high or overhead views, POV or OTS or a framed view, extreme wide, reaction and a foreground-framed medium. Never repeat a setup three times in a row. Move to show new information with track, push, orbit, tilt or pan plus slight drift. Protect screen direction and focus on the handoff. Review camera motion separately from local acting.
