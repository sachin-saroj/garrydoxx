# GarryDox (`@garrydoxx`) — Core Identity & Niche Lock [IMMUTABLE TRUTH]

> Read this first in every session or after context compaction. Never contradict these locked specs unless the user explicitly supersedes them.

## 1. Channel Identity & Visual Brand
- **Channel Name:** `GarryDox` *(live display: `Garry`; rebranded from `SideNote` on 2026-11-30; mascot name: **Garry**)*
- **Handle:** `@garrydoxx` | **Category:** `Entertainment` (`24`) | **Country:** `India`
- **Languages & RPM Strategy:** Spoken `Hindi` / `Hinglish` audio + matching Hinglish/Roman-Hindi Titles & Captions (`defaultLanguage=hi`, `defaultAudioLanguage=hi`) on `@garrydoxx` for maximum Indian feed routing & zero 1-second language-mismatch swipes (spin off a dedicated 100% English channel later for Tier-1 US/UK RPM — never mix English intros onto Hindi Shorts).
- **Mascot Signature (ACTIVE):** **Garry — Deadpan stylized 3D brown Capybara** inside a vibrant emerald-cyan stylized cartoon landscape + glossy 3D beveled **`GarryDox`** wordmark ([logo-1x1.png](channel/GarryDox/logo-1x1.png), [banner-16x9.png](channel/GarryDox/banner-16x9.png)). Give Garry a narrative purpose; omit irrelevant cameos.
- **Monetization Goal:** Serious long-term earning channel (YPP Tier 2: 1k subs + 10M Shorts views → expand to high-RPM long-form compilations, dedicated English twin channel & sponsorships; keep 100% original custom visuals/scripts to clear YouTube "Inauthentic Content" rules; `Not Made for Kids` = `Yes`; `Altered Content` = `No` for stylized 2D/3D toon; keep **Publish to Subscriptions Feed OFF / `notifySubscribers=false`** on Shorts because `UNSUB` AVD is `32s / 52.4%` vs `SUB` `21s / 34.7%`).

## 2. Locked Niche: Event-First Animated Narrative Storytelling (*"Ajeeb Kahaniyan"*)
- **Core Concept:** *"Ek aadmi, ek jagah, ek ajeeb cheez jo hui — aur uske peeche ka twist."*
- **Primary Unit:** **Kahani / Event** (NOT editorial magazine topics, NOT trivia quizzes, NOT textbook lectures). Audience stops for a human situation and an open loop, never for a category label.
- **Internal Twist Lenses (Writer's Filter ONLY — Never Front-End Packaging/Titles):**
  1. **Money Traps, Dark UX & Smart Jugaad:** Real business moves, scams, promos, pricing schemes where someone outsmarted the crowd or system.
  2. **Weird Everyday Physics & Engineering:** Objects/actions that look stupid or impossible until the real physical payoff hits.
  3. **Human Mind Flaws & Genius Loopholes:** Experiments, absurd rules, and loopholes that backfired dramatically.
- **Rule:** *Mechanism/psychology/trap is ALWAYS the climax payoff (Trojan Horse) — never the lecture topic.* Never bolt a forced fictional skit onto a dry science fact. **Currency lock:** Indian currency only (`₹`, `Lakh`, `Crore`, `Rupee`) — never mix `$` with `Lakh/Crore`. **Hinglish lock:** Natural Roman-Hindi/Hinglish (`"Dekho hua kya..."`, `"Asli baat yahan hai..."`), never literal `"You see,"` or pure-English clone titles.
- **Script & Story Gate Target:** Natural `1.0x` Hinglish narration, `55–65s` target (`avg ~3–5s` beat-motivated shots; rhythm guide, not fake cut quota), **ABT (`Par / Isliye`)** tension chain, physical-image ending (no summary/moral/CTA), Story-Frame thumbnail (`1` hero object + optional scale figure + **`0–2` words max**, readable at `120px`). Every new plan must pass `python js-studio/tools/hook_gate.py <plan.json>` (alias to `story_gate.py`) before preview/render. Reference: `.agents/skills/garrydoxx-animation-studio/references/narrative_research_blueprint.md`. Do NOT create duplicate rule files like `FORMAT_DNA.md`.
- **STRICT BLACKLIST (Never Produce):** Pure emotional/romantic war-love stories, fake horror/ghosts, celebrity gossip, political drama, textbook quiz Shorts, or generic "Top 5 facts" lists.

## 3. Production
Use `garrydoxx-js-webgl-1` for all new GarryDoxx animation. Read `js-studio/WORKFLOW.md` and run `python js-studio/studio.py check` from the repo root. No automatic renderer fallback. Fix failures on this route or report the blocker. Only the user can explicitly select another production engine. Preserve supplied `1.0x` timing and the `6–10s` preview review.
- **Peak Upload Schedule (IST):** Mon/Tue `19:30` | Wed/Thu/Sat/Sun `19:00` | Friday `#1 Peak` `16:30`. Daily 1/day during discovery (NEVER publish 2 Shorts on the same day). **Never delete a `0`-view Short early** — wait `48–72h` for seed feed telemetry.
- **Brand Tone (`@garrydoxx`):** Conversational, sharp, deadpan Hinglish storyteller — zero AI-template hype words, zero textbook intros, zero `#shorts` clutter in titles.
