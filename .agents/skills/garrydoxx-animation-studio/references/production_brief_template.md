# GarryDoxx Episode Production Brief (Event-First Kahani)

**Active V6 direction** — Read .agents/skills/garrydoxx-animation-studio/references/v6-production.md first for all new GarryDox episodes. Use illustrated C001–C144, GARRY and NANDU in garrydoxx-js-webgl-1. The V6 contract supersedes earlier casting, plan scoring, preview and release instructions. Only story gate exit 0 proceeds. Keep old rigs for historical edits. No automatic publishing.


Copy into `shorts/<slug>/PRODUCTION_BRIEF.md` before building `js-studio/episodes/<slug>/`.
Read [narrative research blueprint](narrative_research_blueprint.md) before filling Section 0–1.

## 0. Story Premise, Memory & Honesty Check
- **Slug / Title (`<= 55–60` chars, NO `#shorts`, NO twist spoiler):** `<slug>` | `<Hinglish Story Title>`
- **Front-End Unit (Event/Kahani):** `[Protagonist] + [Place] + [Strange Act / Decision] + [What Went Wrong / Genius Twist]`
- **Internal Twist Lens (writer's filter ONLY — never title framing):** [ ] Money Trap / Jugaad | [ ] Weird Physics / Design | [ ] Mind Flaw / Loophole
- **Memory duplicate check (`memory_sync.py check-topic`):** PASS / Notes:
- **Four-Question Story Gate (all should be YES):**
  1. Does the first line make people ask *"bhai isne yeh kyun kiya?!"*?
  2. Can a sensible rival/crowd mock this and look *right* for most of the video?
  3. Is there a big, visible physical payoff on screen?
  4. Can the twist be explained in 1–2 lines with an everyday analogy?
- **Hidden mechanism (climax twist):**
- **Verified facts & sources:**
- **Dramatized / fictionalized elements (honesty note — never bolt fake skit onto dry textbook fact):**

## 1. Narration & ABT Story Lock (`55–65 s` target @ `1.0x`, `avg ~3–5 s` motivated shots)
- **Original voice file & SHA-256:** `<path>` (`1.0x` preserved — no speed-up)
- **Measured duration / target frames (`round(dur * 30)`):** `<s>` / `<frames>` @ 30 fps
- **Three Mid-Action Hook Candidates (`0–3 s`, `<= 14` words, concrete detail, Frame 0 mid-action, 2nd beat `<= 2.5 s`):**
  1.
  2.
  3. (Selected + reason):
- **Triple Hook (audio + visual + caption same promise):**
  - `Context:`
  - `Lean:`
  - `Snapback:`
- **Frame 0 Visual Spec:** `hero_object`, `camera_move` (motivated), `second_visual_beat_sec (<= 2.5s)` + description
- **Thumbnail (Story-Frame, `0–2` words max, readable at `120px`):** `hero_object`, `scale_figure`, `text`
- **ABT (`Par / Isliye`) 8-Beat Map:**
  - `1. Hook (0–3s):`
  - `2. Stakes (1 line):`
  - `3. Sensible Friction / Mockery:`
  - `4. Hero Looks Wrong (beat):`
  - `5. Escalation in 3s (Par / Isliye):`
  - `6. Voiced Viewer Question:`
  - `7. Visual Payoff + Everyday Analogy (Twist):`
  - `8. Sharp Sting / Consequence Closer (< 15 words, no goodbye/board):`
- **Pinned comment question (3-second debate):**

## 2. Hero Objects & Real Web References (Log 2–4 refs BEFORE modelling)

| Prop / Set ID | Catalogue Status | Real Reference URLs / Notes | Real Size & Parts | Material, Wear & Phone-Scale Label |
|---|---|---|---|---|
| | `PRODUCTION_READY` / `NEW` | | | |

## 3. Cast Lineup & Compatibility
- **Characters (C001–C144, distinct silhouettes, no recolour-only clones):**
- **Garry role (if cast — omit irrelevant cameos):**
- **Moves & Grips:**

## 4. Beat-by-Beat Shot, Light & Contact Plan

| Shot / Frames | Spoken Cue | Visible Light Source & Setup | Camera Start → End | Actor / Move / Expression | Prop Owner & Contact Target (`<= 2 px` / `<= 2 mm`) | SFX Cue |
|---|---|---|---|---|---|---|
| `shot_01 [0..]` | | | | | | |

## 5. Zero-Trust Review & QA Log
- [ ] **6–10 s Preview (`810×1440`)** inspected at `1x`, `0.5x`, muted, and phone scale; user approved
- [ ] **7-view check** passed (`Geometry`, `Clay`, `Sun`, `Materials`, `People`, `Air`, `Camera`)
- [ ] **Perturbation test (`?perturb=12`)** failed contact gate as expected (`studio.py audit-js --require-perturb-fail`)
- [ ] **Camera & body clearance** clean (`checkCameraClearance` = `0` hits)
- [ ] **Head stillness (`studio.py track-head`)** `<= 0.016 D/f` during holds
- [ ] **Final MP4 (`1080×1920 @ 30 fps`)** passed `studio.py movie` + `qa_gates.py` (`exit_code=0`, `-14 LUFS`, `<= -1 dBTP`)
- [ ] **Memory updated** (`memory_sync.py add-video` / `set-state`) only after user sign-off
