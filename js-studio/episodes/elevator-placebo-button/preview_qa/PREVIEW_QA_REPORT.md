# Preview Visual QA Report — `elevator-placebo-button`

- **Status:** `MANUAL_SIGNOFF_REQUIRED`
- **Title:** Lift Ka Close Button 30 Saal Se Kaam Nahi Karta
- **Preview Video Found:** `NONE` *(not yet rendered)*
- **FFmpeg Available:** `YES`
- **Planned Second Visual Beat:** `1.9s` — Steel faceplate flips translucent revealing two taped loose copper wires behind the button.
- **Contact Sheet:** `NOT_GENERATED`

## Extracted Keyframes
- *(None extracted — render a 6–10s preview first; never fabricate QA results.)*

## Visual Hook Sign-Off Checklist (Final Render Blocked Until All `Y` + Human Sign-Off)

| Check | Status (Y/N) | Notes |
| :--- | :---: | :--- |
| Frame 0 shows concrete hero object (`Glowing stainless steel elevator close-door button panel`) | MANUAL | Planned: `Thumb rapidly jabbing the worn CLOSE button mid-click while camera pushes in tight on the glowing rim.` |
| Frame 0 mid-action (no establishing shot / empty set / text card / slow push) | MANUAL | Verify actual frame 0 |
| Camera moving at Frame 0 (motivated pan/zoom/push, zero random shake) | MANUAL | Compare `0.0s` vs `1.0s` |
| Second visual beat `<= 2.5s` | MANUAL | Planned timestamp: `1.9s` |
| Audio + Frame 0 visual + opening caption promise same event | MANUAL | Inspect at `1x` + muted |
| Thumbnail text `<= 2` words (story-frame, no poster `₹` text) | `Y` *(metadata)* | Text: `NAKLI?` (`1` words) — still confirm visually at `120px` |

## Human Sign-Off
- **Reviewer:** `<pending>`
- **Approved (`true`/`false`):** `false`
- **Sign-Off Date:** `<pending>`

## Exact Commands to Produce / Re-Run Preview QA
```powershell
python js-studio/studio.py check
python js-studio/studio.py new --episode elevator-placebo-button
# Author js-studio/episodes/elevator-placebo-button/market.js and film.js (matching plan.json Frame 0 spec)
python js-studio/studio.py preview --episode elevator-placebo-button --audio js-studio/episodes/elevator-placebo-button/assets/preview_7_5s.m4a --out js-studio/runs/elevator-placebo-button-preview-01
python js-studio/tools/preview_hook_qa.py elevator-placebo-button --video js-studio/runs/elevator-placebo-button-preview-01/candidate.mp4
```
