#!/usr/bin/env python3
"""Zero-dependency Story, Hook, Fact-Check & Packaging Gate for GarryDox (@GarryDoxx).

Single source of truth called directly or via `hook_gate.py`.
Validates pre-production narrative, Frame 0 visual hook, research evidence, and
packaging sanity before preview/final render:
  - Concrete subject + detectable 2s paradox (<= 14 words, no forbidden phrases)
  - Triple Hook breakdown (context + lean + snapback)
  - Frame 0 visual hook (mid-action, camera moving, second visual beat <= 2.5s)
  - Fact-check evidence gate (`claim_type`, `fact_check_status`, `research_evidence_path`)
  - Natural Hinglish + Indian currency lock (blocks '$' in Hinglish plans)
  - Packaging lint: blocks multi-`â‚¹` poster titles (single price like â‚¹5/â‚¹20 allowed),
    blocks thumbnail > 2 words, blocks `â‚¹`/crore/lakh poster text on thumbnails
  - Physical-image ending (blocks verbal summary / moral / CTA)
  - Shot rhythm diagnostic (warns > 6.5s slow or < 2.0s choppy; guide, not quota)
  - Structural checks only, no automatic creative score

Exit codes:
  0 = [PASS]    No errors, no warnings
  1 = [BLOCKED] One or more ERRORs (fix plan before preview/render)
  2 = [WARN]    No errors, one or more WARNs (resolve before rendering)
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

REPO_ROOT = Path(__file__).resolve().parents[2]

FORBIDDEN_HOOK_PHRASES = (
    "hidden logic",
    "kyun hota hai",
    "case study",
    "how companies",
    "the truth about",
    "explained",
    "secret behind",
    "why this works",
)

FORBIDDEN_ENDING_PHRASES = (
    "isliye yaad rakho",
    "moral",
    "summary",
    "conclusion",
    "subscribe",
    "like karo",
    "comment karo",
)

ABSOLUTE_CLAIM_WORDS = (
    "always",
    "never",
    "100%",
    "every single",
    "sabhi",
    "hamesha",
    "kabhi nahi",
    "proven fact",
    "guaranteed",
)

VALID_FACT_STATUSES = ("verified", "pending", "not_applicable")
VALID_CLAIM_TYPES = ("real_event", "real_system", "myth_adapted", "fictionalized")
REQUIRES_EVIDENCE_CLAIM_TYPES = ("real_event", "real_system")


def _word_count(text: str) -> int:
    return len([w for w in re.split(r"\s+", (text or "").strip()) if w])


def _collect_script_text(plan: dict[str, Any]) -> str:
    parts: list[str] = []
    for beat in plan.get("script_beats") or []:
        if isinstance(beat, str):
            parts.append(beat)
        elif isinstance(beat, dict):
            for k in ("line", "narration", "text", "vo", "description", "summary"):
                val = beat.get(k)
                if isinstance(val, str):
                    parts.append(val)
    return " ".join(parts)


def _resolve_evidence_path(raw_path: str, plan_path: Path | None) -> Path:
    candidate = Path(raw_path)
    if candidate.is_absolute():
        return candidate
    repo_candidate = REPO_ROOT / candidate
    if repo_candidate.exists():
        return repo_candidate
    if plan_path is not None:
        local_candidate = plan_path.parent / candidate
        if local_candidate.exists():
            return local_candidate
    return repo_candidate


def validate_plan(
    plan: dict[str, Any], plan_path: Path | None = None
) -> tuple[list[str], list[str], dict[str, Any]]:
    errors: list[str] = []
    warnings: list[str] = []
    score = 0

    if not isinstance(plan, dict):
        return (["Root JSON value must be an object."], [], {})

    language = str(plan.get("language") or "hinglish").strip().lower()
    title = str(plan.get("title") or "").strip()
    hook = str(plan.get("hook_0_3s") or "").strip()
    triple = plan.get("triple_hook")
    ending_type = str(plan.get("ending_type") or "").strip()
    ending_text = str(plan.get("ending_text") or "").strip()
    concrete_in_frame = plan.get("concrete_subject_in_frame")
    concrete_name = str(plan.get("concrete_subject_name") or "").strip()
    paradox_in_2s = plan.get("paradox_detected_in_2s")
    frame0_mid_action = plan.get("frame0_mid_action")
    camera_moving_f0 = plan.get("camera_moving_at_frame0")
    second_beat_sec = plan.get("second_visual_beat_sec")
    duration_sec = plan.get("duration_sec")
    shot_count = plan.get("shot_count")
    script_beats = plan.get("script_beats")

    # Fact-check fields
    fact_status = str(plan.get("fact_check_status") or "").strip().lower()
    evidence_path_str = str(plan.get("research_evidence_path") or "").strip()
    claim_type = str(plan.get("claim_type") or "").strip().lower()

    # Resolve thumbnail fields (prefer top-level required keys, fall back to nested thumbnail dict)
    nested_thumb = plan.get("thumbnail") if isinstance(plan.get("thumbnail"), dict) else {}
    if "thumbnail_text" in plan:
        thumb_text = str(plan.get("thumbnail_text") or "").strip()
    else:
        thumb_text = str(nested_thumb.get("text") or "").strip()
    if "thumbnail_hero_object" in plan:
        thumb_hero_ok = plan.get("thumbnail_hero_object") is True
    else:
        thumb_hero_ok = bool(str(nested_thumb.get("hero_object") or "").strip())

    # 1. Hook text checks (max 25 pts)
    hook_words = _word_count(hook)
    hook_clean = False
    if not hook:
        errors.append("Missing required 'hook_0_3s' text.")
    else:
        if hook_words > 14:
            errors.append(f"'hook_0_3s' has {hook_words} words (max 14).")
        hook_l = hook.lower()
        found_forbidden = [p for p in FORBIDDEN_HOOK_PHRASES if p in hook_l]
        for phrase in found_forbidden:
            errors.append(f"'hook_0_3s' contains forbidden explainer phrase: {phrase!r}.")
        if hook_words <= 14 and not found_forbidden:
            hook_clean = True
            score += 20
            if "?" not in hook and "kyun" not in hook_l:
                score += 5

    # 2. Concrete subject & 2s paradox checks (max 20 pts)
    if concrete_in_frame is not True:
        errors.append("'concrete_subject_in_frame' must be true (visually renderable object/person/place).")
    elif not concrete_name:
        errors.append("Missing 'concrete_subject_name'.")
    else:
        score += 10

    if paradox_in_2s is not True:
        errors.append("'paradox_detected_in_2s' must be true (clear contradiction/absurd detail in 0-2s).")
    else:
        score += 10

    # 3. Triple Hook check (max 15 pts)
    if not isinstance(triple, dict):
        errors.append("Missing required 'triple_hook' object with 'context', 'lean', and 'snapback'.")
    else:
        missing_parts = [k for k in ("context", "lean", "snapback") if not str(triple.get(k) or "").strip()]
        if missing_parts:
            errors.append(f"'triple_hook' missing non-empty field(s): {', '.join(missing_parts)}.")
        else:
            score += 15

    # 4. Frame 0 Visual Hook checks (max 20 pts)
    if frame0_mid_action is not True:
        errors.append("'frame0_mid_action' must be true (no establishing shot, empty set, or text card).")
    else:
        score += 7

    if camera_moving_f0 is not True:
        errors.append("'camera_moving_at_frame0' must be true (motivated pan/zoom/push on frame 0).")
    else:
        score += 6

    if not isinstance(second_beat_sec, (int, float)) or isinstance(second_beat_sec, bool) or second_beat_sec <= 0:
        errors.append("'second_visual_beat_sec' must be a positive number (<= 2.5).")
    elif second_beat_sec > 2.5:
        errors.append(f"'second_visual_beat_sec' is {second_beat_sec:.2f}s (must be <= 2.5s).")
    else:
        score += 7

    # 5. Thumbnail Story-Frame & packaging lint (max 10 pts)
    thumb_words = _word_count(thumb_text)
    if thumb_words > 2:
        errors.append(f"'thumbnail_text' has {thumb_words} words ({thumb_text!r}) â€” max 2 words (story-frame).")
    else:
        score += 5
    # Block finance-poster numbers (â‚¹ / crore / lakh / numeric price) on thumbnails
    # even though a SINGLE concrete price (e.g. â‚¹5 or â‚¹20) is allowed inside the title/hook.
    if thumb_text and (
        "â‚¹" in thumb_text
        or re.search(r"\b(crore|cr|lakh|rupee|rs\.?)\b", thumb_text.lower())
    ):
        errors.append(
            f"'thumbnail_text' ({thumb_text!r}) contains currency/poster pattern â€” keep story-frame 0-2 words without â‚¹/Crore/Lakh."
        )
    if not thumb_hero_ok:
        errors.append("'thumbnail_hero_object' must be true (1 clear lit hero object).")
    else:
        score += 5

    # 6. Ending checks (max 5 pts)
    ending_ok = True
    if ending_type != "physical_image":
        errors.append(f"'ending_type' must be 'physical_image', got {ending_type!r}.")
        ending_ok = False
    if not ending_text:
        errors.append("Missing 'ending_text'.")
        ending_ok = False
    else:
        end_l = ending_text.lower()
        for phrase in FORBIDDEN_ENDING_PHRASES:
            if phrase in end_l:
                errors.append(f"'ending_text' contains forbidden summary/CTA phrase: {phrase!r}.")
                ending_ok = False
    if ending_ok:
        score += 5

    # 7. Script beats check
    if not isinstance(script_beats, list) or len(script_beats) == 0:
        errors.append("'script_beats' must be a non-empty array.")

    # 8. Fact-check & research evidence gate
    if not claim_type:
        warnings.append("Missing 'claim_type' (expected real_event | real_system | myth_adapted | fictionalized).")
    elif claim_type not in VALID_CLAIM_TYPES:
        errors.append(f"Invalid 'claim_type': {claim_type!r} (expected one of {VALID_CLAIM_TYPES}).")

    if fact_status == "pending":
        errors.append("'fact_check_status' is 'pending' â€” blocks final render/upload until evidence is verified.")
    elif fact_status and fact_status not in VALID_FACT_STATUSES:
        errors.append(f"Invalid 'fact_check_status': {fact_status!r} (expected one of {VALID_FACT_STATUSES}).")

    if claim_type in REQUIRES_EVIDENCE_CLAIM_TYPES:
        if fact_status != "verified":
            errors.append(
                f"'claim_type={claim_type}' requires 'fact_check_status=\"verified\"' (got {fact_status!r})."
            )
        if not evidence_path_str:
            errors.append(f"'claim_type={claim_type}' requires non-empty 'research_evidence_path'.")
        else:
            ev_path = _resolve_evidence_path(evidence_path_str, plan_path)
            if not ev_path.exists():
                errors.append(f"'research_evidence_path' file not found: {evidence_path_str}")

    # Warn on absolute claim phrasing when not backed by verified evidence
    script_text = _collect_script_text(plan)
    combined_claims_l = f"{title} {hook} {script_text}".lower()
    if fact_status != "verified":
        abs_hits = [w for w in ABSOLUTE_CLAIM_WORDS if w in combined_claims_l]
        if abs_hits:
            warnings.append(
                f"Absolute claim wording ({', '.join(abs_hits[:3])}) without verified fact_check_status."
            )

    # 9. Hinglish currency check (no '$' in title/hook/triple_hook/script when language == hinglish)
    if language == "hinglish":
        triple_text = " ".join(str(triple.get(k) or "") for k in ("context", "lean", "snapback")) if isinstance(triple, dict) else ""
        if "$" in title:
            errors.append("Title contains '$' while language is 'hinglish' (use Indian â‚¹ / Lakh / Crore).")
        if "$" in hook:
            errors.append("'hook_0_3s' contains '$' while language is 'hinglish' (use Indian â‚¹ / Lakh / Crore).")
        if "$" in triple_text:
            errors.append("'triple_hook' contains '$' while language is 'hinglish' (use Indian â‚¹ / Lakh / Crore).")
        if "$" in script_text:
            errors.append("'script_beats' contains '$' while language is 'hinglish' (use Indian â‚¹ / Lakh / Crore).")

    # 10. Title checks (max 5 pts + packaging lint)
    if not title:
        errors.append("Missing required 'title'.")
    else:
        title_l = title.lower()
        has_q = "?" in title or bool(re.search(r"\bkyun\b", title_l))
        if has_q:
            warnings.append("Title contains '?' or 'kyun' â€” prefer an event-first paradox statement.")
        else:
            score += 5
        # Single concrete price exception: one 'â‚¹' figure (e.g., "â‚¹5 Ke Pen", "â‚¹20 Ki Pudding")
        # anchors a physical object and is ALLOWED in titles/hooks. Only repeated 'â‚¹X ... â‚¹Y'
        # money-poster patterns are blocked as ERROR.
        if title.count("â‚¹") >= 2:
            errors.append(
                f"Title contains {title.count('â‚¹')} 'â‚¹' symbols (â‚¹X ... â‚¹Y money-poster pattern) â€” keep story-first."
            )

    # 11. Pacing / shot rhythm diagnostic (guide, not quota)
    avg_shot_len: float | None = None
    if not isinstance(duration_sec, (int, float)) or isinstance(duration_sec, bool) or duration_sec <= 0:
        errors.append("'duration_sec' must be a positive number.")
    if not isinstance(shot_count, int) or isinstance(shot_count, bool) or shot_count <= 0:
        errors.append("'shot_count' must be a positive integer.")
    if (
        isinstance(duration_sec, (int, float))
        and not isinstance(duration_sec, bool)
        and duration_sec > 0
        and isinstance(shot_count, int)
        and not isinstance(shot_count, bool)
        and shot_count > 0
    ):
        avg_shot_len = float(duration_sec) / float(shot_count)
        if avg_shot_len > 6.5:
            warnings.append(
                f"Average shot length is {avg_shot_len:.2f}s (> 6.5s) â€” slow pacing risk (target ~3-5s motivated beats)."
            )
        elif avg_shot_len < 2.0:
            warnings.append(
                f"Average shot length is {avg_shot_len:.2f}s (< 2.0s) â€” choppy pacing risk (avoid fake hard-cut quotas)."
            )

    if __package__:
        from .editorial import check
    else:
        from editorial import check
    errors.extend(check(plan,plan_path))
    stats = {
        "language": language,
        "hook_words": hook_words,
        "structure_points": min(100, score) if not errors else None,
        "second_visual_beat_sec": second_beat_sec,
        "thumb_words": thumb_words,
        "claim_type": claim_type or "missing",
        "fact_check_status": fact_status or "missing",
        "duration_sec": duration_sec,
        "shot_count": shot_count,
        "avg_shot_len": round(avg_shot_len, 2) if avg_shot_len is not None else None,
        "beats_count": len(script_beats) if isinstance(script_beats, list) else 0,
        "hook_clean": hook_clean,
    }
    if __package__:
        from .visual_gate import grade
    else:
        from visual_gate import grade
    visual=grade(plan)
    errors.extend(visual['errors'])
    stats.update({k:v for k,v in visual.items() if k.endswith('_score')})
    return errors, warnings, stats


def main(argv: list[str] | None = None, tool_label: str = "Story/Hook Gate") -> int:
    args = argv if argv is not None else sys.argv[1:]
    if len(args) != 1 or args[0] in ("-h", "--help"):
        print(f"Usage: python js-studio/tools/{Path(sys.argv[0]).name} <episode_plan.json>")
        print("Exit codes: 0=PASS, 1=BLOCKED (errors), 2=WARN (warnings only)")
        return 0 if args and args[0] in ("-h", "--help") else 1

    path = Path(args[0])
    if not path.exists():
        print(f"[BLOCKED] File not found: {path}")
        return 1

    try:
        plan = json.loads(path.read_text(encoding="utf-8-sig"))
    except Exception as exc:
        print(f"[BLOCKED] Invalid JSON in {path}: {exc}")
        return 1

    errors, warnings, stats = validate_plan(plan, plan_path=path)
    title = plan.get("title", "<untitled>") if isinstance(plan, dict) else "<invalid>"
    avg_s = f"{stats['avg_shot_len']:.2f}s" if stats.get("avg_shot_len") is not None else "n/a"
    beat2 = f"{stats['second_visual_beat_sec']}s" if isinstance(stats.get("second_visual_beat_sec"), (int, float)) else "n/a"

    print(f"{tool_label}: {path.as_posix()} | Title: {title}")
    print(
        f"  Stats: lang={stats.get('language')} | structure_only={stats.get('structure_points')} (creative quality unscored) "
        f"| hook_words={stats.get('hook_words')} | beat2={beat2} | thumb_words={stats.get('thumb_words')} "
        f"| claim={stats.get('claim_type')} | fact_check={stats.get('fact_check_status')} "
        f"| duration={stats.get('duration_sec')}s | shots={stats.get('shot_count')} | avg_shot={avg_s}"
    )

    for w in warnings:
        print(f"  [WARN] {w}")
    for e in errors:
        print(f"  [BLOCKED] {e}")

    if errors:
        print(f"RESULT: [BLOCKED] ({len(errors)} error(s), {len(warnings)} warning(s))")
        return 1
    if warnings:
        print(f"RESULT: [WARN] (0 errors, {len(warnings)} warning(s) â€” fix warnings before rendering)")
        return 2
    print("RESULT: [PASS] (0 errors, 0 warnings)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
