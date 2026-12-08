# Blender Asset Workflow Evaluation (`GarryDox` Hybrid Pipeline)

## 1. Current Workstation Check
- Verified `Get-Command blender`, `C:\Program Files\Blender Foundation`, `AppData`, and `Program Files (x86)`: **Blender is not currently installed on this Windows machine.**
- **Decision (`Section 3 & 5`):** Keep the fast Three.js v6.1 WebGL2 hybrid renderer + Poly Haven CC0 1k PBR/GLB pipeline for active video production rather than migrating rendering to Blender Cycles/Eevee (which would multiply frame render times without fixing story/acting fundamentals).

## 2. When to Author Assets in Blender (`bpy` -> `.glb`)
Once Blender 4.x LTS is installed (`winget install BlenderFoundation.Blender` or `blender.org`):
1. Author sculpted hero assets (`curved dragons`, `vehicle cockpit dashboards`, `tailored cloth coats/robes`, `beveled furniture`) in Blender.
2. Bake clean UVs + Principled BSDF maps (`Roughness`, `Normal`), apply transforms (`Ctrl+A`), set Origin to Floor (`z=0` in Blender -> `y=0` in Three.js).
3. Export headless via [blender_hero_export.py](tools/blender_hero_export.py):
   ```powershell
   blender --background --python tools/blender_hero_export.py -- --out assets/models/custom/hero.glb
   ```
4. Drop into `web/assets/models/custom/` and call `await ctx.loadGLB('./assets/models/custom/hero.glb')` inside any scene — zero renderer rewrite required.
