#!/usr/bin/env python3
"""Preview Visual Hook QA Gate for GarryDox (@GarryDoxx).

Inspects an actual 6-10s rendered preview MP4 (never fakes frames or PASS results):
  - Extracts keyframes at 0.0s, 1.0s, `second_visual_beat_sec`, 2.5s, 3.5s, 5s, 6.5s and 7.43s into
    `js-studio/episodes/<slug>/preview_qa/`
  - Builds a 4x2 `contact_sheet.jpg` when ffmpeg succeeds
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
    if len(extracted)==len(timestamps) and extracted:
        from PIL import Image
        sheet=Image.new('RGB',(4*270,480*((len(extracted)+3)//4)))
        for i,path in enumerate(extracted):
            with Image.open(path) as frame:
                sheet.paste(frame.resize((270,480)),(270*(i%4),480*(i//4)))
        sheet_path=out_dir/'contact_sheet.jpg'
        sheet.save(sheet_path,quality=94)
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

    has_frames = len(extracted)==8 and sheet_path is not None
    status = "FRAMES_EXTRACTED_PENDING_HUMAN_SIGNOFF" if has_frames else "MANUAL_SIGNOFF_REQUIRED"

    exact_cmds = [
        f"python js-studio/studio.py check",
        f"python js-studio/studio.py new --episode {slug}",
        f"# Author js-studio/episodes/{slug}/market.js and film.js (matching plan.json Frame 0 spec)",
        f"python js-studio/studio.py preview --episode {slug} --audio js-studio/episodes/{slug}/assets/preview_7_5s.m4a --out js-studio/runs/{slug}-preview-01",
        f"python js-studio/tools/preview_hook_qa.py {slug} --video js-studio/runs/{slug}-preview-01/preview.mp4",
    ]

    if plan.get('visual_rehearsal'):
        exact_cmds=[f"python js-studio/tools/render_world_preview.py {slug}"]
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


def screen(video,plan):
    import numpy as np
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(video),'-frames:v','225','-vf','scale=96:160,format=gray','-f','rawvideo','-'])
    if len(raw)!=225*96*160: raise ValueError('Expected all 225 frames')
    frames=np.frombuffer(raw,dtype=np.uint8).reshape(-1,160,96).astype('float32')
    delta=np.abs(np.diff(frames,axis=0))
    motion=delta.mean(axis=(1,2))
    edges=delta[:,:,[*range(15),*range(81,96)]].mean(axis=(1,2))
    contrast=frames.std(axis=(1,2))
    flags=[]
    static=float((motion<.5).mean())
    if static>.15:flags.append('static frames')
    if np.median(contrast)<18:flags.append('flat histogram')
    if np.median(edges)<.35:flags.append('edge background may be frozen')
    cuts=[s['at'] for s in plan.get('shots',[])[1:] if s['at']<225]
    changes={str(i):round(float(motion[i-1]),2) for i in cuts}
    if not cuts or any(x<8 for x in changes.values()):flags.append('check unchanged setup or continuous transition')
    return dict(static_pct=round(100*static,2),median_luma_std=round(float(np.median(contrast)),2),
        edge_delta=round(float(np.median(edges)),2),cut_delta=changes,review=flags,
        samples=[dict(frame=i,contrast=round(float(contrast[i]),2),edge_motion=round(float(edges[i:i+45].mean()),2)) for i in range(0,225,45)])

def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Extract full 7.5s preview keyframes and generate PREVIEW_QA_REPORT.md")
    parser.add_argument("slug", help="Episode slug under js-studio/episodes/<slug>")
    parser.add_argument("--video", help="Optional explicit path to rendered 6-10s preview MP4")
    parser.add_argument("--rehearsal",action="store_true",help="Separate world study, never approval")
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
    if video_path and not video_path.is_file():video_path=None
    if args.rehearsal:
        if plan.get('visual_rehearsal') is not True:raise SystemExit('Requires visual rehearsal')
        out_dir=(video_path.parent if video_path else ep_dir)/'world_qa'
    if video_path and not args.rehearsal:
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
            ("t2_5", 2.5), ("t3_5",3.5), ("t5",5), ("t6_5",6.5), ("tail",7.43),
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

    if len(extracted)==8 and sheet_path:
        metrics=screen(video_path,plan)
        print(json.dumps(metrics))
        with report_path.open('a',encoding='utf8') as report:
            report.write("\n## Screen-space diagnostics\n"+json.dumps(metrics,indent=2)+"\n")
            report.write("Manual review required. Check foreground parallax, independent wind or steam against a fixed landmark, foot plant, grip occlusion, shadow direction, focus and impact timing. Camera travel can hide a frozen set.\n")
            if args.rehearsal:report.write("Silent rehearsal only. Never use for release approval.\n")
        print(f"PREVIEW_QA [{args.slug}]: EXTRACTED {len(extracted)} frame(s) -> {out_dir.as_posix()}")
        if sheet_path:
            print(f"  Contact sheet: {sheet_path.as_posix()}")
        print(f"  Report: {report_path.as_posix()}")
        print("  STATUS: FRAMES_EXTRACTED_PENDING_HUMAN_SIGNOFF")
        return 2  # extraction never grants approval

    print(f"PREVIEW_QA [{args.slug}]: NO preview MP4 found (or ffmpeg unavailable) — did NOT fake output.")
    print(f"  Report: {report_path.as_posix()}")
    print("  STATUS: MANUAL_SIGNOFF_REQUIRED")
    if args.rehearsal:
        print(f"python js-studio/tools/render_world_preview.py {args.slug}")
        return 2
    print(f"  Next command: python js-studio/studio.py preview --episode {args.slug} --audio <preview_7_5s.m4a> --out js-studio/runs/{args.slug}-preview-01")
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
