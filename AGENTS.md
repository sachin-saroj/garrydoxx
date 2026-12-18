# GarryDox (`@garrydox`, formerly `SideNote`) — Workspace Agent Rules (Anti-Amnesia Protocol)

For every GarryDoxx video task, including resumed work, read and apply both parts of the permanent production master before planning or rendering. If a rule appears only as a summary, open the full file from the repository root.

- [JavaScript, casting, acting and environments](.agents/rules/01-garrydoxx-animation.md)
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
   - **Sole Main Skill Lock:** Read and use **ONLY `.agents/skills/garrydoxx-animation-studio/SKILL.md`** (Unified v2, mirrored to `~/.gemini/antigravity/skills/garrydoxx-animation-studio/` and `~/.agents/skills/garrydoxx-animation-studio/`) for all GarryDoxx story, animation, packaging, and QA tasks. Old skills are quarantined in `_archived_skills/` (never read, restore, or invoke them unless explicitly ordered by the user). The workspace version is authoritative over archived projects and examples.

3. **Anti-Duplicate Topic Gate:**
   Before suggesting or scripting any video idea, run:
   ```powershell
   python "cartoon-short-kit\cartoon-short-kit\tools\memory_sync.py" check-topic "<keywords>"
   ```

4. **Automatic Memory Update (Never Leave Memory Stale):**
   - After rendering/scheduling a video: run `memory_sync.py add-video ...` and update `memory_sync.py set-state ...`.
   - When the user reports YouTube Studio metrics: run `memory_sync.py log-analytics ...`.
   - When changing any rule/architecture: run `memory_sync.py supersede ...` so `[SUPERSEDED]` decisions never return.

## Production renderer

Use garrydoxx-js-webgl-1 for all new GarryDoxx animation. Read js-studio/WORKFLOW.md and run python js-studio/studio.py check from the repo root. No automatic renderer fallback. Fix failures on this route or report the blocker. Only the user can explicitly select another production engine.

Use the shared memory, audio and final QA tools for their original purposes. Preserve original narration timing. The frozen pilot is 7.5 seconds. Use the episode command for variable-length JS candidates. Follow js-studio/ENSEMBLE.md for human casting, acting and required contact tests.
