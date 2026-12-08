---
name: cartoon-audio-short
description: RicksClips-grade vertical animated cartoon short director & producer (1080x1920, 30fps). Turns an idea, script, or voiceover into a GPU-rendered inked-3D + 2D toon short with CC0 GLB 3D models, bloom/weather shaders, autonomous Script-to-Director scene planning, real Foley SFX, and kinetic 1-2 word captions.
---

# Cartoon Short v3.2 — RicksClips Autonomous Director (`GarryDox` Edition)

Visual benchmark: **Video #07 / #08 (`trillion-rupee-trap` & `decoy-popcorn-trap`)** — expressive flat-2D bean-head cartoon actors integrated inside multi-zone, cel-shaded, black-inked 3D worlds with **`68` CC0 `.glb` 3D models**, **`22` modular 3D procedural builders** (`createLedgerScreen`, `createCashVault`, `createPopcornTub`, `createCoffeeCup`, `createSmartphoneDisplay`, `createCinemaScreenWall`, etc.), volumetric god rays, emissive bloom, dynamic time-of-day shifts, multi-angle POV/drone cinematography, real CC0 `.wav` Foley SFX (music cut silent before twists), and snappy 1–2 word kinetic pop captions (`1080×1920`, `30 fps`, `CRF 17`, `~-15 LUFS`).

## Stage 0: Mandatory Anti-Amnesia Memory Boot (ALWAYS FIRST)
Before pitching ideas, writing scripts, or editing code, ALWAYS run:
```powershell
python "cartoon-short-kit\cartoon-short-kit\tools\memory_sync.py" boot
```
If working inside a project directory or when context compacted, read `memory/CORE_IDENTITY.md`, `memory/ACTIVE_STATE.md`, `memory/PRODUCTION_LOG.json`, and `memory/CHANGELOG_DECISIONS.md` first. Never resurrect rules marked `[SUPERSEDED]`.

## Core Non-Negotiable Rules
1. **Locked Niche Only (Animated Edutainment):** Every new video MUST fit one of `SideNote`'s **3 Locked Pillars**:
   - **Pillar 1:** Dark UX, Corporate & Money Traps (`Oidashi-beya`, `Gruen Transfer`, `Decoy Effect`)
   - **Pillar 2:** Everyday Design & Invisible Physics (`Target Fixation`, `Panic Bar`, `Bleed Hole`)
   - **Pillar 3:** Human Mind Flaws & Genius Loopholes (`Bystander Effect`, `Cobra Effect`, `Loopholes`)
   - **Blacklist:** NO pure emotional romance stories, NO fake ghosts/horror, NO gossip, NO generic "Top 5 facts" lists.
2. **Anti-Duplicate Topic Check:** Always run `python tools/memory_sync.py check-topic "<topic>"` before finalizing an idea.
3. **Original Storytelling & Original Staging:** Never copy another creator shot-for-shot.
4. **NO Plain-Box Worlds:** Never build ugly blocky `BoxGeometry` houses/cars/trees when `assets/catalog.json` provides real CC0 `.glb` models (`FX.loadModel`) or `props3d.js` provides rich multi-part builders (`createOrganicTree`, `createRoomInterior`, `createRoad`, `createGrassField`, `createCitySkyline`, `createOcean`, `createCockpitRig`, `createNeonSign`, `createDiegeticPoster`).
5. **Every Script Gets Full Director Analysis First:** Always run `timing.py` → `director.py` before writing `web/story.js` or `audio.py` so every scene beat gets tailored lighting, camera grammar, acting, FX, and Foley cues.
6. **Integrate Characters Into the 3D World:** Characters sit/stand *inside* rooms, *beside/behind* 3D props/desks/vehicles with contact shadow blobs and scene lighting tint (`lit !== false` default in `main.js`) — never floating stiffly on empty plains.
7. **Camera Never Stalls & Never Repeats:** Change framing every `2–4s` (Hook MCU Push → Wide Drone Reveal → Two-Shot Gag → Insert Sign/Prop Close-Up → Cockpit POV / Low-Angle → Storm/Night Drama Roll → Crossfade Dissolve / Twist Payoff).
8. **Kinetic 1–2 Word Captions ON by Default:** Keep burned-in 1–2 word pop captions (`captions.py` + `finish.ps1`) unless the user explicitly asks for captionless video (`-NoCaptions`).
9. **Audio Precision:** Keep user voice untouched. Mix real CC0 `.wav` + physical Foley via `foley.py`, music bed locked at `−6.0 dB` gated RMS via `mix.py`, and use `--twist-drop t0,t1` to drop music silent right before the biggest twist line.

---

## Stage 1: Intake
- If `voice.mp3` + `script.txt` are already given → skip straight to **Stage 4**.
- Otherwise verify `memory_sync.py boot`, confirm which Pillar (`1, 2, or 3`), target length (**`38–48 s`** optimal RicksClips retention sweet spot; `~135–165` words at `~3.7 words/s`), and language (`Hinglish`, `Hindi`, or `English`).

## Stage 2: 10 Viral Story Ideas (Animated Edutainment 3-Pillar Formula)
Generate 10 unique ideas (verified with `check-topic`) strictly across the **3 Locked Pillars**:
1. **Dark UX, Corporate & Money Traps**
2. **Everyday Design & Invisible Physics**
3. **Human Mind Flaws & Genius Loopholes**

For each idea provide: **Title**, **Pillar**, **0–3s Paradox Hook**, **Visual Escalation**, **Named Concept Reveal** (e.g. `DECOY EFFECT`), and **Why It Shines in 3D** (exact `props3d.js` builders + `.glb` packs).

## Stage 3: RicksClips Script Grammar (`38–48s`) & Packaging (`sidenote-story-engine`)
**MANDATORY:** Read and enforce `sidenote-story-engine` (`c:\Users\Asus\.agents\skills\sidenote-story-engine\SKILL.md`) before writing any script, voiceover draft, title, caption, or pinned comment.
Structure every script strictly to hold `85%+` completion & replays:
1. **0–3s Paradox Hook (No greetings, no slow dates):** Must satisfy all 5 Good Hook criteria (`Specificity, Tension/Engagement, Value, Action Verbs, Relatability`) and avoid every Bad Hook cliché (`"Have you thought about"`, `"won't believe"`, `"might help"`).
2. **Visual Escalation Gags (every 4–5s — Speak in Images + Make It Human + Show Stakes):** Show flawed human behavior/ego failing comically or stakes escalating in 3D every 4–5s (`neon sign -> crashes double -> lawn chair business -> Sheriff 15 mph -> chops tree`).
3. **30–45s Twist Pivot + Close the Loop:** Hit a surprising twist, cut music silent (`--twist-drop`), reveal the real named concept board (`TARGET FIXATION`, `COBRA EFFECT`, `OIDASHI-BEYA`), and loop cleanly back to the `0–3s` contradiction.
4. **Vocal & Caption Gate:** Format for high-projection storytelling without verbal fillers (`toh basically`), monotone chains, or unsure `?` uptalk on reveals; shift **Leave a Decision** out of video ending audio and into the **Pinned Comment** (`YouTube Title <= 60 chars`, scannable Value Caption, `7–8` targeted hashtags).

---

## Stage 4: Autonomous Smart Production Pipeline

### 4.1 Project Setup (v2/v3 Kit)
Run `.\tools\setup.ps1 shorts\<slug>` (Windows) or `bash tools/setup.sh ~/shorts/<slug>` (Linux/macOS).
It installs `main.js` (modular renderer), `props3d.js` (3D builders & `GLTFLoader`), `roman.js` (ancient + 12 modern outfits + props + steam/tears/sweat FX), `motion.js`, `paint.js`, `assets/models/` (36 CC0 `.glb` models + colormaps), `assets/sfx/` (11 CC0 `.wav` Foley clips), `assets/catalog.json`, `director.py`, `timing.py`, `captions.py`, `foley.py`, `mix.py`, `render.mjs` (GPU-accelerated), and `finish.ps1` / `finish.sh`.

### 4.2 Multilingual Word Timing + Director Blueprint (Mandatory Before Coding!)
```powershell
python timing.py voice.mp3 script.txt --out work --model base --lang auto
python director.py work\phrases.json script.txt --out work
```
Inspect `assets\catalog.json` AND `work\DIRECTOR_BLUEPRINT.md` (`work\scene_manifest.json`) carefully!
- Confirm every `.glb` path you will load in `story.js` actually exists in `assets/catalog.json`.
- Map every phrase row in `DIRECTOR_BLUEPRINT.md` to exact 3D environments, props, acting expressions, lighting changes, weather, and Foley SFX.

### 4.3 Author `web/story.js` (**v3.1 Gold Standard Benchmark: `shorts/trillion-rupee-trap`**)
Every new Short MUST match the visual density & multi-world storytelling bar set by **Video #07 (`07-Spend-1-Trillion-Rupees-In-24-Hours.mp4`)** — NEVER regress to a single cramped room when the story spans escalations or locations:
- **Multi-Zone 3D Worlds (Isolated along X: `0`, `75`, `150`, `225`):** Build **3–5 distinct high-detail 3D environments** per video (e.g., Penthouse Vault / Luxury Boulevard / Hospital & Solar Campus / Space Launchpad) so `placeSun` shadows follow `C.look` cleanly with zero prop bleed across scenes.
- **`preload({ FX })`:** Load 6–15+ curated CC0 `.glb` models from `./assets/models/...` (`luxury-cars/`, `medical/`, `office-pro/`, `space/`, `city-commercial/`, `city-suburban/`, `nature/`) with `toonify: true`.
- **`buildWorld({ THREE, world, FX })`:** Combine rich `.glb` packs with our v3.1 hero procedural builders (`FX.createLedgerScreen` live animated displays, `FX.createCashVault`, `FX.createLuxuryMansion`, `FX.createHospitalWing`, `FX.createSolarGrid`, `FX.createPrivateJet`, `FX.createOcean`, `FX.createRoomInterior`, `FX.createCitySkyline`, `FX.createOrganicTree`, `FX.createGrassField`, `FX.createRoad`, `FX.createGodRay`, `FX.createWeather`, `FX.createNeonSign`, `FX.createDiegeticPoster`).
- **9:16 Safe Composition Discipline:** Keep diegetic boards/LED screens at `w: 2.25..2.4` (`maxWidth` clamped) with cameras at safe distance (`fov: 42..50`), keep paired characters tight (`x: ±0.58`), and ensure foreground props/trees never block actors or signs.
- **Dynamic Lighting & Bloom (`LIGHTS`):** Shift lighting mood across emotional beats (`vault` → `day` → `storm` → `crimson` panic → `golden` feel turn → `space` → golden finale) with `bloom: 0.45–0.65`, `bloomThresh: 0.98–1.04`.
- **Cinematography (`camAt`):** Use `camFromKeys` with `kicks` on impacts, `dissolveFrom` + `dissolve` (`0..1` over `6–10f`) on dramatic time/location pivots, and `dofAt` (`cinf: 4–10`) on close-ups.
- **Expressive Cast (`roman.js`):** Use modern outfits (`sheriff`, `office_blue`, `office_boss`, `worker_hivis`, `trucker`, `scientist`, `doctor`, `hoodie`, `soldier_ww2`, `chef`, `captain`, `grandma`), `idle(f, seed)`, `blinkAt(f, seed)`, handheld props (`phone`, `coffee`, `cash`, `clipboard`, `axe`, `lantern`), and `steam`/`tears`/`sweat` FX!

### 4.4 Foley + Music Mix (`audio.py` -> `mix.py`)
Write `audio.py` using **`FoleyTimeline` from `foley.py`**:
- Layer real CC0 `.wav` clips from `assets/sfx/` (`crash_break.wav`, `whoosh_jump.wav`, `explosion_hit.wav`, `impact_heavy.wav`, `ting_coin.wav`, `footsteps.wav`, `city_ambience.wav`) + `play_builtin` (`rain`, `thunder`, `tire_screech`, `wood_chop`, `boom_sting`) synced to exact action frame numbers from `DIRECTOR_BLUEPRINT.md`.
- Synthesize a clean warm bass+pad/plucked music stem matched to the genre mood.
- Mix with exact `--twist-drop` from `scene_manifest.json`:
  `python mix.py voice.mp3 music.wav sfx.wav --twist-drop <t0>,<t1> --out mix_raw.wav`

### 4.5 GPU Look Check -> Full Render -> Captions & QA
1. **Mandatory Visual Stills Gate:**
   ```powershell
   node render.mjs stills\check "<key-frames-list>"
   python sheet.py stills\check stills\sheet_check.jpg
   ```
   Open `stills/sheet_check.jpg` and inspect **every shot**: check framing, character visibility inside rooms/cars, lighting balance, readable diegetic signs, and caption headroom (`y ~ 70%`). Fix any issues before rendering full frames!
2. **Fast Hardware GPU Render:**
   `node render.mjs frames "0-<N-1>"` (runs at `~0.04–0.10 s/frame` on NVIDIA D3D11 GPU; `RESUME=1` resumes after interruptions).
3. **Final Encode + Kinetic Captions + QA + Memory Persist:**
   `.\finish.ps1 "Title Of Short"` (normalizes audio to `I=-14 LUFS`, burns `work/captions.ass`, encodes `1080×1920 30fps CRF 17`, checks `freezedetect`/`blackdetect`, writes `out/qa_sheet.jpg`).
   Inspect `out/qa_sheet.jpg` and sample burned frames, copy MP4 + 9:16 Thumbnail to `final-shots/`, and **ALWAYS run Stage 6 Memory Update**:
   ```powershell
   python "cartoon-short-kit\cartoon-short-kit\tools\memory_sync.py" add-video --id <NN> --slug <slug> --title "<Title>" --pillar "<Pillar>" --concept "<Concept>" --status ready --dur <sec> --lufs <lufs> --engine v3
   python "cartoon-short-kit\cartoon-short-kit\tools\memory_sync.py" set-state --focus "..." --pending "..." --next "..."
   ```
