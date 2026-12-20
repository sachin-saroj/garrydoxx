#!/usr/bin/env python3
"""Preview Visual Hook QA Gate for GarryDox (@GarryDoxx).

Inspects an actual 6-10s rendered preview MP4 (never fakes frames or PASS results):
  - Extracts keyframes at 0.0s, 1.0s, `second_visual_beat_sec`, and 2.5s into
    `js-studio/episodes/<slug>/preview_qa/`
  - Builds a 2x2 `contact_sheet.jpg` when ffmpeg succeeds
  - Writes `PREVIEW_QA_REPORT.md` with the 6-item human visual sign-off checklist

When no preview video exists yet (or ffmpeg/renderer is unavailable), writes
`PREVIEW_QA_REPORT.md` with status `MANUAL_SIGNOFF_REQUIRED` and prints the exact
commands required to render and inspect the preview.

Usage:
  python js-studio/tools/preview_hook_qa.py <slug> [--video <path/to/preview.mp4>]
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

REPO_ROOT = Path(__file__).resolve().parents[2]


def find_preview_video(slug: str, override: str | None) -> Path | None:
    if override:
        p = Path(override)
        return p if p.exists() else None
    candidates: list[Path] = []
    runs_dir = REPO_ROOT / "js-studio" / "runs"
    if runs_dir.exists():
        for pat in (f"{slug}*/**/*.mp4", f"*{slug}*/*.mp4", f"{slug}*.mp4"):
            candidates.extend(sorted(runs_dir.glob(pat)))
    shorts_dir = REPO_ROOT / "shorts" / slug
    if shorts_dir.exists():
        for pat in ("work/*preview*.mp4", "final/*.mp4"):
            candidates.extend(sorted(shorts_dir.glob(pat)))
    for c in candidates:
        if c.is_file() and c.stat().st_size > 0:
            return c
    return None


def extract_frames(video_path: Path, out_dir: Path, timestamps: list[tuple[str, float]]) -> tuple[list[Path], Path | None]:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        return [], None
    out_dir.mkdir(parents=True, exist_ok=True)
    extracted: list[Path] = []
    for label, ts in timestamps:
        dest = out_dir / f"frame_{label}_{ts:.2f}s.jpg"
        proc = subprocess.run(
            [
                ffmpeg, "-y", "-v", "error",
                "-ss", f"{max(0.0, ts):.3f}",
                "-i", str(video_path),
                "-frames:v", "1", "-q:v", "2",
                str(dest),
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        if proc.returncode == 0 and dest.exists():
            extracted.append(dest)
    sheet_path: Path | None = None
    if len(extracted) == 4:
        sheet = out_dir / "contact_sheet.jpg"
        proc = subprocess.run(
            [
                ffmpeg, "-y", "-v", "error",
                "-i", str(extracted[0]), "-i", str(extracted[1]),
                "-i", str(extracted[2]), "-i", str(extracted[3]),
                "-filter_complex",
                "[0:v]scale=540:-1[a];[1:v]scale=540:-1[b];[2:v]scale=540:-1[c];[3:v]scale=540:-1[d];"
                "[a][b]hstack=inputs=2[top];[c][d]hstack=inputs=2[bot];[top][bot]vstack=inputs=2",
                "-q:v", "2", str(sheet),
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        if proc.returncode == 0 and sheet.exists():
            sheet_path = sheet
    return extracted, sheet_path


def write_report(
    *,
    slug: str,
    plan: dict,
    out_dir: Path,
    video_path: Path | None,
    extracted: list[Path],
    sheet_path: Path | None,
    ffmpeg_ok: bool,
) -> Path:
    out_dir.mkdir(parents=True, exist_ok=True)
    beat2 = plan.get("second_visual_beat_sec", 2.0)
    thumb_text = str(plan.get("thumbnail_text", "")).strip()
    thumb_words = len(thumb_text.split()) if thumb_text else 0
    thumb_ok_meta = "Y" if thumb_words <= 2 else "N"

    has_frames = bool(extracted)
    status = "FRAMES_EXTRACTED_PENDING_HUMAN_SIGNOFF" if has_frames else "MANUAL_SIGNOFF_REQUIRED"

    exact_cmds = [
        f"python js-studio/studio.py check",
        f"python js-studio/studio.py new --episode {slug}",
        f"# Author js-studio/episodes/{slug}/market.js and film.js (matching plan.json Frame 0 spec)",
        f"python js-studio/studio.py preview --episode {slug} --audio js-studio/episodes/{slug}/assets/preview_7_5s.m4a --out js-studio/runs/{slug}-preview-01",
        f"python js-studio/tools/preview_hook_qa.py {slug} --video js-studio/runs/{slug}-preview-01/preview.mp4",
    ]

    lines = [
        f"# Preview Visual QA Report — `{slug}`",
        "",
        f"- **Status:** `{status}`",
        f"- **Title:** {plan.get('title', '<missing>')}",
        f"- **Preview Video Found:** `{video_path.as_posix()}`" if video_path else "- **Preview Video Found:** `NONE` *(not yet rendered)*",
        f"- **FFmpeg Available:** `{'YES' if ffmpeg_ok else 'NO'}`",
        f"- **Planned Second Visual Beat:** `{beat2}s` — {plan.get('second_visual_beat_desc', '<unspecified>')}",
        f"- **Contact Sheet:** `{sheet_path.name}`" if sheet_path else "- **Contact Sheet:** `NOT_GENERATED`",
        "",
        "## Extracted Keyframes",
    ]
    if extracted:
        for f in extracted:
            lines.append(f"- `{f.name}`")
    else:
        lines.append("- *(None extracted — render a 6–10s preview first; never fabricate QA results.)*")

    lines += [
        "",
        "## Visual Hook Sign-Off Checklist (Final Render Blocked Until All `Y` + Human Sign-Off)",
        "",
        "| Check | Status (Y/N) | Notes |",
        "| :--- | :---: | :--- |",
        f"| Frame 0 shows concrete hero object (`{plan.get('concrete_subject_name', '')}`) | {'PENDING' if has_frames else 'MANUAL'} | Planned: `{plan.get('frame0_visual', '')}` |",
        "| Frame 0 mid-action (no establishing shot / empty set / text card / slow push) | " + ("PENDING" if has_frames else "MANUAL") + " | Verify actual frame 0 |",
        "| Camera moving at Frame 0 (motivated pan/zoom/push, zero random shake) | " + ("PENDING" if has_frames else "MANUAL") + " | Compare `0.0s` vs `1.0s` |",
        f"| Second visual beat `<= 2.5s` | {'PENDING' if has_frames else 'MANUAL'} | Planned timestamp: `{beat2}s` |",
        "| Audio + Frame 0 visual + opening caption promise same event | " + ("PENDING" if has_frames else "MANUAL") + " | Inspect at `1x` + muted |",
        f"| Thumbnail text `<= 2` words (story-frame, no poster `₹` text) | `{thumb_ok_meta}` *(metadata)* | Text: `{thumb_text}` (`{thumb_words}` words) — still confirm visually at `120px` |",
        "",
        "## Human Sign-Off",
        "- **Reviewer:** `<pending>`",
        "- **Approved (`true`/`false`):** `false`",
        "- **Sign-Off Date:** `<pending>`",
        "",
        "## Exact Commands to Produce / Re-Run Preview QA",
        "```powershell",
        *exact_cmds,
        "```",
        "",
    ]
    report_path = out_dir / "PREVIEW_QA_REPORT.md"
    report_path.write_text("\n".join(lines), encoding="utf-8")
    return report_path


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Extract 0–2.5s preview keyframes and generate PREVIEW_QA_REPORT.md")
    parser.add_argument("slug", help="Episode slug under js-studio/episodes/<slug>")
    parser.add_argument("--video", help="Optional explicit path to rendered 6-10s preview MP4")
    args = parser.parse_args(argv)

    import re
    if not re.fullmatch('[a-z0-9][a-z0-9-]{1,55}',args.slug): return 1
    ep_dir = REPO_ROOT / "js-studio" / "episodes" / args.slug
    plan_path = ep_dir / "plan.json"
    if not plan_path.exists():
        print(f"[BLOCKED] Missing episode plan: {plan_path}")
        return 1

    plan = json.loads(plan_path.read_text(encoding="utf-8-sig"))
    out_dir = ep_dir / "preview_qa"
    video_path = Path(args.video).resolve() if args.video else None
    if video_path:
        manifest=json.loads((video_path.parent/'run.json').read_text(encoding='utf8'))
        import hashlib
        if not (video_path.name=='preview.mp4' and manifest.get('mode')=='preview'
                and manifest.get('slug')==args.slug and manifest.get('frames')==225
                and manifest.get('movie_sha256')==hashlib.sha256(video_path.read_bytes()).hexdigest()):
            raise SystemExit('Wrong preview or changed video')
    ffmpeg_ok = shutil.which("ffmpeg") is not None

    extracted: list[Path] = []
    sheet_path: Path | None = None
    beat2 = float(plan.get("second_visual_beat_sec") or 2.0)

    if video_path and ffmpeg_ok:
        timestamps = [
            ("t0", 0.0),
            ("t1", 1.0),
            ("beat2", min(2.5, max(0.1, beat2))),
            ("t2_5", 2.5),
        ]
        extracted, sheet_path = extract_frames(video_path, out_dir, timestamps)

    report_path = write_report(
        slug=args.slug,
        plan=plan,
        out_dir=out_dir,
        video_path=video_path,
        extracted=extracted,
        sheet_path=sheet_path,
        ffmpeg_ok=ffmpeg_ok,
    )

    if extracted:
        print(f"PREVIEW_QA [{args.slug}]: EXTRACTED {len(extracted)} frame(s) -> {out_dir.as_posix()}")
        if sheet_path:
            print(f"  Contact sheet: {sheet_path.as_posix()}")
        print(f"  Report: {report_path.as_posix()}")
        print("  STATUS: FRAMES_EXTRACTED_PENDING_HUMAN_SIGNOFF")
        return 2  # extraction never grants approval

    print(f"PREVIEW_QA [{args.slug}]: NO preview MP4 found (or ffmpeg unavailable) — did NOT fake output.")
    print(f"  Report: {report_path.as_posix()}")
    print("  STATUS: MANUAL_SIGNOFF_REQUIRED")
    print(f"  Next command: python js-studio/studio.py preview --episode {args.slug} --audio <preview_7_5s.m4a> --out js-studio/runs/{args.slug}-preview-01")
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
