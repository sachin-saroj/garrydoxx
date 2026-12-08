#!/usr/bin/env python3
"""Cue-based real CC0 Foley & Acoustic SFX Compositor for cartoon-short-kit v2.

Usage in a project's audio.py:
  from foley import FoleyTimeline
  sfx = FoleyTimeline(total_sec=55.0)
  sfx.play("crash_break.wav", frame=120, gain=0.9)
  sfx.loop_ambience("city_ambience.wav", 0, 35, gain=0.18)
  sfx.play_builtin("rain", start_sec=35, end_sec=55, gain=0.22)
  sfx.write_wav("sfx.wav")
"""
import math
import os
import subprocess
import wave
import numpy as np

SR = 48000


def _locate_sfx(name: str) -> str | None:
    if os.path.exists(name):
        return name
    here = os.path.dirname(os.path.abspath(__file__))
    candidates = [
        os.path.join(os.getcwd(), "assets", "sfx", name),
        os.path.join(here, "assets", "sfx", name),
        os.path.abspath(os.path.join(here, "..", "assets", "sfx", name)),
        os.path.abspath(os.path.join(os.getcwd(), "cartoon-short-kit", "cartoon-short-kit", "assets", "sfx", name)),
        os.path.abspath(os.path.join(here, "..", "..", "cartoon-short-kit", "cartoon-short-kit", "assets", "sfx", name)),
    ]
    for p in candidates:
        if os.path.exists(p):
            return p
        if not name.endswith(".wav") and os.path.exists(p + ".wav"):
            return p + ".wav"
    return None


def _load_wav(path: str, sr: int = SR) -> np.ndarray:
    if path.lower().endswith(".wav"):
        try:
            with wave.open(path, "rb") as w:
                if w.getframerate() == sr and w.getsampwidth() == 2 and w.getnchannels() == 1:
                    return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        except Exception:
            pass
    proc = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
        capture_output=True,
    )
    if proc.returncode != 0 or not proc.stdout:
        raise RuntimeError(f"Could not decode SFX '{path}'")
    return np.frombuffer(proc.stdout, dtype=np.float32).copy()


def _resample(arr: np.ndarray, speed: float) -> np.ndarray:
    if abs(speed - 1.0) < 1e-3 or len(arr) < 4:
        return arr
    new_len = max(4, int(len(arr) / speed))
    return np.interp(np.linspace(0, len(arr) - 1, new_len), np.arange(len(arr)), arr).astype(np.float32)


def _builtin_sfx(kind: str, dur: float = 1.0, seed: int = 1) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = max(1, int(dur * SR))
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)

    if kind == "rain":
        white = rng.standard_normal(n).astype(np.float32)
        # Soft pink-ish bandpassed rain hiss + sparse droplet pings
        out = np.convolve(white, np.ones(10, dtype=np.float32) / 10.0, mode="same") * 0.25
        for _ in range(int(dur * 24)):
            i0 = int(rng.integers(0, max(1, n - 900)))
            f0 = float(rng.uniform(1400, 3400))
            dt = np.arange(900, dtype=np.float32) / SR
            out[i0:i0 + 900] += np.sin(2 * np.pi * f0 * dt) * np.exp(-dt * 28.0) * 0.08
        fade = min(n // 4, int(0.4 * SR))
        if fade > 0:
            out[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
            out[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
        return out
    if kind == "thunder":
        noise = rng.standard_normal(n).astype(np.float32)
        rumble = np.convolve(noise, np.ones(180, dtype=np.float32) / 180.0, mode="same")
        crack = np.exp(-t * 14.0) * noise * 0.65 + np.exp(-t * 1.8) * rumble * 2.8
        return np.tanh(crack * 1.4).astype(np.float32)
    if kind == "tire_screech":
        f1 = 1520.0 + 180.0 * np.sin(2 * np.pi * 11.0 * t)
        s = np.sin(2 * np.pi * np.cumsum(f1) / SR) * 0.45 + np.sin(2 * np.pi * np.cumsum(f1 * 1.37) / SR) * 0.35
        env = np.minimum(1.0, t * 25.0) * np.exp(-np.maximum(0.0, t - dur * 0.45) * 6.0)
        return (s * env).astype(np.float32)
    if kind == "whoosh":
        noise = rng.standard_normal(n).astype(np.float32)
        # Moving bandpass approximation via modulated smooth noise
        smooth = np.convolve(noise, np.ones(24, dtype=np.float32) / 24.0, mode="same")
        env = np.sin(np.pi * t / max(dur, 1e-4)) ** 1.6
        return (smooth * env * 2.2).astype(np.float32)
    if kind == "boom_sting":
        freq = 110.0 * np.exp(-t * 2.4) + 38.0
        sub = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 1.8)
        hit = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(40, dtype=np.float32) / 40.0, mode="same") * np.exp(-t * 16.0)
        return np.tanh((sub * 0.9 + hit * 1.8)).astype(np.float32)
    if kind == "wood_chop":
        snap = np.exp(-t * 48.0) * rng.standard_normal(n).astype(np.float32)
        body = np.sin(2 * np.pi * (240.0 * np.exp(-t * 18.0) + 95.0) * t) * np.exp(-t * 22.0)
        return np.tanh((snap * 1.3 + body * 0.8)).astype(np.float32)
    if kind in ("sub_drop", "vine_boom"):
        freq = 92.0 * np.exp(-t * 3.8) + 34.0
        thump = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 2.2)
        transient = np.sin(2 * np.pi * 140.0 * t) * np.exp(-t * 24.0) * 0.45
        return np.tanh((thump * 1.35 + transient)).astype(np.float32)
    if kind == "riser":
        prog = t / max(dur, 1e-4)
        freq = 160.0 + (1800.0 * (prog ** 2.2))
        sweep = np.sin(2 * np.pi * np.cumsum(freq) / SR) * (prog ** 1.6)
        air = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(14, dtype=np.float32) / 14.0, mode="same")
        out = (sweep * 0.45 + air * (prog ** 1.8) * 1.4) * np.minimum(1.0, (dur - t) * 40.0)
        return np.tanh(out).astype(np.float32)
    if kind == "rewind_zip":
        freq = 320.0 + 1750.0 * np.sin(np.pi * t / max(dur, 1e-4))
        chirp = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.sin(np.pi * t / max(dur, 1e-4))
        grit = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(8, dtype=np.float32) / 8.0, mode="same") * 0.45
        return np.tanh((chirp * 0.85 + grit) * np.sin(np.pi * t / max(dur, 1e-4))).astype(np.float32)
    if kind == "glitch_buzz":
        sq = np.sign(np.sin(2 * np.pi * 115.0 * t)) * 0.4 + np.sign(np.sin(2 * np.pi * 238.0 * t)) * 0.3
        gate = ((t * 28.0) % 1.0 > 0.28).astype(np.float32)
        return np.tanh(sq * gate * np.exp(-t * 3.5)).astype(np.float32)
    if kind == "pop_ui":
        f_up = 420.0 + 680.0 * np.minimum(1.0, t * 22.0)
        return (np.sin(2 * np.pi * np.cumsum(f_up) / SR) * np.exp(-t * 28.0) * 0.85).astype(np.float32)
    # Crisp UI pop / reveal ping fallback
    return (np.sin(2 * np.pi * 760.0 * t) * np.exp(-t * 14.0) * 0.6).astype(np.float32)


class FoleyTimeline:
    def __init__(self, total_sec: float, sr: int = SR, fps: int = 30, stereo: bool = True):
        self.sr = sr
        self.fps = fps
        self.stereo = stereo
        self.n = max(1, int(math.ceil(total_sec * sr)))
        self.buf = np.zeros((self.n, 2), dtype=np.float32) if stereo else np.zeros(self.n, dtype=np.float32)
        self._cache = {}

    def _add(self, clip: np.ndarray, t_sec: float, gain: float = 1.0, pan: float = 0.0):
        idx = max(0, int(round(t_sec * self.sr)))
        if idx >= self.n or len(clip) == 0:
            return
        m = min(len(clip), self.n - idx)
        if not self.stereo:
            self.buf[idx:idx + m] += clip[:m] * gain
            return
        p = max(-1.0, min(1.0, float(pan)))
        theta = (p + 1.0) * (math.pi * 0.25)
        gL = math.cos(theta) * gain
        gR = math.sin(theta) * gain
        seg = clip[:m]
        self.buf[idx:idx + m, 0] += seg * gL
        self.buf[idx:idx + m, 1] += seg * gR

    def play(self, name_or_path: str, sec: float | None = None, *, frame: int | None = None, gain: float = 0.85, speed: float = 1.0, max_sec: float | None = None, pan: float = 0.0):
        t_sec = sec if sec is not None else ((frame or 0) / self.fps)
        p = _locate_sfx(name_or_path)
        if not p:
            clip = _builtin_sfx(os.path.splitext(name_or_path)[0], dur=max_sec or 0.8)
        else:
            if p not in self._cache:
                self._cache[p] = _load_wav(p, self.sr)
            clip = self._cache[p]
        if speed != 1.0:
            clip = _resample(clip, speed)
        if max_sec is not None:
            clip = clip[: int(max_sec * self.sr)].copy()
            fade = min(len(clip) // 3, int(0.04 * self.sr))
            if fade > 0:
                clip[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
        self._add(clip, t_sec, gain, pan=pan)

    def play_builtin(self, kind: str, sec: float | None = None, *, frame: int | None = None, dur: float = 1.0, gain: float = 0.7, seed: int = 1, pan: float = 0.0):
        t_sec = sec if sec is not None else ((frame or 0) / self.fps)
        self._add(_builtin_sfx(kind, dur=dur, seed=seed), t_sec, gain, pan=pan)

    def loop_ambience(self, name_or_path: str, start_sec: float, end_sec: float, gain: float = 0.22, pan: float = 0.0):
        dur = max(0.1, end_sec - start_sec)
        p = _locate_sfx(name_or_path)
        if not p:
            clip = _builtin_sfx(name_or_path, dur=dur)
        else:
            raw = _load_wav(p, self.sr)
            need = int(dur * self.sr)
            reps = max(1, math.ceil(need / max(1, len(raw))))
            clip = np.tile(raw, reps)[:need]
            fade = min(len(clip) // 4, int(0.35 * self.sr))
            if fade > 0:
                clip[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
                clip[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
        self._add(clip, start_sec, gain, pan=pan)

    def write_wav(self, out_path: str = "sfx.wav"):
        peak = float(np.max(np.abs(self.buf)))
        out = self.buf if peak <= 0.95 else (self.buf * (0.95 / peak))
        pcm = (np.clip(out, -1.0, 1.0) * 32767.0).astype(np.int16)
        with wave.open(out_path, "wb") as w:
            w.setnchannels(2 if self.stereo else 1)
            w.setsampwidth(2)
            w.setframerate(self.sr)
            w.writeframes(pcm.tobytes())
        return out_path


def build_from_manifest(phrases_path: str, manifest_path: str, out_wav: str = "sfx.wav") -> str:
    """Auto-compile scene_manifest.json SFX cues + twist risers into a ready 48kHz sfx.wav."""
    import json
    man = json.load(open(manifest_path, encoding="utf-8-sig"))
    dur = float(man.get("duration_s", 45.0))
    tl = FoleyTimeline(dur + 0.5, fps=int(man.get("fps", 60)))
    for s in man.get("shots", []):
        t0 = float(s["time_s"][0])
        for cue in s.get("sfx_cues", []):
            tl.play(cue, sec=t0, gain=0.8)
    td = man.get("twist_music_drop_s")
    if td and len(td) == 2:
        tl.play_builtin("riser", sec=max(0.0, td[0] - 1.4), dur=1.4, gain=0.65)
        tl.play_builtin("sub_drop", sec=td[1], dur=1.1, gain=0.9)
    return tl.write_wav(out_wav)


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(description="Build 48kHz Foley SFX stem from Director manifest.")
    ap.add_argument("phrases_json", nargs="?", default="work/phrases.json")
    ap.add_argument("manifest_json", nargs="?", default="work/scene_manifest.json")
    ap.add_argument("--sfx-dir", default="assets/sfx")
    ap.add_argument("--out", default="sfx.wav")
    args = ap.parse_args()
    if os.path.exists(args.manifest_json) and args.out.endswith(".wav"):
        print("Built Foley stem ->", build_from_manifest(args.phrases_json, args.manifest_json, args.out))
    else:
        print("Foley helper loaded (import FoleyTimeline in audio.py or pass --out sfx.wav).")
