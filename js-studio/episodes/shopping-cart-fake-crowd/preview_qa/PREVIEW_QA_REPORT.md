# Preview Visual QA Report — `shopping-cart-fake-crowd`

- **Status:** `FRAMES_EXTRACTED_PENDING_HUMAN_SIGNOFF`
- **Title:** Is Dukaan Mein Customer Ko Paise Milte The
- **Preview Video Found:** `C:/Users/Asus/OneDrive/Desktop/Garrydoxx/js-studio/runs/shopping-cart-v6-preview-02/preview.mp4`
- **FFmpeg Available:** `YES`
- **Planned Second Visual Beat:** `2.2s` — Shopper grips a cart instead of walking away
- **Contact Sheet:** `contact_sheet.jpg`

## Extracted Keyframes
- `frame_t0_0.00s.jpg`
- `frame_t1_1.00s.jpg`
- `frame_beat2_2.20s.jpg`
- `frame_t2_5_2.50s.jpg`

## Visual Hook Sign-Off Checklist (Final Render Blocked Until All `Y` + Human Sign-Off)

| Check | Status (Y/N) | Notes |
| :--- | :---: | :--- |
| Frame 0 shows concrete hero object (`1937 metal folding-chair-frame shopping cart with wire baskets`) | PENDING | Planned: `Shopkeeper presses a note into the shopper’s palm` |
| Frame 0 mid-action (no establishing shot / empty set / text card / slow push) | PENDING | Verify actual frame 0 |
| Camera moving at Frame 0 (motivated pan/zoom/push, zero random shake) | PENDING | Compare `0.0s` vs `1.0s` |
| Second visual beat `<= 2.5s` | PENDING | Planned timestamp: `2.2s` |
| Audio + Frame 0 visual + opening caption promise same event | PENDING | Inspect at `1x` + muted |
| Thumbnail text `<= 2` words (story-frame, no poster `₹` text) | `Y` *(metadata)* | Text: `PAID CUSTOMER` (`2` words) — still confirm visually at `120px` |

## Human Sign-Off
- **Reviewer:** `<pending>`
- **Approved (`true`/`false`):** `false`
- **Sign-Off Date:** `<pending>`

## Exact Commands to Produce / Re-Run Preview QA
```powershell
python js-studio/studio.py check
python js-studio/studio.py new --episode shopping-cart-fake-crowd
# Author js-studio/episodes/shopping-cart-fake-crowd/market.js and film.js (matching plan.json Frame 0 spec)
python js-studio/studio.py preview --episode shopping-cart-fake-crowd --audio js-studio/episodes/shopping-cart-fake-crowd/assets/preview_7_5s.m4a --out js-studio/runs/shopping-cart-fake-crowd-preview-01
python js-studio/tools/preview_hook_qa.py shopping-cart-fake-crowd --video js-studio/runs/shopping-cart-fake-crowd-preview-01/preview.mp4
```
