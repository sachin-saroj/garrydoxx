# GarryDoxx Voice, Narrative Packaging & Upload Checklist

Updated `2026-12-20` for **Event-First Animated Narrative Storytelling (`@garrydoxx` — *"Ajeeb Kahaniyan"*)** + **Story Gate OS (`js-studio/tools/story_gate.py`)**. Preserves `02-garrydoxx-production.md` `1.0x` voice lock and anti-forced-loop rule. Benchmark reference: [narrative_research_blueprint.md](narrative_research_blueprint.md).

## 1. Vocal Delivery Radar (Before & After TTS)
- **Conversational Hinglish storyteller, NOT newsreader:** Sound like a sharp friend narrating a bizarre real incident (*"Dekho hua kya..."*, *"Asli baat yahan hai..."*), never literal English fillers like `"You see,"`.
- **Avoid monotone:** Alternate crisp `4–8` word punch beats with setup lines; use `,`, `...`, and `—` for comic pauses right before the turn.
- **Preserve `1.0x` timing:** Keep supplied ElevenLabs narration at exact `1.0x` (never squeeze a `120s` lecture via `atempo`). Target tight `55–65s` story arcs (`avg ~3–5s` motivated shots — guide, not hard-cut quota).
- **Avoid uptalk & fillers:** Use `?` only for genuine pivot questions; land reveals on firm `.` punches; strip filler crutches (*"um", "like", "basically", "toh matlab"*).
- **Currency lock:** Use Indian currency consistently (`₹`, `Lakh`, `Crore`, `Rupee`). **Never** mix `$` with `Lakh/Crore/Rupee`.

## 2. Thumbnail Rule (Story-Frame, NOT Poster)
- **1 clear hero object** + optional small scale figure (capybara/human) in a lit 3D frame.
- **`0–2` words max** text — **never** giant `₹50 CRORE / ₹0 TAX` poster text, poster paragraphs, or question titles.
- **Test:** Readable at **`120px`** width; looks like a **paused story frame**, not a finance/explainer poster.
- Keep top `12%` and bottom `20%` clear of platform UI.

## 3. Title Rules (Hinglish Paradox Statements)
- **Natural Hinglish only** (`<= 55–60` chars). Never pure-English RicksClips clone titles.
- **Event-first paradox / absurd action statement** — avoid `...Kyun Hota Hai?`, `?` quiz framing, `#shorts` clutter, and `₹X ... ₹Y` shock-question style for future uploads.
- **Approved Style Examples:**
  - `Woh Darwaza Jo Dimaag Erase Kar Deta Hai`
  - `Khaali Plot Pe Bees Paali — Tax Office Hairan`
  - `Airport Ne Bags Jaanbujhkar Door Rakh Diye`
  - `Ek Chidiya Ne 320 KM/H Train Ki Naak Badal Di`
  - `Lift Ka Close Button 30 Saal Se Kaam Nahi Karta`

## 4. Description Templates (Channel + Episode)
- **Channel Bio (`@GarryDoxx`):** Finalized reference copy & manual Studio checklist live in [CHANNEL_YOUTUBE_COPY.md](../../../../memory/CHANNEL_YOUTUBE_COPY.md) (`"One deadpan capybara. One ordinary thing. One twist you didn't see coming."` — *inspired by real systems/events*, no `"sach mein hui"` overclaim, no `"roz"` unless guaranteed; video titles/audio/captions stay 100% Hinglish).
- **Episode Description Formula (no keyword stuffing, no "case study / explainer / hidden logic"):**
  ```text
  <Line 1: 1-line Hinglish hook/tease matching paradox story — NO spoiler.>

  <Line 2: 1–2 lines clean context (plus real-event honesty note if needed).>

  Collab / business: sachinsarojepvt@gmail.com  (only where appropriate, no clutter)

  Audio credits:
  <Auto-appended audio_attribution.txt / Kevin MacLeod CC-BY if used>

  #GarryDox #Shorts #Hinglish #Kahani
  ```
- **Hashtags:** Minimal relevant (`#GarryDox #Shorts #Hinglish` + `1–2` story tags). No spam wall.

## 5. Shorts Backend Defaults, Captions & Pinned Comment
- `categoryId`: **`24` (Entertainment)** | `defaultLanguage=hi` | `defaultAudioLanguage=hi` | `country=IN`
- `Not Made for Kids = Yes` (`selfDeclaredMadeForKids=false`) | `Altered Content = No` (stylized toon)
- `notifySubscribers=false` on Shorts uploads (`UNSUB` retention beats `SUB` in live Studio data)
- **First 3s triple alignment:** Audio, Frame 0 visual (mid-action hero object + `<= 2.5s` second visual beat), and opening caption MUST promise the **exact same paradox event**.
- **Captions (On-Screen):** `1–2` bold readable Hinglish words (`y ≈ 60–75%` down), thick black outline, selective color pop on action/twist verbs; never cover eyes, hands, or hero props.
- **Pinned Comment:** One curiosity question or context/correction note tied to the story twist — **never** `"subscribe karo"`.
- **Patience Rule:** **Never delete a `0`-view Short within 48–72 hours.** Wait for seed-feed telemetry.

## 6. Hook & Analytics Diagnostic Checklist (Audit Every Upload)
- [ ] **First 3s hook clarity / swipe-away rate:** `Stayed to watch %`, Triple Hook (`context + lean + snapback`), and concrete subject visible in `0–2s`?
- [ ] **Title paradox test:** Concrete subject + contradiction detectable in `< 2s` in natural Hinglish (no `?`, no `Kyun Hota Hai`, no `$`, no `#shorts`)?
- [ ] **Thumbnail word count:** `0–2` words max, 1 hero object + optional scale figure, readable at `120px` as a paused story frame?
- [ ] **Frame 0 mid-action?:** Camera moving, hero object visible, NO establishing shot/text card, second visual beat by `<= 2.5s` (frame 75)?
- [ ] **Avg % viewed / retention curve:** Any sharp drop at `2–4s` setup or `40–55s` explanation?
- [ ] **Avg shot length & ending check:** `~3–5s` motivated rhythm (no fake hard-cut quota); cuts cleanly on a **physical image / visual reaction** (no verbal summary, moral, or CTA)?
