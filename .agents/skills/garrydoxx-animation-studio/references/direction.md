# Direction for original GarryDoxx episodes (Merged Craft Guide)

## 1. Choose a test that can fail

Use supplied references (`Ricks Clips_s Reference/Ref-1..6.mp4` and logged web photos) for craft analysis. Prioritise visible physical contact, action clarity, and environmental depth over synthetic motion scores. Keep reference footage out of original exports.

For CHIK-style interaction tests, confirm cue times against the actual track, show countable distinct props (e.g., 5 mixed empties vs 5 CHIK empties + 1 sealed sample), the rule change, and the human consequence without explanatory boards. Compare engines/styles only while holding choreography and source audio constant.

## 2. Independent JS WebGL + 2D Puppet Pipeline

Keep source, dependencies, and outputs inside `js-studio/` (`garrydoxx-js-webgl-1`). Use deterministic `frame / fps` math and `seededRng()` — never `Math.random()`, `Date.now()`, or wall-clock timers. Warm temporal/camera caches before shot start (handled by `js-studio/capture.js`).

### Motion discipline (`LOOK_MOTION` ported to `js-studio/lib/lookmotion.js`)
- **Hold → Accent → Drift → Hold:** Characters are **dead still between accents** (`<= 0.016 D/frame` head travel, breathing `<= 1 px`, blinks every `2.3–5 s`). Never add idle body sway loops to inflate motion metrics; camera movement carries continuous energy.
- **Three-part action curve (`actEnvelope`):**
  1. Slow wind-up: `6–12` frames back at `1/4` to `1/6` speed.
  2. Fast main move: `3–7` frames (`4–6×` wind-up speed).
  3. Settle: ease-out for gestures, or **dead stop in `1` frame** on physical impacts.
- **No overshoot (`criticallyDampedPose`):** Use `WN = 1.1` critically damped smoothing (`95%` in ~`4` frames, zero spring oscillation). Secondary elements (scarf, cap, apron corner) lag `2–4` frames with one settle hop.
- **Face leads body:** Expressions swap on **1 frame** (`0–3 f` after trigger word) and hold `8–30 f` (resting shots up to `90 f`). Body recoil/arms react `~12` frames later with **0% scale pop**.
- **Walks, leans & narrow spaces:** Swing legs `15–20°` (`6 f` passing-to-stride), keep feet planted without vertical actor lift (`head bob < 0.03 D`), pitch torso `20–60°` into physical work, and clamp card look-up tilt to `<= 0.06 rad` inside narrow corridors/stalls.

## 3. Inspect every shot in seven views

1. **Geometry:** Scale, walkable strips, hand reach to counter/props, doorway clearance, foreground parallax, and `checkCameraClearance` (`6 cm` probe).
2. **Clay:** Silhouettes, negative space, and cast separation without colour. Avoid exposed stage edges.
3. **Sun & Light:** Motivate **1 visible light source** per shot (`LIGHT.md` + `getLightEnvelope`). Ground feet, furniture, and vehicles with `#1A0E38`-tinted violet contact pools (`0.6` opacity) and directional shadows. Keep `0` rim light under high midday sun; apply warm rim on the lit side for lamp/dusk/night setups.
4. **Materials:** Era-accurate Indian surfaces (worn wood, tin, brass, plaster, cotton weave), torn vs sealed prop profiles, readable phone-scale labels.
5. **People:** Distinct Indian silhouettes (vary head shape, hairline, stature, footwear, garment layers — never recolour-only clones), clear eyelines (`computeEyeLead`), and staggered background witness reactions.
6. **Air:** Depth separation via `FogExp2` haze, steam, dust motes, or foreground frame elements without crossing faces.
7. **Camera:** Frame `9:16` from frame 1 (already moving, no fade). Open wide/swoop (`~0.5 s`), push on discovery, track travel, cut on action every `2–4 s` when explaining mechanisms, and hold key proof frames `~0.3 s` past their anchor word.

## 4. Cast, Garry & Handoffs

- **Garry (`build_garry_capybara_v2` / `ink2-garry.js`):** Preserve broad flattened crown, long blunt muzzle, sculpted nostrils, small low ears, fitted glasses aligned to eye line, and deadpan timing. Verify front, 3/4, and profile turns.
- **Independent prop ownership (`ink2-rig.js`):** Compute prop corners, handle points, and finger pads from prop world transforms (`localToParent`), never from wrist offsets. Keep sender ownership until receiver grip closes, then transfer cleanly with zero size pop.
- **Rollout discipline:** Begin with `6` distinct story builds × `8` compatible moves before scaling. Verify reuse across a second location and a second grip profile (e.g., pinch vs handle/cylinder grip) before expanding catalogue statuses.
