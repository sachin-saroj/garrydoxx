# GarryDox (`@garrydox`, formerly `SideNote`) — Workspace Agent Rules (Anti-Amnesia Protocol)

For every GarryDoxx video task, including resumed work, read and apply both parts of the permanent production master before planning or rendering. If a rule appears only as a summary, open the full file from the repository root.

- [Blender, casting, acting and environments](.agents/rules/01-garrydoxx-animation.md)
- [Story, voice, preview approval, quality and delivery](.agents/rules/02-garrydoxx-production.md)

Current explicit user directions take priority. Apply these rules to video work only. They supersede conflicting older video defaults in memory, skills and examples. Loading this workspace does not authorize publication or a new production.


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
   - **Production defaults:** Use natural Hinglish, preserve supplied narration at its original timing and build the timeline to fit the story. Use a clear opening with relatable stakes. Review a corrected 6–10 second motion preview before full rendering unless the user has approved or waived that step. Prior pacing, fixed duration, forced board and banner templates yield to the production master.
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

### Physical performance and outdoor shots

For new Blender episodes use the reusable direction.py APIs where relevant. Inspect the studio README and market_test.py. Choose independent height, torso, gaze and activity per cast member. Block hands against actual props and verify transitions on the evaluated rig. Review camera height, silhouettes, occlusion, environment depth, background reactions and the quietest second at playback speed. Keep the market example separate from the episode. Never force constant motion to hit a metric.

For new episodes, read the acting revision section in the studio README. Use the new hand controls, gaze and counter-rotation where the action calls for them. Check actual surface clearance on close props as well as wrist alignment. verify_market.py is a regression test for the market benchmark only. Adapt the checks to the current cast and prop. Preserve the episode preview approval step.

### Camera and final MP4 acceptance

For new shots use direction.portrait_camera with adjacent keys for intentional cuts (cuts lists incoming frames). Default segment speed limit is 1.6 subject distances/s or 1.6 log focal units/s. Reblock fast moves, let eyes and hands complete the action and check the final frames. Pixel change includes subject motion and lighting.

Use tools/master_audio.py on the unsped mix and copy the checked AAC stream into the MP4. Run tools/qa_gates.py measure --input <final.mp4> --json <fresh-report.json> on every delivery. Require exit 0, mode final and status PASS. Review all warnings, fast_seconds, flat_seconds, actual voice sync and contacts. Preview or stale JSON cannot approve delivery. Never weaken a gate to get a pass.
