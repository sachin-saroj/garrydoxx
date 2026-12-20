> **[LEGACY ENGINE DISABLED BY DEFAULT]** For new GarryDoxx animation, use `garrydoxx-js-webgl-1` in `js-studio/` (`python js-studio/studio.py check`). Shared Python utilities in `tools/` (`memory_sync.py`, `qa_gates.py`, `foley.py`, `mix.py`, `captions.py`, `master_audio.py`, `timing.py`, `cleanup_workspace.py`, `ig_sync.py`, `yt_sync.py`) remain active. Legacy renderers require `GARRYDOX_ALLOW_LEGACY_ENGINE=1`.

# cartoon-short-kit v2
Audio in, finished vertical cartoon short out (`1080×1920`, `30 fps`, `CRF 17`). 2D bean-head cards inside an inked, cel-shaded 3D world with hardware GPU WebGL (`D3D11`), selective emissive bloom, crossfade dissolves, CC0 `.glb` 3D models, instanced swaying foliage, rain/snow/dust weather, volumetric god rays, real `.wav` Foley SFX, and kinetic 1–2 word captions.

- `engine/` renderer & scene modules:
  - `main.js`: modular renderer (`preload` + `buildWorld` / `updateWorld`, plus v1 `soldier` fallback), 4x MSAA, normal/depth ink pass, half-res selective Bloom, crossfade dissolve buffer, scene-lit 2D character cards, and 48-tap CoC DOF.
  - `props3d.js`: `loadModel` (`GLTFLoader` + `toonifyGroup`), `createGrassField` (instanced wind-swayed 3D grass), `createRoad` (wet specular asphalt + light streaks), `createGodRay`, `createWeather`, `createNeonSign`, `createCockpitRig`, `createOrganicTree`.
  - `paint.js`, `roman.js`, `motion.js`: painted Canvas textures, bean-head cast poses, smootherstep/Catmull-Rom camera & card motion.
- `assets/models/` — curated CC0 1.0 Kenney `.glb` 3D cars, SUVs, streetlamps, signs, buildings, office desks, and trees (with `Textures/colormap.png`).
- `assets/sfx/` — curated CC0 1.0 `.wav` Foley clips (`48 kHz` mono PCM).
- `tools/` — GPU `render.mjs` (auto-detects full Chromium D3D11 ANGLE GPU), `timing.py` (multilingual Whisper `base` + script alignment), `captions.py` (1–2 word kinetic ASS subtitles), `foley.py` (real WAV cue compositor + builtin acoustic Foley), `mix.py` (`-6.0 dB` gated RMS + `--twist-drop`), `finish.ps1` / `finish.sh` (`loudnorm I=-14` + caption burn + QA).

Quick start (Windows):
`.\tools\setup.ps1 shorts\my-short` → `cd shorts\my-short` → `python timing.py voice.mp3 script.txt --out work` → `node render.mjs frames "0-N"` → `.\finish.ps1 "My Short"`
