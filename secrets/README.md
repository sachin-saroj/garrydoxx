# GarryDox YouTube API Setup (`secrets/`)

Place your downloaded Google Cloud OAuth Desktop credentials here as:

- `secrets/youtube_client_secret.json`

Once you run `python cartoon-short-kit/cartoon-short-kit/tools/yt_sync.py auth`, your refreshable OAuth token will be stored locally in:

- `secrets/youtube_token.json` *(gitignored; never commit or share)*

## 4-Step Google Cloud Setup (`~2 minutes`)
1. Open [Google Cloud Console](https://console.cloud.google.com/) and create/select a project (e.g. `GarryDox Automation`).
2. Go to **APIs & Services -> Library** and **Enable** both:
   - **YouTube Data API v3**
   - **YouTube Analytics API**
3. Go to **APIs & Services -> OAuth consent screen**:
   - Choose **External** -> fill App name (`GarryDox Sync`) & support email.
   - Under **Test users**, add your YouTube Google account email.
4. Go to **APIs & Services -> Credentials -> Create Credentials -> OAuth client ID**:
   - Application type: **Desktop app** -> Create -> **Download JSON**.
   - Move/rename that file to `secrets/youtube_client_secret.json`.
