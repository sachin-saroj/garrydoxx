---
name: garrydoxx-animation-studio
description: Unified GarryDoxx animation studio skill merging @garrydoxx JS WebGL production (garrydoxx-js-webgl-1) with Master Animated Shorts v4 craft benchmarks (hold-accent motion, violet-shadow rim/bloom lighting, depth/camera overlap audits, and story-first hooks). Use for planning, directing, building, and verifying original GarryDoxx Shorts.
---

# GarryDoxx animation studio (Unified v2)

Follow the current request. A planning or audit request ends with the plan or findings. Preserve existing episodes, `js-studio/pilot/`, and supplied narration. Respond in conversational Hinglish unless requested otherwise. Distinguish design, implemented assets, automated tests, and observed playback.

## 1. Engine & route lock

- **Sole production engine:** `garrydoxx-js-webgl-1` in `js-studio/`. Always read `js-studio/WORKFLOW.md` and run `python js-studio/studio.py check` from the repo root. No automatic fallback to Blender or Remotion (`animated-shorts-studio` and `blender_studio` are legacy/disabled unless the user explicitly overrides).
- **Anti-amnesia & anti-duplicate gate:** Before proposing topics or scripting a new Short, run `python -X utf8 cartoon-short-kit/cartoon-short-kit/tools/memory_sync.py boot` and `check-topic "<keywords>"`.
- **Voice lock:** Preserve externally supplied Hindi/Hinglish ElevenLabs narration at exact `1.0x` timing. Build cuts, camera moves, faces, and SFX around verified word timestamps (`words.json`).
- **No silent actions:** Never push, publish, schedule, download paid assets, or rewrite baselines/thresholds to force a pass.

## 2. Story & hook discipline (Event-First Kahani + Master v4)

Read [narrative research blueprint](narrative_research_blueprint.md) before pitching or scripting:

1. **Channel lock (`@garrydoxx`):** Front-end unit is **Kahani / Event** (*"Ek aadmi, ek jagah, ek ajeeb cheez jo hui"*), NOT editorial magazine pillars or textbook explainers. Keep **Money Traps/Jugaad**, **Weird Everyday Physics**, and **Mind Flaws/Loopholes** strictly as **internal Twist Lenses** — deliver them as the *climax payoff (Trojan Horse)*. Zero romance/horror/gossip/trivia quiz openers/"Top 5" lists.
2. **Topic & honesty check:** Verify core mechanism/facts (`references/production_brief_template.md`). State **Protagonist + Place + Strange Act**, **Hidden mechanism (twist)**, **What looks wrong at first glance**, **Verified facts + sources**, and **What is dramatized**. Never invent statistics, present legend as history, or bolt a forced fictional skit onto a dry science fact.
3. **Hook (`0–3 s`, Triple Hook + Frame 0 mid-action, `<= 14` words):** Frame 0 already shows the concrete hero object mid-action with motivated camera movement (zero establishing shot, empty set, text card, or fade from black), and a **second visual beat by `<= 2.5 s`**. Audio, visual, and caption promise the exact same event using **`context` + `lean` + `snapback`** (always truthful). Cold declarative Hinglish statement (`"Is aadmi ne..."`, `"Is lift ka..."`), NO `"Did you know / Kya aapko pata hai / Kyun hota hai / hidden logic / case study"`.
4. **ABT Arc & pacing (`55–65 s` target @ natural `1.0x`, `avg ~3–5 s` motivated shots):** Drive every beat with **`Par` (But)** or **`Isliye` (Therefore)** — never *"aur phir"*. Flow: `Hook → World & Stakes → Sensible Mocker → Hero Looks Wrong → Escalation in 3s → Voiced Viewer Question → Visual Payoff + Everyday Analogy → Sharp Physical-Image Ending` (no goodbye, no moral lecture, no CTA, no forced concept board). Run `python js-studio/tools/hook_gate.py js-studio/episodes/<slug>/plan.json` before preview/render.

## 3. Craft benchmarks (Merged JS + Master v4)

Read [direction](references/direction.md) and [motion & light spec](references/motion_and_light_spec.md) before authoring `market.js`, `film.js`, or `cast.js`:

- **Real references first:** Log `2–4` real visual references per new hero object/set in `PRODUCTION_BRIEF.md` before modelling. No primitive stand-ins, no blank walls or floating props.
- **Hold → Accent → Drift → Hold (`js-studio/lib/lookmotion.js`):** Cast stays dead still between actions (`<= 0.016 D/frame` head travel, breathing `<= 1 px`, zero idle sway loops inside authored beats). Use slow wind-up (`6–12 f` at `1/4–1/6` speed) → fast accent (`3–7 f`) → dead stop (`1 f` impact) or critically damped settle (`actEnvelope`, `criticallyDampedPose` with `WN = 1.1`, **0 overshoot**).
- **Faces & shock lag:** Swap expressions on **1 frame** (`0–3 f` after trigger word), hold `8–30 f`, pair with `0.12–0.30 rad` head tilt (`<= 0.06 rad` in narrow spaces). Body shock reacts `~12 f` after face swap with **0% scale pop**. Animate mouths only when that character speaks audibly.
- **Light, violet shadows & depth (`js-studio/lib/lights.js`, `lightkit.js`, `nature.js`, `audit_probes.js`):** Motivate **1 visible light source** per shot. Pair warm key/practicals with cool/violet fill and `#1A0E38`-tinted contact pools (`createContactPool`). For 3D sprite cards and rich worlds, use `createLitCard` (silhouette pillow-normal + outer rim + shadow twin), `LightPost` (`4x MSAA` HalfFloat, floor mirror, probe reflections, DOF, 6-mip bloom, violet-lifted grade), and `nature.js` (raymarched sky, bent-normal grass, procedural trees). Target `qa_gates.py` `L_mean` `[32, 64]`, `shadow_pct` `[14%, 56%]`, `blowout_pct < 5%`, `ink_pct >= 2.2%`.
- **Captions, packaging & audio:** `1–2` bold readable Hinglish words (`y ≈ 60–75%` down, safe from faces/props/UI controls), `audio_pipeline.py` at `-14 LUFS`, `LRA 1.8–3.5 LU`, true peak `<= -1 dBTP`. Follow [packaging & captions](references/packaging_and_captions.md) for YouTube Shorts / IG Reels titles, metadata, pinned comments, and vocal delivery QA.

## 4. Production & zero-trust verification loop

1. **Plan:** Author beat sheet (`scripts/studio.py plan`) and brief (`references/production_brief_template.md`). Check real runtime availability via `scripts/studio.py search <query>` (reads `library.json` + `js-studio/catalogue/catalogue.json` statuses). Never promote `PLANNED`/`PROTOTYPE` items without inspection.
2. **Hardest 6–10 s preview (`810×1440` or episode preview):** Implement `market.js` + `film.js` with `studio.py new` / `preview`. Inspect at **1x, 0.5x, muted, and phone scale**, plus 7 camera views (`Geometry`, `Clay`, `Sun`, `Materials`, `People`, `Air`, `Camera`).
3. **Fail-closed geometry & contact proof:**
   - Run `checkCameraClearance` (`6 cm` probe), `checkActorBoundsClearance` (`js-studio/lib/audit_probes.js`), and `DepthAuditPass` (`js-studio/lib/depth_audit.js`, `432×768` GPU pixel-depth overlap check for 3D `LitCard` actors).
   - Export independent world/prop contact telemetry in `film.js` and run `scripts/studio.py audit-js` **including a deliberate `12 px` perturbation test (`?perturb=12`)** that must fail.
   - Check head stillness (`scripts/studio.py track-head`) between accents (`<= 0.016 D/f`).
   - Wait for user preview approval before full episode render unless explicitly waived.
4. **Full render & master gate:** Render `1080×1920 @ 30 fps` via `python js-studio/studio.py episode --episode <slug> --audio <sound.m4a> --out js-studio/runs/<run> --resume`. Validate encoded MP4 via `scripts/studio.py movie <mp4> cartoon-short-kit/cartoon-short-kit/tools/qa_gates.py <report.json>`. Technical `PASS` leaves `artistic: "REVIEW"` until visual/audio playback is signed off.

## 5. Local helpers & runtime commands

Run skill helpers from the skill directory (or absolute path) with Python 3.10+, and `js-studio` commands from the repo root:

~~~text
# Skill planning, catalogue & zero-trust QA
python .agents/skills/garrydoxx-animation-studio/scripts/studio.py search kirana
python .agents/skills/garrydoxx-animation-studio/scripts/studio.py plan <episode_plan.json>
python .agents/skills/garrydoxx-animation-studio/scripts/studio.py observe <episode_plan.json> <evidence.json>
python .agents/skills/garrydoxx-animation-studio/scripts/studio.py audit-js js-studio/runs/<run>/audit.json --require-contact --require-perturb-fail js-studio/runs/<run_perturb12>/audit.json
python .agents/skills/garrydoxx-animation-studio/scripts/studio.py track-head <video_or_frames> <start_s> <frames> <x> <y>
python .agents/skills/garrydoxx-animation-studio/scripts/studio.py movie <candidate.mp4> cartoon-short-kit/cartoon-short-kit/tools/qa_gates.py <new-report.json>

# JS Studio runtime (from repo root)
python js-studio/studio.py check
python js-studio/tools/audio_pipeline.py --duration <sec> --cues js-studio/episodes/<slug>/sfx_cues.json --out-dir js-studio/episodes/<slug>/assets
python js-studio/studio.py episode --episode <slug> --audio js-studio/episodes/<slug>/assets/sound.m4a --out js-studio/runs/<run> --resume
python js-studio/tools/build_catalogue.py
~~~
