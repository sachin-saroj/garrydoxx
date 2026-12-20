#!/usr/bin/env python3
"""Official Meta Instagram Graph API + Reels Scheduler CLI for GarryDox (@garrydoxx).

Mirrors `yt_sync.py` for end-to-end Instagram automation:
  - Long-lived 60-day OAuth token exchange & auto-discovery of linked IG Business Account
  - Direct local MP4 upload via Meta Resumable Upload (`rupload.facebook.com`) — no Google Drive needed
  - Local IST daily schedule queue (`ig-ready/ig_schedule.json`) + `run-due` + Windows Task Scheduler setup
  - Profile overview, Reel insights (`views`, `reach`, `likes`, `comments`, `shares`, `saved`), comments & replies

Usage:
  python ig_sync.py auth --app-id <ID> --app-secret <SECRET> --short-token <TOKEN>
  python ig_sync.py refresh-token
  python ig_sync.py queue-init [--start-date 2026-12-08]
  python ig_sync.py queue-status
  python ig_sync.py run-due [--dry-run] [--max-per-run 1]
  python ig_sync.py publish --file ig-ready/12-The-5-Second-Undo-Watch.mp4 --caption "..."
  python ig_sync.py overview
  python ig_sync.py reels [--limit 20]
  python ig_sync.py comments [--limit 25] [--unreplied-only]
  python ig_sync.py reply --comment-id <ID> --text "..."
  python ig_sync.py insights-report [--limit 15]
  python ig_sync.py install-scheduler [--apply]
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any

import requests

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

IST_TZ = dt.timezone(dt.timedelta(hours=5, minutes=30))
GRAPH_VERSION = os.environ.get("GARRYDOX_IG_GRAPH_VERSION", "v22.0")
GRAPH_BASE = f"https://graph.facebook.com/{GRAPH_VERSION}"
RUPLOAD_BASE = f"https://rupload.facebook.com/ig-api-upload/{GRAPH_VERSION}"

MAX_CAPTION_CHARS = 2200
MAX_REEL_BYTES = 100 * 1024 * 1024  # 100 MiB safe limit for Reels upload


def find_repo_root() -> Path:
    here = Path(__file__).resolve()
    for p in [Path.cwd(), here.parent, here.parents[2], here.parents[3]]:
        if (p / "memory" / "PRODUCTION_LOG.json").exists():
            return p
    return Path.cwd()


REPO_ROOT = find_repo_root()
APP_CONFIG_PATH = Path(
    os.environ.get(
        "GARRYDOX_IG_APP_CONFIG",
        str(REPO_ROOT / "secrets" / "instagram_app.json"),
    )
)
TOKEN_PATH = Path(
    os.environ.get(
        "GARRYDOX_IG_TOKEN_FILE",
        str(REPO_ROOT / "secrets" / "instagram_token.json"),
    )
)
DRIVE_CLIENT_SECRET_PATH = Path(
    os.environ.get(
        "GARRYDOX_DRIVE_CLIENT_SECRET",
        str(
            REPO_ROOT / "secrets" / "drive_client_secret.json"
            if (REPO_ROOT / "secrets" / "drive_client_secret.json").exists()
            else REPO_ROOT / "secrets" / "youtube_client_secret.json"
        ),
    )
)
DRIVE_TOKEN_PATH = Path(
    os.environ.get(
        "GARRYDOX_DRIVE_TOKEN",
        str(REPO_ROOT / "secrets" / "drive_token.json"),
    )
)
DRIVE_SCOPES = ["https://www.googleapis.com/auth/drive.file"]
DEFAULT_QUEUE_PATH = REPO_ROOT / "ig-ready" / "ig_schedule.json"
DEFAULT_KIT_PATH = REPO_ROOT / "ig-ready" / "IG_REELS_AUTOMATION_KIT.md"


# ---------------------------------------------------------------------------
# Time & Schedule Helpers
# ---------------------------------------------------------------------------

def _ist_slot_time_for_date(d: dt.date) -> str:
    """Return research-backed India peak pre-index IST posting time (HH:MM) for a date.

    Mon-Thu: 19:00 (indexes before 19:30-21:30 peak)
    Fri:     18:00 (indexes before 18:00-20:00 early-weekend peak)
    Sat:     11:00 (indexes for 11:00-13:00 midday peak)
    Sun:     19:30 (indexes before 20:00-22:00 Sunday night peak)
    """
    wd = d.weekday()  # Mon=0 .. Sun=6
    if wd == 4:
        return "18:00"
    if wd == 5:
        return "11:00"
    if wd == 6:
        return "19:30"
    return "19:00"


def _parse_ist_ts(ts_str: str) -> dt.datetime:
    """Parse '2026-12-08 19:30 IST' or ISO timestamp into an IST-aware datetime."""
    s = ts_str.strip()
    if s.upper().endswith("IST"):
        core = s[:-3].strip()
        return dt.datetime.fromisoformat(core).replace(tzinfo=IST_TZ)
    parsed = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        return parsed.replace(tzinfo=IST_TZ)
    return parsed.astimezone(IST_TZ)


def _format_ist_label(d: dt.datetime) -> str:
    return d.astimezone(IST_TZ).strftime("%Y-%m-%d %H:%M IST")


def _mask_secret(val: str) -> str:
    if not val or len(val) < 8:
        return "***"
    return f"{val[:4]}...{val[-4:]}"


# ---------------------------------------------------------------------------
# Credentials & Graph HTTP Helpers
# ---------------------------------------------------------------------------

def _load_json(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def _save_json_atomic(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    tmp.replace(path)


def _resolve_app_credentials(
    app_id: str | None = None, app_secret: str | None = None
) -> tuple[str, str]:
    aid = (app_id or os.environ.get("GARRYDOX_IG_APP_ID", "")).strip()
    asec = (app_secret or os.environ.get("GARRYDOX_IG_APP_SECRET", "")).strip()
    if (not aid or not asec) and APP_CONFIG_PATH.exists():
        cfg = _load_json(APP_CONFIG_PATH)
        aid = aid or str(cfg.get("app_id", "")).strip()
        asec = asec or str(cfg.get("app_secret", "")).strip()
    if not aid or not asec:
        raise RuntimeError(
            f"Missing Meta App ID/Secret. Provide --app-id & --app-secret or create {APP_CONFIG_PATH} "
            f"(see {REPO_ROOT / 'secrets' / 'IG_SETUP.md'})."
        )
    return aid, asec


def load_token_bundle() -> dict[str, Any]:
    env_tok = os.environ.get("GARRYDOX_IG_TOKEN", "").strip()
    env_uid = os.environ.get("GARRYDOX_IG_USER_ID", "").strip()
    if env_tok and env_uid:
        return {"access_token": env_tok, "ig_user_id": env_uid, "username": "env"}

    if not TOKEN_PATH.exists():
        raise RuntimeError(
            f"Missing Instagram token file: {TOKEN_PATH}\n"
            f"Run: python {Path(__file__).name} auth --app-id <ID> --app-secret <SECRET> --short-token <TOKEN>\n"
            f"Setup guide: {REPO_ROOT / 'secrets' / 'IG_SETUP.md'}"
        )
    bundle = _load_json(TOKEN_PATH)
    if not bundle.get("access_token") or not bundle.get("ig_user_id"):
        raise RuntimeError(f"Invalid token bundle in {TOKEN_PATH}; re-run `auth`.")

    expires_at = bundle.get("expires_at")
    if expires_at:
        try:
            exp_dt = dt.datetime.fromisoformat(expires_at.replace("Z", "+00:00"))
            days_left = (exp_dt - dt.datetime.now(dt.timezone.utc)).total_seconds() / 86400
            if days_left <= 0:
                raise RuntimeError("Instagram long-lived token expired. Run `ig_sync.py auth` again.")
            if days_left < 7:
                print(
                    f"WARNING: Instagram token expires in {days_left:.1f} days; run `ig_sync.py refresh-token`.",
                    file=sys.stderr,
                )
        except ValueError:
            pass
    return bundle


def _graph_request(
    sess: requests.Session,
    method: str,
    url: str,
    *,
    access_token: str | None = None,
    params: dict[str, Any] | None = None,
    json_body: dict[str, Any] | None = None,
    headers: dict[str, str] | None = None,
    data: Any = None,
    timeout: int = 60,
) -> dict[str, Any]:
    req_headers = dict(headers or {})
    if access_token and "Authorization" not in req_headers:
        req_headers["Authorization"] = f"Bearer {access_token}"
    resp = sess.request(
        method,
        url,
        params=params,
        json=json_body,
        headers=req_headers,
        data=data,
        timeout=timeout,
    )
    if not resp.ok:
        snippet = resp.text[:600]
        for secret_val in (
            access_token,
            (params or {}).get("fb_exchange_token"),
            (params or {}).get("access_token"),
        ):
            if secret_val:
                snippet = snippet.replace(str(secret_val), "***")
        raise RuntimeError(f"{method} {url} failed ({resp.status_code}): {snippet}")
    if resp.status_code == 204 or not resp.text.strip():
        return {}
    try:
        return resp.json()
    except ValueError:
        return {"raw": resp.text[:300]}


def exchange_long_lived_token(
    sess: requests.Session, app_id: str, app_secret: str, input_token: str
) -> dict[str, Any]:
    return _graph_request(
        sess,
        "GET",
        f"{GRAPH_BASE}/oauth/access_token",
        params={
            "grant_type": "fb_exchange_token",
            "client_id": app_id,
            "client_secret": app_secret,
            "fb_exchange_token": input_token,
        },
    )


def discover_ig_business_account(
    sess: requests.Session,
    access_token: str,
    preferred_username: str | None = None,
    page_id: str | None = None,
) -> dict[str, Any]:
    candidates: list[dict[str, Any]] = []
    if page_id:
        p_resp = _graph_request(
            sess,
            "GET",
            f"{GRAPH_BASE}/{page_id}",
            access_token=access_token,
            params={"fields": "id,name,instagram_business_account{id,username,name,followers_count,media_count}"},
        )
        ig = p_resp.get("instagram_business_account")
        if ig and ig.get("id"):
            candidates.append(
                {
                    "page_id": p_resp.get("id"),
                    "page_name": p_resp.get("name"),
                    "ig_user_id": ig["id"],
                    "username": ig.get("username", ""),
                    "name": ig.get("name", ""),
                    "followers_count": ig.get("followers_count"),
                    "media_count": ig.get("media_count"),
                }
            )

    if not candidates:
        pages_resp = _graph_request(
            sess,
            "GET",
            f"{GRAPH_BASE}/me/accounts",
            access_token=access_token,
            params={"fields": "id,name,instagram_business_account{id,username,name,followers_count,media_count}"},
        )
        for page in pages_resp.get("data", []):
            ig = page.get("instagram_business_account")
            if ig and ig.get("id"):
                candidates.append(
                    {
                        "page_id": page.get("id"),
                        "page_name": page.get("name"),
                        "ig_user_id": ig["id"],
                        "username": ig.get("username", ""),
                        "name": ig.get("name", ""),
                        "followers_count": ig.get("followers_count"),
                        "media_count": ig.get("media_count"),
                    }
                )

    if not candidates:
        try:
            biz_resp = _graph_request(
                sess,
                "GET",
                f"{GRAPH_BASE}/me/businesses",
                access_token=access_token,
                params={"fields": "id,name,owned_pages{id,name,instagram_business_account{id,username,name,followers_count,media_count}}"},
            )
            for biz in biz_resp.get("data", []):
                for page in (biz.get("owned_pages") or {}).get("data", []):
                    ig = page.get("instagram_business_account")
                    if ig and ig.get("id"):
                        candidates.append(
                            {
                                "page_id": page.get("id"),
                                "page_name": page.get("name"),
                                "ig_user_id": ig["id"],
                                "username": ig.get("username", ""),
                                "name": ig.get("name", ""),
                                "followers_count": ig.get("followers_count"),
                                "media_count": ig.get("media_count"),
                            }
                        )
        except RuntimeError:
            pass

    if not candidates:
        raise RuntimeError(
            "No linked Instagram Business Account found on your Facebook Pages. "
            "Ensure @garrydoxx is switched to Business (not Creator/Personal) and linked to a Facebook Page, "
            "and your token includes business_management + pages_show_list + instagram_basic + instagram_content_publish."
        )
    if preferred_username:
        target = preferred_username.lstrip("@").lower()
        for c in candidates:
            if (c.get("username") or "").lower() == target:
                return c
    return candidates[0]


# ---------------------------------------------------------------------------
# Reels Publishing (Local Resumable Upload or Public URL)
# ---------------------------------------------------------------------------

def _validate_local_mp4(vid_path: Path) -> int:
    if not vid_path.exists():
        raise FileNotFoundError(f"Video file not found: {vid_path}")
    size = vid_path.stat().st_size
    if size <= 0:
        raise ValueError(f"Video file is empty: {vid_path}")
    if size > MAX_REEL_BYTES:
        raise ValueError(
            f"Video size {size / (1024 * 1024):.1f} MiB exceeds safe 100 MiB Reels upload limit."
        )
    return size


def _prepare_ig_mp4(vid_path: Path, *, high_quality: bool = False) -> tuple[Path, bool]:
    """Transcode yuvj420p / 60fps / oversized MP4s to Meta-safe yuv420p 30fps MP4."""
    if not shutil.which("ffprobe") or not shutil.which("ffmpeg"):
        return vid_path, False
    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-show_entries",
            "stream=pix_fmt,r_frame_rate",
            "-of",
            "csv=p=0",
            str(vid_path),
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    if probe.returncode != 0 or not probe.stdout.strip():
        return vid_path, False

    parts = [p.strip() for p in probe.stdout.strip().splitlines()[0].split(",")]
    pix_fmt = parts[0] if parts else ""
    fps = 30.0
    if len(parts) > 1 and "/" in parts[1]:
        num, den = parts[1].split("/", 1)
        try:
            fps = float(num) / max(float(den), 1.0)
        except ValueError:
            fps = 30.0

    size = vid_path.stat().st_size
    size_limit = 90 * 1024 * 1024 if high_quality else 24 * 1024 * 1024
    needs_transcode = pix_fmt != "yuv420p" or fps > 30.5 or size > size_limit
    if not needs_transcode:
        return vid_path, False

    tmp_fd, tmp_name = tempfile.mkstemp(prefix="ig_upload_", suffix=".mp4")
    os.close(tmp_fd)
    tmp_path = Path(tmp_name)
    crf = "22" if high_quality else "23"
    maxrate = "3500k" if high_quality else "3000k"
    bufsize = "7000k" if high_quality else "6000k"
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(vid_path),
        "-vf",
        "fps=30,format=yuv420p",
        "-c:v",
        "libx264",
        "-profile:v",
        "main",
        "-crf",
        crf,
        "-maxrate",
        maxrate,
        "-bufsize",
        bufsize,
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-ar",
        "48000",
        "-movflags",
        "+faststart",
        str(tmp_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if proc.returncode != 0 or not tmp_path.exists() or tmp_path.stat().st_size == 0:
        tmp_path.unlink(missing_ok=True)
        return vid_path, False
    return tmp_path, True


# ---------------------------------------------------------------------------
# Temporary Google Drive Staging (bypasses rupload 35s client timeout)
# ---------------------------------------------------------------------------

def build_drive_session(force_reauth: bool = False, *, open_browser: bool = True):
    try:
        from google.auth.transport.requests import AuthorizedSession, Request
        from google.oauth2.credentials import Credentials
        from google_auth_oauthlib.flow import InstalledAppFlow
    except ImportError as exc:
        raise RuntimeError(
            "Missing Google API packages. Run: python -m pip install google-api-python-client google-auth-oauthlib"
        ) from exc

    creds = None
    if DRIVE_TOKEN_PATH.exists() and not force_reauth:
        creds = Credentials.from_authorized_user_file(str(DRIVE_TOKEN_PATH), DRIVE_SCOPES)
    if creds and creds.valid:
        return AuthorizedSession(creds)
    if creds and creds.expired and creds.refresh_token and not force_reauth:
        try:
            creds.refresh(Request())
            _save_json_atomic(DRIVE_TOKEN_PATH, json.loads(creds.to_json()))
            return AuthorizedSession(creds)
        except Exception:
            pass

    if not DRIVE_CLIENT_SECRET_PATH.exists():
        raise FileNotFoundError(
            f"Missing Google OAuth client secret: {DRIVE_CLIENT_SECRET_PATH}"
        )
    flow = InstalledAppFlow.from_client_secrets_file(str(DRIVE_CLIENT_SECRET_PATH), DRIVE_SCOPES)
    creds = flow.run_local_server(port=0, prompt="consent", open_browser=open_browser)
    _save_json_atomic(DRIVE_TOKEN_PATH, json.loads(creds.to_json()))
    return AuthorizedSession(creds)


def _resolve_drive_api_key() -> str:
    env_k = os.environ.get("GARRYDOX_DRIVE_API_KEY", "").strip()
    if env_k:
        return env_k
    key_file = REPO_ROOT / "secrets" / "drive_api_key.txt"
    if key_file.exists():
        return key_file.read_text(encoding="utf-8").strip()
    return ""


def upload_temp_to_drive(
    drive_sess, local_path: Path, mime_type: str = "video/mp4", chunk_size: int | None = None
) -> tuple[str, str]:
    """Resumable-upload file to Google Drive in resilient chunks (4 MiB direct, 1 MiB behind proxy)."""
    if chunk_size is None:
        behind_proxy = bool(os.environ.get("HTTP_PROXY") or os.environ.get("HTTPS_PROXY"))
        chunk_size = 1024 * 1024 if behind_proxy else 4 * 1024 * 1024
    total_size = local_path.stat().st_size
    init_resp = drive_sess.post(
        "https://www.googleapis.com/upload/drive/v3/files",
        params={"uploadType": "resumable", "fields": "id,name"},
        json={"name": f"garrydox_tmp_{local_path.name}"},
        headers={
            "X-Upload-Content-Type": mime_type,
            "X-Upload-Content-Length": str(total_size),
        },
        timeout=30,
    )
    if not init_resp.ok:
        raise RuntimeError(f"Drive upload init failed ({init_resp.status_code}): {init_resp.text[:400]}")
    upload_url = init_resp.headers["Location"]

    uploaded = None
    try:
        with local_path.open("rb") as fh:
            offset = 0
            while offset < total_size:
                fh.seek(offset)
                chunk = fh.read(chunk_size)
                end = offset + len(chunk) - 1
                put_resp = None
                last_exc: Exception | None = None
                for attempt in range(6):
                    try:
                        put_resp = drive_sess.put(
                            upload_url,
                            data=chunk,
                            headers={
                                "Content-Length": str(len(chunk)),
                                "Content-Range": f"bytes {offset}-{end}/{total_size}",
                                "Content-Type": mime_type,
                            },
                            timeout=60,
                        )
                        if put_resp.status_code in (200, 201, 308):
                            break
                        if put_resp.status_code < 500:
                            break
                    except requests.RequestException as exc:
                        last_exc = exc
                    time.sleep(min(15, 2 * (attempt + 1)))

                if put_resp is None:
                    raise RuntimeError(f"Drive chunk upload failed after retries: {last_exc}")
                if put_resp.status_code in (200, 201):
                    uploaded = put_resp.json()
                    print(f"  [Drive] Uploaded {local_path.name} ({total_size / 1048576:.1f} MiB) OK", flush=True)
                    break
                if put_resp.status_code == 308:
                    offset = end + 1
                    print(f"  [Drive] {local_path.name}: {offset / 1048576:.1f}/{total_size / 1048576:.1f} MiB", flush=True)
                    continue
                raise RuntimeError(f"Drive chunk upload failed ({put_resp.status_code}): {put_resp.text[:400]}")
    except Exception:
        try:
            drive_sess.delete(upload_url, timeout=15)
        except Exception:
            pass
        raise

    file_id = (uploaded or {}).get("id")
    if not file_id:
        raise RuntimeError("Drive upload completed without returning file id.")

    perm_resp = drive_sess.post(
        f"https://www.googleapis.com/drive/v3/files/{file_id}/permissions",
        json={"role": "reader", "type": "anyone"},
        timeout=30,
    )
    if not perm_resp.ok:
        delete_drive_file(drive_sess, file_id)
        raise RuntimeError(f"Drive public permission failed ({perm_resp.status_code}): {perm_resp.text[:400]}")

    api_key = _resolve_drive_api_key()
    if api_key:
        direct_url = f"https://www.googleapis.com/drive/v3/files/{file_id}?alt=media&key={api_key}"
    else:
        direct_url = f"https://drive.usercontent.google.com/download?id={file_id}&export=download&confirm=t"
    return file_id, direct_url


def delete_drive_file(drive_sess, file_id: str) -> None:
    try:
        drive_sess.delete(f"https://www.googleapis.com/drive/v3/files/{file_id}", timeout=20)
    except Exception:
        pass


def publish_reel(
    sess: requests.Session,
    bundle: dict[str, Any],
    *,
    file_path: Path | None = None,
    cover_path: Path | None = None,
    video_url: str | None = None,
    caption: str = "",
    cover_url: str | None = None,
    thumb_offset_ms: int | None = None,
    share_to_feed: bool = True,
    use_drive: bool | None = None,
    drive_sess=None,
    poll_interval_s: float = 4.0,
    poll_timeout_s: float = 240.0,
) -> dict[str, Any]:
    """Create Reel container, upload local MP4 via Drive staging or rupload, poll until FINISHED, and publish."""
    if not file_path and not video_url:
        raise ValueError("Provide either file_path (local MP4) or video_url (public HTTPS URL).")
    if len(caption) > MAX_CAPTION_CHARS:
        raise ValueError(f"Caption exceeds {MAX_CAPTION_CHARS} chars ({len(caption)}).")

    ig_user_id = bundle["ig_user_id"]
    token = bundle["access_token"]

    drive_enabled = (DRIVE_TOKEN_PATH.exists() or drive_sess is not None) if use_drive is None else use_drive

    create_payload: dict[str, Any] = {
        "media_type": "REELS",
        "caption": caption,
        "share_to_feed": share_to_feed,
    }

    file_size = 0
    upload_path: Path | None = None
    cleanup_tmp = False
    staged_drive_ids: list[str] = []
    active_drive_sess = drive_sess

    try:
        if file_path is not None:
            _validate_local_mp4(file_path)
            upload_path, cleanup_tmp = _prepare_ig_mp4(file_path, high_quality=bool(drive_enabled))
            file_size = _validate_local_mp4(upload_path)
            if drive_enabled:
                if active_drive_sess is None:
                    active_drive_sess = build_drive_session()
                vid_drive_id, staged_video_url = upload_temp_to_drive(
                    active_drive_sess, upload_path, mime_type="video/mp4"
                )
                staged_drive_ids.append(vid_drive_id)
                create_payload["video_url"] = staged_video_url
                if cover_path is not None and cover_path.exists() and not cover_url:
                    cov_mime = "image/png" if cover_path.suffix.lower() == ".png" else "image/jpeg"
                    cov_id, staged_cov_url = upload_temp_to_drive(
                        active_drive_sess, cover_path, mime_type=cov_mime
                    )
                    staged_drive_ids.append(cov_id)
                    cover_url = staged_cov_url
            else:
                create_payload["upload_type"] = "resumable"
        else:
            create_payload["video_url"] = video_url

        if cover_url:
            create_payload["cover_url"] = cover_url
        elif thumb_offset_ms is not None and thumb_offset_ms >= 0:
            create_payload["thumb_offset"] = int(thumb_offset_ms)

        init_resp = _graph_request(
            sess,
            "POST",
            f"{GRAPH_BASE}/{ig_user_id}/media",
            access_token=token,
            json_body=create_payload,
            timeout=60,
        )
        container_id = init_resp.get("id")
        if not container_id:
            raise RuntimeError(f"Media container creation did not return id: {init_resp}")

        if upload_path is not None and not drive_enabled:
            upload_uri = init_resp.get("uri") or f"{RUPLOAD_BASE}/{container_id}"
            with upload_path.open("rb") as fh:
                raw_bytes = fh.read()
            _graph_request(
                sess,
                "POST",
                upload_uri,
                headers={
                    "Authorization": f"OAuth {token}",
                    "offset": "0",
                    "file_size": str(file_size),
                    "Content-Type": "video/mp4",
                },
                data=raw_bytes,
                timeout=300,
            )

        deadline = time.monotonic() + poll_timeout_s
        last_status = "UNKNOWN"
        while time.monotonic() < deadline:
            st = _graph_request(
                sess,
                "GET",
                f"{GRAPH_BASE}/{container_id}",
                access_token=token,
                params={"fields": "status_code,status"},
                timeout=30,
            )
            last_status = str(st.get("status_code") or st.get("status") or "UNKNOWN").upper()
            if last_status == "FINISHED":
                break
            if last_status in ("ERROR", "EXPIRED"):
                raise RuntimeError(f"Reel container {container_id} failed: {st}")
            time.sleep(poll_interval_s)
        else:
            raise TimeoutError(
                f"Reel container {container_id} stayed at {last_status} after {poll_timeout_s:.0f}s."
            )

        pub_resp = _graph_request(
            sess,
            "POST",
            f"{GRAPH_BASE}/{ig_user_id}/media_publish",
            access_token=token,
            json_body={"creation_id": container_id},
            timeout=60,
        )
        media_id = pub_resp.get("id")
        if not media_id:
            raise RuntimeError(f"media_publish returned no id: {pub_resp}")

        verified = _graph_request(
            sess,
            "GET",
            f"{GRAPH_BASE}/{media_id}",
            access_token=token,
            params={"fields": "id,media_type,permalink,timestamp,caption"},
            timeout=30,
        )
        return {
            "container_id": container_id,
            "media_id": media_id,
            "permalink": verified.get("permalink"),
            "timestamp": verified.get("timestamp"),
            "bytes": file_size,
        }
    finally:
        if cleanup_tmp and upload_path is not None:
            upload_path.unlink(missing_ok=True)
        if active_drive_sess is not None:
            for did in staged_drive_ids:
                delete_drive_file(active_drive_sess, did)


# ---------------------------------------------------------------------------
# Insights & Comments
# ---------------------------------------------------------------------------

def fetch_profile_overview(sess: requests.Session, bundle: dict[str, Any]) -> dict[str, Any]:
    ig_user_id = bundle["ig_user_id"]
    token = bundle["access_token"]
    prof = _graph_request(
        sess,
        "GET",
        f"{GRAPH_BASE}/{ig_user_id}",
        access_token=token,
        params={"fields": "id,username,name,followers_count,follows_count,media_count,biography"},
    )
    metrics: dict[str, Any] = {}
    try:
        ins = _graph_request(
            sess,
            "GET",
            f"{GRAPH_BASE}/{ig_user_id}/insights",
            access_token=token,
            params={"metric": "reach,views,profile_views", "period": "day", "metric_type": "total_value"},
        )
        for item in ins.get("data", []):
            name = item.get("name")
            tv = item.get("total_value", {})
            if isinstance(tv, dict) and "value" in tv:
                metrics[name] = tv["value"]
            elif item.get("values"):
                metrics[name] = item["values"][-1].get("value")
    except RuntimeError:
        pass
    prof["insights"] = metrics
    return prof


def fetch_recent_reels(
    sess: requests.Session, bundle: dict[str, Any], limit: int = 20
) -> list[dict[str, Any]]:
    ig_user_id = bundle["ig_user_id"]
    token = bundle["access_token"]
    media_resp = _graph_request(
        sess,
        "GET",
        f"{GRAPH_BASE}/{ig_user_id}/media",
        access_token=token,
        params={
            "fields": "id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count",
            "limit": limit,
        },
    )
    items = media_resp.get("data", [])
    out: list[dict[str, Any]] = []
    for m in items:
        if m.get("media_type") != "VIDEO" and m.get("media_product_type") != "REELS":
            continue
        ins_map: dict[str, Any] = {}
        try:
            ins = _graph_request(
                sess,
                "GET",
                f"{GRAPH_BASE}/{m['id']}/insights",
                access_token=token,
                params={"metric": "views,reach,likes,comments,shares,saved"},
            )
            for row in ins.get("data", []):
                vals = row.get("values") or []
                ins_map[row["name"]] = vals[0].get("value") if vals else None
        except RuntimeError:
            pass
        out.append(
            {
                "id": m["id"],
                "title": (m.get("caption") or "").splitlines()[0][:80],
                "timestamp": m.get("timestamp"),
                "permalink": m.get("permalink"),
                "likes": ins_map.get("likes", m.get("like_count", 0)),
                "comments": ins_map.get("comments", m.get("comments_count", 0)),
                "views": ins_map.get("views"),
                "reach": ins_map.get("reach"),
                "shares": ins_map.get("shares"),
                "saved": ins_map.get("saved"),
            }
        )
    return out


def fetch_recent_comments(
    sess: requests.Session,
    bundle: dict[str, Any],
    *,
    limit: int = 25,
    unreplied_only: bool = False,
) -> list[dict[str, Any]]:
    ig_user_id = bundle["ig_user_id"]
    token = bundle["access_token"]
    media_resp = _graph_request(
        sess,
        "GET",
        f"{GRAPH_BASE}/{ig_user_id}/media",
        access_token=token,
        params={"fields": "id,caption,permalink", "limit": 10},
    )
    results: list[dict[str, Any]] = []
    for m in media_resp.get("data", []):
        c_resp = _graph_request(
            sess,
            "GET",
            f"{GRAPH_BASE}/{m['id']}/comments",
            access_token=token,
            params={"fields": "id,text,username,timestamp,replies{id,username,text}", "limit": limit},
        )
        for c in c_resp.get("data", []):
            replies = (c.get("replies") or {}).get("data", [])
            if unreplied_only and replies:
                continue
            results.append(
                {
                    "comment_id": c["id"],
                    "media_id": m["id"],
                    "media_title": (m.get("caption") or "").splitlines()[0][:55],
                    "username": c.get("username"),
                    "text": c.get("text"),
                    "timestamp": c.get("timestamp"),
                    "reply_count": len(replies),
                }
            )
            if len(results) >= limit:
                return results
    return results


def reply_to_comment(
    sess: requests.Session, bundle: dict[str, Any], comment_id: str, message: str
) -> dict[str, Any]:
    return _graph_request(
        sess,
        "POST",
        f"{GRAPH_BASE}/{comment_id}/replies",
        access_token=bundle["access_token"],
        json_body={"message": message.strip()},
    )


# ---------------------------------------------------------------------------
# Schedule Queue Parsing & Execution (`ig-ready/ig_schedule.json`)
# ---------------------------------------------------------------------------

_KIT_ITEM_RE = re.compile(
    r"####\s+\d+\.\s+`(?P<mp4>[^`]+\.mp4)`[^\n]*\n"
    r"-\s+\*\*Cover:\*\*\s+`(?P<cover>[^`]+)`\s*\n"
    r"-\s+\*\*Caption:\*\*\s*\n"
    r"\s*```text\s*\n(?P<caption>.*?)\n\s*```",
    re.DOTALL,
)

_KIT_BATCH_B_RE = re.compile(
    r"####\s+(?P<num>\d+)\.\s+`(?P<mp4>[^`]+\.mp4)`[^\n]*\n"
    r"-\s+\*\*YT:\*\*\s+`(?P<yt_id>[^`]+)`\s*\n"
    r"-\s+\*\*Banner:\*\*\s+`(?P<banner>[^`]+)`\s*\n"
    r"-\s+\*\*Cover:\*\*\s+`(?P<cover>[^`]+)`\s*\n"
    r"-\s+\*\*Caption:\*\*\s*\n"
    r"\s*```text\s*\n(?P<caption>.*?)\n\s*```",
    re.DOTALL,
)


def _clean_kit_caption(raw_cap: str) -> str:
    lines = [line[2:] if line.startswith("  ") else line for line in raw_cap.splitlines()]
    return "\n".join(lines).replace("`", "").strip()


def parse_batch_a_from_kit(kit_path: Path, ig_dir: Path) -> list[dict[str, Any]]:
    text = kit_path.read_text(encoding="utf-8")
    items: list[dict[str, Any]] = []
    for idx, match in enumerate(_KIT_ITEM_RE.finditer(text), start=1):
        mp4_name = match.group("mp4").strip()
        cover_name = match.group("cover").strip()
        items.append(
            {
                "slot": idx,
                "video_file": str((ig_dir / mp4_name).relative_to(REPO_ROOT)).replace("\\", "/"),
                "cover_file": str((ig_dir / cover_name).relative_to(REPO_ROOT)).replace("\\", "/"),
                "caption": _clean_kit_caption(match.group("caption")),
                "thumb_offset_ms": 1500,
                "share_to_feed": True,
            }
        )
    return items


def parse_batch_b_from_kit(kit_path: Path, ig_dir: Path) -> list[dict[str, Any]]:
    text = kit_path.read_text(encoding="utf-8")
    items: list[dict[str, Any]] = []
    for match in _KIT_BATCH_B_RE.finditer(text):
        mp4_name = match.group("mp4").strip()
        cover_name = match.group("cover").strip()
        items.append(
            {
                "slot": int(match.group("num")),
                "yt_id": match.group("yt_id").strip(),
                "banner": match.group("banner").strip(),
                "video_file": str((ig_dir / mp4_name).relative_to(REPO_ROOT)).replace("\\", "/"),
                "cover_file": str((ig_dir / cover_name).relative_to(REPO_ROOT)).replace("\\", "/"),
                "caption": _clean_kit_caption(match.group("caption")),
                "thumb_offset_ms": 1500,
                "share_to_feed": True,
            }
        )
    return items


def _probe_duration_s(mp4_path: Path) -> float:
    proc = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(mp4_path),
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0 or not proc.stdout.strip():
        return 0.0
    try:
        return float(proc.stdout.strip())
    except ValueError:
        return 0.0


def _fit_reels_duration(mp4_path: Path, max_s: float = 88.0, target_s: float = 84.0) -> float:
    """If MP4 exceeds Meta's 90s API ceiling, speed up cleanly with pitch-preserving atempo."""
    dur = _probe_duration_s(mp4_path)
    if dur <= max_s or dur <= 0:
        return dur
    speed = min(1.35, max(1.02, dur / target_s))
    tmp_path = mp4_path.with_suffix(".paced.mp4")
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(mp4_path),
        "-filter:v",
        f"setpts=PTS/{speed:.4f},fps=30,format=yuv420p",
        "-filter:a",
        f"atempo={speed:.4f}",
        "-c:v",
        "libx264",
        "-profile:v",
        "main",
        "-crf",
        "21",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-ar",
        "48000",
        "-movflags",
        "+faststart",
        str(tmp_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if proc.returncode != 0 or not tmp_path.exists() or tmp_path.stat().st_size == 0:
        tmp_path.unlink(missing_ok=True)
        raise RuntimeError(f"ffmpeg pace to <={max_s}s failed for {mp4_path.name}: {proc.stderr[:300]}")
    tmp_path.replace(mp4_path)
    return _probe_duration_s(mp4_path)


def generate_viral_cover(
    mp4_path: Path, cover_path: Path, banner_text: str, *, grab_t: float | None = None
) -> Path:
    """Extract a crisp 1080x1920 frame and overlay a GarryDox high-contrast hook banner."""
    from PIL import Image, ImageDraw, ImageFont

    dur = _probe_duration_s(mp4_path)
    if grab_t is None:
        grab_t = min(max(dur * 0.25, 2.5), max(dur - 2.0, 2.5)) if dur > 4 else 1.5
    raw_frame = cover_path.with_suffix(".raw.jpg")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-ss",
            f"{grab_t:.2f}",
            "-i",
            str(mp4_path),
            "-frames:v",
            "1",
            "-vf",
            "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920",
            "-q:v",
            "2",
            str(raw_frame),
        ],
        capture_output=True,
        check=True,
    )
    try:
        img = Image.open(raw_frame).convert("RGBA")
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)

        candidates = (
            (r"C:\Windows\Fonts\segoeuib.ttf", r"C:\Windows\Fonts\arialbd.ttf")
            if "₹" in banner_text
            else (
                r"C:\Windows\Fonts\impact.ttf",
                r"C:\Windows\Fonts\segoeuib.ttf",
                r"C:\Windows\Fonts\arialbd.ttf",
            )
        )
        font_path = next((p for p in candidates if Path(p).exists()), None)
        font_big = ImageFont.truetype(font_path, 66) if font_path else ImageFont.load_default()
        font_sm = ImageFont.truetype(font_path, 34) if font_path else ImageFont.load_default()

        words = banner_text.upper().split()
        lines: list[str] = []
        cur = ""
        for w in words:
            cand = f"{cur} {w}".strip()
            if draw.textlength(cand, font=font_big) <= 880:
                cur = cand
            else:
                if cur:
                    lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
        lines = lines[:3]

        line_h = 78
        box_h = 54 + len(lines) * line_h
        draw.rounded_rectangle(
            [60, 72, 1020, 72 + box_h],
            radius=30,
            fill=(11, 18, 32, 232),
            outline=(255, 212, 59, 255),
            width=5,
        )
        for i, line in enumerate(lines):
            tw = draw.textlength(line, font=font_big)
            tx = (1080 - tw) / 2
            ty = 96 + i * line_h
            draw.text((tx + 3, ty + 3), line, font=font_big, fill=(0, 0, 0, 220))
            draw.text((tx, ty), line, font=font_big, fill=(255, 212, 59, 255) if i == 0 else (255, 255, 255, 255))

        wm = "@GARRYDOXX"
        wm_w = draw.textlength(wm, font=font_sm)
        draw.rounded_rectangle(
            [(1080 - wm_w) / 2 - 28, 1790, (1080 + wm_w) / 2 + 28, 1852],
            radius=20,
            fill=(11, 18, 32, 220),
            outline=(255, 212, 59, 210),
            width=3,
        )
        draw.text(((1080 - wm_w) / 2, 1802), wm, font=font_sm, fill=(255, 255, 255, 255))

        combined = Image.alpha_composite(img, overlay).convert("RGB")
        cover_path.parent.mkdir(parents=True, exist_ok=True)
        combined.save(cover_path, format="JPEG", quality=94)
        return cover_path
    finally:
        raw_frame.unlink(missing_ok=True)


def append_items_to_schedule(
    queue_path: Path, new_items: list[dict[str, Any]], *, start_date: dt.date | None = None
) -> list[dict[str, Any]]:
    data = _load_json(queue_path) if queue_path.exists() else {
        "account": "@garrydoxx",
        "timezone": "Asia/Kolkata",
        "schedule_policy": "Mon-Thu 19:00 IST | Fri 18:00 IST | Sat 11:00 IST | Sun 19:30 IST (1/day)",
        "items": [],
    }
    existing_ids = {it.get("id") for it in data["items"]}
    last_date = max(
        (_parse_ist_ts(it["scheduled_ist"]).date() for it in data["items"]),
        default=(dt.datetime.now(IST_TZ).date()),
    )
    cursor_date = start_date or (last_date + dt.timedelta(days=1))
    next_slot = max((int(i.get("slot", 0)) for i in data["items"]), default=0) + 1

    added: list[dict[str, Any]] = []
    for item in new_items:
        item_id = Path(item["video_file"]).stem
        if item_id in existing_ids:
            continue
        hhmm = _ist_slot_time_for_date(cursor_date)
        sched_dt = _parse_ist_ts(f"{cursor_date.isoformat()} {hhmm} IST")
        entry = {
            "id": item_id,
            "slot": next_slot,
            "scheduled_ist": _format_ist_label(sched_dt),
            "scheduled_utc": sched_dt.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "video_file": item["video_file"],
            "cover_file": item["cover_file"],
            "caption": item["caption"],
            "thumb_offset_ms": item.get("thumb_offset_ms", 1500),
            "share_to_feed": bool(item.get("share_to_feed", True)),
            "status": "pending",
            "published_media_id": None,
            "permalink": None,
            "published_at": None,
            "last_error": None,
        }
        data["items"].append(entry)
        added.append(entry)
        existing_ids.add(item_id)
        next_slot += 1
        cursor_date += dt.timedelta(days=1)

    _save_json_atomic(queue_path, data)
    return added


def build_schedule_from_kit(
    kit_path: Path, ig_dir: Path, start_date: dt.date
) -> dict[str, Any]:
    parsed = parse_batch_a_from_kit(kit_path, ig_dir)
    if not parsed:
        raise ValueError(f"No Batch A items found in {kit_path}")
    queue: list[dict[str, Any]] = []
    for offset, item in enumerate(parsed):
        day = start_date + dt.timedelta(days=offset)
        hhmm = _ist_slot_time_for_date(day)
        sched_dt = _parse_ist_ts(f"{day.isoformat()} {hhmm} IST")
        queue.append(
            {
                "id": Path(item["video_file"]).stem,
                "slot": item["slot"],
                "scheduled_ist": _format_ist_label(sched_dt),
                "scheduled_utc": sched_dt.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                "video_file": item["video_file"],
                "cover_file": item["cover_file"],
                "caption": item["caption"],
                "thumb_offset_ms": item["thumb_offset_ms"],
                "share_to_feed": item["share_to_feed"],
                "status": "pending",
                "published_media_id": None,
                "permalink": None,
                "published_at": None,
                "last_error": None,
            }
        )
    return {
        "account": "@garrydoxx",
        "timezone": "Asia/Kolkata",
        "schedule_policy": "Mon-Thu 19:00 IST | Fri 18:00 IST | Sat 11:00 IST | Sun 19:30 IST (1/day)",
        "items": queue,
    }


def run_due_schedule(
    queue_path: Path,
    *,
    now: dt.datetime | None = None,
    dry_run: bool = False,
    max_per_run: int = 1,
    sess: requests.Session | None = None,
    bundle: dict[str, Any] | None = None,
) -> list[dict[str, Any]]:
    data = _load_json(queue_path)
    items = data.get("items", [])
    current_ist = (now or dt.datetime.now(IST_TZ)).astimezone(IST_TZ)

    due = [
        it
        for it in items
        if it.get("status") == "pending" and _parse_ist_ts(it["scheduled_ist"]) <= current_ist
    ]
    due.sort(key=lambda x: _parse_ist_ts(x["scheduled_ist"]))

    processed: list[dict[str, Any]] = []
    if not due:
        return processed

    to_run = due[: max(1, max_per_run)]
    if not dry_run:
        if bundle is None:
            bundle = load_token_bundle()
        if sess is None:
            sess = requests.Session()

    for it in to_run:
        vid_path = Path(it["video_file"])
        if not vid_path.is_absolute():
            vid_path = REPO_ROOT / vid_path

        cov_path: Path | None = None
        if it.get("cover_file"):
            cp = Path(it["cover_file"])
            cov_path = cp if cp.is_absolute() else (REPO_ROOT / cp)

        if dry_run:
            _validate_local_mp4(vid_path)
            processed.append({"id": it["id"], "action": "would_publish", "scheduled_ist": it["scheduled_ist"]})
            continue

        try:
            res = publish_reel(
                sess,  # type: ignore[arg-type]
                bundle,  # type: ignore[arg-type]
                file_path=vid_path,
                cover_path=cov_path,
                caption=it.get("caption", ""),
                cover_url=it.get("cover_url"),
                thumb_offset_ms=it.get("thumb_offset_ms", 1500),
                share_to_feed=bool(it.get("share_to_feed", True)),
            )
            it["status"] = "published"
            it["published_media_id"] = res["media_id"]
            it["permalink"] = res.get("permalink")
            it["published_at"] = _format_ist_label(dt.datetime.now(IST_TZ))
            it["last_error"] = None
            _save_json_atomic(queue_path, data)
            processed.append({"id": it["id"], "action": "published", **res})
        except Exception as exc:
            retries = int(it.get("retry_count", 0)) + 1
            max_retries = int(it.get("max_retries", 3))
            it["retry_count"] = retries
            it["last_error"] = str(exc)[:400]
            it["last_retry_at"] = _format_ist_label(dt.datetime.now(IST_TZ))
            # Keep transient errors pending until max_retries is exhausted so next cron ticks auto-recover
            it["status"] = "failed" if retries >= max_retries else "pending"
            _save_json_atomic(queue_path, data)
            raise

    return processed


# ---------------------------------------------------------------------------
# CLI Commands
# ---------------------------------------------------------------------------

def _resolve_short_token(cli_token: str | None = None) -> str:
    tok = (cli_token or os.environ.get("GARRYDOX_IG_SHORT_TOKEN", "")).strip()
    if not tok and APP_CONFIG_PATH.exists():
        cfg = _load_json(APP_CONFIG_PATH)
        tok = str(cfg.get("short_token", "")).strip()
    if not tok:
        raise RuntimeError(
            f"Provide --short-token or set 'short_token' in {APP_CONFIG_PATH} from Meta Graph API Explorer."
        )
    return tok


def cmd_auth(args) -> int:
    app_id, app_secret = _resolve_app_credentials(args.app_id, args.app_secret)
    short_tok = _resolve_short_token(args.short_token)

    with requests.Session() as sess:
        exch = exchange_long_lived_token(sess, app_id, app_secret, short_tok)
        long_tok = exch.get("access_token")
        expires_in = int(exch.get("expires_in") or 5184000)
        if not long_tok:
            raise RuntimeError(f"Long-lived token exchange failed: {exch}")

        account = discover_ig_business_account(sess, long_tok, preferred_username=args.username)

    expires_at = (
        dt.datetime.now(dt.timezone.utc) + dt.timedelta(seconds=expires_in)
    ).strftime("%Y-%m-%dT%H:%M:%SZ")

    _save_json_atomic(APP_CONFIG_PATH, {"app_id": app_id, "app_secret": app_secret})
    _save_json_atomic(
        TOKEN_PATH,
        {
            "ig_user_id": account["ig_user_id"],
            "username": account["username"],
            "page_id": account["page_id"],
            "page_name": account["page_name"],
            "access_token": long_tok,
            "expires_in_s": expires_in,
            "expires_at": expires_at,
        },
    )
    print(
        f"Authenticated IG Business: @{account['username']} (id={account['ig_user_id']}) "
        f"| FB Page: {account['page_name']} | Token saved ({_mask_secret(long_tok)}, expires {expires_at})"
    )
    return 0


def cmd_refresh_token(_args) -> int:
    bundle = load_token_bundle()
    app_id, app_secret = _resolve_app_credentials()
    with requests.Session() as sess:
        exch = exchange_long_lived_token(sess, app_id, app_secret, bundle["access_token"])
    new_tok = exch.get("access_token")
    expires_in = int(exch.get("expires_in") or 5184000)
    if not new_tok:
        raise RuntimeError(f"Token refresh failed: {exch}")
    expires_at = (
        dt.datetime.now(dt.timezone.utc) + dt.timedelta(seconds=expires_in)
    ).strftime("%Y-%m-%dT%H:%M:%SZ")
    bundle["access_token"] = new_tok
    bundle["expires_in_s"] = expires_in
    bundle["expires_at"] = expires_at
    _save_json_atomic(TOKEN_PATH, bundle)
    print(f"Refreshed token ({_mask_secret(new_tok)}) | New expiry: {expires_at}")
    return 0


def cmd_drive_auth(args) -> int:
    if args.api_key:
        key_file = REPO_ROOT / "secrets" / "drive_api_key.txt"
        key_file.parent.mkdir(parents=True, exist_ok=True)
        key_file.write_text(args.api_key.strip(), encoding="utf-8")
    sess = build_drive_session(
        force_reauth=not args.reuse_existing, open_browser=not args.no_browser
    )
    probe = sess.get("https://www.googleapis.com/drive/v3/about", params={"fields": "user(displayName,emailAddress)"}, timeout=15)
    if not probe.ok:
        raise RuntimeError(
            f"Google Drive API check failed ({probe.status_code}): {probe.text[:400]}\n"
            "Enable 'Google Drive API' in Google Cloud Console -> APIs & Services -> Library."
        )
    user = probe.json().get("user", {})
    print(f"Google Drive connected: {user.get('displayName')} ({user.get('emailAddress')}) | Token cached: {DRIVE_TOKEN_PATH}")
    return 0


def cmd_publish(args) -> int:
    bundle = load_token_bundle()
    caption = args.caption or ""
    if args.caption_file:
        caption = Path(args.caption_file).read_text(encoding="utf-8").strip()

    vid_path = Path(args.file) if args.file else None
    cov_path = Path(args.cover) if args.cover else None
    with requests.Session() as sess:
        res = publish_reel(
            sess,
            bundle,
            file_path=vid_path,
            cover_path=cov_path,
            video_url=args.video_url,
            caption=caption,
            cover_url=args.cover_url,
            thumb_offset_ms=args.thumb_offset_ms,
            share_to_feed=not args.reels_tab_only,
        )
    print(
        f"PUBLISHED Reel id={res['media_id']} | container={res['container_id']} "
        f"| permalink={res.get('permalink')} | timestamp={res.get('timestamp')}"
    )
    return 0


def cmd_queue_init(args) -> int:
    start_d = (
        dt.date.fromisoformat(args.start_date)
        if args.start_date
        else (dt.datetime.now(IST_TZ).date() + dt.timedelta(days=1))
    )
    ig_dir = Path(args.ig_dir)
    kit_path = Path(args.kit)
    queue_path = Path(args.queue)
    data = build_schedule_from_kit(kit_path, ig_dir, start_d)
    _save_json_atomic(queue_path, data)
    print(f"Generated {len(data['items'])} scheduled Reel slots in {queue_path}:")
    for it in data["items"]:
        print(f"  [{it['slot']}] {it['scheduled_ist']} | {it['video_file']}")
    return 0


def cmd_queue_status(args) -> int:
    queue_path = Path(args.queue)
    if not queue_path.exists():
        raise FileNotFoundError(f"Schedule file not found: {queue_path}. Run `queue-init` first.")
    data = _load_json(queue_path)
    print(f"IG Schedule ({data.get('account')} | {data.get('schedule_policy')})")
    for it in data.get("items", []):
        extra = f" -> {it['permalink']}" if it.get("permalink") else ""
        err = f" | ERR: {it['last_error']}" if it.get("last_error") else ""
        print(
            f"  [{it['slot']}] {it['status']:9s} | {it['scheduled_ist']} | {it['video_file']}{extra}{err}"
        )
    return 0


def cmd_queue_add(args) -> int:
    queue_path = Path(args.queue)
    data = _load_json(queue_path) if queue_path.exists() else {
        "account": "@garrydoxx",
        "timezone": "Asia/Kolkata",
        "schedule_policy": "Mon-Thu 19:00 IST | Fri 18:00 IST | Sat 11:00 IST | Sun 19:30 IST (1/day)",
        "items": [],
    }
    sched_dt = _parse_ist_ts(args.publish_at)
    caption = args.caption or ""
    if args.caption_file:
        caption = Path(args.caption_file).read_text(encoding="utf-8").strip()
    vid_path = Path(args.file)
    _validate_local_mp4(vid_path if vid_path.is_absolute() else REPO_ROOT / vid_path)

    next_slot = max((int(i.get("slot", 0)) for i in data["items"]), default=0) + 1
    item = {
        "id": vid_path.stem,
        "slot": next_slot,
        "scheduled_ist": _format_ist_label(sched_dt),
        "scheduled_utc": sched_dt.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "video_file": args.file.replace("\\", "/"),
        "cover_file": args.cover or None,
        "caption": caption,
        "thumb_offset_ms": args.thumb_offset_ms,
        "share_to_feed": True,
        "status": "pending",
        "published_media_id": None,
        "permalink": None,
        "published_at": None,
        "last_error": None,
    }
    data["items"].append(item)
    _save_json_atomic(queue_path, data)
    print(f"Added slot [{next_slot}] {item['scheduled_ist']} -> {item['video_file']}")
    return 0


def cmd_run_due(args) -> int:
    queue_path = Path(args.queue)
    results = run_due_schedule(
        queue_path,
        dry_run=args.dry_run,
        max_per_run=args.max_per_run,
    )
    if not results:
        print("No due pending Reels right now.")
        return 0
    for r in results:
        print(json.dumps(r, ensure_ascii=False))
    return 0


def cmd_publish_slot(args) -> int:
    queue_path = Path(args.queue)
    data = _load_json(queue_path)
    items = data.get("items", [])
    target = next((it for it in items if int(it.get("slot", -1)) == int(args.slot)), None)
    if not target:
        raise ValueError(f"Slot {args.slot} not found in {queue_path}")
    if target.get("status") == "published" and not args.force:
        print(f"Slot {args.slot} already published: {target.get('permalink')}")
        return 0

    vid_path = Path(target["video_file"])
    if not vid_path.is_absolute():
        vid_path = REPO_ROOT / vid_path
    cov_path: Path | None = None
    if target.get("cover_file"):
        cp = Path(target["cover_file"])
        cov_path = cp if cp.is_absolute() else (REPO_ROOT / cp)

    bundle = load_token_bundle()
    with requests.Session() as sess:
        res = publish_reel(
            sess,
            bundle,
            file_path=vid_path,
            cover_path=cov_path,
            caption=target.get("caption", ""),
            cover_url=target.get("cover_url"),
            thumb_offset_ms=target.get("thumb_offset_ms", 1500),
            share_to_feed=bool(target.get("share_to_feed", True)),
        )
    target["status"] = "published"
    target["published_media_id"] = res["media_id"]
    target["permalink"] = res.get("permalink")
    target["published_at"] = _format_ist_label(dt.datetime.now(IST_TZ))
    target["last_error"] = None
    _save_json_atomic(queue_path, data)
    print(f"PUBLISHED slot={args.slot} id={res['media_id']} | permalink={res.get('permalink')}")
    return 0


def cmd_sync_batch_b(args) -> int:
    kit_path = Path(args.kit)
    ig_dir = Path(args.ig_dir)
    queue_path = Path(args.queue)
    items = parse_batch_b_from_kit(kit_path, ig_dir)
    if not items:
        raise ValueError(f"No Batch B items found in {kit_path}")

    ready: list[dict[str, Any]] = []
    for it in items:
        mp4_path = REPO_ROOT / it["video_file"]
        cov_path = REPO_ROOT / it["cover_file"]
        if not mp4_path.exists():
            if args.skip_download:
                print(f"SKIP missing MP4 (--skip-download): {mp4_path.name}")
                continue
            url = f"https://www.youtube.com/shorts/{it['yt_id']}"
            print(f"Downloading {it['yt_id']} -> {mp4_path.name}...", flush=True)
            proc = subprocess.run(
                [
                    "yt-dlp",
                    "-f",
                    "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b",
                    "--merge-output-format",
                    "mp4",
                    "-o",
                    str(mp4_path),
                    url,
                ],
                check=False,
            )
            if proc.returncode != 0 or not mp4_path.exists():
                raise RuntimeError(f"yt-dlp failed for {url}")

        dur = _fit_reels_duration(mp4_path, max_s=88.0, target_s=84.0)
        if not cov_path.exists() or args.regen_covers:
            generate_viral_cover(mp4_path, cov_path, it["banner"])
        print(f"READY {mp4_path.name} ({dur:.1f}s) | cover={cov_path.name}")
        ready.append(it)

    start_d = dt.date.fromisoformat(args.start_date) if args.start_date else None
    added = append_items_to_schedule(queue_path, ready, start_date=start_d)
    print(f"Appended {len(added)} Batch B Reels to {queue_path}:")
    for entry in added:
        print(f"  [{entry['slot']}] {entry['scheduled_ist']} | {entry['video_file']}")
    return 0


def cmd_overview(_args) -> int:
    bundle = load_token_bundle()
    with requests.Session() as sess:
        prof = fetch_profile_overview(sess, bundle)
    ins = prof.get("insights", {})
    print(
        f"@{prof.get('username')} ({prof.get('name')}) | Followers: {prof.get('followers_count')} "
        f"| Media: {prof.get('media_count')} | Insights: {ins}"
    )
    return 0


def cmd_reels(args) -> int:
    bundle = load_token_bundle()
    with requests.Session() as sess:
        reels = fetch_recent_reels(sess, bundle, limit=args.limit)
    for r in reels:
        print(
            f"{r['timestamp']} | views={r['views']} reach={r['reach']} "
            f"likes={r['likes']} comments={r['comments']} shares={r['shares']} saved={r['saved']} "
            f"| {r['title']!r} | {r['permalink']}"
        )
    return 0


def cmd_comments(args) -> int:
    bundle = load_token_bundle()
    with requests.Session() as sess:
        rows = fetch_recent_comments(
            sess, bundle, limit=args.limit, unreplied_only=args.unreplied_only
        )
    for c in rows:
        print(
            f"[{c['comment_id']}] @{c['username']} on {c['media_title']!r} "
            f"(replies={c['reply_count']}): {c['text']!r}"
        )
    return 0


def cmd_reply(args) -> int:
    bundle = load_token_bundle()
    with requests.Session() as sess:
        res = reply_to_comment(sess, bundle, args.comment_id, args.text)
    print(f"Replied comment_id={res.get('id')} on parent={args.comment_id}")
    return 0


def cmd_insights_report(args) -> int:
    bundle = load_token_bundle()
    with requests.Session() as sess:
        prof = fetch_profile_overview(sess, bundle)
        reels = fetch_recent_reels(sess, bundle, limit=args.limit)
    print(f"# GarryDox Instagram Insights (`@{prof.get('username')}`)")
    print(f"- Followers: `{prof.get('followers_count')}` | Media: `{prof.get('media_count')}`")
    print(f"- Profile Insights: `{prof.get('insights')}`\n")
    print("| Date | Reel | Views | Reach | Likes | Comments | Shares | Saved |")
    print("|---|---|---:|---:|---:|---:|---:|---:|")
    for r in reels:
        date_str = (r.get("timestamp") or "")[:10]
        print(
            f"| {date_str} | {r['title']} | {r['views']} | {r['reach']} | "
            f"{r['likes']} | {r['comments']} | {r['shares']} | {r['saved']} |"
        )
    return 0


def write_scheduler_wrapper(queue_path: Path, wrapper_path: Path | None = None) -> Path:
    """Write a short .cmd launcher so schtasks /TR stays well under Windows' 261-char limit."""
    script_path = Path(__file__).resolve()
    target = wrapper_path or (script_path.parent / "run_ig_due.cmd")
    q_resolved = queue_path.resolve()
    log_path = q_resolved.parent / "ig_scheduler.log"
    content = (
        "@echo off\r\n"
        f'cd /d "{REPO_ROOT.resolve()}"\r\n'
        f'"{sys.executable}" "{script_path}" run-due --queue "{q_resolved}" --max-per-run 1 >> "{log_path}" 2>&1\r\n'
    )
    target.write_text(content, encoding="utf-8")
    return target


def build_schtasks_args(queue_path: Path, wrapper_path: Path | None = None) -> list[str]:
    target = wrapper_path or (Path(__file__).resolve().parent / "run_ig_due.cmd")
    tr_cmd = f'"{target.resolve()}"'
    if len(tr_cmd) > 260:
        raise ValueError(f"Scheduler /TR command exceeds 260 chars ({len(tr_cmd)}): {tr_cmd}")
    return [
        "schtasks",
        "/Create",
        "/TN",
        "GarryDox_IG_Reels_Scheduler",
        "/SC",
        "MINUTE",
        "/MO",
        "15",
        "/TR",
        tr_cmd,
        "/F",
    ]


def cmd_install_scheduler(args) -> int:
    q_path = Path(args.queue)
    wrapper = write_scheduler_wrapper(q_path)
    cmd = build_schtasks_args(q_path, wrapper)
    print(f"Scheduler launcher written: {wrapper}")
    print("Windows Task Scheduler command:")
    print("  " + " ".join(cmd))
    if args.apply:
        proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if proc.returncode != 0:
            raise RuntimeError(f"schtasks failed: {proc.stderr or proc.stdout}")
        print(proc.stdout.strip() or "Task registered successfully.")
    else:
        print("Dry-run only. Re-run with `--apply` after `ig_sync.py auth` succeeds.")
    return 0


def main() -> int:
    p = argparse.ArgumentParser(description="GarryDox Instagram Graph API & Reels Automation CLI")
    sub = p.add_subparsers(dest="cmd", required=True)

    p_auth = sub.add_parser("auth", help="Exchange short token for 60-day token & discover IG Business ID")
    p_auth.add_argument("--app-id")
    p_auth.add_argument("--app-secret")
    p_auth.add_argument("--short-token")
    p_auth.add_argument("--username", default="garrydoxx")

    p_da = sub.add_parser("drive-auth", help="Authenticate Google Drive staging (reuses YouTube OAuth client)")
    p_da.add_argument("--api-key", help="Optional Google API key for raw alt=media Drive download URLs")
    p_da.add_argument("--reuse-existing", action="store_true")
    p_da.add_argument("--no-browser", action="store_true")

    sub.add_parser("refresh-token", help="Refresh existing 60-day long-lived Meta token")

    p_pub = sub.add_parser("publish", help="Upload & publish an Instagram Reel immediately")
    p_pub.add_argument("--file", help="Local MP4 path (uses Drive staging if drive_token.json exists, else rupload)")
    p_pub.add_argument("--cover", help="Optional local JPG/PNG cover image (staged via Drive)")
    p_pub.add_argument("--video-url", help="Public HTTPS MP4 URL (alternative to --file)")
    p_pub.add_argument("--caption", default="")
    p_pub.add_argument("--caption-file")
    p_pub.add_argument("--cover-url", help="Optional public HTTPS cover image URL")
    p_pub.add_argument("--thumb-offset-ms", type=int, default=1500)
    p_pub.add_argument("--reels-tab-only", action="store_true")

    p_qi = sub.add_parser("queue-init", help="Build ig_schedule.json from ig-ready/IG_REELS_AUTOMATION_KIT.md")
    p_qi.add_argument("--start-date", help="YYYY-MM-DD (defaults to tomorrow IST)")
    p_qi.add_argument("--ig-dir", default=str(REPO_ROOT / "ig-ready"))
    p_qi.add_argument("--kit", default=str(DEFAULT_KIT_PATH))
    p_qi.add_argument("--queue", default=str(DEFAULT_QUEUE_PATH))

    p_qs = sub.add_parser("queue-status", help="Show scheduled Reels queue status")
    p_qs.add_argument("--queue", default=str(DEFAULT_QUEUE_PATH))

    p_qa = sub.add_parser("queue-add", help="Add another Reel to ig_schedule.json")
    p_qa.add_argument("--file", required=True)
    p_qa.add_argument("--publish-at", required=True, help="e.g. '2026-12-15 19:30 IST'")
    p_qa.add_argument("--caption", default="")
    p_qa.add_argument("--caption-file")
    p_qa.add_argument("--cover")
    p_qa.add_argument("--thumb-offset-ms", type=int, default=1500)
    p_qa.add_argument("--queue", default=str(DEFAULT_QUEUE_PATH))

    p_rd = sub.add_parser("run-due", help="Publish any due pending Reels in ig_schedule.json")
    p_rd.add_argument("--queue", default=str(DEFAULT_QUEUE_PATH))
    p_rd.add_argument("--dry-run", action="store_true")
    p_rd.add_argument("--max-per-run", type=int, default=1)

    p_ps = sub.add_parser("publish-slot", help="Publish a specific slot from ig_schedule.json immediately")
    p_ps.add_argument("--slot", type=int, required=True)
    p_ps.add_argument("--queue", default=str(DEFAULT_QUEUE_PATH))
    p_ps.add_argument("--force", action="store_true")

    p_sb = sub.add_parser("sync-batch-b", help="Download Batch B YT Shorts, cap <=88s, build covers & queue")
    p_sb.add_argument("--ig-dir", default=str(REPO_ROOT / "ig-ready"))
    p_sb.add_argument("--kit", default=str(DEFAULT_KIT_PATH))
    p_sb.add_argument("--queue", default=str(DEFAULT_QUEUE_PATH))
    p_sb.add_argument("--start-date", help="Optional YYYY-MM-DD for first Batch B slot")
    p_sb.add_argument("--skip-download", action="store_true")
    p_sb.add_argument("--regen-covers", action="store_true")

    sub.add_parser("overview", help="Fetch @garrydoxx IG profile & insight totals")

    p_rl = sub.add_parser("reels", help="List published Reels with views/reach/likes/shares/saved")
    p_rl.add_argument("--limit", type=int, default=20)

    p_cm = sub.add_parser("comments", help="List recent comments across Reels")
    p_cm.add_argument("--limit", type=int, default=25)
    p_cm.add_argument("--unreplied-only", action="store_true")

    p_rp = sub.add_parser("reply", help="Reply to an Instagram Reel comment")
    p_rp.add_argument("--comment-id", required=True)
    p_rp.add_argument("--text", required=True)

    p_ir = sub.add_parser("insights-report", help="Print Markdown Reels insights table")
    p_ir.add_argument("--limit", type=int, default=15)

    p_is = sub.add_parser("install-scheduler", help="Show/register 15-min Windows Task Scheduler runner")
    p_is.add_argument("--queue", default=str(DEFAULT_QUEUE_PATH))
    p_is.add_argument("--apply", action="store_true")

    args = p.parse_args()
    dispatch = {
        "auth": cmd_auth,
        "drive-auth": cmd_drive_auth,
        "refresh-token": cmd_refresh_token,
        "publish": cmd_publish,
        "queue-init": cmd_queue_init,
        "queue-status": cmd_queue_status,
        "queue-add": cmd_queue_add,
        "run-due": cmd_run_due,
        "publish-slot": cmd_publish_slot,
        "sync-batch-b": cmd_sync_batch_b,
        "overview": cmd_overview,
        "reels": cmd_reels,
        "comments": cmd_comments,
        "reply": cmd_reply,
        "insights-report": cmd_insights_report,
        "install-scheduler": cmd_install_scheduler,
    }
    try:
        return dispatch[args.cmd](args)
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
