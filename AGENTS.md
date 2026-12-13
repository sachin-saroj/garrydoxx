# GarryDox (`@garrydox`, formerly `SideNote`) — Workspace Agent Rules (Anti-Amnesia Protocol)

1. **MANDATORY STEP 0 (Every Session / Post-Compaction):**
   Before proposing topics, writing scripts, editing code, or giving strategy advice, ALWAYS run:
   ```powershell
   python "cartoon-short-kit\cartoon-short-kit\tools\memory_sync.py" boot
   ```
   *(Or read `memory/CORE_IDENTITY.md`, `memory/ACTIVE_STATE.md`, `memory/PRODUCTION_LOG.json`, and `memory/CHANGELOG_DECISIONS.md`.)*

2. **Locked Channel Brand & Niche (NEVER Drift):**
   - **Channel & Mascot:** **`GarryDox`** (`@garrydox`) — **Garry** (deadpan Capybara mascot in `channel/GarryDox/`).
   - **Niche:** Animated Edutainment — Behavioral & Design Explainers (*"The Unseen Logic"*).
   - **3 Pillars Only:** (1) Dark UX, Corporate & Money Traps | (2) Everyday Design & Invisible Physics | (3) Human Mind Flaws & Genius Loopholes.
   - **Blacklist:** NO romantic/sad war-love stories, NO fake ghosts/horror, NO celebrity gossip, NO generic "Top 5 facts" lists.
   - **Duration & Formula (v7.2 Calibrated):** Tight **`30–40s`** target (`~100–145` Hinglish words; agar story detailed/badi ho toh script/voice ko **`1.3x–1.5x`** pace karke `30–40s` ke andar fit karo via pitch-preserving `atempo`, hard ceiling `42s`) targeting **`>= 100%` AVD/LOV** via Infinite Loop bridge (`closing line -> Frame 0`) → `0.0–1.5s` Visual+Audio Shock (**`>= 81%` Stayed-to-Watch**, kill `0.9–1.8s` drop) → Broad relatable daily stakes (TV + Mobile clear) → `notifySubscribers=false` for Shorts cold-feed push → `--twist-drop` → Named Concept Board Reveal. Keep 100% Hinglish on `@garrydoxx` (India velocity -> YPP) — never mix US English + Hindi inside the same Short.
   - **Mandatory Production Skills:** Always apply `sidenote-story-engine` (`c:\Users\Asus\.agents\skills\sidenote-story-engine\SKILL.md`) for Scripting/Hooks/Vocal/Packaging AND `garrydox-director-qa` (`c:\Users\Asus\.agents\skills\garrydox-director-qa\SKILL.md`) for v5.0 Pre-Flight Logic, Look-Dev Stills, Lighting Calibration (`CIE L* 48-56`), and `qa_gates.py` checks.

3. **Anti-Duplicate Topic Gate:**
   Before suggesting or scripting any video idea, run:
   ```powershell
   python "cartoon-short-kit\cartoon-short-kit\tools\memory_sync.py" check-topic "<keywords>"
   ```

4. **Automatic Memory Update (Never Leave Memory Stale):**
   - After rendering/scheduling a video: run `memory_sync.py add-video ...` and update `memory_sync.py set-state ...`.
   - When the user reports YouTube Studio metrics: run `memory_sync.py log-analytics ...`.
   - When changing any rule/architecture: run `memory_sync.py supersede ...` so `[SUPERSEDED]` decisions never return.

## Shared Blender direction for new Shorts

Use the shared blender_studio functions in the story build script. Choose the character's job, intent, prop and reaction before animating. See build_dhaba.py for the traveller, driver and cook, build_doorway_v2.py for walking, and cafe_performance.py for the menu interaction.

- Call costume(scene, rig, role) at rest for driver, cook, traveller, waiter, student or clerk. For other jobs design a new silhouette and appropriate tools in story_design.py. Keep recurring character identity.
- dress_location(scene, location, origin) adds shelf details for tea_stall, home, cafe or records. Build the room and working surfaces separately. Check reach, scale, cast shadows, and a clear route for feet. Use story-specific foreground, action and distant layers.
- For level travel use walk_world with enough time for the distance. Run check_stance(scene, rig, first, last) after all keys. Use seated_pose with local seat height. Leave gaps between idle ranges for look_beat and deliberate gestures. Schedule face swaps on perception and reaction.
- For a grip use hold_prop and check_contact through the visible hold. Inspect the rendered wrist, prop, eyes and eyeline as occlusion is not measured. Follow the action with the camera. Review a short vertical motion test at normal speed and inspect the contact frames before committing to a long render. Use fresh frame folders when rebuilding an older story.
