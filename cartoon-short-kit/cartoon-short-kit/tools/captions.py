#!/usr/bin/env python3
"""Generate RicksClips-style 1-2 word kinetic pop captions (.ass) from work/words.json.

Usage:
  python tools/captions.py work/words.json [--out work/captions.ass] [--font "Arial Black"] [--size 94] [--marginv 520]
"""
import argparse
import json
import os
import re
import sys


def ass_time(sec: float) -> str:
    cs = max(0, int(round(sec * 100)))
    h = cs // 360000
    m = (cs // 6000) % 60
    s = (cs // 100) % 60
    c = cs % 100
    return f"{h}:{m:02d}:{s:02d}.{c:02d}"


def chunk_words(words: list[dict], max_words: int = 2, max_chars: int = 15) -> list[dict]:
    """Group word timestamps into snappy 1-2 word beat cards."""
    chunks = []
    cur = []
    for w in words:
        tok = w["w"].strip()
        if not tok:
            continue
        would_chars = len(" ".join([x["w"] for x in cur] + [tok]))
        if cur and (len(cur) >= max_words or would_chars > max_chars or (cur[-1]["w"][-1] in ",.;:!?")):
            chunks.append({"tokens": cur, "s": cur[0]["s"], "e": cur[-1]["e"]})
            cur = []
        cur.append(w)
        # Single punchy word if long or ends sentence strongly
        if len(tok) >= 9 or tok[-1] in ".!?":
            chunks.append({"tokens": cur, "s": cur[0]["s"], "e": cur[-1]["e"]})
            cur = []
    if cur:
        chunks.append({"tokens": cur, "s": cur[0]["s"], "e": cur[-1]["e"]})
    return chunks


def format_line(tokens: list[dict], pop: bool = True) -> str:
    parts = []
    for t in tokens:
        raw = t["w"].strip()
        clean = re.sub(r"[^\w]", "", raw)
        is_num_or_caps = bool(re.match(r"^\d[\d,.\-%+]*$", clean)) or (len(clean) >= 2 and clean.isupper())
        if is_num_or_caps:
            parts.append(r"{\c&H0048D9FF&}" + raw + r"{\c&H00FFFFFF&}")
        else:
            parts.append(raw)
    text = " ".join(parts)
    if pop:
        return r"{\fscx92\fscy92\t(0,55,\fscx108\fscy108)\t(55,115,\fscx100\fscy100)}" + text
    return text


def main() -> int:
    ap = argparse.ArgumentParser(description="Build kinetic 1-2 word ASS captions from words.json.")
    ap.add_argument("words_json", nargs="?", default="work/words.json")
    ap.add_argument("--out", default="work/captions.ass")
    ap.add_argument("--font", default="Arial Black")
    ap.add_argument("--size", type=int, default=94)
    ap.add_argument("--marginv", type=int, default=520)
    ap.add_argument("--lead-ms", type=int, default=65, help="Show captions ~2 frames early (ms) for snappier sync")
    ap.add_argument("--no-pop", action="store_true")
    ap.add_argument("--hook-banner", default="", help="Optional Layer-1 top-safe On-Screen Text Hook banner (0-2.4s)")
    ap.add_argument("--hook-sec", type=float, default=2.4, help="Duration in seconds for --hook-banner (default: 2.4)")
    args = ap.parse_args()

    if not os.path.exists(args.words_json):
        print(f"words.json not found: {args.words_json}", file=sys.stderr)
        return 1

    words = json.load(open(args.words_json, encoding="utf-8-sig"))
    lead_s = max(0.0, args.lead_ms / 1000.0)
    chunks = chunk_words(words)
    for c in chunks:
        c["s"] = max(0.0, c["s"] - lead_s)
        c["e"] = max(c["s"] + 0.08, c["e"] - lead_s)
    for i in range(len(chunks) - 1):
        # Prevent flicker gaps under 0.12s by snapping end to next chunk start
        if chunks[i + 1]["s"] - chunks[i]["e"] < 0.12:
            chunks[i]["e"] = chunks[i + 1]["s"]
        else:
            chunks[i]["e"] = max(chunks[i]["e"], chunks[i]["s"] + 0.18)
    if chunks:
        chunks[-1]["e"] = max(chunks[-1]["e"], chunks[-1]["s"] + 0.25)

    hook_text = (args.hook_banner or "").strip()
    hook_style = (
        f"Style: HookBanner,{args.font},64,&H0000D7FF,&H000000FF,&H000A0C12,&HC810141C,-1,0,0,0,100,100,0,0,3,18,0,8,60,60,190,1\n"
        if hook_text
        else ""
    )

    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,{args.font},{args.size},&H00FFFFFF,&H000000FF,&H000D0D0D,&H90000000,-1,0,0,0,100,100,0,0,1,6,2,2,60,60,{args.marginv},1
{hook_style}
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    if hook_text:
        hook_dur = max(0.5, args.hook_sec)
        safe_hook = hook_text.replace("\\", "\\\\").replace("{", "").replace("}", "").replace("\n", "\\N")
        banner_anim = r"{\fad(80,140)\fscx92\fscy92\t(0,95,\fscx100\fscy100)}"
        lines.append(f"Dialogue: 1,{ass_time(0.0)},{ass_time(hook_dur)},HookBanner,,0,0,0,,{banner_anim}{safe_hook}")
    for c in chunks:
        txt = format_line(c["tokens"], pop=not args.no_pop)
        lines.append(f"Dialogue: 0,{ass_time(c['s'])},{ass_time(c['e'])},Default,,0,0,0,,{txt}")

    os.makedirs(os.path.dirname(args.out) or ".", exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print(f"captions written: {args.out} ({len(chunks)} beat cards)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
