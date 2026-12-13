#!/usr/bin/env python3
"""Sync Hinglish word timings + build rich Foley SFX + mix_raw.wav + captions.ass for Captive Dhaba Trap."""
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

from timing import syll, duration
from foley import FoleyTimeline

FPS = 30

# Exact 1-to-1 Roman Hinglish phrases aligned to faster_whisper segments in voice.wav
ALIGNED_PHRASES = [
    (0.00, 4.00, "Raat ke 2 baje, tumhari bus highway ke sabse sunsaan dhabe pe kyun rukti hai?"),
    (4.64, 7.08, "Chintu ko 20 wali paani ki bottle 40 mein milti hai."),
    (7.08, 8.12, "Thali bhi double rate!"),
    (8.12, 12.44, "Par samne dekho, bus driver ko garma-garam free thali aur VIP service mil rahi hai."),
    (12.44, 14.92, "Chintu chillata hai, Bhaiya ye doglapan kyun?"),
    (14.92, 15.98, "Garry bolta hai,"),
    (15.98, 17.54, "Kyunki asli customer tum nahi,"),
    (17.54, 18.52, "driver hai."),
    (18.52, 20.68, "Highway dhabe ads pe paise nahi phoonkte."),
    (20.68, 22.96, "Ek bus matlab 30-40 bhookhe log,"),
    (22.96, 24.86, "jinki lagam driver ke haath mein hai."),
    (24.86, 28.46, "Isiliye dhaba driver ko free khana aur total bus bill ka 10 se 20%"),
    (28.46, 29.34, "cash commission deta hai."),
    (29.34, 31.38, "Sunsaan highway pe tum majboor ho."),
    (31.38, 32.42, "Ise kehte hain"),
    (32.42, 33.32, "The Captive Funnel."),
    (33.32, 35.78, "Gatekeeper khush, aur bheed bhari jeb khali."),
    (35.78, 36.62, "Ab samjhe,"),
    (36.62, 37.32, "har baar..."),
]


def build_timings(voice_wav: str, work_dir: str):
    os.makedirs(work_dir, exist_ok=True)
    D = duration(voice_wav)
    words, phrases = [], []
    for s_t, e_t, text in ALIGNED_PHRASES:
        phrases.append({"text": text, "s": round(s_t, 3), "e": round(e_t, 3)})
        toks = [t for t in text.split() if t]
        syls = [syll(t) for t in toks]
        tot = max(1, sum(syls))
        cur = s_t
        for tok, sy in zip(toks, syls):
            dt = (e_t - s_t) * sy / tot
            words.append({"w": tok, "s": round(cur, 3), "e": round(cur + dt, 3)})
            cur += dt

    with open(os.path.join(work_dir, "words.json"), "w", encoding="utf-8") as f:
        json.dump(words, f, indent=1, ensure_ascii=False)
    with open(os.path.join(work_dir, "phrases.json"), "w", encoding="utf-8") as f:
        json.dump(
            {
                "duration": round(D, 3),
                "fps": FPS,
                "frames": int(round(D * FPS)),
                "source": "whisper-seg-aligned-hinglish",
                "phrases": phrases,
            },
            f,
            indent=1,
            ensure_ascii=False,
        )
    print(f"Timings written: {len(words)} words, {len(phrases)} phrases, D={D:.3f}s ({int(round(D*FPS))}f)")
    return D


def build_sfx(D: float, out_wav: str):
    tl = FoleyTimeline(D, sr=48000, fps=FPS, stereo=True)
    # 0.05s anti-swipe hook transient + subtle night ambience
    tl.play_builtin("sub_drop", sec=0.04, dur=0.85, gain=0.72)
    tl.loop_ambience("city_ambience.wav", 0.0, 14.70, gain=0.14)
    tl.loop_ambience("city_ambience.wav", 15.10, D - 0.1, gain=0.10)

    # Beat 2: 20 wali bottle -> 40 rate pop + thud
    tl.play("pop_place.wav", sec=4.70, gain=0.65, pan=-0.2)
    tl.play("ting_coin.wav", sec=6.15, gain=0.55, pan=0.25)
    tl.play("thud_land.wav", sec=7.10, gain=0.55)

    # Beat 3: Whip pan across dhaba to Driver VIP thali
    tl.play("whoosh_jump.wav", sec=8.10, gain=0.60, speed=1.25)
    tl.play("pop_place.wav", sec=10.30, gain=0.55, speed=1.15)

    # Beat 4: Chintu yelling conflict + riser into --twist-drop (14.70..15.10)
    tl.play_builtin("glitch_buzz", sec=12.45, dur=0.45, gain=0.35)
    tl.play_builtin("riser", sec=13.55, dur=1.15, gain=0.55)
    # Hard silence window 14.70..15.10 -> Garry drops truth!
    tl.play_builtin("sub_drop", sec=15.05, dur=1.05, gain=0.92)

    # Beat 5: Instagram ad crossed out + bus diorama + cash commission cascade
    tl.play("whoosh_jump.wav", sec=18.50, gain=0.65, speed=1.15)
    tl.play("snap_remove.wav", sec=19.65, gain=0.70)
    tl.play("pop_place.wav", sec=20.75, gain=0.65)
    tl.play("footsteps.wav", sec=21.85, max_sec=1.1, gain=0.45)
    tl.play("ting_coin.wav", sec=26.95, gain=0.75, pan=-0.3)
    tl.play("ting_coin.wav", sec=27.55, gain=0.80, speed=1.12, pan=0.3)
    tl.play("ting_coin.wav", sec=28.35, gain=0.85, speed=1.22, pan=0.0)

    # Beat 6: "The Captive Funnel" board reveal boom + loop swoosh
    tl.play_builtin("boom_sting", sec=32.35, dur=1.10, gain=0.88)
    tl.play("snap_remove.wav", sec=34.60, gain=0.60, pan=0.2)
    tl.play("whoosh_jump.wav", sec=36.55, gain=0.50, speed=1.10)

    tl.write_wav(out_wav)
    print("SFX written ->", out_wav)


def main():
    voice_wav = os.path.join(HERE, "voice.wav")
    sfx_wav = os.path.join(HERE, "sfx.wav")
    work_dir = os.path.join(SHORT_DIR, "work")
    mix_raw = os.path.join(SHORT_DIR, "mix_raw.wav")
    music_mp3 = os.path.join(ASSETS_DIR, "music", "investigations.mp3")

    D = build_timings(voice_wav, work_dir)
    build_sfx(D, sfx_wav)

    subprocess.run(
        [
            sys.executable,
            os.path.join(TOOLS_DIR, "mix.py"),
            voice_wav,
            music_mp3,
            sfx_wav,
            "--music-db",
            "-11.5",
            "--twist-drop",
            "14.68,15.08",
            "--out",
            mix_raw,
        ],
        check=True,
    )
    subprocess.run(
        [
            sys.executable,
            os.path.join(TOOLS_DIR, "captions.py"),
            os.path.join(work_dir, "words.json"),
            "--out",
            os.path.join(work_dir, "captions.ass"),
            "--font",
            "Arial Black",
            "--size",
            "94",
            "--marginv",
            "520",
            "--lead-ms",
            "65",
        ],
        check=True,
    )


if __name__ == "__main__":
    main()
