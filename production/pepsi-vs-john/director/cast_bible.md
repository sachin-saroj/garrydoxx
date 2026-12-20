# Cast & Performance Bible — Pepsi vs. John (`1996–2000`)

## Character Roster (Original 1996 Stylized Cast via `createActor3D`)

| ID | Story Role | Base Rig Proportions (`ensemble.js`) | Custom `style.fabric` & Wardrobe | Custom `style.portrait` Identity | Motivation & Arc | Speaking Rights (`speaker_segments.json`) |
|---|---|---|---|---|---|---|
| `JOHN` | 21-year-old student / challenger | `GD48` geometry (`width: 0.92`, `legs: 51`, `tempo: 1.01`) | Muted teal collared jacket (`#1a6d71`) over off-white crew t-shirt (`#f3f0e5`), dark slate jeans (`#28303d`), cream/teal retro trainers | Clean-shaven 21yo face, short warm-brown parted hair (`#4f3122`), NO glasses, expressive brows & focused gaze | Curious & amused (`S01–S03`) -> excited discovery (`S06–S08`) -> determined action (`S09–S10`) -> firm challenge (`S12`) -> quiet realization (`S14–S16`) | Speaks ONLY during `JOHN` dialogue spans (`f376–479`, `f987–1090`, `f1335–1454`, `f1613–1787`); closed lips during `NARRATOR` & pauses |
| `MANAGER` | Composite corporate rep (`1996`) | `GD15` geometry (`width: 1.22`, `legs: 45`, `tempo: 0.78`) | Charcoal two-button suit (`#2a2f3a`), crisp white dress shirt (`#f6f7fa`), royal blue tie (`#1e56a3`), dark leather shoes | Combed dark grey-brown hair (`#4d484d`), rectangular metal/tortoiseshell glasses, poised corporate brow | Polite corporate routine -> disbelief at "Fighter jet?!" (`S02`) -> nervous sweating defensiveness (`S11`) -> restrained court appearance (`S14`) | Speaks ONLY during `MANAGER` dialogue spans (`f257–337`, `f1510–1581`); mouth closed otherwise |
| `JUDGE` | Senior federal judge (`1999`) | `GD20` geometry (`width: 1.14`, `legs: 47`, `tempo: 0.74`) | Full matte-black judicial robe (`#191b22`) with white collar neckpiece (`#f4f5f8`) | Original senior judge (`60s`), neat silver-grey hair (`#b4b6be`), steady judicial gaze, restrained micro-nods | Objective, calm authority evaluating ad vs. contract (`S13–S14`) | **NEVER speaks / NEVER lip-syncs** (court disposition is `NARRATOR` voice) |
| `ACQ` | Fundraising acquaintance (`S09`) | `GD46` geometry (`width: 1.05`, `legs: 48`, `tempo: 0.95`) | Warm beige-olive knit cardigan (`#7c7054`) over collared oxford shirt (`#e6e1d3`) | Original 1996 adult backer (`30s`), dark hair, neutral-curious look down at documents + brief restrained nod | Listens to John's 700k pitch (`S09`), nods agreement cleanly without invented celebrity/named likeness | Silent (`0` lip-sync) |

## Performance & Acting Discipline
1. **No Garry Cameo:** Garry mascot is omitted from this episode so historical/reenactment focus stays clean.
2. **Pre-Stress Anticipation (`2–4 frames`):** Gaze leads head turn (`2–3` frames), head leads torso twist/shoulder reach (`2–4` frames), gesture lands on stressed syllable, then holds or settles cleanly.
3. **Zero Narrator Lip-Sync:** Mouth stays sealed (subtle breathing expression only) whenever `speaker === 'NARRATOR'` or during silent beats.
4. **Axis Continuity:** `JOHN` remains screen-left (`x < 0` in reception/courtroom camera space) and `MANAGER`/company remains screen-right (`x > 0`), respecting the `180°` rule across all cuts.
