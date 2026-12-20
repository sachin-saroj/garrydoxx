# Preview Visual QA Report — `pen-cap-hole-lifesaver`

- **Status:** `MANUAL_SIGNOFF_REQUIRED`
- **Title:** Is ₹5 Ke Pen Ke Dhakkan Mein Chhed Jaanbujhkar Hai
- **Preview Video Found:** `NONE` *(not yet rendered)*
- **FFmpeg Available:** `YES`
- **Planned Second Visual Beat:** `1.8s` — Bright airflow ribbon shoots cleanly through the pinhole revealing it is open end-to-end.
- **Contact Sheet:** `NOT_GENERATED`

## Extracted Keyframes
- *(None extracted — render a 6–10s preview first; never fabricate QA results.)*

## Visual Hook Sign-Off Checklist (Final Render Blocked Until All `Y` + Human Sign-Off)

| Check | Status (Y/N) | Notes |
| :--- | :---: | :--- |
| Frame 0 shows concrete hero object (`Transparent plastic ballpoint pen cap with tiny top pinhole`) | MANUAL | Planned: `Macro camera pushing into blue pen cap mid-snap onto desk with sunlight streaking right through the top hole.` |
| Frame 0 mid-action (no establishing shot / empty set / text card / slow push) | MANUAL | Verify actual frame 0 |
| Camera moving at Frame 0 (motivated pan/zoom/push, zero random shake) | MANUAL | Compare `0.0s` vs `1.0s` |
| Second visual beat `<= 2.5s` | MANUAL | Planned timestamp: `1.8s` |
| Audio + Frame 0 visual + opening caption promise same event | MANUAL | Inspect at `1x` + muted |
| Thumbnail text `<= 2` words (story-frame, no poster `₹` text) | `Y` *(metadata)* | Text: `` (`0` words) — still confirm visually at `120px` |

## Human Sign-Off
- **Reviewer:** `<pending>`
- **Approved (`true`/`false`):** `false`
- **Sign-Off Date:** `<pending>`

## Exact Commands to Produce / Re-Run Preview QA
```powershell
python js-studio/studio.py check
python js-studio/studio.py new --episode pen-cap-hole-lifesaver
# Author js-studio/episodes/pen-cap-hole-lifesaver/market.js and film.js (matching plan.json Frame 0 spec)
python js-studio/studio.py preview --episode pen-cap-hole-lifesaver --audio js-studio/episodes/pen-cap-hole-lifesaver/assets/preview_7_5s.m4a --out js-studio/runs/pen-cap-hole-lifesaver-preview-01
python js-studio/tools/preview_hook_qa.py pen-cap-hole-lifesaver --video js-studio/runs/pen-cap-hole-lifesaver-preview-01/candidate.mp4
```
