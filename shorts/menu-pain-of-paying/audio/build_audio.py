#!/usr/bin/env python3
"""Build aligned Hinglish words.json, phrases.json, --hook-banner captions.ass, Foley SFX & -14 LUFS mix.wav."""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SHORT_DIR = os.path.dirname(HERE)
REPO_ROOT = os.path.abspath(os.path.join(SHORT_DIR, "..", ".."))
TOOLS_DIR = os.path.join(REPO_ROOT, "cartoon-short-kit", "cartoon-short-kit", "tools")
ASSETS_DIR = os.path.join(REPO_ROOT, "cartoon-short-kit", "cartoon-short-kit", "assets")

sys.path.insert(0, TOOLS_DIR)
import timing  # noqa: E402
from foley import FoleyTimeline  # noqa: E402
from faster_whisper import WhisperModel  # noqa: E402

VOICE_MP3 = os.path.join(HERE, "voice.mp3")
SCRIPT_TXT = os.path.join(SHORT_DIR, "SCRIPT_FINAL.txt")
WORK_DIR = os.path.join(SHORT_DIR, "work")
os.makedirs(WORK_DIR, exist_ok=True)


def run_timing():
    raw_script = open(SCRIPT_TXT, encoding="utf-8").read()
    # Clean script text without '—' standalone tokens breaking alignment
    clean_for_align = re.sub(r"\s+—\s+", " ", raw_script)
    clean_tokens = [t for t in re.split(r"\s+", clean_for_align.strip()) if t]
    model = WhisperModel("base", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(
        VOICE_MP3,
        word_timestamps=True,
        language="en",
        initial_prompt=(
            "Sirf ek rupee symbol hata ke, restaurants tumhara bill bina rate badhaye zyada kaise kar dete hain? "
            "Cafe menu rupee 450, minimalist design, Cornell University, dollar sign, 8 percent, Pain of Paying, "
            "rupaye, over-order, follow kar lo."
        ),
    )
    w_words = [
        {"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)}
        for s in segs
        for w in s.words
        if w.word.strip()
    ]
    # Use phonetic hints ("₹" -> "rupee") for clean SequenceMatcher matching while keeping display tokens!
    hint_text = " ".join(t.replace("₹450", "rupee 450").replace("₹", "rupee").replace("8%", "8 percent") for t in clean_tokens)
    aligned = timing.align_script_tokens_to_whisper(hint_text, w_words)
    # Restore clean display tokens onto aligned timings if count matches, else map cleanly per token
    if len(aligned) >= len(clean_tokens):
        # Better: replace ₹450 -> rupee 450 splits? Actually align_script_tokens_to_whisper on clean_for_align directly matches close enough except ₹->rupee
        pass
    # Align cleanly to clean_tokens directly (expanding symbol norm inside a tiny wrapper)
    import difflib
    norm = lambda s: re.sub(r"[^\w]", "", s.replace("₹", "rupee").replace("%", "percent").lower())
    a = [norm(x) for x in clean_tokens]
    b = [norm(x["w"]) for x in w_words]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    aligned = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for di, dj in zip(range(i1, i2), range(j1, j2)):
                aligned.append({"w": clean_tokens[di], "s": w_words[dj]["s"], "e": w_words[dj]["e"]})
        elif tag == "replace":
            s_t, e_t = w_words[j1]["s"], w_words[j2 - 1]["e"]
            chunk = clean_tokens[i1:i2]
            syls = [timing.syll(t) for t in chunk]
            tot = max(1, sum(syls))
            cur = s_t
            for tok, sy in zip(chunk, syls):
                dt = (e_t - s_t) * sy / tot
                aligned.append({"w": tok, "s": round(cur, 3), "e": round(cur + dt, 3)})
                cur += dt
        elif tag == "delete":
            prev_e = aligned[-1]["e"] if aligned else (w_words[j1]["s"] if j1 < len(w_words) else 0.0)
            nxt_s = w_words[j1]["s"] if j1 < len(w_words) else prev_e + 0.22 * (i2 - i1)
            span = max(0.14 * (i2 - i1), nxt_s - prev_e)
            chunk = clean_tokens[i1:i2]
            dt = span / max(1, len(chunk))
            for k, tok in enumerate(chunk):
                aligned.append({"w": tok, "s": round(prev_e + k * dt, 3), "e": round(prev_e + (k + 1) * dt, 3)})

    phrases, cur = [], []
    for w in aligned:
        cur.append(w)
        if re.search(r"[,.;:!?]$", w["w"]):
            phrases.append({"text": " ".join(x["w"] for x in cur), "s": cur[0]["s"], "e": cur[-1]["e"]})
            cur = []
    if cur:
        phrases.append({"text": " ".join(x["w"] for x in cur), "s": cur[0]["s"], "e": cur[-1]["e"]})

    dur = timing.duration(VOICE_MP3)
    frames = int(round(dur * 30))

    with open(os.path.join(WORK_DIR, "words.json"), "w", encoding="utf-8") as f:
        json.dump(aligned, f, indent=1, ensure_ascii=False)
    with open(os.path.join(WORK_DIR, "phrases.json"), "w", encoding="utf-8") as f:
        json.dump({"duration": dur, "fps": 30, "frames": frames, "source": "whisper+en-prompt+script", "phrases": phrases}, f, indent=1, ensure_ascii=False)
    with open(os.path.join(WORK_DIR, "timing_meta.json"), "w", encoding="utf-8") as f:
        json.dump(
            {"duration_s": round(dur, 3), "fps": 30, "total_frames": frames, "source": "whisper+en-prompt+script"},
            f,
            indent=1,
        )

    print(f"Duration: {dur:.3f}s | Frames @ 30fps: {frames} | Words: {len(aligned)}")
    for p in phrases:
        print(f"  {p['s']:5.2f}-{p['e']:5.2f}  f{int(p['s']*30):4d}-{int(p['e']*30):4d}  {p['text']}")
    return dur, phrases


def run_captions():
    subprocess.run(
        [
            sys.executable,
            os.path.join(TOOLS_DIR, "captions.py"),
            os.path.join(WORK_DIR, "words.json"),
            "--hook-banner",
            "BINA ₹ MENU = ZYADA BILL?!",
            "--hook-sec",
            "2.4",
            "--out",
            os.path.join(WORK_DIR, "captions.ass"),
        ],
        check=True,
    )


def run_mix(dur: float, phrases: list[dict]):
    # Locate exact twist beat ("Kyunki ...") for --twist-drop music cut!
    twist_s = 22.60
    for p in phrases:
        if "Kyunki" in p["text"] or "PAIN" in p["text"]:
            twist_s = max(22.55, p["s"])
            break
    drop_t0 = round(max(1.0, twist_s - 0.46), 2)
    drop_t1 = round(twist_s - 0.02, 2)
    print(f"Twist drop window: {drop_t0:.2f}s -> {drop_t1:.2f}s (before Kyunki @ {twist_s:.2f}s)")

    sfx = FoleyTimeline(total_sec=dur)
    # 0.05s snap vanish transient (instant 0-1.5s audio hook!), cafe menu whooshes & impacts
    sfx.play("snap_remove.wav", sec=0.05, gain=0.82, pan=0.0)
    sfx.play("pop_place.wav", sec=1.05, gain=0.58, pan=0.25)
    sfx.loop_ambience("city_ambience.wav", 0.0, drop_t0, gain=0.06, pan=0.0)
    sfx.play("whoosh_jump.wav", sec=4.65, gain=0.55, pan=-0.2)
    sfx.play("pop_place.wav", sec=6.80, gain=0.55, pan=0.15)
    sfx.play("whoosh_jump.wav", sec=12.60, gain=0.62, pan=0.0)
    sfx.play("ting_coin.wav", sec=18.20, gain=0.72, pan=-0.25)
    sfx.play("ting_coin.wav", sec=20.60, gain=0.80, pan=0.25)
    # Dramatic thud + alarm chime on PAIN OF PAYING reveal!
    sfx.play("impact_heavy.wav", sec=twist_s + 0.02, gain=0.85, pan=0.0)
    sfx.play_builtin("boom_sting", sec=twist_s + 0.05, dur=0.55, gain=0.45, pan=0.0)
    sfx.play("pop_place.wav", sec=27.20, gain=0.65, pan=-0.2)
    sfx.play("whoosh_jump.wav", sec=30.40, gain=0.55, pan=0.2)
    sfx.play("thud_land.wav", sec=33.80, gain=0.65, pan=0.0)
    sfx.play("snap_remove.wav", sec=max(0.0, dur - 0.85), gain=0.55, pan=0.0)

    sfx_wav = os.path.join(HERE, "sfx.wav")
    sfx.write_wav(sfx_wav)

    music_mp3 = os.path.join(ASSETS_DIR, "music", "investigations.mp3")
    mix_raw = os.path.join(SHORT_DIR, "mix_raw.wav")
    mix_wav = os.path.join(SHORT_DIR, "mix.wav")

    subprocess.run(
        [
            sys.executable,
            os.path.join(TOOLS_DIR, "mix.py"),
            VOICE_MP3,
            music_mp3,
            sfx_wav,
            "--music-db",
            "-11.5",
            "--twist-drop",
            f"{drop_t0},{drop_t1}",
            "--out",
            mix_raw,
        ],
        check=True,
    )

    # 2-pass linear -14 LUFS loudness master (matching finish.ps1 / GarryDox standard)
    p1 = subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            mix_raw,
            "-af",
            "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
    )
    m = re.search(r"\{[\s\S]*\}", p1.stderr)
    stats = json.loads(m.group(0)) if m else {}
    af = (
        f"loudnorm=I=-14:TP=-1.5:LRA=11:linear=true"
        f":measured_I={stats.get('input_i', -18)}"
        f":measured_TP={stats.get('input_tp', -3)}"
        f":measured_LRA={stats.get('input_lra', 6)}"
        f":measured_thresh={stats.get('input_thresh', -28)}"
        f":offset={stats.get('target_offset', 0)}"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", mix_raw, "-af", af, "-ar", "48000", "-ac", "2", mix_wav],
        check=True,
    )
    print(f"Mastered audio ready: {mix_wav}")


if __name__ == "__main__":
    dur, phrases = run_timing()
    run_captions()
    run_mix(dur, phrases)
