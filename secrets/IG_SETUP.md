# GarryDox Instagram A-to-Z API Setup (`secrets/`)

Just like `secrets/README.md` powers `yt_sync.py` (YouTube), this one-time setup powers `ig_sync.py` (`cartoon-short-kit/cartoon-short-kit/tools/ig_sync.py`) for **direct local MP4 Reels upload, daily IST scheduling, insights, and comment replies** — **no Google Drive or Zapier required**.

Tokens are saved locally in `secrets/instagram_app.json` and `secrets/instagram_token.json` *(both gitignored by `secrets/*.json`)*.

---

## One-Time 4-Step Meta Setup (~5 Minutes)

### Step 1: Switch `@garrydoxx` to Instagram Business + Link Facebook Page
1. In the Instagram app: **Settings -> Account type and tools -> Switch account type -> Switch to business account** *(Meta Graph API requires **Business**, not Personal/Creator)*.
2. Link `@garrydoxx` to a **Facebook Page** (`Edit profile -> Page -> Connect or Create`).

### Step 2: Create a Meta Developer App
1. Go to [Meta for Developers](https://developers.facebook.com/apps/) -> **Create App**.
2. Choose **Other** -> **Business** -> Name it `GarryDox IG Sync`.
3. Inside **App settings -> Basic**, copy your:
   - **App ID**
   - **App Secret**

### Step 3: Generate a Short-Lived User Token in Graph API Explorer
1. Open [Graph API Explorer](https://developers.facebook.com/tools/explorer/).
2. Top-right **Meta App**: select `GarryDox IG Sync`.
3. Under **Permissions**, add these 6 permissions:
   - `instagram_basic`
   - `instagram_content_publish`
   - `instagram_manage_insights`
   - `instagram_manage_comments`
   - `pages_show_list`
   - `pages_read_engagement`
4. Click **Generate Access Token**, approve your Facebook Page + `@garrydoxx`, and copy the token.

### Step 4: Save 60-Day Long-Lived Token + Google Drive Staging + Auto-Scheduler
Run these commands in PowerShell from `Garrydoxx/`:

```powershell
python "cartoon-short-kit\cartoon-short-kit\tools\ig_sync.py" auth
python "cartoon-short-kit\cartoon-short-kit\tools\ig_sync.py" drive-auth
python "cartoon-short-kit\cartoon-short-kit\tools\ig_sync.py" install-scheduler --apply
```

> **Note on Google Drive Staging:** Enable **Google Drive API** once inside the same Google Cloud Console project used for `secrets/youtube_client_secret.json` (plus add your Google account under OAuth Consent Screen Test Users if needed). `ig_sync.py drive-auth` uses least-privilege `drive.file` scope to stage temporary MP4s + `-thumb.jpg` covers and deletes them immediately after Meta finishes publishing.

Once those two commands succeed:
- `ig_sync.py` automatically uploads & publishes 1 Reel/day from `ig-ready/ig_schedule.json` at **Mon–Fri 7:30 PM**, **Sat 12:00 PM**, **Sun 8:00 PM IST**.
- You can also run:
  - `python cartoon-short-kit/cartoon-short-kit/tools/ig_sync.py overview`
  - `python cartoon-short-kit/cartoon-short-kit/tools/ig_sync.py reels`
  - `python cartoon-short-kit/cartoon-short-kit/tools/ig_sync.py comments --unreplied-only`
  - `python cartoon-short-kit/cartoon-short-kit/tools/ig_sync.py reply --comment-id <ID> --text "..."`
  - `python cartoon-short-kit/cartoon-short-kit/tools/ig_sync.py refresh-token` *(once every ~50 days)*
