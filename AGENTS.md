# GarryDox (`@garrydoxx`, formerly `SideNote`) — Workspace Agent Rules (Anti-Amnesia Protocol)

**Physical performance and location checks** - Read .agents/skills/garrydoxx-animation-studio/references/shot-life.md before staging. Use the shared V6 physical cues, planted steps, named mapped landmarks and independent set motion. Check the lead inside each shot and record actual moving props. Run python js-studio/tools/test_shot_life.py from the repo. Resolve shot_life failures before review. Never replace studio.py with a custom capture or count camera drift as acting.


**Dimensional cast lock** - Every new preview and delivery uses inkVolume for C001-C144, GARRY and NANDU. Read the workspace animation studio references/cinema.md and compare references/ink146 before rendering. Flat actors are historical only. Never bypass check_trace.

**Active V6 direction** — Read .agents/skills/garrydoxx-animation-studio/references/v6-production.md first for all new GarryDox episodes. Use illustrated C001–C144, GARRY and NANDU in garrydoxx-js-webgl-1. The V6 contract supersedes earlier casting, plan scoring, preview and release instructions. Only story gate exit 0 proceeds. Keep old rigs for historical edits. No automatic publishing.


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
   - **Channel & Mascot:** **`GarryDox`** (`@garrydoxx`) — **Garry** (deadpan Capybara mascot in `channel/GarryDox/`).
   - **Niche:** **Event-First Animated Narrative Storytelling** (*"Ajeeb Kahaniyan"* — *"Ek aadmi, ek jagah, ek ajeeb cheez jo hui — aur uske peeche ka twist"*).
   - **Internal Twist Lenses ONLY (Never Magazine-Section Titles/Lectures):** (1) Money Traps, Dark UX & Smart Jugaad | (2) Weird Everyday Physics & Engineering | (3) Human Mind Flaws & Genius Loopholes. The story/event is ALWAYS the front-end unit; the hidden logic/trap is the climax twist.
   - **Blacklist:** NO romantic/sad war-love stories, NO fake ghosts/horror, NO celebrity gossip, NO textbook trivia/quiz openers, NO generic "Top 5 facts" lists.
   - **Production defaults:** Use natural Hinglish + Indian currency only (`₹`, `Lakh`, `Crore`, `Rupee` — never `$` mixed with `Lakh/Crore`, never pure-English clone titles, never literal `"You see,"`). Preserve supplied narration at its original `1.0x` timing; target `55–65s` with `~3–5s` beat-motivated shots and a sharp **physical-image ending** (no summary/moral/CTA). **Hook Gate (mandatory before preview/render):** Consult `js-studio/WORKFLOW.md` Hook Gate rules (Triple Hook `context + lean + snapback`, Frame 0 mid-action, 2nd beat `<= 2.5s`, Story-Frame thumbnail `0–2` words) and pass `python js-studio/tools/hook_gate.py js-studio/episodes/<slug>/plan.json`. Do NOT create duplicate rule files (e.g., `FORMAT_DNA.md`). Review a corrected 6–10 second motion preview before full rendering unless the user has approved or waived that step. Reference: `.agents/skills/garrydoxx-animation-studio/references/narrative_research_blueprint.md`. Prior editorial-explainer, forced board, and banner templates yield to this narrative lock and the production master.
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
