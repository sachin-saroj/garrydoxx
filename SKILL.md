---
name: garrydoxx-workspace
description: Local entry point locking garrydoxx-animation-studio (Unified v2) as the sole main GarryDoxx skill and garrydoxx-js-webgl-1 as the sole renderer.
---

Use **`.agents/skills/garrydoxx-animation-studio/SKILL.md`** as the **sole main skill** for all GarryDoxx story, scripting, animation, direction, packaging, and QA work. Do NOT load or invoke any quarantined skill inside `_archived_skills/` unless the user explicitly unlocks it.

Use `garrydoxx-js-webgl-1` for all new GarryDoxx animation. Read `js-studio/WORKFLOW.md` and run `python js-studio/studio.py check` from the repo root. No automatic renderer fallback. Fix failures on this route or report the blocker. Only the user can explicitly select another production engine.
