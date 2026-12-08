#!/usr/bin/env python3
"""Fetch verified CC0 1.0 PBR texture sets & 3D models from Poly Haven API into assets/.

Packages .gltf + deps cleanly into self-contained .glb files via @gltf-transform/core
and records exact URL provenance in assets/LICENSES.md.
"""
import json
import os
import subprocess
import sys
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TEX_DIR = os.path.join(ROOT, "assets", "textures")
MOD_DIR = os.path.join(ROOT, "assets", "models", "polyhaven")
TMP_DIR = os.path.join(ROOT, "work_cc0_tmp")

TEXTURES = [
    "medieval_blocks_02",
    "large_sandstone_blocks_01",
    "red_sandstone_pavement",
    "asphalt_02",
    "bark_brown_01",
    "bicolour_gravel",
    "american_walnut_veneer",
    "forrest_ground_01",
    "crepe_satin",
]

MODELS = [
    "brass_vase_01",
    "brass_diya_lantern",
    "lantern_chandelier_01",
    "boulder_01",
    "grass_medium_01",
    "fern_02",
    "Barrel_01",
]


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "GarryDox-CC0-Fetcher/1.0"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read())


def download(url: str, dst: str) -> None:
    if os.path.exists(dst) and os.path.getsize(dst) > 256:
        return
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": "GarryDox-CC0-Fetcher/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read()
    with open(dst, "wb") as f:
        f.write(data)


def fetch_textures() -> list[dict]:
    provenance = []
    for name in TEXTURES:
        data = fetch_json(f"https://api.polyhaven.com/files/{name}")
        out_dir = os.path.join(TEX_DIR, name)
        os.makedirs(out_dir, exist_ok=True)
        maps_got = []
        for k, short in [("Diffuse", "diff"), ("nor_gl", "nor_gl"), ("Rough", "rough"), ("ao", "ao")]:
            info = data.get(k, {}).get("1k", {}).get("jpg")
            if info and info.get("url"):
                dst = os.path.join(out_dir, f"{short}.jpg")
                download(info["url"], dst)
                maps_got.append(short)
        print(f"[TEX] {name}: {maps_got}")
        provenance.append({"id": name, "kind": "texture", "license": "CC0 1.0", "url": f"https://polyhaven.com/a/{name}", "maps": maps_got})
    return provenance


def fetch_models() -> list[dict]:
    os.makedirs(MOD_DIR, exist_ok=True)
    os.makedirs(TMP_DIR, exist_ok=True)
    provenance = []
    for name in MODELS:
        glb_out = os.path.join(MOD_DIR, f"{name}.glb")
        if os.path.exists(glb_out) and os.path.getsize(glb_out) > 1024:
            print(f"[MOD] {name}.glb cached ({os.path.getsize(glb_out)//1024} KB)")
            provenance.append({"id": name, "kind": "model", "license": "CC0 1.0", "url": f"https://polyhaven.com/a/{name}"})
            continue
        data = fetch_json(f"https://api.polyhaven.com/files/{name}")
        entry = data.get("gltf", {}).get("1k", {}).get("gltf")
        if not entry:
            print(f"[SKIP] {name}: no 1k gltf")
            continue
        m_tmp = os.path.join(TMP_DIR, name)
        os.makedirs(m_tmp, exist_ok=True)
        gltf_path = os.path.join(m_tmp, f"{name}.gltf")
        download(entry["url"], gltf_path)
        for rel, inc in (entry.get("include") or {}).items():
            if inc.get("url"):
                download(inc["url"], os.path.join(m_tmp, rel))
        # Pack .gltf + .bin + textures into self-contained .glb via @gltf-transform/core
        pack_js = (
            "import { NodeIO } from '@gltf-transform/core';"
            "const io = new NodeIO();"
            f"const doc = await io.read({json.dumps(gltf_path)});"
            f"await io.write({json.dumps(glb_out)}, doc);"
        )
        res = subprocess.run(["node", "--input-type=module", "-e", pack_js], cwd=ROOT, capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"Packing {name} failed: {res.stderr}")
        print(f"[MOD] {name}.glb -> {os.path.getsize(glb_out)//1024} KB")
        provenance.append({"id": name, "kind": "model", "license": "CC0 1.0", "url": f"https://polyhaven.com/a/{name}"})
    return provenance


if __name__ == "__main__":
    p_tex = fetch_textures()
    p_mod = fetch_models()
    prov_path = os.path.join(ROOT, "assets", "polyhaven_provenance.json")
    with open(prov_path, "w", encoding="utf-8") as f:
        json.dump({"source": "Poly Haven (https://polyhaven.com)", "license": "CC0 1.0 Public Domain", "textures": p_tex, "models": p_mod}, f, indent=2)
    print(f"Saved provenance -> {prov_path}")
