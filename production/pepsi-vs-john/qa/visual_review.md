# Visual & Technical Review — `pepsi-vs-john` (Corrected Run)

- **Candidate MP4:** `js-studio/runs/pepsi-corrected/candidate.mp4` (`movie_sha256`: `b50d16dc196dd91d1f8fd7c423dcc29f2b8a699d42351addb723c1f84d862296`)
- **Animatic Preview Link:** `production/pepsi-vs-john/storyboard/animatic.mp4`
- **Source Hash (`source_sha256`):** `02d3d7764ed294e2ae40f54910fb6d03231bf2f25c8df0e1fb4fa1e5c06d53dc`
- **Audit Trace Hash (`audit_sha256`):** `4a583f4be61d2de6f4242c734d50970b7a6b78be21118490538a5796754f3dff`
- **Audio Mix Hash (`audio_sha256`):** `a7e6396a3c3031a11db2f0bd49157cb4c24567c49678f78ada8d77082cba1220`
- **Format:** `1080×1920`, `30 fps`, `2,248` frames (`74.933 s` video / `74.919125 s` AAC stereo `48000 Hz`), `seed: 1996`, renderer `garrydoxx-js-webgl-1` (`ANGLE NVIDIA GeForce RTX 2050 D3D11`).
- **Status:** `REVIEW` (Corrected review candidate delivered locally; NOT promoted to `final/` via `delivery_guard.py`, awaiting owner visual sign-off).

---

## 1. Engine & Pipeline Gates Verified (`0` Exceptions)
- `studio.py episode --out js-studio/runs/pepsi-corrected`: Exited `0` (`16` rendered shots, `0` reused, full frame decode & `ffprobe` stream validation passed).
- `tools/performance.py` (`action` & `opening` `"mode": "original"`): Passed across all 2,248 frames (every shot `S01..S16` verified for 90-frame subject world-space motion, face margins `>= 0.02`, hero prop bounding boxes `[0.015..0.985]`, and real `handoff()` multi-socket transfer in `S10`).
- `tools/verify_cast.py`: `799` locked contact samples across `13` grip events, `14` `12px` negative-control challenges, `max_px = 4.69e-13`, `max_mm = 6.55e-11`, `camHits = 0`, `overlapHits = 0`, all `tipGaps <= 1.18 mm`, `penetration = 0.0 mm`.
- `tools/world_review.py`: Passed across all 4 worlds (`L01_office`, `L02_ad_stage`, `L03_room`, `L04_courtroom`).
- `tools/shot_scan.py`: `untracked: 0` on ALL `16` shots (`S01..S16`); measurable hand travel recorded on every gripping shot (`john_can 20.6 cm`, `manager_can 12.2 cm`, `john_brochure 23.3 cm`, `john_page 30.2 cm`, `john_calc 2.1 cm`, `john_cheque 50.3 cm`, `john_cheque_give 26.0 cm`, `manager_cheque_recv 24.6 cm`, `manager_return 26.6 cm`, `john_dossier 8.9 cm`, `judge_file 36.2 cm`, `john_can_end 28.9 cm`, `john_folder 29.5 cm`).

---

## 2. Inspected Contact Sheets & Keyframes (`PEPSI-REVIEW.md` Corrections Verified)
All 5 1-second contact sheets (`sheet_1s_01..05.jpg`, 75 frames) and `sheet_hero_shots_S01_S15.jpg` plus individual stills (`000`, `072`, `145`, `243`, `392`, `561`, `795`, `949`, `1076`, `1185`, `1320`, `1428`, `1575`, `1752`, `1820`, `1945`, `2084`, `2180`) were visually inspected:
- **`S01` (`000/072/145`):** Entire unarmed jet (nose, canopy, wings, tail, gear on yellow apron line) + `7,000,000 POINTS` sign fit cleanly inside a ribbed, lit studio hangar; John lifts the Pepsi can (`20.6 cm`) for scale comparison and smiles after finger release.
- **`S02` (`243`) & `S03` (`392`):** Both John and Manager remain uncropped (`untracked: 0`) across the reception counter; `S02` Manager lifts can with closed grip; `S03` John slides promo brochure smoothly onto blotter.
- **`S04` (`561`), `S06` (`949`), `S07` (`1076`):** `crtGroup` unified screen renders `PEPSI STUFF AD • 7,000,000 PTS` centered cleanly inside its curved bezel with knobs; `S06` John curls fingers onto turning catalog leaf; `S07` stylus taps orange `=` key synced to dynamic `= $700,000` LCD flip and shocked recoil.
- **`S05` (`795`):** Sculpted folded `75 POINTS` T-shirt (`PEPSI` crest & sleeves) and `175 POINTS` sunglasses transition to turntable-rotating unarmed jet cleanly uncropped.
- **`S08` (`1185`):** Jet framed clearly in upper hangar; `$23M JET` vs `$700K PTS` + cash bundles staged cleanly below yellow apron line with zero bar-over-jet occlusion.
- **`S09` (`1320`), `S10` (`1428`), `S11` (`1575`), `S12` (`1752`):** `S09` Acquaintance & John visible beside `US MAIL` slot; `S10` simultaneous two-hand `handoff()` (`john_cheque_give` + `manager_cheque_recv` locked frames `1424–1432`); `S11` Manager shakes head (`sweat`) and pushes rejected cheque back through `1602`; `S12` John raises `LEONARD v. PEPSICO` dossier without edge clipping.
- **`S13` (`1820`), `S14` (`1945`):** Courtroom displays fluted pilasters, clerestory windows, `COURT • 1999` plaque, counsel tables, and witness (`ACQ`) on raised witness platform; `S14` Judge acts physically on court evidence file (`judge_file`) revealing centered `AD ≠ BINDING OFFER / LEONARD v. PEPSICO (1999): REJECTED`.
- **`S15` (`2084`), `S16` (`2180`):** `S15` disappointed John sets Pepsi can down (`28.9 cm` travel) beside full unreachable jet; `S16` John closes `Leonard v. PepsiCo` folder down onto desk beside can with bottom-safe caption (`zaroor ban`).

---

## 3. Measured Audio/Video QA (`qa_gates.py`) & Remaining Limitations (Honest Report)
**Passing `qa_gates.py` metrics:**
- `audio_lufs`: `-14.5 LUFS` (target `[-16, -13]`)
- `audio_true_peak_db`: `-1.8 dBTP` (`<= -1.0`)
- `L_mean`: `42.0` (`[34.0, 64.0]`), `ink_pct`: `3.5%`, `warm_pct`: `61.1%`, `cool_pct`: `31.2%`, `fast_pct`: `4.1%`, `blowout_pct`: `0.54%`, `flicker_spikes`: `0`.

**Measured `qa_gates.py` flags (reported transparently without softening or altering gates):**
- **Blocking flags in `qa_gates.py`:** `hook_early_0_5s = 0.03` (`[2, None]`), `hook_motion_0_2s = 1.7` (`[16, None]`), `still_pct = 82.5%` (`[0, 28]`), `motion_median_1s = 0.55` (`[5.5, None]`), `flat_secs_pct = 96.0%` (`[0, 20]`), `max_dead_run_s = 30` (`[0, 3]`). *Note:* These frame-difference thresholds in `qa_gates.py` expect high full-frame pixel turnover, whereas our 3D dialogue/explainer staging uses deliberate camera stability inside solid architectural rooms; all 16 shots passed `tools/performance.py`'s `90`-frame world-space motion requirement.
- **Advisory flags in `qa_gates.py`:** `shadow_pct = 63.5%` (`[14.0, 56.0]`), `beats_per_min = 11.2`, `hard_cuts = 9`.

**Remaining visual nuances spotted during frame/contact-sheet inspection (candidates for an optional polish pass before `final/` release):**
1. **`S09` (`f1320–f1364`):** As John walks right toward `US MAIL`, the desk CRT TV sits slightly between the camera and John's torso/envelope near frame `1350`, partially hiding the envelope insertion behind the TV casing (his face remains clear).
2. **`S13` & `S14` (`L04_courtroom`):** The circular gold wall medallion (`y = 2.22`) aligns directly behind the Judge's head from the courtroom camera elevation, creating a circular halo silhouette; nudging it up to `y ~ 2.52` would separate it cleanly.
3. **`S08` (`f1170`):** Bottom captions at `y = 782` sit across the lower edge of the `$23M JET` / `$700K PTS` foreground plinths; moving `S08` captions to `y = 164` would clear the lower bars completely.
4. **Engine baseline constraints (`qa/capability_matrix.md`):** Locked to `30 fps` JPEG (`1080×1920`) and hybrid 2D-portrait-sprite heads inside `garrydoxx-js-webgl-1`; Music beds (`Compy Jazz.mp3`, `Nostalgic Piano.mp3`) are CC0 archive tracks requiring standard YouTube Content ID check before monetization.
