# GarryDox Asset Licenses & Attribution Ledger

This file tracks verified license metadata for bundled 3D models, SFX, and music in `assets/`.

## 1. Music (`assets/music/*.mp3`)
Verified via embedded ID3 metadata (`ffprobe`):
- `hitman.mp3` — *"Hitman"* by Kevin MacLeod (`incompetech.com`). **CC BY 4.0** (attribution required in video description when used).
- `investigations.mp3` — *"Investigations"* by Kevin MacLeod (`incompetech.com`). **CC BY 4.0** (attribution required).
- `monkeys_spinning_monkeys.mp3` — *"Monkeys Spinning Monkeys"* by Kevin MacLeod (`incompetech.com`). **CC BY 4.0** (attribution required).
- `sad_trio.mp3` — *"Sad Trio"* by Kevin MacLeod (`incompetech.com`). Embedded comment states `Creative Commons 2.0 By Attribution` (**CC BY** attribution required).
- `sneaky_snitch.mp3` — *"Sneaky Snitch"* by Kevin MacLeod (`incompetech.com`). **CC BY 4.0** (attribution required).

Required YouTube attribution format when any track above is mixed into `mix_raw.wav`:
```text
Music: "<Track Title>" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/
```

## 2. 3D Models (`assets/models/**/*.glb`)
Documented in `assets/catalog.json` `"credits"`:
- `city-kit/*` (`8` GLBs): `KenneyNL/Starter-Kit-City-Builder` — **MIT License**.
- `aviation/*` (`2` GLBs): `amvlab/aircraft-models` (`_nologo`) — **CC BY 4.0 License** (attribution recommended).

Unverified / Legacy Provenance Packs (No upstream `LICENSE.txt` bundled in `assets/models/` — treat as requiring source verification before external redistribution):
- `car`, `luxury-cars`, `medical`, `office-pro`, `space`, `castle`, `city-commercial`, `city-roads`, `city-suburban`, `cafe-retail`, `cinema`, `furniture`, `graveyard`, `nature`, `pirate`, `train`: Kenney-style low-poly packs (`catalog.json` / `README.md` describe as CC0; verify upstream pack source `kenney.nl` **CC0 1.0** if publishing assets separately).
- `mint-cc0/*` (`26` GLBs): Tagged `mint-cc0` in `catalog.json`; no individual model attribution manifest stored on disk.

## 3. Foley SFX (`assets/sfx/*.wav`)
- `11` PCM `.wav` clips (`README.md` describes as CC0 1.0); no per-file upstream URL manifest is stored locally. Built-in procedural SFX in `tools/foley.py` are 100% synthesized in Python/NumPy (`MIT`/workspace-owned).

## 4. Poly Haven PBR Textures & 3D Models (`assets/textures/`, `assets/models/polyhaven/`)
Downloaded directly via the official Poly Haven API (`api.polyhaven.com`) under **CC0 1.0 Universal (Public Domain)** — commercial use allowed without attribution required:
- **1k PBR Texture Sets (`Diffuse` + `nor_gl` + `Rough`):** `medieval_blocks_02`, `large_sandstone_blocks_01`, `red_sandstone_pavement`, `asphalt_02`, `bark_brown_01`, `bicolour_gravel`, `american_walnut_veneer`, `forrest_ground_01`, `crepe_satin`.
- **1k Packed CC0 GLB Models (`assets/models/polyhaven/`):** `brass_vase_01.glb`, `brass_diya_lantern.glb`, `lantern_chandelier_01.glb`, `boulder_01.glb`, `grass_medium_01.glb`, `fern_02.glb`, `Barrel_01.glb` (`https://polyhaven.com/a/<id>`, manifest in `assets/polyhaven_provenance.json`).
