#!/usr/bin/env python3
"""Stereo gated-RMS audio mixer + CC-BY music attribution detector for GarryDox.

Usage:
  python mix.py voice.mp3 music.mp3 [sfx.wav] [--music-db -11.0] [--twist-drop t0,t1] [--out mix_raw.wav]
"""
import argparse
import json
import math
import os
import subprocess
import sys
import wave
import numpy as np

SR = 48000


def load_stereo(path: str, sr: int = SR) -> np.ndarray:
    """Decode any audio file (.mp3/.wav) to float32 stereo PCM `(N, 2)` at `sr` Hz."""
    if path.lower().endswith(".wav"):
        try:
            with wave.open(path, "rb") as w:
                ch = w.getnchannels()
                sw = w.getsampwidth()
                rate = w.getframerate()
                frames = w.readframes(w.getnframes())
            if rate == sr and sw in (2, 4):
                dtype = np.int16 if sw == 2 else np.int32
                scale = 32768.0 if sw == 2 else 2147483648.0
                arr = np.frombuffer(frames, dtype=dtype).astype(np.float32) / scale
                if ch == 1:
                    return np.column_stack([arr, arr])
                arr = arr.reshape(-1, ch)
                return arr[:, :2].copy()
        except Exception:
            pass

    cmd = ["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(sr), "-f", "f32le", "-"]
    proc = subprocess.run(cmd, capture_output=True)
    if proc.returncode != 0 or not proc.stdout:
        err = proc.stderr.decode("utf-8", errors="replace").strip()
        raise RuntimeError(f"ffmpeg failed decoding '{path}': {err or 'no audio output'}")
    return np.frombuffer(proc.stdout, dtype=np.float32).reshape(-1, 2).copy()


def to_mono(sig: np.ndarray) -> np.ndarray:
    return sig.mean(axis=1) if sig.ndim == 2 else sig


def gated_rms(sig: np.ndarray, sr: int = SR, block_ms: float = 50.0) -> float:
    """Compute active gated RMS over 50 ms blocks, ignoring silence gaps."""
    m = to_mono(sig)
    if len(m) == 0:
        return 0.0
    block = max(1, int(sr * block_ms / 1000.0))
    n_blocks = len(m) // block
    if n_blocks == 0:
        return float(np.sqrt(np.mean(m ** 2)))
    blocks = m[: n_blocks * block].reshape(n_blocks, block)
    rms_blocks = np.sqrt(np.mean(blocks ** 2, axis=1))
    peak_blk = float(rms_blocks.max())
    if peak_blk <= 1e-8:
        return 0.0
    gate = max(1e-4, peak_blk * 0.05)
    active = rms_blocks[rms_blocks >= gate]
    if len(active) == 0:
        return float(np.sqrt(np.mean(m ** 2)))
    return float(np.sqrt(np.mean(active ** 2)))


def db_of(val: float, ref: float) -> float:
    if val <= 1e-12 or ref <= 1e-12:
        return float("-inf")
    return 20.0 * math.log10(val / ref)


def fit_length(arr: np.ndarray, n: int, loop: bool = False) -> np.ndarray:
    if len(arr) >= n:
        return arr[:n]
    if loop and len(arr) > 0:
        reps = max(1, math.ceil(n / len(arr)))
        return np.tile(arr, (reps, 1))[:n]
    out = np.zeros((n, 2), dtype=np.float32)
    out[: len(arr)] = arr
    return out


def detect_cc_attribution(music_path: str) -> str | None:
    """Read ID3 metadata via ffprobe to emit exact CC BY 4.0 credit text when Kevin MacLeod tracks are mixed."""
    try:
        r = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format_tags=title,artist,TCM,comment", "-of", "json", music_path],
            capture_output=True, text=True, timeout=10,
        )
        if r.returncode != 0:
            return None
        tags = json.loads(r.stdout).get("format", {}).get("tags", {})
        lower_vals = " ".join(str(v).lower() for v in tags.values())
        artist = tags.get("artist") or tags.get("TCM") or ""
        title = tags.get("title") or os.path.splitext(os.path.basename(music_path))[0]
        if "macleod" in lower_vals or "incompetech" in lower_vals or "creative commons" in lower_vals:
            return (
                f'Music: "{title}" {artist or "Kevin MacLeod"} (incompetech.com)\n'
                f"Licensed under Creative Commons: By Attribution 4.0 License\n"
                f"http://creativecommons.org/licenses/by/4.0/\n"
            )
    except Exception:
        pass
    return None


def main() -> int:
    ap = argparse.ArgumentParser(description="Stereo gated-RMS mixer for voice, music, and SFX.")
    ap.add_argument("voice", help="Path to voiceover (.mp3/.wav)")
    ap.add_argument("music", help="Path to music bed (.mp3/.wav)")
    ap.add_argument("sfx", nargs="?", default=None, help="Optional path to SFX stem (.wav)")
    ap.add_argument("--music-db", type=float, default=-11.0, help="Target music level under voice RMS (dB, default -11.0)")
    ap.add_argument("--twist-drop", default=None, help="Optional 't0,t1' seconds window to mute music before twist")
    ap.add_argument("--loop-music", action="store_true", help="Loop music track if shorter than voiceover")
    ap.add_argument("--out", default="mix_raw.wav", help="Output stereo WAV path (default: mix_raw.wav)")
    ap.add_argument("--attr-out", default="work/audio_attribution.txt", help="Write CC-BY attribution sidecar if detected")
    args = ap.parse_args()

    voice = load_stereo(args.voice)
    n = len(voice)
    if n == 0:
        raise RuntimeError("Voice file decoded to 0 samples.")

    v_rms = gated_rms(voice)
    v_peak = float(np.max(np.abs(voice)))
    if v_rms <= 1e-8:
        raise RuntimeError("Voice gated RMS is ~0 (silent audio).")

    music = fit_length(load_stereo(args.music), n, loop=args.loop_music)
    if args.twist_drop:
        t0, t1 = [float(x) for x in args.twist_drop.split(",")]
        i0, i1 = max(0, int(t0 * SR)), min(n, int(t1 * SR))
        fade_len = min(int(0.08 * SR), (i1 - i0) // 2)
        if i1 > i0:
            env = np.ones((n, 1), dtype=np.float32)
            env[i0:i1] = 0.0
            if fade_len > 0:
                env[max(0, i0 - fade_len):i0, 0] = np.linspace(1.0, 0.0, min(fade_len, i0), dtype=np.float32)
                env[i1:min(n, i1 + fade_len), 0] = np.linspace(0.0, 1.0, min(fade_len, n - i1), dtype=np.float32)
            music = music * env

    m_rms = gated_rms(music)
    m_ratio = 10.0 ** (args.music_db / 20.0)
    m_gain = (m_ratio * v_rms / m_rms) if m_rms > 1e-8 else 0.0
    music_scaled = music * m_gain

    sfx_scaled = np.zeros((n, 2), dtype=np.float32)
    sfx_gain = 0.0
    if args.sfx and os.path.exists(args.sfx):
        sfx = fit_length(load_stereo(args.sfx), n)
        s_rms = gated_rms(sfx)
        s_peak = float(np.max(np.abs(sfx)))
        if s_rms > 1e-8 and s_peak > 1e-8:
            g_rms = 0.5 * v_rms / s_rms
            g_peak = (0.7 * v_peak) / s_peak
            sfx_gain = min(g_rms, g_peak)
            sfx_scaled = sfx * sfx_gain

    mix = voice + music_scaled + sfx_scaled
    fade = min(n, int(0.03 * SR))
    if fade > 0:
        mix[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)[:, None]

    mix_peak = float(np.max(np.abs(mix)))
    master_gain = (0.98 / mix_peak) if mix_peak > 0.98 else 1.0
    mix_out = mix * master_gain

    pcm = (np.clip(mix_out, -1.0, 1.0) * 32767.0).astype(np.int16)
    os.makedirs(os.path.dirname(args.out) or ".", exist_ok=True)
    with wave.open(args.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

    m_actual_rms = gated_rms(music_scaled)
    s_actual_rms = gated_rms(sfx_scaled)
    s_actual_peak = float(np.max(np.abs(sfx_scaled)))

    try:
        import pyloudnorm as pyln
        lufs = float(pyln.Meter(SR).integrated_loudness(mix_out.astype(np.float64)))
        lufs_str = f"  lufs={lufs:.2f}"
    except Exception:
        lufs_str = ""

    credit = detect_cc_attribution(args.music)
    if credit and args.attr_out:
        os.makedirs(os.path.dirname(args.attr_out) or ".", exist_ok=True)
        with open(args.attr_out, "w", encoding="utf-8") as af:
            af.write(credit)
        print(f"CC-BY attribution written -> {args.attr_out}")
    elif args.attr_out and os.path.exists(args.attr_out):
        os.remove(args.attr_out)

    print(f"voice_gated_rms={v_rms:.5f}  voice_peak={v_peak:.5f}{lufs_str}")
    print(f"music_vs_voice={db_of(m_actual_rms, v_rms):+.2f} dB (target {args.music_db:.1f} dB, gain={m_gain:.4f})")
    if args.sfx and os.path.exists(args.sfx):
        print(f"sfx_vs_voice={db_of(s_actual_rms, v_rms):+.2f} dB  sfx_peak_ratio={s_actual_peak / max(v_peak, 1e-8):.3f}x (cap <=0.700x, gain={sfx_gain:.4f})")
    print(f"master_linear_gain={master_gain:.4f}  channels=2  out={args.out} ({n / SR:.2f}s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
