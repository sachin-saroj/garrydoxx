#!/usr/bin/env python3
"""Multilingual Word Timings (Hindi / Hinglish / English) -> words.json + phrases.json.

Usage:
  python tools/timing.py voice.mp3 [script.txt] [--out work/] [--model base] [--lang auto]
"""
import argparse
import difflib
import json
import os
import re
import subprocess
import sys


_ENGLISH_SILENT_E_RE = re.compile(r"^(?:the|are|were|there|where|here|have|give|live|love|make|take|time|life|like|more|some|come|done|none|one|same|name|game|home|hope|note|vote|code|mode|side|wide|hide|ride|safe|save|face|race|case|base|rate|late|gate|mate|date|fate|size|wise|rise|fine|line|mine|nine|five|dive|fire|wire|hire|sure|pure|true|blue|rule|role|hole|pole|sole|lose|move|prove|use|used|place|space|price|voice|choice|chance|change|charge|stage|state|plate|plane|trade|grade|scale|table|cable|double|triple|people|little|middle|bottle|handle|simple|single|angle|google|apple|castle|puzzle|bridge|smoke|broke|spoke|woke|choke|joke|drive|alive|plane|phone|stone|alone|clone|zone|close|chose|those|these|whose|house|mouse|cause|pause|force|source|course|horse|nurse|purse|sense|since|fence|hence|dance|once|twice|price|slice|peace|piece|leave|weave|serve|nerve|curve|carve|frame|blame|flame|shame|claim|crime|prime|shine|spine|while|smile|style|write|white|quite|spite|plate|state|create|escape|inside|outside|before|ignore|store|score|more|core|shore|snore|brake|shake|awake|snake|mistake)$")


def syll(w: str) -> int:
    w = re.sub(r"[^a-z]", "", w.lower())
    if not w:
        return 1
    if w.isdigit():
        return 2
    n = len(re.findall(r"[aeiouy]+", w))
    # Only drop silent trailing 'e' for known English stems (Hinglish 'karne', 'wale', 'jaane' pronounce -e)
    if w.endswith("e") and n > 1 and not w.endswith("le") and _ENGLISH_SILENT_E_RE.match(w):
        n -= 1
    return max(1, n)


def duration(path: str) -> float:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True, text=True,
    )
    if r.returncode == 0 and r.stdout.strip():
        return float(r.stdout.strip())
    err = subprocess.run(["ffmpeg", "-i", path], capture_output=True, text=True).stderr
    m = re.search(r"Duration:\s+(\d+):(\d+):([\d.]+)", err)
    if not m:
        raise RuntimeError(f"Could not determine duration of {path}")
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))


def speech_segments(path: str, db: int = -35, mind: float = 0.12):
    err = subprocess.run(
        ["ffmpeg", "-i", path, "-af", f"silencedetect=n={db}dB:d={mind}", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    D = duration(path)
    segs, cur = [], 0.0
    for s, e in zip(starts, ends + [D] * (len(starts) - len(ends))):
        if s - cur > 0.08:
            segs.append([cur, s])
        cur = e
    if D - cur > 0.08:
        segs.append([cur, D])
    return segs, D


def whisper_words(path: str, model_name: str = "base", lang: str | None = None):
    kw = {"word_timestamps": True}
    if lang and lang != "auto":
        kw["language"] = lang
    try:
        from faster_whisper import WhisperModel
        m = WhisperModel(model_name, device="cpu", compute_type="int8")
        segs, _ = m.transcribe(path, **kw)
        return [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words if w.word.strip()]
    except Exception as e:
        print(f"faster_whisper note: {e}", file=sys.stderr)
    try:
        import whisper
        r = whisper.load_model(model_name).transcribe(path, **kw)
        return [{"w": w["word"].strip(), "s": round(w["start"], 3), "e": round(w["end"], 3)} for s in r["segments"] for w in s["words"] if w["word"].strip()]
    except Exception as e:
        print(f"whisper note: {e}", file=sys.stderr)
        return None


def align_script_tokens_to_whisper(script_text: str, w_words: list[dict]) -> list[dict]:
    """Map exact clean spellings from script.txt onto Whisper's real word timestamps."""
    clean_tokens = [t for t in re.split(r"\s+", script_text.strip()) if t]
    if not clean_tokens or not w_words:
        return w_words
    norm = lambda s: re.sub(r"[^\w]", "", s.lower())
    a = [norm(x) for x in clean_tokens]
    b = [norm(x["w"]) for x in w_words]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    out = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for di, dj in zip(range(i1, i2), range(j1, j2)):
                out.append({"w": clean_tokens[di], "s": w_words[dj]["s"], "e": w_words[dj]["e"]})
        elif tag == "replace":
            s_t = w_words[j1]["s"]
            e_t = w_words[j2 - 1]["e"]
            chunk = clean_tokens[i1:i2]
            syls = [syll(t) for t in chunk]
            tot = max(1, sum(syls))
            cur = s_t
            for tok, sy in zip(chunk, syls):
                dt = (e_t - s_t) * sy / tot
                out.append({"w": tok, "s": round(cur, 3), "e": round(cur + dt, 3)})
                cur += dt
        elif tag == "insert":
            # Extra ASR filler outside script: ignore so captions stay faithful to script.txt
            continue
        elif tag == "delete":
            prev_e = out[-1]["e"] if out else (w_words[j1]["s"] if j1 < len(w_words) else 0.0)
            nxt_s = w_words[j1]["s"] if j1 < len(w_words) else prev_e + 0.25 * (i2 - i1)
            span = max(0.15 * (i2 - i1), nxt_s - prev_e)
            chunk = clean_tokens[i1:i2]
            dt = span / max(1, len(chunk))
            for k, tok in enumerate(chunk):
                out.append({"w": tok, "s": round(prev_e + k * dt, 3), "e": round(prev_e + (k + 1) * dt, 3)})
    return out or w_words


def dp_align(script: str, segs):
    raw = re.findall(r"[^,.;:!?]+[,.;:!?\"”']*", script.replace("\n", " "))
    phrases = [p.strip() for p in raw if p.strip()]
    P, S = len(phrases), len(segs)
    syl = [sum(syll(w) for w in p.split()) for p in phrases]
    tot_syl = sum(syl); tot_dur = sum(e - s for s, e in segs); rate = tot_syl / max(1e-6, tot_dur)
    import functools
    INF = 1e9

    @functools.lru_cache(None)
    def best(i, j):
        if i == P and j == S:
            return (0.0, ())
        if i == P or j == S:
            return (INF, ())
        out = (INF, ())
        for k in range(i + 1, min(P, i + 12) + 1):
            for l in range(j + 1, min(S, j + 5) + 1):
                if k - i > 1 and l - j > 1:
                    continue
                d = segs[l - 1][1] - segs[j][0]; s_ = sum(syl[i:k]) / rate
                cost = (d - s_) ** 2 / max(d, 0.3)
                cost += sum(0.35 for m in range(i, k - 1) if re.search(r"[.!?][\"”']?$", phrases[m]))
                cost += sum(1.5 * (segs[m + 1][0] - segs[m][1]) for m in range(j, l - 1))
                sub = best(k, l)
                if sub[0] + cost < out[0]:
                    out = (sub[0] + cost, ((i, k, j, l),) + sub[1])
        return out

    cost, plan = best(0, 0)
    words, phr = [], []
    for i, k, j, l in plan:
        a, b = segs[j][0], segs[l - 1][1]
        text = " ".join(phrases[i:k]); ws = text.split(); sy = [syll(w) for w in ws]; T = sum(sy); t = a
        phr.append({"text": text, "s": round(a, 3), "e": round(b, 3)})
        for w, s_ in zip(ws, sy):
            d = (b - a) * s_ / T
            words.append({"w": w, "s": round(t, 3), "e": round(t + d, 3)})
            t += d
    return words, phr, cost


def main():
    ap = argparse.ArgumentParser(description="Word & phrase alignment for Shorts (Whisper + script cleanup).")
    ap.add_argument("audio")
    ap.add_argument("script", nargs="?", default=None)
    ap.add_argument("--out", default=".")
    ap.add_argument("--model", default="base")
    ap.add_argument("--lang", default="auto")
    ap.add_argument("--fps", type=int, default=30, help="Target video FPS (30 or 60)")
    ap.add_argument("--no-whisper", action="store_true")
    args = ap.parse_args()
    fps = max(1, int(args.fps))

    os.makedirs(args.out, exist_ok=True)
    script_text = open(args.script, encoding="utf-8-sig").read() if args.script and os.path.exists(args.script) else args.script
    segs, D = speech_segments(args.audio)
    words = None if args.no_whisper else whisper_words(args.audio, args.model, args.lang)

    if words:
        if script_text:
            words = align_script_tokens_to_whisper(script_text, words)
            src = f"whisper+{args.model}+script"
        else:
            src = f"whisper+{args.model}"
        phr, cur = [], []
        for w in words:
            cur.append(w)
            if re.search(r"[,.;:!?]$", w["w"]):
                phr.append({"text": " ".join(x["w"] for x in cur), "s": cur[0]["s"], "e": cur[-1]["e"]})
                cur = []
        if cur:
            phr.append({"text": " ".join(x["w"] for x in cur), "s": cur[0]["s"], "e": cur[-1]["e"]})
    elif script_text:
        words, phr, cost = dp_align(script_text, segs)
        src = f"silence-align (cost {cost:.2f})"
    else:
        print("NO_ASR: no whisper available and no script given.")
        return 2

    with open(os.path.join(args.out, "words.json"), "w", encoding="utf-8") as f:
        json.dump(words, f, indent=1, ensure_ascii=False)
    with open(os.path.join(args.out, "phrases.json"), "w", encoding="utf-8") as f:
        json.dump({"duration": D, "fps": fps, "frames": int(round(D * fps)), "frames30": int(round(D * 30)), "source": src, "segments": segs, "phrases": phr}, f, indent=1, ensure_ascii=False)

    print(f"source={src} duration={D:.2f}s fps={fps} frames={int(round(D * fps))}")
    for p in phr:
        print(f"{p['s']:6.2f}-{p['e']:6.2f}  f{int(p['s']*fps):4d}-{int(p['e']*fps):4d}  {p['text']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
