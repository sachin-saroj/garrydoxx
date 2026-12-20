# Decision Changelog (`[ACTIVE]` vs `[SUPERSEDED]`)

> Any rule marked `[SUPERSEDED]` MUST NOT be used. Only follow `[ACTIVE]` rules.

## Visual Brand & Mascot
- `[SUPERSEDED]` 2026-11-29 (Morning): Bean-head mascot in teal jacket with round glasses (`SideNote`).
- `[SUPERSEDED]` 2026-11-29 (Afternoon): Sleek tousled brown-haired guy in black sunglasses & black turtleneck (`SideNote`).
- `[SUPERSEDED]` 2026-11-30 (20:45): Obsidian spotlight capybara PFP/banner (`SideNote`).
- `[ACTIVE]` 2026-11-30 (23:45): Rebranded channel to **`GarryDox`** (`@garrydox`). Mascot **Garry** (deadpan brown Capybara in warm orange crewneck) in **`Nici10`-style painted-cartoon creator aesthetic** (sunny sky-blue clouds, bold white/gold 3D bubble `GarryDox` logo, treasure chest & magnifying glass/secret doc) — [channel/GarryDox/logo-1x1.png](channel/GarryDox/logo-1x1.png) (`1080×1080`) & [channel/GarryDox/banner-16x9.png](channel/GarryDox/banner-16x9.png) (`2560×1440` mobile `1546×423` safe-zone locked).

## Niche & Story Format
- `[SUPERSEDED]` 2026-11-29 (Morning): Mixed general historical/emotional war stories & 50–60s linear narration.
- `[SUPERSEDED]` 2026-11-29 (Night): `38–48s` linear formula before live Studio retention data.
- `[SUPERSEDED]` 2026-11-30 (Analytics Lock): **Animated Edutainment — Behavioral & Design Explainers** (*"The Unseen Logic"* across Pillars 1–3). Tight **`36–44s`** (`~115–145` Hinglish words) → `0.0s` Visual+Spoken Shock (`>=70%` Stayed) → Escalation every 4–5s → `--twist-drop` → Named Concept Board → **Mandatory Pinned Comment** (`0` romance/war-love stories).

## Technical Production Engine
- `[SUPERSEDED]` 2026-11-28: `cartoon-short-kit` v1 (`BoxGeometry` worlds, CPU SwiftShader `3–10 s/frame`, `No captions`, synthetic tone SFX, English-only `base.en` Whisper).
- `[SUPERSEDED]` 2026-11-29: `cartoon-short-kit` v3 (`36` CC0 `.glb` models, `12` builders).
- `[SUPERSEDED]` 2026-11-30 (`v3.2` Master Suite): `RTX 2050` D3D11 GPU (`~0.044–0.073 s/frame`), **`68` CC0 `.glb` models across 14 packs**, **`22` 3D procedural builders** (`props3d.js`), Bloom + Dissolve + Scene-Lit 2D cards, `12` modern outfits (`roman.js`), `director.py`, multilingual `base` Whisper (`timing.py`), CC0 `.wav` `foley.py`, kinetic 1–2 word pop subtitles (`captions.py`) ON by default.

## Channel Upload Schedule
- `[SUPERSEDED]` 2026-11-29 (Morning): Generic daily `7:30 PM` or weekly schedule.
- `[ACTIVE]` 2026-11-29 (Afternoon): **Mon/Tue `19:30` | Wed/Thu/Sat/Sun `19:00` | Fri `16:30 IST`**. Keep 1/day during Days 1–30 discovery; scale to `13:00 + 19:30` (2/day) only once 10-video v3 backlog exists.

## Scripting, Hook, Vocal & Packaging Skill
- `[ACTIVE]` 2026-11-30: Installed global skill **`sidenote-story-engine`** (`c:\Users\Asus\.agents\skills\sidenote-story-engine\SKILL.md`) + linked in root `SKILL.md` & `AGENTS.md`. Every new script, voiceover QA check, Title, Caption, Hashtag set (`7–8`), and Pinned Comment MUST pass its 7 Storytelling Principles (with Pinned-Comment Decision override + 5s Re-Hooks), 5 Good-vs-Bad Hook rules, and 8 Vocal Delivery checks (anti-monotone, anti-rushing, anti-uptalk, zero fillers).
- `[SUPERSEDED]` 2026-11-30 (Evening): Upgraded `cartoon-short-kit` to **v3.1 3D Asset & Builder Suite** (`Kenney-CCO.glb` 18 new CC0 `.glb` packs in `luxury-cars/`, `medical/`, `office-pro/`, `space/` + 6 new 3D builders in `engine/props3d.js`: `createLedgerScreen`, `createCashVault`, `createLuxuryMansion`, `createSolarGrid`, `createHospitalWing`, `createPrivateJet` + border-safe `maxWidth` text clamp on `createDiegeticPoster`).
- `[SUPERSEDED]` 2026-11-30 (Quality Lock): **Video #07 (`shorts/trillion-rupee-trap`, `07-Spend-1-Trillion-Rupees-In-24-Hours.mp4`) is the MANDATORY minimum visual standard for ALL future videos** — 3–5 distinct 3D world zones along X, `6–15+` `.glb` props, live dynamic screens/FX, and emotional lighting shifts (`vault/day/storm/crimson/golden/space`).
- `[ACTIVE]` 2026-11-30 (Analytics Diagnosis — Brutal Audit #1): Live Studio telemetry proved `Rat Tails` (`1,142` views, `54.3%` viewed, `23.5%` ret/`12.9s` AVD, `0` comments) & early `Airports` (`379` views, `58.3%` viewed, `31.1%` ret/`17.1s` AVD, `4.2%` likes, `0` comments) need: **(a)** Instant `0.0s` visual+spoken contradiction (`>=70%` Stayed-to-Watch), **(b)** Ultra-tight **`36–44s`** (`115–145` words) script pacing from Video #08 onwards for `>=80%` completion, and **(c)** Mandatory Pinned Comment on upload (`0` comments stalled loop/reach). Never publish 2 Shorts on the same date (`30 Nov`) or war romance (`75 Years`) in the queue.
- `[SUPERSEDED]` 2026-11-30 (v3.2 Cinema & Cafe-Retail Upgrade): Installed 14 more `Kenney-CCO.glb` models (`cinema/` + `cafe-retail/` bars, sofas, speakers, coffee machine, glass tables) + 4 new `props3d.js` hero builders (`createPopcornTub`, `createCoffeeCup`, `createSmartphoneDisplay`, `createCinemaScreenWall`) + `maxWidth` text clamp on `createLedgerScreen`.

## Production Standards
- `[SUPERSEDED]` 2026-12-01: cartoon-short-kit v3.2 / 30fps static character poses / grey toon ramp
- `[SUPERSEDED]` 2026-12-01: GarryDox v4.0 (2026-12-01): 5-stop chromatic toon ramp + Filmic tone curve + 512px tactile textures (paint.js/props3d.js) + 60fps pipeline (timing.py/director.py/finish.ps1/main.js) + motion.js talkAt/squashAt/camWhip/camHandheld + T.garryCapybara mascot actor + 3/4 romanFront profile + 1.5-2.5s Zero-PowerPoint gag pacing (verified on RTX 2050 D3D11 + backwards-compatible with v2/v3 shorts)

## visual_production_v5
- `[SUPERSEDED]` 2026-12-02: Render full 60fps video in one blind pass without Look-Dev measurement or physics preflight; bloomThresh 1.04; oval O.brows
- `[SUPERSEDED]` 2026-12-02: GarryDox v5.0 Studio Standard (Version Six + mr miro): 4-step gated pipeline (preflight -> stills/lookdev measurement -> 60fps single-GPU render -> qa_gates.py measure). Targets: CIE L* 48-56 (day), Shadow 18-35%, Blowout <5%, Ink >=2.2%, 45-62 camera beats/min, 0-2 hard cuts (prefer 3-8f dissolves), -65ms caption lead @ MarginV 520, tapered wedge brows, patchToon ground-contact AO + macro noise, LIGHT_PRESETS_V5, and Anti-Clone Semantic ID differentiation (Garry + Hinglish + 3 Pillars).

## youtube_packaging
- `[SUPERSEDED]` 2026-12-02: English-only Titles with defaultLanguage en-IN while audio is Hindi (hi)
- `[ACTIVE]` 2026-12-02: Relatable Hinglish Titles (Roman Hindi, <=55 chars, Indian currency/terms like ₹1,00,000 Crore) with defaultLanguage=hi + defaultAudioLanguage=hi so YouTube multimodal AI routes 100% cleanly to the Indian Hindi Shorts feed without English-swiper drops.

## audio_viral_mix_v5
- `[SUPERSEDED]` 2026-12-02: Music at -6.0 dB without synthetic SFX risers/rewind_zip/sub_drop; foley CLI stub
- `[ACTIVE]` 2026-12-02: Viral Audio Mix Standard (v5.0): foley.py includes sub_drop, riser, rewind_zip, glitch_buzz, pop_ui + manifest CLI; mix.py defaults to --music-db -11.0 dB so Hindi speech pops clearly above suspense beat + SFX at -6.0 dB peak-capped; layer trending YouTube App sounds ONLY at 2-5% volume inside YouTube mobile Remix to avoid Content ID claims while accessing trending sound discovery.

## hook_dopamine_v5_1
- `[SUPERSEDED]` 2026-12-02: Opening 0-2s allowed wide slow shots, 82px captions, third-person character-name intros, and no automated 0-2s hook motion check
- `[SUPERSEDED]` 2026-12-02: Mandatory 0-1.5s Anti-Swipe Dopamine Gate: Frame 0 tight MCU/CU (40-60% height) + fast pull-back/whip (0-2s Hook Motion >= 16.0 in qa_gates.py) + 94px captions (captions.py) + 0.05s SFX hit + viewer-first paradox line (ban third-person character names in words 1-4) + strict 35-42s (110-138 words) pacing

## pipeline_v5_2_architecture
- `[SUPERSEDED]` 2026-12-02: v5.0/v5.1 kit had horizon ink band bug, un-inked freeze dissolves, 3-stop props3d builders, mono mix, 1-pass loudnorm, no BVH scene validator, inverted MarginV check, and zero audio CC attribution detection
- `[SUPERSEDED]` 2026-12-02: GarryDox v5.2 Verified Production Kit: package.json + three-mesh-bvh + gltf-transform + pyloudnorm; main.js fixed grazing-angle inkAt & full-pipeline dissolve; props3d.js unified 5-stop patchToon + linear createCitySkyline; validate_scene.mjs BVH grounding/clipping/caption-overlap gate; stereo mix.py + auto audio_attribution.txt CC guard + 2-pass linear loudnorm + True Peak check in finish.ps1; calibrated qa_gates.py; 10-test pytest suite

## Production Engine & Workflow
- `[SUPERSEDED]` 2026-12-03: GarryDox v5.0 Studio Standard (Version Six + mr miro): 4-step gated pipeline (preflight -> stills/lookdev measurement -> 60fps single-GPU render -> qa_gates.py measure)
- `[SUPERSEDED]` 2026-12-03: GarryDox v6.2 Blender 5.3.0 EEVEE Primary Studio (cartoon-short-kit/tools/blender_studio/): Approved Chintu v2 + Garry Capybara rigs, BEZIER pose-to-pose acting, solid prop contacts, height-normalized GLBs, selective shadow pool (<=3 casters), factual script gate + storyboard/animatic review before full 1080x1920 @ 30fps render (Three.js kept as prototyping/fallback).

## Workspace & Storage Architecture
- `[SUPERSEDED]` 2026-12-04: duplicate assets across shorts
- `[ACTIVE]` 2026-12-04: Single-source shared assets in cartoon-short-kit/cartoon-short-kit/assets/ + conservative Recycle-Bin hygiene via tools/cleanup_workspace.py (dry-run default, active-production protection, source checkpointing, verified post-MP4 frame retention policy)

## Production Stack
- `[SUPERSEDED]` 2026-12-05: GarryDox v6.2 Blender 5.3.0 EEVEE Primary Studio
- `[SUPERSEDED]` 2026-12-05: GarryDox v7.0 Dual Studio: installed animated-shorts-kit (global skill + animated-shorts-studio/ Remotion+R3F Lite/Full engine, faceLight, variable brush ink, staggered seq() acting, POSTURE/TAKE/REST, takes_api + KICKS, hard framing/logic gates) alongside Blender 5.3 EEVEE + added measure.py/colour.py/detail.py RicksClips parity metrics to cartoon-short-kit/tools/ & upgraded garrydox-director-qa SKILL.md

## Shorts Strategy & Retention
- `[SUPERSEDED]` 2026-12-07: 36-44s target (drifted to 51-92s) with 70% Stayed target and default subscriber feed push
- `[SUPERSEDED]` 2026-12-07: v7.1 Calibrated via RVFhBvIajwo + live telemetry: 22-34s LOV (hard cap 38s) + Infinite Loop targeting >=100% AVD/LOV, >=81% Stayed-to-Watch (eliminate 0.9-1.8s drop), notifySubscribers=false default (since SUBSCRIBED AVD was 6s/10.6% vs UNSUBSCRIBED 36s/56.3%), Broad daily topics for TV push (12.3% @ 43s AVD), 100% Hinglish on @garrydoxx (zero EN+HI mix).

## Shorts Strategy & Retention
- `[SUPERSEDED]` 2026-12-08: v7.1 Calibrated via RVFhBvIajwo + live telemetry: 22-34s LOV
- `[SUPERSEDED]` 2026-12-08: v7.2 User-Locked Duration + Pacing: 30-40s target duration (hard cap 42s) so complete stories fit cleanly; pace longer scripts/voice at 1.3x-1.5x pitch-preserving atempo BEFORE timing.py & render; >=100% AVD/LOV via Infinite Loop + >=81% Stayed-to-Watch + notifySubscribers=false + 100% Hinglish + Broad/TV focus.

## Production Engine & Workflow
- `[SUPERSEDED]` 2026-12-10: GarryDox v6.2 Blender 5.3.0 EEVEE Primary Studio
- `[SUPERSEDED]` 2026-12-10: GarryDox v8.0 Director Standard (Blender 5.3 EEVEE + RicksClips clarity staging): motivated eye->weight->reach->grip->surface->release acting, role silhouettes (toque/mustache/apron/rolled cuffs), lived-in hands/feet work zones, matched window/lamp shadows + contact AO, anti-mechanical held deadpan pauses, and mandatory 5-8s normal-speed muted+contact Blender final-look test before full render

## Animated Shorts Studio Visuals
- `[SUPERSEDED]` 2026-12-10: fixed 22 1930s characters, constant sine-looped limbs, and bare BoxGeometry walls/desks in animated-shorts-studio
- `[SUPERSEDED]` 2026-12-10: v8.1 Realistic Motion, Story-Custom Cast & Detailed Pro Surroundings: motion_pro.ts (vel-synced gait, anticipation->strike->hold->settle oneShotHold, phrased talk, headLeadFactors, panicPhone/typeLaptop/facepalm/leanShock/holdDrink); custom_parts.ts (per-story customLook/customShape/variant with hoodie/blazer/kurta/tshirt/pilot/doctor, messy/spiky/fade/ponytail/turban hair, custom skinFace/eyebags/stubble/glassesStyle/earbuds/lanyard); kits/props_pro/RoomPro.tsx + GlbProp.tsx (RoomShell, ParallaxWindow, ProDesk, 8 CC0 GLBs with targetHeight + useThree().advance() redraw)

## GarryDox Studio Pipeline
- `[SUPERSEDED]` 2026-12-12: v8.0-v8.1 empty cube rooms + 60fps hard-cut renders + Python runtime image swaps
- `[SUPERSEDED]` 2026-12-12: v8.2 Blender 5.3 EEVEE 30fps RicksClips Parity Standard: sets_pro.py pre-dressed rooms + anim_utils.py continuous traveling camera/idle life/native face-plane swaps + chintu_rig.py silhouette details (Verified: still_pct 49.6%->17.2%, hard_cuts 18->2, beats/min 36.3->52.2)

## Hooks
- `[SUPERSEDED]` 2026-12-12: Mandatory 0-1.5s Anti-Swipe Dopamine Gate
- `[SUPERSEDED]` 2026-12-12: v8.3 Kallaway Desire-Hook + Anti-Swipe Gate: Auto-reject empty Info/Quiz Hooks. Every 0-2s opener MUST fuse a Desired Outcome (Start->End win or urgent trap) + Relatable Character (Tum/Chintu/Third-Party) + Nonobvious Framework in Hinglish alongside 40-60% MCU framing and 0.05s SFX.

## Hooks & Storytelling
- `[SUPERSEDED]` 2026-12-12: v8.3 Kallaway Desire-Hook + Anti-Swipe Gate
- `[SUPERSEDED]` 2026-12-12: v8.4 Kallaway Full System: 3-Layer Hook Alignment (#1 On-Screen Text Banner via captions.py --hook-banner + #2 Spoken + #3 Visual), Desire Hook (Outcome+Character), 4-Step Dopamine Loop (Stakes->Big Question->Headfake->Rehook), Dance of Par(But)/Isliye(Therefore), Eyes-Closed Power Word Gate, and Caption Watch-Time Loop (readable script in IG/YT description).

## GarryDoxx Blender production master
- `[SUPERSEDED]` 2026-12-13: Forced 30-40s duration, 42s cap, accelerated narration and mandatory board or banner templates.
- `[ACTIVE]` 2026-12-13: Apply both GarryDoxx rules in .agents/rules for every video. Preserve supplied timing, use story-specific acting and environments, and review a corrected motion preview before full rendering unless waived or already approved.

## Blender Engine
- `[SUPERSEDED]` 2026-12-13: GarryDox v8.2 Blender 5.3 EEVEE 30fps RicksClips Parity Standard
- `[SUPERSEDED]` 2026-12-13: GarryDox v8.5 Permanent Blender 5.3 Engine (commit 7d2657c + qa_gates 1s dead-hold + story_design cook/Garry fixes): chintu_rig.build_garry_capybara_v2 sculpted skull/muzzle/UV strips, story_design.costume(6 roles + Garry guard)+dress_location, performance.walk_world/check_stance(<=2mm)/seated_pose/startle/look_beat, prop_acting.hold_prop/lift_and_return/check_contact, tea_house/cast_preview, permanent rules in .agents/rules/01-garrydoxx-animation.md + 02-garrydoxx-production.md + AGENTS.md + garrydox-director-qa SKILL.md.

## Final movie QA
- `[SUPERSEDED]` 2026-12-14: Treat measured pacing and audio as console hints only.
- `[ACTIVE]` 2026-12-14: Require successful qa_gates.py measure on the actual final MP4 with final PASS JSON. Review advisory warnings and inspect acting separately.

## Approved JS routing
- `[SUPERSEDED]` 2026-12-15: Earlier animation renderer defaults and implicit fallback
- `[ACTIVE]` 2026-12-15: Use garrydoxx-js-webgl-1 for all new GarryDoxx animation. Read js-studio/WORKFLOW.md and run python js-studio/studio.py check from the repo root. No automatic renderer fallback. Fix failures on this route or report the blocker. Only the user can explicitly select another production engine.

## Production & Skill Lock
- `[SUPERSEDED]` 2026-12-17: sidenote-story-engine
- `[ACTIVE]` 2026-12-17: Locked sole main skill garrydoxx-animation-studio (Unified v2 in .agents/skills/garrydoxx-animation-studio/, mirrored to ~/.gemini/antigravity/skills/ and ~/.agents/skills/) merging Master v4 Three.js modules (nature.js, lightkit.js, depth_audit.js, lookmotion.js, audit_probes.js) + packaging_and_captions.md; quarantined animated-shorts-kit, cartoon-audio-short, garrydox-director-qa, sidenote-story-engine, old global skill, and original master-animated-shorts inside _archived_skills/ (SKILL.ARCHIVED.md).

## Niche & Story Format
- `[SUPERSEDED]` 2026-12-20: Animated Edutainment — Behavioral & Design Explainers
- `[ACTIVE]` 2026-12-20: Event-First Animated Narrative Storytelling ('Ajeeb Kahaniyan'): front-end unit is always [Protagonist + Place + Strange Act + Twist]. Money Traps/Jugaad, Weird Physics, and Mind Flaws/Loopholes are INTERNAL twist lenses only (climax payoff / Trojan Horse), never magazine-section titles or textbook lectures. ABT (Par/Isliye) + Rick's 8-beat arc, ~40-58s natural 1.0x pacing, Entertainment (24) category, no #shorts/spoilers in title, no forced concept board, never delete 0-view Shorts before 48-72h. Ref: .agents/skills/garrydoxx-animation-studio/references/narrative_research_blueprint.md

## Story Gate & Packaging OS
- `[ACTIVE]` 2026-12-20: Shifted from category/explainer framing to event-first paradox narrative; added mandatory Hook/Story Gate (`js-studio/WORKFLOW.md` + `js-studio/tools/story_gate.py` + thin wrapper `js-studio/tools/hook_gate.py` + `js-studio/episodes/_template/plan.json`). Enforces Hinglish-only titles/audio/captions, Indian currency only (no `$` mixed with Lakh/Crore), concrete 0-3s hook <= 14 words, Triple Hook (`context + lean + snapback`), Frame 0 mid-action + motivated camera move + 2nd visual beat <= 2.5s, `physical_image` ending (no summary/moral/CTA), Story-Frame thumbnails (`0-2` words max = hard error, hero object true, readable at 120px), `55-65s` target (`avg ~3-5s` motivated beats, no fake cut quota), transparent rule-based `hook_score (0-100)`, no duplicate rule file (`FORMAT_DNA.md`). Legacy 16 published Shorts untouched.
