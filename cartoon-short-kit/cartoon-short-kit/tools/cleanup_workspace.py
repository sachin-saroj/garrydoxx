#!/usr/bin/env python3
"""
GarryDox Conservative Workspace Audit, Deduplication & Safe Cleanup Utility.

Protects active productions, original references, published/scheduled final MP4s,
source code, licenses, and persistent memory. Defaults strictly to --dry-run.

Usage:
  python tools/cleanup_workspace.py --storage-report
  python tools/cleanup_workspace.py --dry-run --all-safe --manifest work/cleanup_manifest.json
  python tools/cleanup_workspace.py --execute --checkpoint --all-safe --manifest work/cleanup_manifest.json
"""
from __future__ import annotations

import argparse
import ctypes
from ctypes import wintypes
import datetime as dt
import hashlib
import json
import os
import re
import shutil
import subprocess
import zipfile
from collections import defaultdict
from pathlib import Path
from typing import Any

ACTIVE_RENDER_PROCESSES = ("blender.exe", "ffmpeg.exe")
LOCKED_KEEP_DIRS = {"memory", "secrets", "final-shots", "Ricks Clips_s Reference", "_checkpoints", "_archive"}
INTERMEDIATE_WAV_NAMES = {"mix_raw.wav", "music.wav", "music_pro.wav", "sfx.wav"}
SOURCE_EXTS_FOR_CHECKPOINT = {".py", ".js", ".mjs", ".ts", ".ps1", ".sh", ".md", ".json", ".ass", ".txt", ".html", ".css"}


def find_workspace_root(start: Path | None = None) -> Path:
    """Resolve the GarryDox root workspace containing shorts/ and cartoon-short-kit/."""
    cur = (start or Path(__file__).resolve()).resolve()
    for p in [cur] + list(cur.parents):
        if (p / "shorts").is_dir() and (p / "cartoon-short-kit").is_dir():
            return p
    raise RuntimeError(f"Could not locate GarryDox workspace root from {cur}")


def sha256_file(path: Path) -> str:
    """Compute SHA-256 hex digest streaming 1 MiB chunks."""
    h = hashlib.sha256()
    with path.open("rb") as f:
        while True:
            chunk = f.read(1048576)
            if not chunk:
                break
            h.update(chunk)
    return h.hexdigest()


def is_cloud_only_win(path: Path) -> bool:
    """Return True if a Windows OneDrive placeholder has OFFLINE/RECALL flags set."""
    if os.name != "nt":
        return False
    attrs = ctypes.windll.kernel32.GetFileAttributesW(str(path))
    if attrs == 0xFFFFFFFF:
        return False
    return bool(attrs & (0x1000 | 0x40000 | 0x400000))


def detect_active_render_processes() -> list[dict[str, Any]]:
    """Inspect running OS processes for active Blender, FFmpeg, or Three.js render.mjs jobs."""
    found: list[dict[str, Any]] = []
    if os.name == "nt":
        cmd = [
            "powershell", "-NoProfile", "-Command",
            "Get-CimInstance Win32_Process | Where-Object { $_.Name -match 'blender|ffmpeg|node|python' } | Select-Object Name,ProcessId,CommandLine | ConvertTo-Json -Compress"
        ]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode == 0 and r.stdout.strip():
            try:
                raw = json.loads(r.stdout)
                items = raw if isinstance(raw, list) else [raw]
                for it in items:
                    name = (it.get("Name") or "").lower()
                    cl = it.get("CommandLine") or ""
                    if name in ACTIVE_RENDER_PROCESSES or ("render.mjs" in cl) or ("build_" in cl and "blender" in cl.lower()):
                        found.append({"name": name, "pid": it.get("ProcessId"), "cmd": cl[:240]})
            except json.JSONDecodeError:
                pass
    return found


def detect_active_short_slugs(root: Path) -> set[str]:
    """Identify in-progress shorts from ACTIVE_STATE.md, PRODUCTION_LOG.json, and active processes."""
    active: set[str] = set()
    state_p = root / "memory" / "ACTIVE_STATE.md"
    if state_p.exists():
        txt = state_p.read_text(encoding="utf-8", errors="ignore").lower()
        shorts_dir = root / "shorts"
        if shorts_dir.is_dir():
            for sd in shorts_dir.iterdir():
                if sd.is_dir() and sd.name.lower() in txt:
                    active.add(sd.name)
    log_p = root / "memory" / "PRODUCTION_LOG.json"
    if log_p.exists():
        try:
            data = json.loads(log_p.read_text(encoding="utf-8"))
            for v in data.get("videos", []):
                if v.get("status") in {"in_progress", "rendering", "rendered_ready", "draft"}:
                    if v.get("slug"):
                        active.add(v["slug"])
        except Exception:
            pass
    for proc in detect_active_render_processes():
        cmd = proc.get("cmd", "").lower()
        for sd in (root / "shorts").iterdir():
            if sd.is_dir() and sd.name.lower() in cmd:
                active.add(sd.name)
    return active


def verify_mp4_streams(mp4_path: Path) -> bool:
    """Confirm an MP4 has valid playable video + audio streams using ffprobe."""
    if not mp4_path.is_file() or mp4_path.stat().st_size < 10_000:
        return False
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type", "-of", "json", str(mp4_path)],
        capture_output=True, text=True,
    )
    if r.returncode != 0 or not r.stdout.strip():
        return False
    try:
        info = json.loads(r.stdout)
        dur = float(info.get("format", {}).get("duration", 0) or 0)
        types = {s.get("codec_type") for s in info.get("streams", [])}
        return dur > 1.0 and {"video", "audio"}.issubset(types)
    except Exception:
        return False


def build_short_mp4_map(root: Path) -> dict[str, list[Path]]:
    """Map short slugs to verified final MP4s in final-shots/ and shorts/<slug>/out/."""
    out: dict[str, list[Path]] = defaultdict(list)
    log_p = root / "memory" / "PRODUCTION_LOG.json"
    if log_p.exists():
        try:
            data = json.loads(log_p.read_text(encoding="utf-8"))
            for v in data.get("videos", []):
                slug = v.get("slug")
                f_rel = v.get("file")
                if slug and f_rel:
                    cand = root / f_rel
                    if cand.is_file():
                        out[slug].append(cand)
        except Exception:
            pass
    shorts_dir = root / "shorts"
    if shorts_dir.is_dir():
        for sd in shorts_dir.iterdir():
            out_dir = sd / "out"
            if out_dir.is_dir():
                for m in out_dir.glob("*.mp4"):
                    out[sd.name].append(m)
    return out


def compute_storage_summary(root: Path) -> dict[str, Any]:
    """Compute file count, logical/cloud breakdown, top dirs, and extension stats."""
    total_files = 0
    total_bytes = 0
    cloud_files = 0
    d1: dict[str, list[int]] = defaultdict(lambda: [0, 0])
    exts: dict[str, list[int]] = defaultdict(lambda: [0, 0])

    for dirpath, _, filenames in os.walk(root):
        rel_dir = os.path.relpath(dirpath, root)
        top = "(root)" if rel_dir == "." else rel_dir.split(os.sep)[0]
        for fn in filenames:
            fp = Path(dirpath) / fn
            try:
                sz = fp.stat().st_size
            except OSError:
                continue
            total_files += 1
            total_bytes += sz
            d1[top][0] += 1
            d1[top][1] += sz
            ext = fp.suffix.lower() or "(none)"
            exts[ext][0] += 1
            exts[ext][1] += sz
            if is_cloud_only_win(fp):
                cloud_files += 1

    return {
        "root": str(root),
        "total_files": total_files,
        "total_bytes": total_bytes,
        "cloud_only_files": cloud_files,
        "top_dirs": [
            {"name": k, "files": v[0], "bytes": v[1]}
            for k, v in sorted(d1.items(), key=lambda kv: kv[1][1], reverse=True)
        ],
        "top_extensions": [
            {"ext": k, "files": v[0], "bytes": v[1]}
            for k, v in sorted(exts.items(), key=lambda kv: kv[1][1], reverse=True)[:15]
        ],
    }


def _add_candidate(candidates: list[dict[str, Any]], seen: set[Path], path: Path, root: Path, category: str, group: str, reason: str):
    rp = path.resolve()
    if rp in seen or not rp.is_file():
        return
    if not rp.is_relative_to(root.resolve()):
        return
    seen.add(rp)
    candidates.append({
        "rel_path": str(rp.relative_to(root.resolve())),
        "bytes": rp.stat().st_size,
        "category": category,
        "group": group,
        "reason": reason,
    })


def collect_cleanup_manifest(
    root: Path,
    include_frames: bool = True,
    include_duplicates: bool = True,
    include_caches: bool = True,
    include_benchmarks: bool = True,
) -> dict[str, Any]:
    """Classify safe cleanup candidates without modifying any files."""
    root = root.resolve()
    kit_root = root / "cartoon-short-kit" / "cartoon-short-kit"
    active_procs = detect_active_render_processes()
    active_slugs = detect_active_short_slugs(root)
    mp4_map = build_short_mp4_map(root)

    candidates: list[dict[str, Any]] = []
    seen: set[Path] = set()
    protected: list[dict[str, str]] = []

    # Cache verified MP4 status by path
    verified_cache: dict[Path, bool] = {}
    def is_mp4_ok(p: Path) -> bool:
        if p not in verified_cache:
            verified_cache[p] = verify_mp4_streams(p)
        return verified_cache[p]

    # 1. Frames & regenerable render artifacts inside shorts/
    shorts_dir = root / "shorts"
    if include_frames and shorts_dir.is_dir():
        for sd in sorted(shorts_dir.iterdir()):
            if not sd.is_dir():
                continue
            slug = sd.name
            is_bench = (slug == "eval-8s-benchmark")
            is_active = (slug in active_slugs)

            if is_bench:
                if include_benchmarks:
                    outs = [m for m in mp4_map.get(slug, []) if is_mp4_ok(m)]
                    if outs:
                        for fsub in ("frames_a", "frames_b", "frames_b_ref", "stills_a"):
                            fp = sd / fsub
                            if fp.is_dir():
                                for f in fp.rglob("*"):
                                    if f.is_file():
                                        _add_candidate(candidates, seen, f, root, "SAFE_TO_DELETE", "benchmark_frames", f"Benchmark {fsub}/ already encoded to verified MP4 and reproducible from source")
                        wdir = sd / "work"
                        if wdir.is_dir():
                            for f in wdir.rglob("*"):
                                if f.is_file() and f.suffix.lower() in {".png", ".jpg", ".jpeg"}:
                                    _add_candidate(candidates, seen, f, root, "SAFE_TO_DELETE", "benchmark_temp_imgs", "Benchmark inspection sheet/render PNG reproducible from blend/Three.js")
                continue

            # For active productions with approved Blender frames_blender/, PROTECT frames_blender/!
            # Only remove superseded Three.js rejected frames/ if frames_blender/ exists cleanly.
            has_blender_frames = (sd / "frames_blender").is_dir()
            if has_blender_frames and is_active:
                protected.append({"path": f"shorts/{slug}/frames_blender", "reason": "Active/in-progress Blender production frames protected by Section 1 & 4"})
                old_three_frames = sd / "frames"
                if old_three_frames.is_dir():
                    for f in old_three_frames.rglob("*"):
                        if f.is_file():
                            _add_candidate(candidates, seen, f, root, "SAFE_TO_DELETE", "superseded_frames", f"Superseded Three.js frame sequence replaced by Blender build in shorts/{slug}/blender/")
                chk_dir = sd / "work" / "final_mp4_chk"
                if chk_dir.is_dir():
                    for f in chk_dir.rglob("*"):
                        if f.is_file():
                            _add_candidate(candidates, seen, f, root, "SAFE_TO_DELETE", "temp_debug_captures", "Temporary FFmpeg extracted QA frames")
                for fn in ("e1.wav", "e2.wav", "edge_1.mp3", "edge_2.mp3"):
                    tp = sd / "work" / fn
                    if tp.is_file() and (sd / "voice.mp3").is_file():
                        _add_candidate(candidates, seen, tp, root, "SAFE_TO_DELETE", "temp_tts_chunks", "Temporary TTS segment merged into voice.mp3")
                continue

            # Completed shorts: require playable verified MP4 + retained source script/audio
            verified_outs = [m for m in mp4_map.get(slug, []) if is_mp4_ok(m)]
            has_vo = (sd / "voice.mp3").is_file() or (sd / "voiceover.mp3").is_file()
            if (not is_active) and verified_outs and has_vo:
                for fsub in ("frames", "frames_blender", "stills"):
                    fp = sd / fsub
                    if fp.is_dir():
                        for f in fp.rglob("*"):
                            if f.is_file():
                                _add_candidate(candidates, seen, f, root, "SAFE_TO_DELETE", "completed_short_frames", f"Verified playable MP4 exists ({verified_outs[0].name}) and reproducible source retained")
            elif is_active:
                protected.append({"path": f"shorts/{slug}", "reason": "Active short protected"})

    # 2. Exact SHA-256 duplicates against canonical masters
    if include_duplicates:
        canonical_hashes: dict[str, Path] = {}
        # Register canonical priority masters: final-shots -> channel/GarryDox -> kit assets/vendor -> short voice.mp3
        master_sources: list[Path] = []
        for sub in ("final-shots", "channel/GarryDox"):
            p = root / sub
            if p.is_dir():
                master_sources.extend(sorted(f for f in p.rglob("*") if f.is_file()))
        if kit_root.is_dir():
            for sub in ("assets", "vendor"):
                p = kit_root / sub
                if p.is_dir():
                    master_sources.extend(sorted(f for f in p.rglob("*") if f.is_file()))
        if shorts_dir.is_dir():
            for sd in sorted(shorts_dir.iterdir()):
                for vn in ("voice.mp3", "voiceover.mp3"):
                    vp = sd / vn
                    if vp.is_file():
                        master_sources.append(vp)

        size_to_masters: dict[int, list[Path]] = defaultdict(list)
        for m in master_sources:
            try:
                sz = m.stat().st_size
                if sz >= 1024 and not is_cloud_only_win(m):
                    size_to_masters[sz].append(m)
            except OSError:
                continue

        # Precompute hashes lazily only when a candidate matches a master's size
        master_hash_cache: dict[Path, str] = {}
        def get_mhash(m: Path) -> str:
            if m not in master_hash_cache:
                master_hash_cache[m] = sha256_file(m)
            return master_hash_cache[m]

        for dirpath, dirnames, filenames in os.walk(root):
            # Never touch node_modules, _checkpoints, _archive, final-shots, GarryDox, Reference, or kit master
            dirnames[:] = [d for d in dirnames if d not in {"node_modules", "_checkpoints", "_archive"}]
            dp = Path(dirpath).resolve()
            if dp.is_relative_to((root / "final-shots").resolve()) or dp.is_relative_to((root / "channel" / "GarryDox").resolve()):
                continue
            if dp.is_relative_to((root / "Ricks Clips_s Reference").resolve()):
                continue
            if kit_root.is_dir() and dp.is_relative_to(kit_root.resolve()):
                continue

            for fn in filenames:
                fp = dp / fn
                if fn in {"LICENSES.md", "catalog.json"} or fp in seen:
                    continue
                try:
                    sz = fp.stat().st_size
                except OSError:
                    continue
                if sz < 1024 or sz not in size_to_masters or is_cloud_only_win(fp):
                    continue
                fh = sha256_file(fp)
                matched_master = None
                for m in size_to_masters[sz]:
                    if m.resolve() == fp.resolve():
                        matched_master = None
                        break
                    if get_mhash(m) == fh:
                        matched_master = m
                        break
                if matched_master is not None:
                    rel_m = matched_master.relative_to(root)
                    grp = "duplicate_mp4_exports" if fp.suffix.lower() == ".mp4" else ("duplicate_kit_assets" if "cartoon-short-kit" in str(rel_m) else "duplicate_media")
                    _add_candidate(candidates, seen, fp, root, "SAFE_TO_DELETE", grp, f"Exact SHA-256 duplicate of canonical {rel_m}")

        # Also clean copied web/assets/models, web/assets/textures & assets/models in completed shorts/benchmarks
        # only when their SHA-256 already matched canonical kit assets above (covered automatically!)
        # Note: leave assets/catalog.json & assets/LICENSES.md untouched, and protect kit assets/.

    # 3. Caches, Blender .blend1 autosaves, and regenerable intermediate WAV stems
    if include_caches:
        for dp_str, _, filenames in os.walk(root):
            if "node_modules" in dp_str.split(os.sep):
                continue
            dp = Path(dp_str)
            if dp.name in {"__pycache__", ".pytest_cache"}:
                for fn in filenames:
                    _add_candidate(candidates, seen, dp / fn, root, "SAFE_TO_DELETE", "python_cache", f"Regenerable cache inside {dp.name}/")
                continue
            for fn in filenames:
                fp = dp / fn
                if fn.endswith(".blend1"):
                    _add_candidate(candidates, seen, fp, root, "SAFE_TO_DELETE", "blender_autosave", "Blender automatic .blend1 backup beside primary .blend")
                elif fn in INTERMEDIATE_WAV_NAMES:
                    # Only remove intermediate WAVs for completed/inactive shorts with verified final MP4
                    if fp.parent.parent == shorts_dir:
                        slug = fp.parent.name
                        verified_outs = [m for m in mp4_map.get(slug, []) if is_mp4_ok(m)]
                        if slug not in active_slugs and verified_outs:
                            _add_candidate(candidates, seen, fp, root, "SAFE_TO_DELETE", "intermediate_audio", f"Regenerable intermediate stem ({fn}); mix.wav + voiceover + audio.py retained")

    by_group: dict[str, dict[str, Any]] = defaultdict(lambda: {"files": 0, "bytes": 0})
    for c in candidates:
        by_group[c["group"]]["files"] += 1
        by_group[c["group"]]["bytes"] += c["bytes"]

    return {
        "generated_at": dt.datetime.now().isoformat(timespec="seconds"),
        "workspace_root": str(root),
        "active_processes": active_procs,
        "active_protected_slugs": sorted(active_slugs),
        "protected_resources": protected,
        "summary": {
            "candidate_files": len(candidates),
            "estimated_savings_bytes": sum(c["bytes"] for c in candidates),
            "by_group": dict(sorted(by_group.items(), key=lambda kv: kv[1]["bytes"], reverse=True)),
        },
        "candidates": candidates,
    }


def create_source_checkpoint(root: Path) -> Path:
    """Create a ZIP rollback checkpoint of workspace source, scripts, configs, and memory."""
    ckpt_dir = root / "_checkpoints"
    ckpt_dir.mkdir(parents=True, exist_ok=True)
    ts = dt.datetime.now().strftime("%Y%m%d_%H%M%S")
    zip_path = ckpt_dir / f"source_checkpoint_{ts}.zip"
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for dp_str, dirnames, filenames in os.walk(root):
            dirnames[:] = [d for d in dirnames if d not in {"node_modules", "__pycache__", ".pytest_cache", "frames", "frames_blender", "frames_a", "frames_b", "frames_b_ref", "_checkpoints", "secrets"}]
            dp = Path(dp_str)
            for fn in filenames:
                fp = dp / fn
                if fp.suffix.lower() in SOURCE_EXTS_FOR_CHECKPOINT and fp.stat().st_size <= 2_000_000:
                    zf.write(fp, fp.relative_to(root))
    return zip_path


def send_to_recycle_bin(paths: list[Path], root: Path) -> tuple[int, list[str]]:
    """Safely send validated workspace files to the Windows Recycle Bin (FOF_ALLOWUNDO)."""
    root_res = root.resolve()
    safe_strs: list[str] = []
    for p in paths:
        rp = p.resolve()
        if not rp.is_relative_to(root_res):
            raise ValueError(f"Refusing path outside workspace: {rp}")
        if rp.exists():
            safe_strs.append(str(rp))
    if not safe_strs:
        return 0, []

    if os.name != "nt":
        raise RuntimeError("Recycle Bin safe deletion is implemented for Windows hosts; use quarantine on non-Windows.")

    class SHFILEOPSTRUCTW(ctypes.Structure):
        _fields_ = [
            ("hwnd", wintypes.HWND),
            ("wFunc", wintypes.UINT),
            ("pFrom", wintypes.LPCWSTR),
            ("pTo", wintypes.LPCWSTR),
            ("fFlags", ctypes.c_uint16),
            ("fAnyOperationsAborted", wintypes.BOOL),
            ("hNameMappings", ctypes.c_void_p),
            ("lpszProgressTitle", wintypes.LPCWSTR),
        ]

    FO_DELETE = 3
    FOF_SILENT = 0x0004
    FOF_NOCONFIRMATION = 0x0010
    FOF_ALLOWUNDO = 0x0040
    FOF_NOERRORUI = 0x0400

    shell32 = ctypes.WinDLL("shell32", use_last_error=True)
    deleted = 0
    errors: list[str] = []
    # Batch 150 paths at a time so buffer size stays small and responsive
    for i in range(0, len(safe_strs), 150):
        batch = safe_strs[i : i + 150]
        from_buf = "\0".join(batch) + "\0\0"
        op = SHFILEOPSTRUCTW(
            hwnd=None,
            wFunc=FO_DELETE,
            pFrom=from_buf,
            pTo=None,
            fFlags=FOF_ALLOWUNDO | FOF_NOCONFIRMATION | FOF_SILENT | FOF_NOERRORUI,
            fAnyOperationsAborted=False,
            hNameMappings=None,
            lpszProgressTitle=None,
        )
        res = shell32.SHFileOperationW(ctypes.byref(op))
        if res == 0 and not op.fAnyOperationsAborted:
            deleted += len(batch)
        else:
            errors.append(f"Batch {i} returned code={res} aborted={op.fAnyOperationsAborted}")
    return deleted, errors


def prune_empty_dirs(root: Path, skip_names: set[str] | None = None) -> int:
    """Remove empty leaf directories created after file cleanup inside shorts/ and channel/."""
    skip = skip_names or {"memory", "secrets", "final-shots", "Ricks Clips_s Reference", "_checkpoints", "_archive", "node_modules"}
    removed = 0
    for target in (root / "shorts", root / "channel"):
        if not target.is_dir():
            continue
        for dp_str, _, _ in os.walk(target, topdown=False):
            dp = Path(dp_str)
            if dp.name in skip or dp == target:
                continue
            try:
                if not any(dp.iterdir()):
                    dp.rmdir()
                    removed += 1
            except OSError:
                pass
    return removed


def main():
    ap = argparse.ArgumentParser(description="GarryDox Conservative Workspace Audit & Cleanup")
    ap.add_argument("--root", default=None, help="Workspace root override")
    ap.add_argument("--storage-report", action="store_true", help="Print read-only storage inventory report")
    ap.add_argument("--dry-run", action="store_true", help="Dry-run audit only (DEFAULT if --execute is not passed)")
    ap.add_argument("--execute", action="store_true", help="Actually move SAFE_TO_DELETE files to Windows Recycle Bin")
    ap.add_argument("--checkpoint", action="store_true", help="Create ZIP source checkpoint before executing cleanup")
    ap.add_argument("--all-safe", action="store_true", help="Enable frames + duplicates + caches + benchmarks")
    ap.add_argument("--frames", action="store_true", help="Include verified completed/superseded render frames")
    ap.add_argument("--duplicates", action="store_true", help="Include exact SHA-256 duplicates of canonical masters")
    ap.add_argument("--caches", action="store_true", help="Include caches, .blend1 autosaves, intermediate WAVs")
    ap.add_argument("--no-benchmarks", action="store_true", help="Exclude eval-8s-benchmark frames")
    ap.add_argument("--manifest", default=None, help="Path to write JSON cleanup manifest")
    ap.add_argument("--archive-sidenote", action="store_true", help="Move unique legacy channel/SideNote files to _archive/channel-SideNote/")
    args = ap.parse_args()

    root = find_workspace_root(Path(args.root) if args.root else None)

    if args.storage_report:
        rep = compute_storage_summary(root)
        print(f"Workspace: {rep['root']}")
        print(f"Files: {rep['total_files']} | Size: {rep['total_bytes']/1048576:,.2f} MB | Cloud-only: {rep['cloud_only_files']}")
        for d in rep["top_dirs"]:
            print(f"  {d['name']:28s} {d['files']:6d} files  {d['bytes']/1048576:9,.2f} MB")
        if not (args.all_safe or args.frames or args.duplicates or args.caches or args.execute):
            return

    inc_frames = args.all_safe or args.frames or (not (args.duplicates or args.caches))
    inc_dups = args.all_safe or args.duplicates or (not (args.frames or args.caches))
    inc_caches = args.all_safe or args.caches or (not (args.frames or args.duplicates))

    manifest = collect_cleanup_manifest(
        root,
        include_frames=inc_frames,
        include_duplicates=inc_dups,
        include_caches=inc_caches,
        include_benchmarks=not args.no_benchmarks,
    )

    if args.manifest:
        mp = Path(args.manifest)
        mp.parent.mkdir(parents=True, exist_ok=True)
        mp.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    s = manifest["summary"]
    print(f"Mode: {'EXECUTE (Recycle Bin)' if args.execute else 'DRY-RUN (Read-Only)'}")
    print(f"Protected active slugs: {manifest['active_protected_slugs']}")
    print(f"Candidates: {s['candidate_files']} files | Est. recovery: {s['estimated_savings_bytes']/1048576:,.2f} MB")
    for grp, info in s["by_group"].items():
        print(f"  {grp:26s} {info['files']:6d} files  {info['bytes']/1048576:9,.2f} MB")

    if not args.execute:
        return

    if manifest["active_processes"]:
        print("ABORTED: Active render process detected ->", manifest["active_processes"])
        raise SystemExit(2)

    if args.checkpoint:
        zp = create_source_checkpoint(root)
        print(f"Source checkpoint saved -> {zp}")

    target_paths = [root / c["rel_path"] for c in manifest["candidates"]]
    deleted, errors = send_to_recycle_bin(target_paths, root)
    removed_dirs = prune_empty_dirs(root)
    print(f"Sent {deleted} files to Windows Recycle Bin; pruned {removed_dirs} empty dirs.")
    if errors:
        print("Warnings:", errors)

    if args.archive_sidenote:
        sn_src = root / "channel" / "SideNote"
        sn_dst = root / "_archive" / "channel-SideNote"
        if sn_src.is_dir():
            sn_dst.mkdir(parents=True, exist_ok=True)
            moved = 0
            for f in list(sn_src.iterdir()):
                if f.is_file():
                    shutil.move(str(f), str(sn_dst / f.name))
                    moved += 1
            try:
                if not any(sn_src.iterdir()):
                    sn_src.rmdir()
            except OSError:
                pass
            print(f"Archived {moved} unique legacy SideNote files -> {sn_dst}")


if __name__ == "__main__":
    main()
