# GarryDoxx Short — Delivery Notes (`train-sandbox-physics`)

- **Final Deliverable MP4:** [train-sandbox-physics.mp4](file:///C:/Users/Asus/OneDrive/Desktop/Garrydoxx/shorts/train-sandbox-physics/final/train-sandbox-physics.mp4)
- **Editable JS Project:** [episodes/train-sandbox-physics/](file:///C:/Users/Asus/OneDrive/Desktop/Garrydoxx/js-studio/episodes/train-sandbox-physics/) (`film.js`, `market.js`, `episode.json`, `sfx_cues.json`, `assets/sound.m4a`, `assets/captions.json`)
- **Reusable Engine Upgrade:** [ricks_cast.js](file:///C:/Users/Asus/OneDrive/Desktop/Garrydoxx/js-studio/lib/ricks_cast.js) (Ricks-Clips–proportioned character renderer: compact heads `0.76–0.81`, slender tapered outfits, long legs, sculpted shoes without white ankle cuffs, `0.62` delicate fingered hands, animated `tea_cup` chai-spill trajectories & face splatters)
- **Preserved Narration & Mix:** [sound.m4a](file:///C:/Users/Asus/OneDrive/Desktop/Garrydoxx/shorts/train-sandbox-physics/final/sound.m4a) (`silenceremove` + pitch-preserving `atempo=1.34`, `86.703 s`, integrated `-14.0 LUFS`, true peak `-4.1 dBTP`), [audio_attribution.txt](file:///C:/Users/Asus/OneDrive/Desktop/Garrydoxx/shorts/train-sandbox-physics/final/audio_attribution.txt)
- **Thumbnail:** [thumbnail.jpg](file:///C:/Users/Asus/OneDrive/Desktop/Garrydoxx/shorts/train-sandbox-physics/final/thumbnail.jpg)

## Verified Technical Metrics (`train-v4`)
- **Renderer:** `garrydoxx-js-webgl-1` (`ANGLE NVIDIA GeForce RTX 2050 Direct3D11`, `python js-studio/studio.py check` -> PASS; `test_merged_libs.mjs` -> 5/5 PASS)
- **Streams (`ffprobe`):** `1080×1920`, `30.00 fps`, `2601` frames, `86.70 s` H.264 High@L4.0 (`10.16 Mbps`), AAC Stereo `48000 Hz` (`86.703 s`)
- **Contact & Depth Clearance (`audit-js --require-contact`):** `215` active contact samples, **`max_contact_px: 0`**, **`cam_hits: 0`**, **`overlap_hits: 0`** (`AUDIT_EXIT=0`; fail-closed `?perturb=12` verified `12 px` across active grip points in harness)
- **Quality Gates (`qa_gates.py`):** `exit_code: 0`, **`technical: PASS`** (`hook_early_0_5s: 4.88`, `hook_motion_0_2s: 27.0`, `still_pct: 6.2%`, `motion_median_1s: 5.91`, `flat_secs_pct: 10.3%`, `max_dead_run_s: 3`, `L_mean: 37.9`, `ink_pct: 2.4%`, `audio_lufs: -14.0`, `audio_true_peak_db: -4.1`)
- **Garry Closer Hold (`track-head` @ `84.8 s`):** `45/45` frames, `median_speed_D: 0.0`, `within_hold_pct: 95.5%`, **`hold_stillness: PASS`**
- **Publication Status:** `RENDERED_UNPUBLISHED` — not uploaded or scheduled pending explicit user authorization.
