# Delivery Notes — `plot-beehive-tax` (`@garrydox`)

## Deliverables
- **Final Playable Short:** `shorts/plot-beehive-tax/final/plot-beehive-tax.mp4` (`1080×1920`, H.264, `30 fps`, `52.50 s`, AAC stereo/mono mix)
- **Pipeline Output Copy:** `js-studio/runs/beehive-v3/candidate.mp4` (`1575` frames)
- **Matching Thumbnail:** `shorts/plot-beehive-tax/final/thumbnail.jpg` (`1080×1920`)
- **Editable JS Project (`garrydoxx-js-webgl-1`):** `js-studio/episodes/plot-beehive-tax/` (`episode.json`, `sfx_cues.json`, `market.js`, `film.js`, `cast.js`, `assets/sound.m4a`, `assets/captions.json`)
- **Preserved Narration (1.0× Untouched):** `shorts/plot-beehive-tax/work/narration.mp3` (SHA-256 `188DEAA0EBF351F9DBE6F9FCD66AA9392120819F532E37679E93C81AA5CB69D9`, `52.506063 s`)

## Cast Sheet
- `GARRY` — Garry (Deadpan Capybara mascot in teal hoodie + gold glasses, `drawGarry`)
- `C034` — Plot Sethji (Formal waistcoat, walrus moustache, round gold glasses)
- `C035` — Municipal Tax Officer (1970s shop clerk vest/tie, square dark glasses, pencil)
- `C061` — Village Farmer / Kisaan (Dhoti kurta, handlebar moustache)
- `C076` — Luxury Villa Owner / Ameer Seth (Business suit, aviators)

## Assets & Licences
- All 3D sets, textures (`CanvasTexture` / `groundTex`), props (Langstroth beehives, Bahi Khata, Desi cow, goat, animated honeybee swarm, red barn + windmill, marble villa, satellite laser grid), and shaders (`nature.js`, `lightkit.js`, `lookmotion.js`) are 100% procedurally authored inside `js-studio/`.
- Background bed (`sneaky_snitch.mp3`) & Foley SFX sourced locally from `js-studio/assets/sfx/` (`sfx_manifest.json`).

## Measured Verification Checks (Ricks-Clips Visual & Engine Overhaul v3)
- **`studio.py audit-js` (`--require-contact`):** `frames: 1575`, `contact_samples: 150`, `max_contact_px: 0 px`, `cam_hits: 0`, `overlap_hits: 0` (PASS)
- **Perturbation Check (`?perturb=12`):** `f 90` -> `12.0 px`, `f 502` -> `12.0 px`, `f 1185` -> `12.0 px`, `f 1525` -> `12.0 px` (fail-closed verified)
- **`qa_gates.py` (`final_qa_v7.json`, exit 0):** `status: PASS`, `duration_s: 52.5`, `hook_early_0_5s: 4.03`, `hook_motion_0_2s: 24.6`, `beats_per_min: 61.7`, `still_pct: 5.4%`, `fast_pct: 7.0%`, `motion_median_1s: 5.83`, `flat_secs_pct: 9.6%`, `max_dead_run_s: 3s`, `audio_lufs: -13.9`, `audio_true_peak_db: -3.4`, `L_mean: 46.4`, `shadow_pct: 39.6%`, `blowout_pct: 2.93%`, `ink_pct: 4.21%`, `warm_pct: 63.7%`, `cool_pct: 21.7%` (`warnings: ["hard_cuts"]` across 6 scene cuts)
- **Engine & Visual Overhaul (`lightkit.js`, `nature.js`, `ink2-cast.js`, `market.js`, `film.js`):**
  - Eliminated sticker outer white-glow bleed (`lightkit.js` rim kept inside silhouette alpha, raised bloom threshold `1.38..2.25`, added `addInkOutlines()` + grounded contact shadow pools on every 3D card).
  - Eliminated black spiky grass backfaces (`nature.js` `bladeGeo()` front+back welded upward normals with `FrontSide` so zero blades ever flip into soil shadow).
  - Upgraded 3D sets & props: urban asphalt/skyline + `Handcart` + `₹500` cash-sprout pot + tilted `₹0 TAX` placard; `Ref-4` municipal office w/ Venetian-blind window, wall clock, 3-drawer teak desk & non-glowing Rulebook; articulated Gir Desi cow & goat + flipping `90% TAX OFF` sign; 2-story marble villa w/ custom burgundy luxury sedan + `200% PENALTY` satellite audit scan.
  - Added ray-projected `worldToActorIK` + natural knee-squat crouch on Hive #4 drop-off (`0 px` contact error across `150` active contact frames).
- **`studio.py track-head` (Garry Closer Hold `50.83s`, 45 frames at `610,770`):** `frames_tracked: 45/45`, `head_diam_px: 166.0`, `median_speed_D: 0.006`, `within_hold_pct: 75.0%`, `hold_stillness: PASS`
- **`ffprobe` Stream Check:** `h264`, `1080×1920`, `30/1 fps`, `1575` frames (`52.501333 s`), `aac 48000 Hz`, `size: 142,419,798 bytes`

## Suggested Packaging Kit (Pending Upload Approval)
- **Title:** ₹50 Crore ke Plot par ₹0 Tax?! 😱 Beehives Tax Loophole Explained
- **Pinned Comment:** Aapne kabhi aisa ₹0 tax board ya khali plot par bees dekhi hain? Comment mein batao 👇
- **Hashtags:** `#GarryDox #TaxLoophole #RealEstateIndia #FinanceExplained #AnimatedShorts`
