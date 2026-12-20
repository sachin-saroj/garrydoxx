"""GarryDoxx planning, live catalogue search, JS runtime audit, head tracking, and QA checks."""
import argparse, hashlib, json, math, shutil, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def find_repo_root(start: Path) -> Path | None:
    for p in (start, *start.parents):
        if (p / "js-studio" / "catalogue" / "catalogue.json").is_file():
            return p
    return None


def read(file):
    return json.loads(Path(file).read_text(encoding="utf-8-sig"))


def digest(file):
    with Path(file).open("rb") as src:
        h = hashlib.sha256()
        for chunk in iter(lambda: src.read(1024 * 1024), b""):
            h.update(chunk)
        return h.hexdigest()


def check(condition, message):
    if not condition:
        raise ValueError(message)


def records():
    lib = read(ROOT / "assets/library.json")
    for category in ("cast", "moves"):
        for group in lib[category]:
            for item in group["items"]:
                yield dict(category=category, group=group["group"], **item)
    for key, group in lib["catalogue"].items():
        for name in group["names"]:
            yield dict(category=key, name=name, status=group["status"])


def live_catalogue_map():
    repo = find_repo_root(ROOT)
    if not repo:
        return {}
    cat_path = repo / "js-studio" / "catalogue" / "catalogue.json"
    cat = read(cat_path)
    out = {}
    for item in cat.get("items", []):
        if "id" in item:
            out[item["id"]] = item
    return out


def search_records(query: str, include_live: bool = True):
    q = query.casefold()
    live = live_catalogue_map() if include_live else {}
    hits = []
    seen_ids = set()
    for r in records():
        merged = dict(r)
        rid = merged.get("id")
        if rid and rid in live:
            merged["live_status"] = live[rid].get("status")
            seen_ids.add(rid)
        if q in " ".join(str(v) for v in merged.values()).casefold():
            hits.append(merged)
    for item in live.values():
        iid = item.get("id")
        if iid in seen_ids:
            continue
        if q in " ".join(str(v) for v in item.values()).casefold():
            hits.append(
                {
                    "id": iid,
                    "name": item.get("name"),
                    "category": item.get("category"),
                    "group": item.get("group"),
                    "live_status": item.get("status"),
                }
            )
    return hits


def number(x):
    return type(x) in (int, float) and math.isfinite(x)


def text(x):
    return isinstance(x, str) and bool(x.strip())


def plan(p):
    ids = {r["id"]: r["category"] for r in records() if "id" in r}
    check(text(p["episode"]) and type(p["fps"]) is int and p["fps"] > 0, "Episode or fps missing")
    check(type(p["frames"]) is int and p["frames"] > 0 and p["beats"], "Empty plan")
    seen = set()
    for b in p["beats"]:
        key = b["id"]
        check(text(key) and key not in seen, "Duplicate or empty beat")
        seen.add(key)
        check(all(text(b[f]) for f in ("line", "proof", "camera", "before", "after", "sound")), key + " missing direction")
        a, z = b["range"]
        check(type(a) is int and type(z) is int and 0 <= a <= z < p["frames"], key + " range")
        check(ids.get(b["actor"]) == "cast" or b["actor"] == "Garry" or b["actor"] in p.get("custom_cast", []), key + " actor")
        check(ids.get(b["move"]) == "moves" or b["move"] in p.get("custom_moves", []), key + " move")
        check(text(b["target"]) and text(b["owner"]), key + " target or owner")
        check(type(b["min_visible"]) is int and b["min_visible"] >= 1, key + " count")
        for limit in ("gap_mm", "penetration_mm", "foot_slide_mm"):
            if limit in b:
                check(number(b[limit]) and b[limit] >= 0, key + " bad threshold")
    return {"plan": "consistent", "beats": len(seen), "render": "UNVERIFIED"}


def observe(p, e):
    plan(p)
    check(e["episode"] == p["episode"] and e["fps"] == p["fps"], "Timeline mismatch")
    check(text(e["source"]), "Missing data source")
    beats = {b["id"]: b for b in p["beats"]}
    seen = set()
    for r in e["samples"]:
        k, f = r["id"], r["frame"]
        check(k in beats and type(f) is int and (k, f) not in seen, "Unknown or duplicate sample")
        b = beats[k]
        a, z = b["range"]
        tag = f"{k} frame {f}"
        check(a <= f <= z, tag + " outside proof window")
        seen.add((k, f))
        for attr in ("actor", "owner", "target", "move"):
            check(r[attr] == b[attr], tag + " " + attr)
        check(r["visible"] is True, tag + " hidden")
        visible = r["visible_ids"]
        check(
            isinstance(visible, list)
            and all(text(x) for x in visible)
            and len(set(visible)) == len(visible)
            and b["target"] in visible
            and len(visible) >= b["min_visible"],
            tag + " visible IDs",
        )
        for metric in ("gap_mm", "penetration_mm", "foot_slide_mm"):
            if metric in b:
                check(number(r[metric]) and 0 <= r[metric] <= b[metric], tag + " " + metric)
    for k, b in beats.items():
        for f in range(b["range"][0], b["range"][1] + 1):
            check((k, f) in seen, f"missing {k} frame {f}")
    return {"source": e["source"], "samples": len(seen), "records": "consistent", "visual_review": "UNVERIFIED"}


def audit_js(audit_path, max_contact_px=2.0, require_contact=False, max_cam_hits=0, max_overlap_hits=0, perturb_path=None):
    p = Path(audit_path)
    if p.is_dir():
        p = p / "audit.json"
    check(p.is_file(), "Missing audit.json")
    data = read(p)
    if any("contacts" in row for row in data.get("samples", [])):
        raise ValueError("Use js-studio/tools/verify_cast.py with the episode.json grip schedule")
    check(all(row.get("obstacles",0)>0 and row.get("eye") and row.get("auditSummary") is not None for row in data.get("samples",[])), "Missing measured geometry or depth evidence")
    check(text(data.get("renderer", "")), "Missing WebGL renderer trace")
    samples = data.get("samples", [])
    check(isinstance(samples, list) and len(samples) > 0, "Empty samples in audit.json")

    frames = [s.get("f") for s in samples]
    check(all(type(f) is int for f in frames), "Non-integer frame index")
    start = data.get("start", frames[0])
    end = data.get("end", frames[-1])
    check(frames == list(range(start, end + 1)), f"Non-contiguous frames (expected {start}..{end})")

    contact_errs = []
    cam_hits = 0
    overlap_hits = 0
    for s in samples:
        err = s.get("contactErrorPx")
        if err is not None:
            check(number(err) and 0 <= err <= max_contact_px, f"Frame {s['f']} contactErrorPx={err} > {max_contact_px}")
            a,b=s.get("activeHandWorld"),s.get("activeGripWorld")
            check(a and b and len(a)==len(b)==3 and math.dist(a,b)<=.002, "Missing or separated world grip")
            contact_errs.append(err)
        ch = s.get("camHits")
        oh = s.get("overlapHits")
        check(type(ch) is int and ch >= 0 and type(oh) is int and oh >= 0, f"Bad hit counts at frame {s['f']}")
        cam_hits += ch
        overlap_hits += oh

    if require_contact:
        check(len(contact_errs) > 0, "No contactErrorPx samples recorded")
    check(cam_hits <= max_cam_hits, f"Camera clearance hits {cam_hits} > {max_cam_hits}")
    check(overlap_hits <= max_overlap_hits, f"Body/prop overlap hits {overlap_hits} > {max_overlap_hits}")

    check(not contact_errs or perturb_path, "Contact challenge required")
    perturb_status = "NOT_APPLICABLE"
    if perturb_path:
        pp = Path(perturb_path)
        if pp.is_dir():
            pp = pp / "audit.json"
        check(pp.is_file(), "Missing perturbed audit.json")
        pdata = read(pp)
        changed=pdata.get("samples", [])
        check([r["f"] for r in changed]==frames and pdata.get("renderer")==data["renderer"],"Unmatched negative control")
        for base,trial in zip(samples,changed):
            if base.get("contactErrorPx") is not None:
                check(base["activeGripWorld"]==trial.get("activeGripWorld") and math.dist(base["activeHandWorld"],trial["activeHandWorld"])>.002 and abs(math.dist(base["activeHandPos"],trial["activeHandPos"])-12)<.1,"Displace the hand, keep the object fixed")
        perrs = [s.get("contactErrorPx") for s in pdata.get("samples", []) if s.get("contactErrorPx") is not None]
        check(perrs and any(number(v) and v > max_contact_px for v in perrs), "Perturbation test failed to break contact gate (possible circular wrist math!)")
        perturb_status = f"FAIL_CLOSED_VERIFIED (max={round(max(perrs), 3)}px)"

    return {
        "audit": str(p),
        "renderer": data["renderer"],
        "frames": len(frames),
        "contact_samples": len(contact_errs),
        "max_contact_px": round(max(contact_errs), 3) if contact_errs else None,
        "cam_hits": cam_hits,
        "overlap_hits": overlap_hits,
        "perturb_check": perturb_status,
        "visual_review": "UNVERIFIED",
    }


def _load_rgb_frames(source_path: Path, start_s: float, count: int):
    import numpy as np
    from PIL import Image

    if source_path.is_dir():
        imgs = sorted(list(source_path.glob("*.jpg")) + list(source_path.glob("*.png")))
        check(len(imgs) >= count, f"Only {len(imgs)} images in {source_path}, need {count}")
        start_idx = max(0, int(round(start_s * 30)))
        selected = imgs[start_idx : start_idx + count]
        check(len(selected) == count, f"Not enough frames starting at {start_idx}")
        return [np.asarray(Image.open(p).convert("RGB"), dtype=np.float32) for p in selected]

    check(source_path.is_file() and shutil.which("ffmpeg"), "Missing video file or ffmpeg")
    with tempfile.TemporaryDirectory(prefix="gd-head-") as tmp:
        pat = str(Path(tmp) / "%04d.png")
        subprocess.run(
            ["ffmpeg", "-v", "error", "-ss", f"{start_s:.3f}", "-i", str(source_path), "-frames:v", str(count), pat],
            check=True,
        )
        imgs = sorted(Path(tmp).glob("*.png"))
        check(len(imgs) > 0, "ffmpeg extracted 0 frames")
        return [np.asarray(Image.open(p).convert("RGB"), dtype=np.float32) for p in imgs]


def track_head(source_path, start_s: float, count: int, x: float, y: float, max_still_speed: float = 0.016, box_radius: int = 75):
    import numpy as np

    frames = _load_rgb_frames(Path(source_path), start_s, count)
    h, w, _ = frames[0].shape
    cx, cy = float(x), float(y)
    check(0 <= cx < w and 0 <= cy < h, "Seed (x, y) outside frame bounds")

    # Seed reference color from a small 7x7 patch around (x, y) on frame 0
    x0, x1 = max(0, int(cx) - 3), min(w, int(cx) + 4)
    y0, y1 = max(0, int(cy) - 3), min(h, int(cy) + 4)
    ref_rgb = frames[0][y0:y1, x0:x1].mean(axis=(0, 1))

    centers = []
    diams = []
    for arr in frames:
        sx0, sx1 = max(0, int(cx) - box_radius), min(w, int(cx) + box_radius + 1)
        sy0, sy1 = max(0, int(cy) - box_radius), min(h, int(cy) + box_radius + 1)
        patch = arr[sy0:sy1, sx0:sx1]
        dist = np.linalg.norm(patch - ref_rgb, axis=2)
        mask = dist < 38.0
        area = int(mask.sum())
        if area < 40:
            centers.append(None)
            continue
        ys, xs = np.where(mask)
        cx = float(sx0 + xs.mean())
        cy = float(sy0 + ys.mean())
        centers.append((cx, cy))
        diams.append(float(2.0 * math.sqrt(area / math.pi)))

    valid = [c for c in centers if c is not None]
    check(len(valid) >= max(2, len(frames) // 2), "Head lost in majority of frames")
    diam = float(np.median(diams))
    check(diam > 4.0, "Estimated head diameter too small")

    speeds = []
    prev = None
    for c in centers:
        if c is not None and prev is not None:
            speeds.append(math.hypot(c[0] - prev[0], c[1] - prev[1]) / diam)
        prev = c

    med = float(np.median(speeds)) if speeds else 0.0
    mx = float(np.max(speeds)) if speeds else 0.0
    still_pct = float(np.mean([s <= max_still_speed for s in speeds]) * 100.0) if speeds else 100.0
    return {
        "source": str(source_path),
        "frames_tracked": f"{len(valid)}/{len(frames)}",
        "head_diam_px": round(diam, 1),
        "median_speed_D": round(med, 4),
        "max_speed_D": round(mx, 4),
        "still_benchmark_D": max_still_speed,
        "within_hold_pct": round(still_pct, 1),
        "hold_stillness": "PASS" if med <= max_still_speed else "ABOVE_HOLD_LIMIT",
    }


def movie(video, qa, out):
    video, qa, out = [Path(v).resolve() for v in (video, qa, out)]
    check(qa.name == "qa_gates.py" and qa.is_file(), "Supply trusted project qa_gates.py")
    check(video.is_file() and not out.exists(), "Missing movie or output already exists")
    before, code = digest(video), digest(qa)
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "qa.json"
        run = subprocess.run(
            [sys.executable, "-X", "utf8", str(qa), "measure", "--input", str(video), "--json", str(path)],
            capture_output=True,
            encoding="utf8",
            errors="replace",
        )
        report = read(path) if path.exists() else {}
    valid = (
        run.returncode == 0
        and report.get("mode") == "final"
        and report.get("exit_code") == 0
        and report.get("failures") == []
        and report.get("input")
        and Path(report["input"]).resolve() == video
        and number(report.get("duration_s"))
        and report["duration_s"] > 0
        and before == digest(video)
        and code == digest(qa)
    )
    result = dict(
        sha256=before,
        qa_sha256=code,
        command_exit=run.returncode,
        report=report,
        technical="PASS" if valid else "BLOCKED",
        artistic="UNVERIFIED",
        release="PENDING",
    )
    if not valid:
        result["diagnostic"] = (run.stderr or run.stdout)[-900:]
    with out.open("x", encoding="utf8") as stream:
        json.dump(result, stream, indent=2)
    check(valid, "Movie blocked. Read " + str(out))
    return {"technical": "PASS", "release": "PENDING", "report": str(out)}


def main():
    cli = argparse.ArgumentParser()
    sub = cli.add_subparsers(dest="cmd", required=True)

    p_search = sub.add_parser("search")
    p_search.add_argument("query")
    p_search.add_argument("--no-live", action="store_true")

    p_plan = sub.add_parser("plan")
    p_plan.add_argument("file")

    p_obs = sub.add_parser("observe")
    p_obs.add_argument("file")
    p_obs.add_argument("evidence")

    p_ajs = sub.add_parser("audit-js")
    p_ajs.add_argument("audit")
    p_ajs.add_argument("--max-contact-px", type=float, default=2.0)
    p_ajs.add_argument("--require-contact", action="store_true")
    p_ajs.add_argument("--max-cam-hits", type=int, default=0)
    p_ajs.add_argument("--max-overlap-hits", type=int, default=0)
    p_ajs.add_argument("--require-perturb-fail", default=None)

    p_th = sub.add_parser("track-head")
    p_th.add_argument("source")
    p_th.add_argument("start_s", type=float)
    p_th.add_argument("frames", type=int)
    p_th.add_argument("x", type=float)
    p_th.add_argument("y", type=float)
    p_th.add_argument("--max-still-speed", type=float, default=0.016)

    p_mov = sub.add_parser("movie")
    p_mov.add_argument("video")
    p_mov.add_argument("qa")
    p_mov.add_argument("out")

    a = cli.parse_args()
    if a.cmd == "search":
        result = search_records(a.query, include_live=not a.no_live)
    elif a.cmd == "plan":
        result = plan(read(a.file))
    elif a.cmd == "observe":
        result = observe(read(a.file), read(a.evidence))
    elif a.cmd == "audit-js":
        result = audit_js(
            a.audit,
            max_contact_px=a.max_contact_px,
            require_contact=a.require_contact,
            max_cam_hits=a.max_cam_hits,
            max_overlap_hits=a.max_overlap_hits,
            perturb_path=a.require_perturb_fail,
        )
    elif a.cmd == "track-head":
        result = track_head(a.source, a.start_s, a.frames, a.x, a.y, max_still_speed=a.max_still_speed)
    else:
        result = movie(a.video, a.qa, a.out)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, TypeError, KeyError, OSError, AttributeError, subprocess.CalledProcessError) as err:
        sys.exit("BLOCKED: " + str(err))
