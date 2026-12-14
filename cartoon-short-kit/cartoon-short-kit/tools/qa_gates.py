#!/usr/bin/env python3
"""GarryDox v5.0 Pre-Flight Logic, Lighting, Pacing & Flicker QA Gates.

Synthesizes Version Six (Measure Don't Guess + Logic/Framing Gates) and mr miro
(Inkbeat Flicker Stride + Camera Beat Analyzer) for Cartoon-Short-Kit v5.

Usage:
  python tools/qa_gates.py preflight [--story web/story.js] [--manifest work/scene_manifest.json] [--captions work/captions.ass]
  python tools/qa_gates.py measure --input out/short.mp4 [--fps 60] [--json work/qa_report.json]
  python tools/qa_gates.py measure --input stills/lookdev [--json work/lookdev_report.json]
"""
import argparse
import glob
import json
import os
import re
import subprocess
import sys

import numpy as np
from PIL import Image


def lstar_from_rgb(rgb: np.ndarray) -> np.ndarray:
    c = rgb.astype(np.float32) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    y = lin @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    f = np.where(y > 216.0 / 24389.0, np.cbrt(y), (24389.0 / 27.0 * y + 16.0) / 116.0)
    return 116.0 * f - 16.0


def measure_visual_frames(rgb_frames: list[np.ndarray]) -> dict:
    """Measure brightness L*, shadow area %, highlight blowout %, warm/cool balance, and ink edge density %."""
    l_means, l_p5s, l_p95s = [], [], []
    shad_pcts, blow_pcts, ink_pcts, warm_pcts, cool_pcts, sat_means = [], [], [], [], [], []

    for arr in rgb_frames:
        L = lstar_from_rgb(arr)
        l_means.append(float(L.mean()))
        l_p5s.append(float(np.percentile(L, 5)))
        l_p95s.append(float(np.percentile(L, 95)))
        shad_pcts.append(float((L < 38.0).mean() * 100.0))
        blow_pcts.append(float((L > 94.0).mean() * 100.0))

        # Approximate HSV saturation & warm/cool split
        mx = arr.max(axis=2).astype(np.float32)
        mn = arr.min(axis=2).astype(np.float32)
        sat = np.where(mx > 1.0, (mx - mn) / np.maximum(mx, 1.0), 0.0)
        sat_means.append(float(sat.mean() * 100.0))
        r_f, b_f = arr[:, :, 0].astype(np.float32), arr[:, :, 2].astype(np.float32)
        chroma_mask = (mx - mn) > 12.0
        warm_pcts.append(float(((r_f > b_f + 8.0) & chroma_mask).mean() * 100.0))
        cool_pcts.append(float(((b_f > r_f + 8.0) & chroma_mask).mean() * 100.0))

        # Edge ink density: strong local luminance drop resting in dark ink (< 72)
        gray = arr.astype(np.float32) @ np.array([0.299, 0.587, 0.114], np.float32)
        gx = np.abs(gray[:, 1:] - gray[:, :-1])
        gy = np.abs(gray[1:, :] - gray[:-1, :])
        grad = np.zeros_like(gray)
        grad[:, 1:] = np.maximum(grad[:, 1:], gx)
        grad[1:, :] = np.maximum(grad[1:, :], gy)
        ink = (grad > 28.0) & (gray < 78.0)
        ink_pcts.append(float(ink.mean() * 100.0))

    return {
        "L_mean": round(float(np.mean(l_means)), 1),
        "L_p5": round(float(np.mean(l_p5s)), 1),
        "L_p95": round(float(np.mean(l_p95s)), 1),
        "shadow_pct": round(float(np.mean(shad_pcts)), 1),
        "blowout_pct": round(float(np.mean(blow_pcts)), 2),
        "sat_pct": round(float(np.mean(sat_means)), 1),
        "warm_pct": round(float(np.mean(warm_pcts)), 1),
        "cool_pct": round(float(np.mean(cool_pcts)), 1),
        "ink_pct": round(float(np.mean(ink_pcts)), 2),
    }


def decode_video_frames(path: str, ff: str, w: int, h: int, target_fps: int = 30) -> np.ndarray:
    vf = f"fps={target_fps},scale={w}:{h}"
    cmd = [ff, "-v", "error", "-xerror", "-i", path, "-vf", vf, "-pix_fmt", "rgb24", "-f", "rawvideo", "-"]
    p = subprocess.run(cmd, capture_output=True)
    if p.returncode != 0 or not p.stdout:
        raise RuntimeError(f"ffmpeg decode failed: {p.stderr.decode(errors='replace')[-300:]}")
    return np.frombuffer(p.stdout, np.uint8).reshape(-1, h, w, 3)


def profile_per_second_motion(gray: np.ndarray, analysis_fps: float = 30.0, dead_limit: float = 3.0) -> dict:
    """Measure per-second 1-frame grayscale motion density & dead holds (caption band excluded)."""
    n, h, _ = gray.shape
    if n < 2:
        return {"motion_median_1s": 0.0, "flat_secs_pct": 0.0, "max_dead_run_s": 0, "flat_seconds": []}
    cap_y0, cap_y1 = int(h * 0.60), int(h * 0.79)
    mask = np.ones(h, dtype=bool)
    mask[cap_y0:cap_y1] = False
    roi = gray[:, mask, :]
    diffs = np.abs(roi[1:] - roi[:-1]).mean(axis=(1, 2))
    step = max(1, int(round(analysis_fps)))
    n_secs = len(diffs) // step
    buckets = [float(diffs[k * step:(k + 1) * step].mean()) for k in range(n_secs)]
    if n_secs == 0 or (len(diffs) - n_secs * step) >= step // 2:
        buckets.append(float(diffs[n_secs * step:].mean()))
    secs = np.array(buckets)

    flat = secs < dead_limit
    best = cur = 0
    for is_flat in flat:
        cur = cur + 1 if is_flat else 0
        best = max(best, cur)
    return {
        "motion_median_1s": round(float(np.median(secs)), 2),
        "flat_secs_pct": round(float(flat.mean() * 100.0), 1),
        "max_dead_run_s": int(best),
        "flat_seconds": [int(k) for k, f in enumerate(flat) if f],
    }


def check_flicker_and_pacing(rgb_30fps: np.ndarray, video_path: str, ff: str, analysis_fps: float = 30.0) -> dict:
    n = len(rgb_30fps)
    dur = n / analysis_fps
    gray = rgb_30fps.astype(np.float32) @ np.array([0.299, 0.587, 0.114], np.float32)

    # 1. Flicker 4x3 tiles & tab-stride verdict (inkbeat flicker.py)
    h, w = gray.shape[1], gray.shape[2]
    bh, bw = h // 3, w // 4
    tiles = gray[:, : bh * 3, : bw * 4].reshape(n, 3, bh, 4, bw).mean(axis=(2, 4)).reshape(n, 12)
    a, b, c = tiles[:-2], tiles[1:-1], tiles[2:]
    spike = np.minimum(np.abs(b - a), np.abs(b - c))
    cons = np.abs(a - c)
    bad = np.where(((spike > 4.5) & (cons < spike * 0.35)).any(axis=1))[0] + 1
    stride_hit = None
    for k in range(2, 17):
        cnt = np.bincount(bad % k, minlength=k)
        r = int(cnt.argmax())
        fcount = (n - r + k - 1) // k
        if cnt[r] >= 5 and cnt[r] >= 0.25 * (fcount ** 0.5) * 4 and cnt[r] > 2.5 * (cnt.sum() - cnt[r]) / max(1, k - 1):
            if stride_hit is None or cnt[r] > stride_hit[2]:
                stride_hit = [k, r, int(cnt[r])]

    # 2. Pacing metrics (change10 @ 30fps equiv)
    sub = gray[:, ::4, ::4]
    beat_k = 10
    d = np.zeros(n)
    if n > beat_k:
        d[beat_k:] = np.abs(sub[beat_k:] - sub[:-beat_k]).mean((1, 2))
    ds = np.convolve(d, np.ones(5) / 5.0, "same")
    peaks = [i for i in range(1, n - 1) if ds[i] >= ds[i - 1] and ds[i] > ds[i + 1] and ds[i] > 20.0]
    sel = []
    for p_idx in sorted(peaks, key=lambda i: -ds[i]):
        if all(abs(p_idx - q) >= 12 for q in sel):
            sel.append(p_idx)

    # 3. Hard cuts via ffmpeg scene score
    sc_proc = subprocess.run([ff, "-hide_banner", "-xerror", "-i", video_path, "-an", "-vf", "select='gte(scene,0.32)',metadata=print", "-f", "null", "-"], capture_output=True, text=True)
    sc_proc.check_returncode()
    hard_cuts = len(re.findall(r"lavfi\.scene_score=", sc_proc.stderr))

    hook_end = min(n, int(analysis_fps * 1.8))
    hook_motion = float(ds[beat_k:hook_end].mean()) if hook_end > beat_k else float(ds[1:hook_end].mean() if hook_end > 1 else 0.0)
    early_end = min(n, max(2, int(analysis_fps * 0.5)))
    hook_early_0_5s = float(np.abs(sub[1:early_end] - sub[:early_end - 1]).mean()) if early_end > 1 else 0.0

    mot_1s = profile_per_second_motion(gray, analysis_fps=analysis_fps)

    return {
        "duration_s": round(dur, 2),
        "flicker_spikes": int(len(bad)),
        "flicker_stride": stride_hit,
        "hook_early_0_5s": round(hook_early_0_5s, 2),
        "hook_motion_0_2s": round(hook_motion, 1),
        "beats_per_min": round(len(sel) / max(dur, 0.1) * 60.0, 1),
        "still_pct": round(float((ds[beat_k:] < 8.0).mean() * 100.0) if n > beat_k else 0.0, 1),
        "fast_seconds": [i for i in range(int(np.ceil(dur)))
                         if (ds[max(beat_k, i*30):(i+1)*30] > 35).sum() > 15],
        "fast_pct": round(float((ds[beat_k:] > 35.0).mean() * 100.0) if n > beat_k else 0.0, 1),
        "hard_cuts": hard_cuts,
        **mot_1s,
    }


def measure_audio_loudness(video_path: str, ff: str) -> dict:
    """Measure ITU-R BS.1770 integrated loudness (LUFS) & True Peak (dBTP) on final MP4."""
    r = subprocess.run(
        [ff, "-hide_banner", "-nostats", "-xerror", "-i", video_path, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    if r.returncode:
        return {}
    out = {}
    tail = "\n".join(r.stderr.splitlines()[-15:])
    m_i = re.search(r"I:\s+([-\d.]+)\s+LUFS", tail)
    m_lra = re.search(r"LRA:\s+([-\d.]+)\s+LU", tail)
    m_tp = re.search(r"Peak:\s+([-\d.]+)\s+dBFS", tail)
    if m_i:
        out["audio_lufs"] = float(m_i.group(1))
    if m_lra:
        out["audio_lra"] = float(m_lra.group(1))
    if m_tp:
        out["audio_true_peak_db"] = float(m_tp.group(1))
    return out


def cmd_preflight(args) -> int:
    issues = []
    warnings = []

    if os.path.exists(args.story):
        src = open(args.story, encoding="utf-8-sig").read()
        if "Math.random" in src or "Date.now" in src or "performance.now" in src:
            issues.append("FAIL [Determinism]: story.js contains Math.random/Date.now/performance.now (causes flicker!). Use P.rng/seeded deterministic math.")
        m_fps = re.search(r"export\s+const\s+FPS\s*=\s*(\d+)", src)
        if not m_fps or int(m_fps.group(1)) < 60:
            warnings.append("WARN [FPS]: story.js FPS is < 60 (GarryDox v5 targets 60fps smooth motion).")
        if "placeOnSurface" not in src and "groundY" not in src and "DECK" not in src:
            warnings.append("WARN [Physics]: story.js does not reference placeOnSurface/groundY — run validate_scene.mjs to verify grounding.")
    else:
        warnings.append(f"WARN: {args.story} not found; skipping story.js checks.")

    if os.path.exists(args.manifest):
        man = json.load(open(args.manifest, encoding="utf-8-sig"))
        dur = man.get("duration_s", 0)
        if dur > 50:
            warnings.append(f"WARN [Duration Bloat]: {dur:.1f}s far exceeds 30-40s target (pace detailed scripts 1.3x-1.5x before timing.py to fit 30-40s!).")
        elif dur > 42:
            warnings.append(f"WARN [Duration]: {dur:.1f}s exceeds 30-40s target (hard cap 42s; pace 1.3x-1.5x if story needs extra detail).")
        pace_warns = [s["id"] for s in man.get("shots", []) if s.get("pace_warning")]
        if pace_warns:
            warnings.append(f"WARN [Pacing]: Shots > 2.8s without visual split: {', '.join(pace_warns)}")
    else:
        warnings.append(f"WARN: {args.manifest} not found; skipping manifest checks.")

    if os.path.exists(args.captions):
        ass = open(args.captions, encoding="utf-8-sig").read()
        for line in ass.splitlines():
            if line.startswith("Style: Default,"):
                parts = line.split(",")
                if len(parts) > 21:
                    fsize, mv = int(parts[2]), int(parts[21])
                    if mv < 460:
                        issues.append(f"FAIL [Caption Band]: MarginV={mv} sits too LOW and collides with YouTube Shorts bottom UI (need 460..720).")
                    elif mv > 720:
                        issues.append(f"FAIL [Caption Band]: MarginV={mv} sits too HIGH and risks overlapping actor mouths/faces (need 460..720).")
                    if fsize < 84:
                        warnings.append(f"WARN [Caption Size]: Font size {fsize} < 90px recommended at 1080x1920.")

    print("=== GarryDox v5.2 PRE-FLIGHT GATE ===")
    for i in issues:
        print(" ", i)
    for w in warnings:
        print(" ", w)
    if not issues and not warnings:
        print("  PASS: All static logic, determinism, FPS, and caption gates passed (0 issues).")
    return 1 if issues else 0


# Limits are inclusive. The CLI and JSON use the same evaluated checks.
MOTION = {
    "hook_early_0_5s": (2, None), "hook_motion_0_2s": (16, None),
    "still_pct": (0, 28), "fast_pct": (0, 38),
    "motion_median_1s": (5.5, None), "flat_secs_pct": (0, 20),
    "max_dead_run_s": (0, 3),
}
AUDIO = {"audio_lufs": (-16, -13), "audio_true_peak_db": (None, -1)}


def failures(report, limits):
    bad = []
    for key, (low, high) in limits.items():
        value = report.get(key)
        if (not isinstance(value, (int, float)) or not np.isfinite(value)
                or (low is not None and value < low)
                or (high is not None and value > high)):
            bad.append(key)
    return bad


def evaluate(report, mood_limits, mode="final"):
    lo, hi, dark, light = mood_limits
    style = {"L_mean": (lo, hi), "shadow_pct": (dark, light),
             "ink_pct": (2.2, None), "warm_pct": (8, None), "cool_pct": (8, None)}
    gates = {}
    if mode != "stills":
        gates.update(MOTION)
        style.update(beats_per_min=(45, 62), hard_cuts=(0, 2))
    if mode == "final":
        gates.update(AUDIO)
    blocked = failures(report, gates)
    if mode != "stills" and report.get("flicker_stride", True):
        blocked.append("flicker_stride")
    warnings = failures(report, style)
    if not report.get("blowout_pct", 100) < 5:
        warnings.append("blowout_pct")
    code = (3 if "flicker_stride" in blocked else
            4 if any(k in MOTION for k in blocked) else 5 if blocked else 0)
    report.update(mode=mode, failures=blocked, warnings=warnings, exit_code=code,
                  status="FAIL" if blocked else "PREVIEW" if mode != "final" else "PASS",
                  gates=gates, advisory=style)
    return code


def cmd_measure(args) -> int:
    ff = args.ffmpeg
    report = {"input": args.input}
    if args.json:
        if os.path.realpath(args.json) == os.path.realpath(args.input):
            raise ValueError("Report and input paths must differ")
        os.makedirs(os.path.dirname(args.json) or ".", exist_ok=True)
        # Never leave a prior PASS behind if a new decode fails.
        with open(args.json, "w", encoding="utf-8") as f:
            json.dump(dict(report, status="FAIL", failures=["measurement_incomplete"], exit_code=1), f)
    visual_samples = []

    if os.path.isdir(args.input):
        imgs = sorted(glob.glob(os.path.join(args.input, "*.jpg")) + glob.glob(os.path.join(args.input, "*.png")))
        if not imgs:
            print(f"No images found in {args.input}", file=sys.stderr)
            return 1
        step = max(1, len(imgs) // 24)
        for p in imgs[::step][:24]:
            im = Image.open(p).convert("RGB").resize((270, 480))
            visual_samples.append(np.array(im))
        report["frames_sampled"] = len(visual_samples)
    else:
        if not os.path.exists(args.input):
            print(f"Missing input: {args.input}", file=sys.stderr)
            return 1
        rgb_30 = decode_video_frames(args.input, ff, 180, 320, target_fps=30)
        report.update(check_flicker_and_pacing(rgb_30, args.input, ff, analysis_fps=30.0))
        report.update(measure_audio_loudness(args.input, ff))
        step = max(1, len(rgb_30) // 24)
        visual_samples = [rgb_30[i] for i in range(0, len(rgb_30), step)[:24]]

    report.update(measure_visual_frames(visual_samples))

    # Scene-dependent lighting envelope (do NOT penalize dark storm/night shots against daylight L*)
    mood = getattr(args, "mood", "auto")
    mood_ranges = {
        "bright": (40.0, 64.0, 12.0, 48.0),
        "interior": (32.0, 58.0, 18.0, 58.0),
        "storm": (20.0, 48.0, 28.0, 76.0),
        "night": (12.0, 40.0, 42.0, 88.0),
        "auto": (34.0, 64.0, 14.0, 56.0),
    }
    mode = "stills" if os.path.isdir(args.input) else "preview" if args.visual_only else "final"
    code = evaluate(report, mood_ranges[mood], mode)
    print(f"QA {mode} ({mood}) {args.input}")
    for category in ("gates", "advisory"):
        for key, (lo, hi) in report[category].items():
            state = "FAIL" if key in report["failures"] else "WARN" if key in report["warnings"] else "OK"
            print(f"{state:4} {key:24} {report.get(key, 'missing')} [{lo}, {hi}]")
    print("blowout_pct (<5)", report["blowout_pct"], "flicker_stride", report.get("flicker_stride"))
    print(report["status"], "blocking", report["failures"], "advisory", report["warnings"])

    if args.json:
        os.makedirs(os.path.dirname(args.json) or ".", exist_ok=True)
        with open(args.json, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)

    return code


def main() -> int:
    ap = argparse.ArgumentParser(description="GarryDox v5.0 Preflight & Measured QA Gates")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_pre = sub.add_parser("preflight")
    p_pre.add_argument("--story", default="web/story.js")
    p_pre.add_argument("--manifest", default="work/scene_manifest.json")
    p_pre.add_argument("--captions", default="work/captions.ass")

    p_mea = sub.add_parser("measure")
    p_mea.add_argument("--input", required=True)
    p_mea.add_argument("--fps", type=int, default=30, help="Source FPS hint only. Analysis always uses 30 fps.")
    p_mea.add_argument("--mood", choices=["auto", "bright", "interior", "storm", "night"], default="auto")
    p_mea.add_argument("--ffmpeg", default="ffmpeg")
    p_mea.add_argument("--json", default=None)
    p_mea.add_argument("--strict-motion", action="store_true", help="Compatibility option. Motion gates are always enforced.")
    p_mea.add_argument("--visual-only", action="store_true", help="Silent preview only. Cannot produce a final PASS.")

    args = ap.parse_args()
    if args.cmd == "preflight":
        return cmd_preflight(args)
    return cmd_measure(args)


if __name__ == "__main__":
    sys.exit(main())
