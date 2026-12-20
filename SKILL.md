---
name: garrydoxx-workspace
description: Local entry point locking garrydoxx-animation-studio (Unified v2) as the sole main GarryDoxx skill and garrydoxx-js-webgl-1 as the sole renderer.
---

**Dimensional cast lock** - Every new preview and delivery uses inkVolume for C001-C144, GARRY and NANDU. Read the workspace animation studio references/cinema.md and compare references/ink146 before rendering. Flat actors are historical only. Never bypass check_trace.

**Active V6 direction** — Read .agents/skills/garrydoxx-animation-studio/references/v6-production.md first for all new GarryDox episodes. Use illustrated C001–C144, GARRY and NANDU in garrydoxx-js-webgl-1. The V6 contract supersedes earlier casting, plan scoring, preview and release instructions. Only story gate exit 0 proceeds. Keep old rigs for historical edits. No automatic publishing.


Use **`.agents/skills/garrydoxx-animation-studio/SKILL.md`** as the **sole main skill** for all GarryDoxx story, scripting, animation, direction, packaging, and QA work. Do NOT load or invoke any quarantined skill inside `_archived_skills/` unless the user explicitly unlocks it. Do NOT create duplicate rule files (such as `FORMAT_DNA.md`).

Before generating any episode plan or script, enforce natural Hinglish (Indian currency only — never `$`), event-first paradox hooks (`<= 14` words), and physical-image endings from `js-studio/WORKFLOW.md` (`## Story Gate`). Before any preview or render, `python js-studio/tools/hook_gate.py js-studio/episodes/<slug>/plan.json` (alias to `story_gate.py`) MUST pass (`exit 0` only).

Use `garrydoxx-js-webgl-1` for all new GarryDoxx animation. Read `js-studio/WORKFLOW.md` and run `python js-studio/studio.py check` from the repo root. No automatic renderer fallback. Fix failures on this route or report the blocker. Only the user can explicitly select another production engine.
