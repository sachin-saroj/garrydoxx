# Shot, Geometry & Delivery Verification (Merged QA)

## 1. Evidence & Planning Checks (`scripts/studio.py`)

- **`search <query>`:** Queries `assets/library.json` **and** merges live runtime maturity from `js-studio/catalogue/catalogue.json` (`PRODUCTION_READY`, `VISUALLY_VERIFIED`, `IMPLEMENTED`, `PROTOTYPE`, `PLANNED`). Never treat `PLANNED`/`PROTOTYPE` items as ready assets.
- **`plan <episode_plan.json>`:** Copy `assets/pickup.json` for your episode, replace synthetic timings/IDs, use zero-based inclusive frame windows, and declare `custom_cast` / `custom_moves` for episode-specific IDs. Validates beat uniqueness, range bounds, and non-negative mm limits (`gap_mm <= 2`, `penetration_mm <= 1`, `foot_slide_mm <= 2`).
- **`observe <plan.json> <evidence.json>`:** Fail-closed check of 100% frame coverage per beat, exact `actor/owner/target/move`, `visible === true`, unique `visible_ids`, and metric thresholds. Rejects `NaN`/`inf` and missing samples.

## 2. JS Studio Runtime Audit (`audit-js` + Perturbation Gate)

Bridge `js-studio/runs/<run>/audit.json` directly into fail-closed verification:

```text
python .agents/skills/garrydoxx-animation-studio/scripts/studio.py audit-js js-studio/runs/<run>/audit.json --require-contact --require-perturb-fail js-studio/runs/<run_perturb12>/audit.json
```

What `audit-js` enforces:
1. **Complete frame trace:** Contiguous integer frames `[start..end]` with non-empty WebGL `renderer` string.
2. **Non-circular contact proof:** All `contactErrorPx` entries finite and `<= 2.0` logical px (`540×960` coordinates). With `--require-contact`, rejects runs that emitted no contact samples.
3. **Deliberate perturbation fail-closed check:** With `--require-perturb-fail`, requires that a `12 px` prop-offset run (`?perturb=12` or `__INK2_PERTURB_PX=12`) **fails** the contact threshold (`> max_contact_px`), proving the contact measurement is independent of the wrist anchor.
4. **Camera & body clearance:** If `camHits` or `overlapHits` are logged in samples (via `js-studio/lib/audit_probes.js`), rejects any frame above `--max-cam-hits` / `--max-overlap-hits` (default `0`).

## 3. Head Stillness Check (`track-head`)

Ported from Master `track_head.py` using `ffmpeg + Pillow + numpy` (zero OpenCV dependency):

```text
python .agents/skills/garrydoxx-animation-studio/scripts/studio.py track-head <video_or_frames_dir> <start_s> <frames> <x> <y>
```

- Tracks the target character's head region across consecutive frames and reports per-frame displacement in head diameters (`D/frame`).
- **Benchmark:** Between intentional accents, head travel should stay `<= 0.016 D/frame` (matching the Master reference study). Do not add camera-free jitter/bob to inflate motion scores.

## 4. Final Master Review (`movie` + `qa_gates.py`)

Run `scripts/studio.py movie <candidate.mp4> cartoon-short-kit/cartoon-short-kit/tools/qa_gates.py <new-report.json>`:
- Verifies SHA-256 of both the MP4 and `qa_gates.py` before and after execution.
- Requires `mode == "final"`, `exit_code == 0`, `failures == []`, `duration_s > 0`, `1080×1920 @ 30 fps`, audio loudness near `-14 LUFS` (`[-16, -13]`), true peak `<= -1 dBTP`, zero flicker stride, and `L_mean` / `shadow_pct` / `ink_pct >= 2.2%` within mood bounds.
- Technical `PASS` leaves `artistic: "UNVERIFIED"` and `release: "PENDING"` until normal-speed, 0.5x-speed, muted, and phone-scale visual reviews confirm story clarity, contact, expressions, and captions.
- See `Continuity` and `Recovery` entries inside `assets/library.json` (`specs`) for checkpoint invalidation, boundary frame re-checks, and repair rules. Never weaken thresholds to force a pass.
