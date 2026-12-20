#!/usr/bin/env python3
"""Official YouTube Data API v3 + YouTube Analytics API CLI for GarryDox (@garrydoxx).

Uses `google.auth.transport.requests.AuthorizedSession` (full TLS verification via
certifi; immune to httplib2 Windows CA store bugs).

Usage:
  python yt_sync.py auth
  python yt_sync.py overview [--days 28]
  python yt_sync.py videos [--limit 20] [--days 30] [--sync-memory]
  python yt_sync.py comments [--limit 30] [--unreplied-only]
  python yt_sync.py reply --comment-id <ID> --text "..."
  python yt_sync.py insights-report [--days 30]
  python yt_sync.py track [--days 30] [--window auto|24h|72h|7d] [--studio-csv <path>]
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import sys
from pathlib import Path
from typing import Any

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

SCOPES = [
    "https://www.googleapis.com/auth/youtube.force-ssl",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]

YT_V3 = "https://youtube.googleapis.com/youtube/v3"
YT_ANALYTICS_V2 = "https://youtubeanalytics.googleapis.com/v2"


def find_repo_root() -> Path:
    here = Path(__file__).resolve()
    for p in [Path.cwd(), here.parent, here.parents[2], here.parents[3]]:
        if (p / "memory" / "PRODUCTION_LOG.json").exists():
            return p
    return Path.cwd()


REPO_ROOT = find_repo_root()
CLIENT_SECRET_PATH = Path(
    os.environ.get(
        "GARRYDOX_YT_CLIENT_SECRET",
        str(REPO_ROOT / "secrets" / "youtube_client_secret.json"),
    )
)
TOKEN_PATH = Path(
    os.environ.get(
        "GARRYDOX_YT_TOKEN",
        str(REPO_ROOT / "secrets" / "youtube_token.json"),
    )
)


def _require_google_libs():
    try:
        from google.auth.transport.requests import AuthorizedSession, Request
        from google.oauth2.credentials import Credentials
        from google_auth_oauthlib.flow import InstalledAppFlow

        return AuthorizedSession, Request, Credentials, InstalledAppFlow
    except ImportError as exc:
        print(
            "Missing Google API packages. Run:\n"
            "  python -m pip install google-api-python-client google-auth-oauthlib",
            file=sys.stderr,
        )
        raise SystemExit(2) from exc


def get_credentials(force_reauth: bool = False):
    _, Request, Credentials, InstalledAppFlow = _require_google_libs()
    creds = None
    if TOKEN_PATH.exists() and not force_reauth:
        creds = Credentials.from_authorized_user_file(str(TOKEN_PATH), SCOPES)

    if creds and creds.valid:
        return creds

    if creds and creds.expired and creds.refresh_token and not force_reauth:
        try:
            creds.refresh(Request())
            TOKEN_PATH.parent.mkdir(parents=True, exist_ok=True)
            TOKEN_PATH.write_text(creds.to_json(), encoding="utf-8")
            return creds
        except Exception as exc:
            print(f"Token refresh failed ({exc}); re-running browser OAuth...", file=sys.stderr)

    if not CLIENT_SECRET_PATH.exists():
        print(
            f"Missing OAuth client file: {CLIENT_SECRET_PATH}\n"
            f"Follow setup instructions in {REPO_ROOT / 'secrets' / 'README.md'}",
            file=sys.stderr,
        )
        raise SystemExit(1)

    flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET_PATH), SCOPES)
    creds = flow.run_local_server(port=0, prompt="consent")
    TOKEN_PATH.parent.mkdir(parents=True, exist_ok=True)
    TOKEN_PATH.write_text(creds.to_json(), encoding="utf-8")
    return creds


def build_session(force_reauth: bool = False):
    AuthorizedSession, _, _, _ = _require_google_libs()
    creds = get_credentials(force_reauth=force_reauth)
    return AuthorizedSession(creds)


def _api_request(
    sess,
    method: str,
    url: str,
    *,
    params: dict[str, Any] | None = None,
    payload: dict[str, Any] | None = None,
) -> dict[str, Any]:
    resp = sess.request(method, url, params=params, json=payload, timeout=30)
    if not resp.ok:
        raise RuntimeError(f"{method} {url} failed ({resp.status_code}): {resp.text[:500]}")
    if resp.status_code == 204:
        return {}
    try:
        return resp.json()
    except ValueError:
        return {}


def _api_get(sess, url: str, params: dict[str, Any]) -> dict[str, Any]:
    return _api_request(sess, "GET", url, params=params)


def _api_post(sess, url: str, params: dict[str, Any], payload: dict[str, Any]) -> dict[str, Any]:
    return _api_request(sess, "POST", url, params=params, payload=payload)


def _api_put(sess, url: str, params: dict[str, Any], payload: dict[str, Any]) -> dict[str, Any]:
    return _api_request(sess, "PUT", url, params=params, payload=payload)


def parse_iso_duration(iso_dur: str) -> float:
    m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso_dur or "")
    if not m:
        return 0.0
    h, mins, secs = (int(x or 0) for x in m.groups())
    return float(h * 3600 + mins * 60 + secs)


def get_my_channel(sess) -> dict[str, Any]:
    resp = _api_get(
        sess,
        f"{YT_V3}/channels",
        {"part": "snippet,statistics,contentDetails", "mine": "true"},
    )
    items = resp.get("items", [])
    if not items:
        raise RuntimeError("Authenticated Google account has no YouTube channel.")
    return items[0]


def fetch_recent_videos(sess, uploads_playlist_id: str, limit: int = 20) -> list[dict[str, Any]]:
    vid_ids: list[str] = []
    page_token = None
    while len(vid_ids) < limit:
        params: dict[str, Any] = {
            "part": "contentDetails",
            "playlistId": uploads_playlist_id,
            "maxResults": min(50, limit - len(vid_ids)),
        }
        if page_token:
            params["pageToken"] = page_token
        pl = _api_get(sess, f"{YT_V3}/playlistItems", params)
        for it in pl.get("items", []):
            vid_ids.append(it["contentDetails"]["videoId"])
        page_token = pl.get("nextPageToken")
        if not page_token:
            break

    if not vid_ids:
        return []

    videos: list[dict[str, Any]] = []
    for i in range(0, len(vid_ids), 50):
        chunk = vid_ids[i : i + 50]
        vr = _api_get(
            sess,
            f"{YT_V3}/videos",
            {"part": "snippet,contentDetails,statistics,status", "id": ",".join(chunk)},
        )
        for v in vr.get("items", []):
            sn = v.get("snippet", {})
            st = v.get("statistics", {})
            status = v.get("status", {})
            cd = v.get("contentDetails", {})
            videos.append(
                {
                    "video_id": v["id"],
                    "title": sn.get("title", ""),
                    "published_at": sn.get("publishedAt", ""),
                    "privacy": status.get("privacyStatus", ""),
                    "publish_at": status.get("publishAt"),
                    "duration_s": parse_iso_duration(cd.get("duration", "")),
                    "views": int(st.get("viewCount", 0)),
                    "likes": int(st.get("likeCount", 0)),
                    "comments": int(st.get("commentCount", 0)),
                }
            )
    return videos


def fetch_video_analytics(
    sess, start_date: str, end_date: str, video_ids: list[str]
) -> dict[str, dict[str, Any]]:
    if not video_ids:
        return {}
    out: dict[str, dict[str, Any]] = {}
    for i in range(0, len(video_ids), 200):
        chunk = video_ids[i : i + 200]
        resp = _api_get(
            sess,
            f"{YT_ANALYTICS_V2}/reports",
            {
                "ids": "channel==MINE",
                "startDate": start_date,
                "endDate": end_date,
                "metrics": "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,comments,shares,subscribersGained,subscribersLost",
                "dimensions": "video",
                "filters": f"video=={','.join(chunk)}",
                "sort": "-views",
                "maxResults": 200,
            },
        )
        headers = [h["name"] for h in resp.get("columnHeaders", [])]
        for row in resp.get("rows", []):
            rec = dict(zip(headers, row))
            vid = str(rec.get("video", ""))
            out[vid] = rec
    return out


def fetch_traffic_sources(
    sess, start_date: str, end_date: str, video_id: str | None = None
) -> list[dict[str, Any]]:
    params: dict[str, Any] = {
        "ids": "channel==MINE",
        "startDate": start_date,
        "endDate": end_date,
        "metrics": "views,estimatedMinutesWatched",
        "dimensions": "insightTrafficSourceType",
        "sort": "-views",
    }
    if video_id:
        params["filters"] = f"video=={video_id}"
    resp = _api_get(sess, f"{YT_ANALYTICS_V2}/reports", params)
    headers = [h["name"] for h in resp.get("columnHeaders", [])]
    return [dict(zip(headers, row)) for row in resp.get("rows", [])]


def fetch_audience_diagnostics(
    sess, start_date: str, end_date: str
) -> dict[str, list[dict[str, Any]]]:
    """Query subscribedStatus, deviceType, and country splits for growth/RPM diagnostics."""
    queries = {
        "subscribed_status": {
            "metrics": "views,averageViewDuration,averageViewPercentage",
            "dimensions": "subscribedStatus",
        },
        "device_type": {
            "metrics": "views,averageViewDuration,averageViewPercentage",
            "dimensions": "deviceType",
            "sort": "-views",
        },
        "countries": {
            "metrics": "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage",
            "dimensions": "country",
            "sort": "-views",
            "maxResults": 10,
        },
    }
    out: dict[str, list[dict[str, Any]]] = {}
    for key, extra in queries.items():
        resp = _api_get(
            sess,
            f"{YT_ANALYTICS_V2}/reports",
            {"ids": "channel==MINE", "startDate": start_date, "endDate": end_date, **extra},
        )
        headers = [h["name"] for h in resp.get("columnHeaders", [])]
        out[key] = [dict(zip(headers, row)) for row in resp.get("rows", [])]
    return out


def fetch_retention_curve(
    sess, start_date: str, end_date: str, video_id: str
) -> list[dict[str, Any]]:
    resp = _api_get(
        sess,
        f"{YT_ANALYTICS_V2}/reports",
        {
            "ids": "channel==MINE",
            "startDate": start_date,
            "endDate": end_date,
            "metrics": "audienceWatchRatio,relativeRetentionPerformance",
            "dimensions": "elapsedVideoTimeRatio",
            "filters": f"video=={video_id}",
        },
    )
    headers = [h["name"] for h in resp.get("columnHeaders", [])]
    return [dict(zip(headers, row)) for row in resp.get("rows", [])]


def fetch_audience_diagnostics(
    sess, start_date: str, end_date: str
) -> dict[str, list[dict[str, Any]]]:
    """Query subscribedStatus, deviceType, and country splits for growth/RPM diagnostics."""
    queries = {
        "subscribed_status": {
            "metrics": "views,averageViewDuration,averageViewPercentage",
            "dimensions": "subscribedStatus",
        },
        "device_type": {
            "metrics": "views,averageViewDuration,averageViewPercentage",
            "dimensions": "deviceType",
            "sort": "-views",
        },
        "countries": {
            "metrics": "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage",
            "dimensions": "country",
            "sort": "-views",
            "maxResults": 10,
        },
    }
    out: dict[str, list[dict[str, Any]]] = {}
    for key, extra in queries.items():
        resp = _api_get(
            sess,
            f"{YT_ANALYTICS_V2}/reports",
            {"ids": "channel==MINE", "startDate": start_date, "endDate": end_date, **extra},
        )
        headers = [h["name"] for h in resp.get("columnHeaders", [])]
        out[key] = [dict(zip(headers, row)) for row in resp.get("rows", [])]
    return out


def _classify_checkpoint_window(age_hours: float) -> str:
    if age_hours < 24.0:
        return "pre_24h"
    if age_hours < 72.0:
        return "24h"
    if age_hours < 168.0:
        return "72h"
    return "7d"


def _summarize_retention_curve(
    curve: list[dict[str, Any]], duration_s: float
) -> dict[str, Any]:
    if not curve:
        return {"settled": False, "points": 0}
    pts = [
        (
            float(r.get("elapsedVideoTimeRatio", 0.0)),
            float(r.get("audienceWatchRatio", 0.0)),
            float(r.get("relativeRetentionPerformance", 0.0)),
        )
        for r in curve
    ]
    checkpoints = {}
    for cp in (0.01, 0.05, 0.10, 0.15, 0.25, 0.50, 0.75, 0.90, 0.99):
        nearest = min(pts, key=lambda x: abs(x[0] - cp))
        checkpoints[f"{int(round(cp * 100))}%"] = {
            "t_s": round(nearest[0] * duration_s, 1),
            "watch_pct": round(nearest[1] * 100, 1),
            "rel_perf": round(nearest[2], 2),
        }
    diffs = [
        (
            pts[i][1] - pts[i - 1][1],
            round(pts[i - 1][0] * duration_s, 1),
            round(pts[i][0] * duration_s, 1),
        )
        for i in range(1, len(pts))
    ]
    steepest = min(diffs, key=lambda x: x[0]) if diffs else (0.0, 0.0, 0.0)
    biggest_spike = max(diffs, key=lambda x: x[0]) if diffs else (0.0, 0.0, 0.0)
    return {
        "settled": True,
        "points": len(pts),
        "checkpoints": checkpoints,
        "steepest_drop": {
            "from_s": steepest[1],
            "to_s": steepest[2],
            "delta_pp": round(steepest[0] * 100, 1),
        },
        "biggest_spike": (
            {
                "from_s": biggest_spike[1],
                "to_s": biggest_spike[2],
                "delta_pp": round(biggest_spike[0] * 100, 1),
            }
            if biggest_spike[0] > 0
            else None
        ),
    }


def cmd_auth(_args) -> int:
    sess = build_session(force_reauth=True)
    ch = get_my_channel(sess)
    sn = ch["snippet"]
    st = ch["statistics"]
    print(f"Authenticated Channel: {sn.get('title')} ({sn.get('customUrl', ch['id'])})")
    print(f"Channel ID: {ch['id']}")
    print(f"Subscribers: {st.get('subscriberCount')} | Total Views: {st.get('viewCount')} | Videos: {st.get('videoCount')}")
    print(f"Token cached: {TOKEN_PATH}")
    return 0


def cmd_overview(args) -> int:
    sess = build_session()
    ch = get_my_channel(sess)
    sn = ch["snippet"]
    st = ch["statistics"]

    end_d = dt.date.today()
    start_d = end_d - dt.timedelta(days=args.days)
    resp = _api_get(
        sess,
        f"{YT_ANALYTICS_V2}/reports",
        {
            "ids": "channel==MINE",
            "startDate": start_d.isoformat(),
            "endDate": end_d.isoformat(),
            "metrics": "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,comments,shares,subscribersGained,subscribersLost",
        },
    )

    headers = [h["name"] for h in resp.get("columnHeaders", [])]
    row = (resp.get("rows") or [[0] * len(headers)])[0]
    metrics = dict(zip(headers, row))

    snapshot = {
        "fetched_at": dt.datetime.now().isoformat(timespec="seconds"),
        "channel_id": ch["id"],
        "title": sn.get("title"),
        "handle": sn.get("customUrl"),
        "subscribers_total": int(st.get("subscriberCount", 0)),
        "views_total": int(st.get("viewCount", 0)),
        "video_count": int(st.get("videoCount", 0)),
        "window_days": args.days,
        "window_metrics": metrics,
    }
    snap_path = REPO_ROOT / "memory" / "YT_LIVE_SNAPSHOT.json"
    snap_path.parent.mkdir(parents=True, exist_ok=True)
    snap_path.write_text(json.dumps(snapshot, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"=== {snapshot['title']} ({snapshot['handle'] or snapshot['channel_id']}) ===")
    print(f"Total Subs: {snapshot['subscribers_total']} | Total Views: {snapshot['views_total']} | Public Videos: {snapshot['video_count']}")
    print(f"Analytics API ({args.days}d, note ~48h YT settlement lag): {json.dumps(metrics)}")
    print(f"Saved snapshot -> {snap_path}")
    return 0


def _norm_title(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (s or "").lower()).strip()


def _utc_to_ist_label(iso_ts: str | None) -> str | None:
    if not iso_ts:
        return None
    try:
        parsed = dt.datetime.fromisoformat(iso_ts.replace("Z", "+00:00"))
        ist = parsed.astimezone(dt.timezone(dt.timedelta(hours=5, minutes=30)))
        return ist.strftime("%Y-%m-%d %H:%M IST")
    except ValueError:
        return iso_ts


def cmd_videos(args) -> int:
    sess = build_session()
    ch = get_my_channel(sess)
    uploads_id = ch["contentDetails"]["relatedPlaylists"]["uploads"]
    videos = fetch_recent_videos(sess, uploads_id, limit=args.limit)

    end_d = dt.date.today().isoformat()
    start_d = (dt.date.today() - dt.timedelta(days=args.days)).isoformat()
    ana = fetch_video_analytics(sess, start_d, end_d, [v["video_id"] for v in videos])

    for v in videos:
        m = ana.get(v["video_id"], {})
        v["avg_view_duration_s"] = m.get("averageViewDuration")
        v["avg_pct_viewed"] = m.get("averageViewPercentage")
        v["subs_gained"] = m.get("subscribersGained")
        sched = f" sched={_utc_to_ist_label(v['publish_at'])}" if v.get("publish_at") else ""
        ret = f" ret={v['avg_pct_viewed']}%" if v.get("avg_pct_viewed") is not None else ""
        avd = f" avd={v['avg_view_duration_s']}s" if v.get("avg_view_duration_s") is not None else ""
        print(
            f"[{v['video_id']}] {v['privacy']}{sched} | {v['duration_s']:.0f}s | "
            f"views={v['views']} likes={v['likes']} cmts={v['comments']}{ret}{avd} | {v['title']}"
        )

    if args.sync_memory:
        log_path = REPO_ROOT / "memory" / "PRODUCTION_LOG.json"
        if log_path.exists():
            log = json.loads(log_path.read_text(encoding="utf-8-sig"))
            matched = 0
            for lv in log.get("videos", []):
                lt = _norm_title(lv.get("title", ""))
                existing_id = lv.get("yt_video_id")
                for yv in videos:
                    yt_norm = _norm_title(yv["title"])
                    if (existing_id and existing_id == yv["video_id"]) or (
                        lt and yt_norm and (lt in yt_norm or yt_norm in lt or lt[:24] == yt_norm[:24])
                    ):
                        lv["yt_video_id"] = yv["video_id"]
                        if yv["privacy"] == "public":
                            lv["status"] = "live"
                        elif yv["privacy"] == "unlisted":
                            lv["status"] = "unlisted"
                        elif yv["privacy"] == "private" and yv.get("publish_at"):
                            lv["status"] = "scheduled"
                            lv["scheduled_ist"] = _utc_to_ist_label(yv["publish_at"]) or yv["publish_at"]
                        a = lv.setdefault("analytics", {})
                        # Keep higher Studio-observed figure if API counter lags behind during initial burst
                        prev_views = a.get("views") or 0
                        a["views"] = max(prev_views, yv["views"])
                        a["likes"] = yv["likes"]
                        a["comments"] = yv["comments"]
                        if yv.get("avg_pct_viewed") is not None:
                            a["avg_pct_viewed"] = round(float(yv["avg_pct_viewed"]), 1)
                        if yv.get("subs_gained") is not None:
                            a["subs"] = max(a.get("subs") or 0, int(yv["subs_gained"]))
                        matched += 1
                        break
            log_path.write_text(json.dumps(log, indent=2, ensure_ascii=False), encoding="utf-8")
            print(f"Synced {matched} video(s) into {log_path}")
    return 0


def cmd_comments(args) -> int:
    sess = build_session()
    ch = get_my_channel(sess)
    resp = _api_get(
        sess,
        f"{YT_V3}/commentThreads",
        {
            "part": "snippet,replies",
            "allThreadsRelatedToChannelId": ch["id"],
            "maxResults": min(100, args.limit),
            "textFormat": "plainText",
            "order": "time",
        },
    )

    my_channel_id = ch["id"]
    count = 0
    for item in resp.get("items", []):
        top = item["snippet"]["topLevelComment"]
        ts = top["snippet"]
        replies = item.get("replies", {}).get("comments", [])
        is_self = ts.get("authorChannelId", {}).get("value") == my_channel_id
        creator_replied = any(
            r.get("snippet", {}).get("authorChannelId", {}).get("value") == my_channel_id
            for r in replies
        )
        if args.unreplied_only and (creator_replied or is_self):
            continue
        count += 1
        tag = "CREATOR_COMMENT" if is_self else ("REPLIED" if creator_replied else "NEEDS_REPLY")
        print(
            f"[{top['id']}] ({tag}) vid={ts.get('videoId')} author={ts.get('authorDisplayName')} "
            f"| {ts.get('publishedAt')}\n  > {ts.get('textDisplay', '').strip()}"
        )
    if count == 0:
        print("No matching comments found.")
    return 0


def cmd_reply(args) -> int:
    text = (args.text or "").strip()
    if not text:
        print("Reply text cannot be empty.", file=sys.stderr)
        return 1
    sess = build_session()
    res = _api_post(
        sess,
        f"{YT_V3}/comments",
        {"part": "snippet"},
        {"snippet": {"parentId": args.comment_id, "textOriginal": text}},
    )
    print(f"Posted reply id={res.get('id')} on comment={args.comment_id}")
    return 0


def cmd_insights_report(args) -> int:
    sess = build_session()
    ch = get_my_channel(sess)
    uploads_id = ch["contentDetails"]["relatedPlaylists"]["uploads"]
    videos = fetch_recent_videos(sess, uploads_id, limit=25)
    end_d = dt.date.today().isoformat()
    start_d = (dt.date.today() - dt.timedelta(days=args.days)).isoformat()
    ana = fetch_video_analytics(sess, start_d, end_d, [v["video_id"] for v in videos])
    aud = fetch_audience_diagnostics(sess, start_d, end_d)

    lines = [
        f"# GarryDox Live YouTube Report ({dt.datetime.now().strftime('%Y-%m-%d %H:%M IST')})",
        "",
        f"- **Channel:** {ch['snippet'].get('title')} (`{ch['snippet'].get('customUrl', ch['id'])}` / `{ch['id']}`)",
        f"- **Subscribers:** {ch['statistics'].get('subscriberCount')} | **Total Views:** {ch['statistics'].get('viewCount')} | **Public Videos:** {ch['statistics'].get('videoCount')}",
        "",
        "| Video | ID | Status / Schedule | Dur | Views | Likes | Comments | Avg % Viewed | AVD (s) | Loop Gap |",
        "| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |",
    ]
    zero_cmt_live = []
    long_videos = []
    for v in videos:
        m = ana.get(v["video_id"], {})
        status = f"Scheduled ({_utc_to_ist_label(v['publish_at'])})" if v.get("publish_at") else v["privacy"]
        if v["privacy"] == "public" and v["comments"] == 0:
            zero_cmt_live.append(f"{v['title']} (`{v['video_id']}`)")
        if v["duration_s"] > 42:
            long_videos.append(f"{v['title'][:32]} ({v['duration_s']:.0f}s)")
        pct = m.get("averageViewPercentage")
        pct_str = f"{pct:.2f}%" if isinstance(pct, (int, float)) else "-"
        loop_flag = "OK (100%+)" if isinstance(pct, (int, float)) and pct >= 100.0 else (
            f"BELOW 100% (LOV {v['duration_s']:.0f}s)" if isinstance(pct, (int, float)) else "-"
        )
        lines.append(
            f"| {v['title'][:45]} | `{v['video_id']}` | {status} | {v['duration_s']:.0f}s | {v['views']} | "
            f"{v['likes']} | {v['comments']} | {pct_str} | "
            f"{m.get('averageViewDuration', '-')} | {loop_flag} |"
        )

    lines += ["", f"## Audience & Algorithm Breakdown ({args.days}d, ~48h lag)"]
    sub_rows = {r.get("subscribedStatus"): r for r in aud.get("subscribed_status", [])}
    if sub_rows:
        unsub = sub_rows.get("UNSUBSCRIBED", {})
        sub = sub_rows.get("SUBSCRIBED", {})
        lines.append(
            f"- **Subscribed vs Unsubscribed:** UNSUB={unsub.get('views') or 0} views (`{unsub.get('averageViewDuration') or 0}s` AVD / `{(unsub.get('averageViewPercentage') or 0):.1f}%`), "
            f"SUB={sub.get('views') or 0} views (`{sub.get('averageViewDuration') or 0}s` AVD / `{(sub.get('averageViewPercentage') or 0):.1f}%`) "
            "-> keep `notifySubscribers=false` for Shorts."
        )
    dev_rows = aud.get("device_type", [])
    total_dev_views = sum((r.get("views") or 0) for r in dev_rows) or 1
    if dev_rows:
        dev_summary = ", ".join(
            f"{r['deviceType']}: {r.get('views') or 0} ({100.0 * (r.get('views') or 0) / total_dev_views:.1f}%, "
            f"{r.get('averageViewDuration') or 0}s AVD, {(r.get('averageViewPercentage') or 0):.1f}%)"
            for r in dev_rows[:4]
        )
        lines.append(f"- **Device Mix (TV Push Check):** {dev_summary}")
    ctry_rows = aud.get("countries", [])
    if ctry_rows:
        total_c = sum((r.get("views") or 0) for r in ctry_rows) or 1
        top_c = ", ".join(
            f"{r['country']}: {r.get('views') or 0} ({100.0 * (r.get('views') or 0) / total_c:.1f}%, {(r.get('averageViewPercentage') or 0):.1f}%)"
            for r in ctry_rows[:5]
        )
        lines.append(f"- **Top Countries (Geo/RPM Mix):** {top_c}")

    if zero_cmt_live or long_videos:
        lines += ["", "## Engagement & Retention Action Items"]
        if zero_cmt_live:
            lines.append(f"- Live Shorts with `0` comments (add Pinned Comment!): {', '.join(zero_cmt_live)}")
        if long_videos:
            lines.append(
                f"- Duration > 42s target (fit 30-40s via tighter cuts or 1.3-1.5x pacing): {', '.join(long_videos[:6])}"
            )

    out_md = REPO_ROOT / "memory" / "YT_LIVE_SNAPSHOT.md"
    out_md.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
    print(f"\nSaved report -> {out_md}")
    return 0


def _load_studio_csv(csv_path: Path) -> dict[str, dict[str, Any]]:
    """Parse a YouTube Studio Table data CSV export by video ID or normalized title."""
    import csv

    out: dict[str, dict[str, Any]] = {}
    if not csv_path.exists():
        raise FileNotFoundError(f"Studio CSV not found: {csv_path}")
    with csv_path.open("r", encoding="utf-8-sig", newline="") as fh:
        reader = csv.DictReader(fh)
        for row in reader:
            vid = (row.get("Content") or row.get("Video ID") or "").strip()
            title = (row.get("Video title") or row.get("Title") or "").strip()
            if not vid and not title:
                continue
            if vid.lower() == "total" or title.lower() == "total":
                continue

            def _num(keys: tuple[str, ...]) -> float | None:
                for k in keys:
                    val = row.get(k)
                    if val is not None and str(val).strip() not in ("", "-", "—"):
                        cleaned = str(val).replace("%", "").replace(",", "").strip()
                        try:
                            return float(cleaned)
                        except ValueError:
                            return None
                return None

            rec = {
                "stayed_to_watch_pct": _num(("Stayed to watch (%)", "Viewed (%)", "Viewed (vs. swiped away) (%)")),
                "swiped_away_pct": _num(("Swiped away (%)",)),
                "shown_in_feed": _num(("Shown in feed", "Feed impressions", "Impressions")),
                "new_viewers": _num(("New viewers",)),
                "returning_viewers": _num(("Returning viewers",)),
                "unique_viewers": _num(("Unique viewers",)),
            }
            if vid:
                out[vid] = rec
            if title:
                out[_norm_title(title)] = rec
    return out


def cmd_track(args) -> int:
    sess = build_session()
    ch = get_my_channel(sess)
    uploads_id = ch["contentDetails"]["relatedPlaylists"]["uploads"]
    videos = fetch_recent_videos(sess, uploads_id, limit=args.limit)

    now = dt.datetime.now(dt.timezone.utc)
    end_d = dt.date.today().isoformat()
    start_d = (dt.date.today() - dt.timedelta(days=args.days)).isoformat()
    ana = fetch_video_analytics(sess, start_d, end_d, [v["video_id"] for v in videos])
    ch_traffic = fetch_traffic_sources(sess, start_d, end_d)

    studio_data: dict[str, dict[str, Any]] = {}
    if getattr(args, "studio_csv", None):
        studio_data = _load_studio_csv(Path(args.studio_csv))

    track_json_path = REPO_ROOT / "memory" / "AUDIENCE_TRACKING.json"
    if track_json_path.exists():
        store = json.loads(track_json_path.read_text(encoding="utf-8-sig"))
    else:
        store = {"channel": ch["id"], "videos": {}, "channel_snapshots": []}

    store["last_updated_ist"] = dt.datetime.now().strftime("%Y-%m-%d %H:%M IST")
    store["channel_snapshots"] = (
        store.get("channel_snapshots", [])[-29:]
        + [
            {
                "timestamp_ist": store["last_updated_ist"],
                "subscribers": int(ch["statistics"].get("subscriberCount", 0)),
                "views_total": int(ch["statistics"].get("viewCount", 0)),
                "traffic_sources_30d": ch_traffic,
            }
        ]
    )

    md_lines = [
        f"# GarryDox 24h / 72h / 7d Audience Tracking ({store['last_updated_ist']})",
        "",
        f"- **Channel:** {ch['snippet'].get('title')} (`{ch['snippet'].get('customUrl', ch['id'])}`) | **Subs:** {ch['statistics'].get('subscriberCount')} | **Total Views:** {ch['statistics'].get('viewCount')}",
        "",
        "| Video | ID | Window | Dur | Data Views | Ana Views | AVD | Avg % | Likes | Cmts | Shares | Subs+ | Stayed % (Studio) |",
        "| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]

    for v in videos:
        vid = v["video_id"]
        if v["privacy"] != "public" and v["views"] == 0:
            continue
        pub_dt = None
        age_h = 0.0
        if v.get("published_at"):
            try:
                pub_dt = dt.datetime.fromisoformat(v["published_at"].replace("Z", "+00:00"))
                age_h = max(0.0, (now - pub_dt).total_seconds() / 3600.0)
            except ValueError:
                age_h = 0.0
        window = args.window if getattr(args, "window", "auto") != "auto" else _classify_checkpoint_window(age_h)

        m = ana.get(vid, {})
        ts = fetch_traffic_sources(sess, start_d, end_d, video_id=vid) if v["views"] > 0 else []
        ret_raw = fetch_retention_curve(sess, start_d, end_d, vid) if v["views"] > 0 else []
        ret_sum = _summarize_retention_curve(ret_raw, v["duration_s"])
        st_rec = studio_data.get(vid) or studio_data.get(_norm_title(v["title"])) or {}

        checkpoint_rec = {
            "recorded_at_ist": store["last_updated_ist"],
            "age_hours": round(age_h, 1),
            "data_api_views": v["views"],
            "likes": v["likes"],
            "comments": v["comments"],
            "analytics_api": {
                "views": m.get("views"),
                "minutes_watched": m.get("estimatedMinutesWatched"),
                "avd_s": m.get("averageViewDuration"),
                "avg_pct_viewed": m.get("averageViewPercentage"),
                "shares": m.get("shares"),
                "subs_gained": m.get("subscribersGained"),
                "subs_lost": m.get("subscribersLost"),
            },
            "traffic_sources": ts,
            "retention_summary": ret_sum,
            "studio_metrics": st_rec if st_rec else None,
        }

        ventry = store["videos"].setdefault(
            vid,
            {
                "video_id": vid,
                "title": v["title"],
                "published_at": v.get("published_at"),
                "duration_s": v["duration_s"],
                "checkpoints": {},
            },
        )
        ventry["title"] = v["title"]
        ventry["checkpoints"][window] = checkpoint_rec
        ventry["checkpoints"]["latest"] = checkpoint_rec

        stayed = f"{st_rec['stayed_to_watch_pct']}%" if st_rec.get("stayed_to_watch_pct") is not None else "-"
        md_lines.append(
            f"| {v['title'][:36]} | `{vid}` | `{window}` ({age_h:.0f}h) | {v['duration_s']:.0f}s | "
            f"{v['views']} | {m.get('views', '-')} | {m.get('averageViewDuration', '-')}s | "
            f"{m.get('averageViewPercentage', '-')}% | {v['likes']} | {v['comments']} | "
            f"{m.get('shares', '-')} | {m.get('subscribersGained', '-')} | {stayed} |"
        )

    track_json_path.parent.mkdir(parents=True, exist_ok=True)
    track_json_path.write_text(json.dumps(store, indent=2, ensure_ascii=False), encoding="utf-8")
    track_md_path = REPO_ROOT / "memory" / "AUDIENCE_TRACKING.md"
    track_md_path.write_text("\n".join(md_lines) + "\n", encoding="utf-8")
    print("\n".join(md_lines))
    print(f"\nSaved tracking -> {track_json_path} & {track_md_path}")
    return 0


def cmd_update_video(args) -> int:
    sess = build_session()
    want_snippet = any(x is not None for x in (args.title, args.desc, args.tags))
    want_status = getattr(args, "privacy", None) is not None
    if not want_snippet and not want_status:
        raise ValueError("Provide at least one of --title, --desc, --tags, or --privacy.")

    fetch_parts = ",".join(p for p, cond in (("snippet", want_snippet), ("status", want_status)) if cond)
    cur = _api_get(sess, f"{YT_V3}/videos", {"part": fetch_parts, "id": args.video_id})
    items = cur.get("items", [])
    if not items:
        raise RuntimeError(f"Video not found: {args.video_id}")

    payload: dict[str, Any] = {"id": args.video_id}
    if want_snippet:
        sn = items[0]["snippet"]
        new_sn: dict[str, Any] = {
            "title": args.title.strip() if args.title else sn["title"],
            "description": args.desc if args.desc is not None else sn.get("description", ""),
            "categoryId": sn.get("categoryId", "24"),
        }
        if sn.get("defaultLanguage"):
            new_sn["defaultLanguage"] = sn["defaultLanguage"]
        if sn.get("defaultAudioLanguage"):
            new_sn["defaultAudioLanguage"] = sn["defaultAudioLanguage"]

        if args.tags is not None:
            tags = [t.strip() for t in args.tags.split(",") if t.strip()]
            if sum(len(t) for t in tags) > 480:
                raise ValueError("Combined tags exceed safe 480-character limit.")
            new_sn["tags"] = tags
        elif sn.get("tags"):
            new_sn["tags"] = sn["tags"]

        if len(new_sn["title"]) > 100:
            raise ValueError(f"Title exceeds 100 chars ({len(new_sn['title'])}).")
        payload["snippet"] = new_sn

    if want_status:
        st = items[0].get("status", {})
        new_st: dict[str, Any] = {
            "privacyStatus": args.privacy,
            "selfDeclaredMadeForKids": st.get("selfDeclaredMadeForKids", False),
            "embeddable": st.get("embeddable", True),
        }
        if "publicStatsViewable" in st:
            new_st["publicStatsViewable"] = st["publicStatsViewable"]
        if "license" in st:
            new_st["license"] = st["license"]
        if args.privacy == "private" and st.get("publishAt"):
            new_st["publishAt"] = st["publishAt"]
        payload["status"] = new_st

    res = _api_put(sess, f"{YT_V3}/videos", {"part": fetch_parts}, payload)
    out_sn = res.get("snippet", {})
    out_st = res.get("status", {})
    parts_msg = [f"Updated [{args.video_id}]"]
    if want_snippet:
        parts_msg.append(
            f"title={out_sn.get('title')!r} | tags={len(out_sn.get('tags', []))} | desc_len={len(out_sn.get('description', ''))}"
        )
    if want_status:
        parts_msg.append(f"privacy={out_st.get('privacyStatus')}")
    print(" ".join(parts_msg))
    return 0


def cmd_add_comment(args) -> int:
    text = (args.text or "").strip()
    if not text:
        print("Comment text cannot be empty.", file=sys.stderr)
        return 1
    sess = build_session()
    ch = get_my_channel(sess)
    res = _api_post(
        sess,
        f"{YT_V3}/commentThreads",
        {"part": "snippet"},
        {
            "snippet": {
                "channelId": ch["id"],
                "videoId": args.video_id,
                "topLevelComment": {"snippet": {"textOriginal": text}},
            }
        },
    )
    print(f"Posted top-level comment id={res.get('id')} on video={args.video_id}")
    return 0


PENDING_COMMENTS_PATH = REPO_ROOT / "memory" / "PENDING_YT_COMMENTS.json"


def _queue_pending_comment(vid_id: str, comment_text: str, path: Path = PENDING_COMMENTS_PATH) -> None:
    data: dict[str, str] = {}
    if path.exists():
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            data = {}
    data[vid_id] = comment_text.strip()
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def collect_kit_pinned_comments(
    shorts_dir: Path | None = None, pending_path: Path = PENDING_COMMENTS_PATH
) -> tuple[dict[str, str], dict[str, str]]:
    """Return (by_video_id, by_norm_title) maps of prepared pinned comments from kits + pending queue."""
    by_id: dict[str, str] = {}
    by_title: dict[str, str] = {}
    sdir = shorts_dir or (REPO_ROOT / "shorts")
    if sdir.exists():
        for kit in sorted(sdir.glob("*/YOUTUBE_KIT.md")):
            txt = kit.read_text(encoding="utf-8")
            m_cmt = re.search(
                r"##\s+(?:Mandatory\s+)?Pinned Comment[^\n]*\n+`([^`\n]+)`",
                txt,
                re.IGNORECASE,
            )
            if not m_cmt:
                continue
            cmt = m_cmt.group(1).strip()
            m_id = re.search(r"YouTube Video ID:\*\*\s*`([A-Za-z0-9_-]{6,})`", txt)
            if m_id:
                by_id[m_id.group(1)] = cmt
            for m_title in re.finditer(
                r"(?:###\s+(?:Live\s+)?Title[^\n]*\n+|-\s+\*\*Primary Title:\*\*\s*)`([^`\n]+)`",
                txt,
            ):
                nt = _norm_title(m_title.group(1))
                if nt:
                    by_title[nt] = cmt

    if pending_path.exists():
        try:
            queued = json.loads(pending_path.read_text(encoding="utf-8"))
            if isinstance(queued, dict):
                for vid, txt in queued.items():
                    if str(txt).strip():
                        by_id[str(vid)] = str(txt).strip()
        except Exception:
            pass
    return by_id, by_title


def cmd_sync_comments(args) -> int:
    """Post prepared Pinned Comments onto any live public Short currently sitting at 0 comments."""
    sess = build_session()
    ch = get_my_channel(sess)
    uploads_id = ch["contentDetails"]["relatedPlaylists"]["uploads"]
    videos = fetch_recent_videos(sess, uploads_id, limit=args.limit)
    by_id, by_title = collect_kit_pinned_comments()

    posted = 0
    for v in videos:
        vid = v["video_id"]
        if v["privacy"] != "public" or v["comments"] > 0:
            continue
        text = by_id.get(vid) or by_title.get(_norm_title(v["title"]))
        if not text:
            print(f"SKIP [{vid}] 0 comments, no kit/queued comment matched: {v['title']!r}")
            continue
        if args.dry_run:
            print(f"WOULD_POST [{vid}] {v['title']!r} <- {text}")
            posted += 1
            continue
        res = _api_post(
            sess,
            f"{YT_V3}/commentThreads",
            {"part": "snippet"},
            {
                "snippet": {
                    "channelId": ch["id"],
                    "videoId": vid,
                    "topLevelComment": {"snippet": {"textOriginal": text}},
                }
            },
        )
        print(f"POSTED [{vid}] comment_id={res.get('id')} <- {text}")
        posted += 1

    if not args.dry_run and PENDING_COMMENTS_PATH.exists():
        try:
            queued = json.loads(PENDING_COMMENTS_PATH.read_text(encoding="utf-8"))
            pub_zero_free = {v["video_id"] for v in videos if v["privacy"] == "public" and v["comments"] > 0}
            rem = {k: val for k, val in queued.items() if k not in pub_zero_free}
            if len(rem) != len(queued):
                PENDING_COMMENTS_PATH.write_text(json.dumps(rem, indent=2, ensure_ascii=False), encoding="utf-8")
        except Exception:
            pass

    if posted == 0:
        stamp = dt.datetime.now().strftime("%Y-%m-%d %H:%M IST")
        print(f"[{stamp}] All live public videos already have comments (or none due).")
    return 0


def write_comment_scheduler_wrapper(wrapper_path: Path | None = None) -> Path:
    """Write a short .cmd launcher so schtasks /TR stays within Windows' 261-char limit."""
    script_path = Path(__file__).resolve()
    target = wrapper_path or (script_path.parent / "run_yt_comments.cmd")
    log_path = (REPO_ROOT / "memory" / "yt_comment_sync.log").resolve()
    content = (
        "@echo off\r\n"
        f'cd /d "{REPO_ROOT.resolve()}"\r\n'
        f'"{sys.executable}" "{script_path}" sync-comments --limit 20 >> "{log_path}" 2>&1\r\n'
    )
    target.write_text(content, encoding="utf-8")
    return target


def build_comment_schtasks_args(wrapper_path: Path | None = None) -> list[str]:
    target = wrapper_path or (Path(__file__).resolve().parent / "run_yt_comments.cmd")
    tr_cmd = f'"{target.resolve()}"'
    if len(tr_cmd) > 260:
        raise ValueError(f"Scheduler /TR command exceeds 260 chars ({len(tr_cmd)}): {tr_cmd}")
    return [
        "schtasks",
        "/Create",
        "/TN",
        "GarryDox_YT_Comment_Sync",
        "/SC",
        "MINUTE",
        "/MO",
        "15",
        "/TR",
        tr_cmd,
        "/F",
    ]


def cmd_install_comment_scheduler(args) -> int:
    import subprocess

    wrapper = write_comment_scheduler_wrapper()
    cmd = build_comment_schtasks_args(wrapper)
    print(f"Comment scheduler launcher written: {wrapper}")
    print("Windows Task Scheduler command:")
    print("  " + " ".join(cmd))
    if not args.apply:
        print("Dry-run only. Re-run with `--apply` to register GarryDox_YT_Comment_Sync.")
        return 0
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if proc.returncode != 0:
        raise RuntimeError(f"schtasks failed: {proc.stderr or proc.stdout}")
    print(proc.stdout.strip() or "Task GarryDox_YT_Comment_Sync registered.")
    ps_cmd = (
        "$s = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries "
        "-DontStopIfGoingOnBatteries -StartWhenAvailable "
        "-ExecutionTimeLimit (New-TimeSpan -Minutes 5); "
        "Set-ScheduledTask -TaskName 'GarryDox_YT_Comment_Sync' -Settings $s | Out-Null"
    )
    subprocess.run(["powershell", "-NoProfile", "-Command", ps_cmd], capture_output=True, text=True, check=False)
    return 0


def cmd_update_channel(args) -> int:
    sess = build_session()
    cur = _api_get(sess, f"{YT_V3}/channels", {"part": "brandingSettings", "mine": "true"})
    items = cur.get("items", [])
    if not items:
        raise RuntimeError("No channel found.")
    ch_id = items[0]["id"]
    bs = items[0].get("brandingSettings", {})
    ch_cfg = dict(bs.get("channel", {}))
    if args.keywords_csv is not None:
        terms = [t.strip() for t in args.keywords_csv.split(",") if t.strip()]
        ch_cfg["keywords"] = " ".join(f'"{t}"' if " " in t else t for t in terms)
    elif args.keywords is not None:
        ch_cfg["keywords"] = args.keywords
    if args.description is not None:
        ch_cfg["description"] = args.description
    res = _api_put(
        sess,
        f"{YT_V3}/channels",
        {"part": "brandingSettings"},
        {"id": ch_id, "brandingSettings": {"channel": ch_cfg}},
    )
    out_kw = res.get("brandingSettings", {}).get("channel", {}).get("keywords", "")
    print(f"Updated channel [{ch_id}] keywords={out_kw!r}")
    return 0


def _to_utc_iso(ts_str: str) -> str:
    """Convert '2026-12-04 16:30 IST' or ISO string into UTC ISO-8601 ('...Z')."""
    s = ts_str.strip()
    if s.upper().endswith("IST"):
        core = s[:-3].strip()
        naive = dt.datetime.fromisoformat(core)
        ist_dt = naive.replace(tzinfo=dt.timezone(dt.timedelta(hours=5, minutes=30)))
        return ist_dt.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    parsed = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=dt.timezone.utc)
    return parsed.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _load_thumb_bytes(path: Path) -> tuple[bytes, str]:
    raw = path.read_bytes()
    if len(raw) <= 1_950_000:
        ctype = "image/png" if path.suffix.lower() == ".png" else "image/jpeg"
        return raw, ctype
    import subprocess
    proc = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-q:v", "2", "-f", "image2pipe", "-vcodec", "mjpeg", "-"],
        capture_output=True,
        check=True,
    )
    if not proc.stdout or len(proc.stdout) > 2_000_000:
        raise ValueError(f"Thumbnail exceeds 2MB even after JPEG conversion: {len(proc.stdout)}")
    return proc.stdout, "image/jpeg"


def cmd_set_thumbnail(args) -> int:
    thumb_path = Path(args.thumbnail)
    if not thumb_path.exists():
        raise FileNotFoundError(f"Thumbnail file not found: {thumb_path}")
    tbytes, ctype = _load_thumb_bytes(thumb_path)
    sess = build_session()
    t_resp = sess.post(
        "https://www.googleapis.com/upload/youtube/v3/thumbnails/set",
        params={"videoId": args.video_id, "uploadType": "media"},
        data=tbytes,
        headers={"Content-Type": ctype},
        timeout=30,
    )
    if not t_resp.ok:
        raise RuntimeError(f"Thumbnail set failed ({t_resp.status_code}): {t_resp.text[:400]}")
    print(f"Thumbnail set OK for video={args.video_id} ({ctype}, {len(tbytes) // 1024} KB)")
    return 0


def cmd_upload(args) -> int:
    vid_path = Path(args.file)
    sys.path.insert(0,str(REPO_ROOT/'js-studio'))
    from tools.production_lock import upload_check
    upload_check(vid_path.resolve())
    if not vid_path.exists():
        raise FileNotFoundError(f"Video file not found: {vid_path}")

    desc = args.desc or ""
    if args.desc_file:
        desc = Path(args.desc_file).read_text(encoding="utf-8").strip()

    # Auto-append CC-BY music attribution if work/audio_attribution.txt exists next to video or CWD
    attr_candidates = [
        vid_path.parent.parent / "work" / "audio_attribution.txt",
        Path("work/audio_attribution.txt"),
    ]
    for apath in attr_candidates:
        if apath.exists():
            credit = apath.read_text(encoding="utf-8").strip()
            if credit and "incompetech.com" not in desc.lower() and credit.splitlines()[0].lower() not in desc.lower():
                desc = f"{desc}\n\n{credit}".strip()
            break

    tags = [t.strip() for t in (args.tags or "").split(",") if t.strip()]
    if sum(len(t) for t in tags) > 480:
        raise ValueError("Combined tags exceed safe 480-character limit.")

    title = args.title.strip()
    if len(title) > 100:
        raise ValueError(f"Title exceeds 100 chars ({len(title)}).")

    status_obj: dict[str, Any] = {
        "privacyStatus": "private" if args.publish_at else args.privacy,
        "selfDeclaredMadeForKids": False,
        "embeddable": True,
    }
    if args.publish_at:
        status_obj["publishAt"] = _to_utc_iso(args.publish_at)

    body = {
        "snippet": {
            "title": title,
            "description": desc,
            "tags": tags,
            "categoryId": args.category,
            "defaultLanguage": args.title_lang,
            "defaultAudioLanguage": args.audio_lang,
        },
        "status": status_obj,
    }

    sess = build_session()
    file_size = vid_path.stat().st_size
    notify_subs = bool(getattr(args, "notify_subscribers", False))
    init_resp = sess.post(
        "https://www.googleapis.com/upload/youtube/v3/videos",
        params={
            "uploadType": "resumable",
            "part": "snippet,status",
            "notifySubscribers": "true" if notify_subs else "false",
        },
        json=body,
        headers={
            "X-Upload-Content-Length": str(file_size),
            "X-Upload-Content-Type": "video/mp4",
        },
        timeout=30,
    )
    if not init_resp.ok:
        raise RuntimeError(f"Upload init failed ({init_resp.status_code}): {init_resp.text[:500]}")
    upload_url = init_resp.headers["Location"]

    chunk_size = 8 * 1024 * 1024
    uploaded = None
    with vid_path.open("rb") as fh:
        offset = 0
        while offset < file_size:
            chunk = fh.read(chunk_size)
            end = offset + len(chunk) - 1
            put_resp = sess.put(
                upload_url,
                data=chunk,
                headers={
                    "Content-Length": str(len(chunk)),
                    "Content-Range": f"bytes {offset}-{end}/{file_size}",
                    "Content-Type": "video/mp4",
                },
                timeout=120,
            )
            if put_resp.status_code in (200, 201):
                uploaded = put_resp.json()
                break
            if put_resp.status_code == 308:
                offset = end + 1
                continue
            raise RuntimeError(f"Chunk upload failed ({put_resp.status_code}): {put_resp.text[:500]}")

    if not uploaded or not uploaded.get("id"):
        raise RuntimeError("Upload finished without returning video ID.")
    vid_id = uploaded["id"]
    print(f"Uploaded video id={vid_id} ({file_size / (1024 * 1024):.2f} MiB)")

    if args.thumbnail:
        thumb_path = Path(args.thumbnail)
        if thumb_path.exists():
            tbytes, ctype = _load_thumb_bytes(thumb_path)
            t_resp = sess.post(
                "https://www.googleapis.com/upload/youtube/v3/thumbnails/set",
                params={"videoId": vid_id, "uploadType": "media"},
                data=tbytes,
                headers={"Content-Type": ctype},
                timeout=30,
            )
            if t_resp.ok:
                print(f"Thumbnail set OK ({ctype}, {len(tbytes) // 1024} KB)")
            else:
                print(f"Thumbnail API notice ({t_resp.status_code}): {t_resp.text[:250]}")

    if args.comment:
        try:
            ch = get_my_channel(sess)
            c_res = _api_post(
                sess,
                f"{YT_V3}/commentThreads",
                {"part": "snippet"},
                {
                    "snippet": {
                        "channelId": ch["id"],
                        "videoId": vid_id,
                        "topLevelComment": {"snippet": {"textOriginal": args.comment.strip()}},
                    }
                },
            )
            print(f"Posted engagement comment id={c_res.get('id')} on video={vid_id}")
        except RuntimeError as exc:
            _queue_pending_comment(vid_id, args.comment)
            print(f"Comment queued in {PENDING_COMMENTS_PATH.name} for post-publish `sync-comments`: {exc}")

    check = _api_get(sess, f"{YT_V3}/videos", {"part": "snippet,status", "id": vid_id})["items"][0]
    st = check.get("status", {})
    sn = check.get("snippet", {})
    print(
        f"VERIFIED [{vid_id}] title={sn.get('title')!r} | privacy={st.get('privacyStatus')} "
        f"| publishAt={_utc_to_ist_label(st.get('publishAt'))} | uploadStatus={st.get('uploadStatus')} "
        f"| rejection={st.get('rejectionReason')} | tags={len(sn.get('tags', []))} "
        f"| audioLang={sn.get('defaultAudioLanguage')} | madeForKids={st.get('selfDeclaredMadeForKids')}"
    )
    return 0


def main() -> int:
    p = argparse.ArgumentParser(description="GarryDox YouTube Data & Analytics Sync CLI")
    sub = p.add_subparsers(dest="cmd", required=True)

    sub.add_parser("auth", help="Authenticate YouTube OAuth desktop flow cleanly")

    p_ov = sub.add_parser("overview", help="Fetch channel overview metrics")
    p_ov.add_argument("--days", type=int, default=28)

    p_vid = sub.add_parser("videos", help="List recent videos & analytics")
    p_vid.add_argument("--limit", type=int, default=20)
    p_vid.add_argument("--days", type=int, default=30)
    p_vid.add_argument("--sync-memory", action="store_true")

    p_cm = sub.add_parser("comments", help="List recent comments across channel")
    p_cm.add_argument("--limit", type=int, default=30)
    p_cm.add_argument("--unreplied-only", action="store_true")

    p_rp = sub.add_parser("reply", help="Reply to an audience comment")
    p_rp.add_argument("--comment-id", required=True)
    p_rp.add_argument("--text", required=True)

    p_ac = sub.add_parser("add-comment", help="Post top-level comment on a video")
    p_ac.add_argument("--video-id", required=True)
    p_ac.add_argument("--text", required=True)

    p_sc = sub.add_parser("sync-comments", help="Auto-post queued/kit comments on live public Shorts with 0 comments")
    p_sc.add_argument("--limit", type=int, default=20)
    p_sc.add_argument("--dry-run", action="store_true")

    p_ics = sub.add_parser("install-comment-scheduler", help="Register Windows Task Scheduler to auto-run sync-comments every 15m")
    p_ics.add_argument("--apply", action="store_true")

    p_uv = sub.add_parser("update-video", help="Update video title, description, tags, or privacy safely")
    p_uv.add_argument("--video-id", required=True)
    p_uv.add_argument("--title")
    p_uv.add_argument("--desc")
    p_uv.add_argument("--tags", help="Comma-separated tag list")
    p_uv.add_argument("--privacy", choices=["public", "unlisted", "private"], help="Set video privacy status")

    p_st = sub.add_parser("set-thumbnail", help="Upload custom thumbnail for an existing YouTube video")
    p_st.add_argument("--video-id", required=True)
    p_st.add_argument("--thumbnail", required=True)

    p_uc = sub.add_parser("update-channel", help="Update channel branding keywords/description")
    p_uc.add_argument("--keywords")
    p_uc.add_argument("--keywords-csv", help="Comma-separated channel keywords (auto-quoted safely)")
    p_uc.add_argument("--description")

    p_up = sub.add_parser("upload", help="Resumable upload & schedule video with metadata/thumbnail/comment")
    p_up.add_argument("--file", required=True)
    p_up.add_argument("--title", required=True)
    p_up.add_argument("--desc", default="")
    p_up.add_argument("--desc-file", help="Path to UTF-8 text file for description")
    p_up.add_argument("--tags", default="")
    p_up.add_argument("--publish-at", help="Schedule timestamp e.g. '2026-12-04 16:30 IST'")
    p_up.add_argument("--privacy", default="private", choices=["private", "unlisted", "public"])
    p_up.add_argument("--category", default="24")
    p_up.add_argument("--audio-lang", default="hi")
    p_up.add_argument("--title-lang", default="hi")
    p_up.add_argument("--thumbnail")
    p_up.add_argument("--comment")
    p_up.add_argument(
        "--notify-subscribers",
        action=argparse.BooleanOptionalAction,
        default=False,
        help="Push to subscriber feed/notifications (default: False for Shorts cold-feed reach)",
    )

    p_ir = sub.add_parser("insights-report", help="Generate markdown insights report")
    p_ir.add_argument("--days", type=int, default=30)

    p_tr = sub.add_parser("track", help="Record 24h/72h/7d audience tracking checkpoint in memory/")
    p_tr.add_argument("--limit", type=int, default=20)
    p_tr.add_argument("--days", type=int, default=30)
    p_tr.add_argument("--window", default="auto", choices=["auto", "pre_24h", "24h", "72h", "7d"])
    p_tr.add_argument("--studio-csv", help="Optional YouTube Studio CSV export for Stayed-to-watch / Swiped-away")

    args = p.parse_args()
    dispatch = {
        "auth": cmd_auth,
        "overview": cmd_overview,
        "videos": cmd_videos,
        "comments": cmd_comments,
        "reply": cmd_reply,
        "add-comment": cmd_add_comment,
        "sync-comments": cmd_sync_comments,
        "install-comment-scheduler": cmd_install_comment_scheduler,
        "update-video": cmd_update_video,
        "set-thumbnail": cmd_set_thumbnail,
        "update-channel": cmd_update_channel,
        "upload": cmd_upload,
        "insights-report": cmd_insights_report,
        "track": cmd_track,
    }
    try:
        return dispatch[args.cmd](args)
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
