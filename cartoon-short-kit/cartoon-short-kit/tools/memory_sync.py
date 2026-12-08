#!/usr/bin/env python3
"""Anti-Amnesia Memory System CLI for SideNote (@SideNoteStories).

Commands:
  python tools/memory_sync.py boot
  python tools/memory_sync.py check-topic "target fixation tree crash"
  python tools/memory_sync.py add-video --id 06 --slug ... --title ... --pillar ... [--concept ...] [--status rendered] [--dur 42.5] [--lufs -14.2]
  python tools/memory_sync.py log-analytics --id 01 --views 12000 --viewed-pct 68.5 --retention 94.0 --subs 45
  python tools/memory_sync.py set-state --focus "..." --pending "..." --next "..."
  python tools/memory_sync.py supersede --category "..." --old "..." --new "..."
"""
import argparse
import datetime
import json
import os
import re
import sys


def find_memory_dir() -> str:
    here = os.path.dirname(os.path.abspath(__file__))
    candidates = [
        os.path.join(os.getcwd(), "memory"),
        os.path.abspath(os.path.join(here, "..", "memory")),
        os.path.abspath(os.path.join(here, "..", "..", "..", "memory")),
        r"c:\Users\Asus\OneDrive\Desktop\Ricks Clips_s Workflow by NextStepYT\memory",
    ]
    for c in candidates:
        if os.path.isdir(c) and os.path.exists(os.path.join(c, "PRODUCTION_LOG.json")):
            return c
    raise FileNotFoundError("Could not locate SideNote memory/ directory.")


def load_log(mem_dir: str) -> dict:
    p = os.path.join(mem_dir, "PRODUCTION_LOG.json")
    return json.load(open(p, encoding="utf-8-sig"))


def save_log(mem_dir: str, data: dict):
    p = os.path.join(mem_dir, "PRODUCTION_LOG.json")
    with open(p, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


def cmd_boot(mem_dir: str) -> int:
    print("=" * 60)
    print("GARRYDOX (@garrydox) MEMORY BOOT SNAPSHOT (DO NOT IGNORE)")
    print("=" * 60)
    for fn in ["CORE_IDENTITY.md", "ACTIVE_STATE.md"]:
        p = os.path.join(mem_dir, fn)
        if os.path.exists(p):
            print(f"\n--- {fn} ---")
            print(open(p, encoding="utf-8-sig").read().strip())

    log = load_log(mem_dir)
    print("\n--- USED VIDEO TOPICS (ANTI-DUPLICATE LEDGER) ---")
    for v in log.get("videos", []):
        a = v.get("analytics", {})
        stats = f" | views={a['views']} viewed={a['viewed_pct']}% ret={a['avg_pct_viewed']}%" if a.get("views") is not None else ""
        print(f"  [{v['id']}] {v['slug']} | {v['status']} | {v.get('pillar','?')} | {v['title']}{stats}")

    ch_p = os.path.join(mem_dir, "CHANGELOG_DECISIONS.md")
    if os.path.exists(ch_p):
        print("\n--- ACTIVE DECISIONS ONLY ---")
        for line in open(ch_p, encoding="utf-8-sig"):
            if line.strip().startswith("- `[ACTIVE]`"):
                print(" ", line.strip())
    return 0


def cmd_check_topic(mem_dir: str, query: str) -> int:
    log = load_log(mem_dir)
    q_tokens = set(re.findall(r"[a-z0-9]+", query.lower())) - {"the", "a", "an", "in", "of", "on", "to", "for", "why", "how"}
    hits = []
    for v in log.get("videos", []):
        blob = f"{v['slug']} {v['title']} {v.get('named_concept','')}".lower()
        v_tokens = set(re.findall(r"[a-z0-9]+", blob))
        overlap = q_tokens & v_tokens
        if len(overlap) >= 2 or (q_tokens and len(overlap) / max(1, len(q_tokens)) >= 0.5):
            hits.append((v["id"], v["title"], sorted(overlap)))
    if hits:
        print("DUPLICATE_WARNING:", hits)
        return 1
    print("TOPIC_CLEAR: unique, safe to produce.")
    return 0


def cmd_add_video(mem_dir: str, args) -> int:
    log = load_log(mem_dir)
    for v in log["videos"]:
        if v["slug"] == args.slug or v["id"] == args.id:
            v.update({
                "title": args.title,
                "pillar": args.pillar,
                "named_concept": args.concept or v.get("named_concept", ""),
                "scheduled_ist": args.schedule or v.get("scheduled_ist", "pending"),
                "status": args.status,
                "duration_s": args.dur if args.dur is not None else v.get("duration_s"),
                "lufs": args.lufs if args.lufs is not None else v.get("lufs"),
                "engine_version": args.engine,
            })
            save_log(mem_dir, log)
            print(f"Updated video [{args.id}] {args.slug} in PRODUCTION_LOG.json")
            return 0
    log["videos"].append({
        "id": args.id,
        "slug": args.slug,
        "file": args.file or f"final-shots/{args.id}-{args.slug}.mp4",
        "title": args.title,
        "pillar": args.pillar,
        "named_concept": args.concept or "",
        "scheduled_ist": args.schedule or "pending",
        "status": args.status,
        "duration_s": args.dur,
        "lufs": args.lufs,
        "engine_version": args.engine,
        "analytics": {"views": None, "viewed_pct": None, "avg_pct_viewed": None, "subs": None},
    })
    save_log(mem_dir, log)
    print(f"Added video [{args.id}] {args.slug} to PRODUCTION_LOG.json")
    return 0


def cmd_log_analytics(mem_dir: str, args) -> int:
    log = load_log(mem_dir)
    for v in log["videos"]:
        if v["id"] == args.id or v["slug"] == args.id:
            v["analytics"] = {
                "views": args.views,
                "viewed_pct": args.viewed_pct,
                "avg_pct_viewed": args.retention,
                "subs": args.subs,
            }
            save_log(mem_dir, log)
            print(f"Logged analytics for [{v['id']}] {v['slug']}")
            return 0
    print(f"Video not found: {args.id}", file=sys.stderr)
    return 1


def cmd_set_state(mem_dir: str, args) -> int:
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M IST")
    pending_lines = "\n".join(f"  - {p.strip()}" for p in args.pending.split(";") if p.strip())
    md = f"""# GarryDox (@garrydox) — Rolling Active State

- **Last Updated:** `{now}`
- **Current Focus:** {args.focus}
- **Pending Actions:**
{pending_lines or '  - None'}
- **Immediate Next Task:** {args.next}
"""
    with open(os.path.join(mem_dir, "ACTIVE_STATE.md"), "w", encoding="utf-8") as f:
        f.write(md)
    print("Updated ACTIVE_STATE.md cleanly.")
    return 0


def cmd_supersede(mem_dir: str, args) -> int:
    today = datetime.datetime.now().strftime("%Y-%m-%d")
    p = os.path.join(mem_dir, "CHANGELOG_DECISIONS.md")
    block = f"\n## {args.category}\n- `[SUPERSEDED]` {today}: {args.old}\n- `[ACTIVE]` {today}: {args.new}\n"
    with open(p, "a", encoding="utf-8") as f:
        f.write(block)
    print("Recorded superseded + active decision in CHANGELOG_DECISIONS.md")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="SideNote persistent memory manager.")
    sub = ap.add_subparsers(dest="cmd", required=True)

    sub.add_parser("boot", help="Print full clean context snapshot")

    p_chk = sub.add_parser("check-topic", help="Verify topic is not a duplicate")
    p_chk.add_argument("query")

    p_add = sub.add_parser("add-video", help="Record or update a video in PRODUCTION_LOG.json")
    p_add.add_argument("--id", required=True)
    p_add.add_argument("--slug", required=True)
    p_add.add_argument("--title", required=True)
    p_add.add_argument("--pillar", required=True)
    p_add.add_argument("--concept", default="")
    p_add.add_argument("--file", default="")
    p_add.add_argument("--schedule", default="")
    p_add.add_argument("--status", default="rendered")
    p_add.add_argument("--dur", type=float, default=None)
    p_add.add_argument("--lufs", type=float, default=None)
    p_add.add_argument("--engine", default="v3")

    p_an = sub.add_parser("log-analytics", help="Save YouTube Studio analytics for a video")
    p_an.add_argument("--id", required=True)
    p_an.add_argument("--views", type=int, default=None)
    p_an.add_argument("--viewed-pct", type=float, default=None)
    p_an.add_argument("--retention", type=float, default=None)
    p_an.add_argument("--subs", type=int, default=None)

    p_st = sub.add_parser("set-state", help="Cleanly overwrite ACTIVE_STATE.md")
    p_st.add_argument("--focus", required=True)
    p_st.add_argument("--pending", default="")
    p_st.add_argument("--next", required=True)

    p_sup = sub.add_parser("supersede", help="Mark old decision superseded and add new active rule")
    p_sup.add_argument("--category", required=True)
    p_sup.add_argument("--old", required=True)
    p_sup.add_argument("--new", required=True)

    args = ap.parse_args()
    mem_dir = find_memory_dir()
    if args.cmd == "boot":
        return cmd_boot(mem_dir)
    if args.cmd == "check-topic":
        return cmd_check_topic(mem_dir, args.query)
    if args.cmd == "add-video":
        return cmd_add_video(mem_dir, args)
    if args.cmd == "log-analytics":
        return cmd_log_analytics(mem_dir, args)
    if args.cmd == "set-state":
        return cmd_set_state(mem_dir, args)
    if args.cmd == "supersede":
        return cmd_supersede(mem_dir, args)
    return 0


if __name__ == "__main__":
    sys.exit(main())
