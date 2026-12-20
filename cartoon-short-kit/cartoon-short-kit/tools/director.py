#!/usr/bin/env python3
"""Script-to-Director Blueprint Generator (RicksClips Autonomous Director Brain).

Reads work/phrases.json (+ optional script.txt & assets/catalog.json) and outputs:
  - work/DIRECTOR_BLUEPRINT.md   (shot-by-shot camera, 3D models, environment, acting, lighting, SFX plan)
  - work/scene_manifest.json     (machine-readable starter shot schedule + cues for story.js & audio.py)

Usage:
  python director.py work/phrases.json [script.txt] [--out work/]
"""
import argparse
import json
import os
import re
import sys


GENRE_RULES = {
    "highway_vehicle": {
        "pillar": "Pillar 2: Everyday Design & Invisible Physics",
        "keywords": ["car", "truck", "road", "highway", "tree", "crash", "drive", "driver", "wheel", "steer", "sheriff", "police", "traffic", "speed", "gaadi", "sadak", "ped", "takkar", "brake", "mph"],
        "env": "Highway / Roadside + Rolling Fields + Wet/Dry Asphalt",
        "builders": ["createRoad", "createGrassField", "createOrganicTree", "createNeonSign", "createCockpitRig", "createWeather('rain')", "createGodRay", "createDiegeticPoster"],
        "models": ["./assets/models/car/police.glb", "./assets/models/car/sedan.glb", "./assets/models/car/suv.glb", "./assets/models/city-roads/light-curved.glb"],
        "outfits": ["sheriff", "trucker", "worker_hivis", "hoodie"],
    },
    "office_corporate": {
        "pillar": "Pillar 1: Dark UX, Corporate & Money Traps",
        "keywords": ["office", "boss", "company", "desk", "job", "computer", "work", "employee", "meeting", "building", "room", "door", "exit", "panic", "fire", "darwaza", "bheed", "kamra", "manager", "app", "price", "hotel", "mall", "airline"],
        "env": "Tiled Interior Office / Corridor + Night City Skyline Window",
        "builders": ["createRoomInterior", "createCitySkyline", "createDiegeticPoster", "createGodRay"],
        "models": ["./assets/models/furniture/desk.glb", "./assets/models/furniture/chairDesk.glb", "./assets/models/furniture/laptop.glb", "./assets/models/city-commercial/building-skyscraper-a.glb", "./assets/models/furniture/plantSmall1.glb"],
        "outfits": ["office_blue", "office_boss", "worker_hivis"],
    },
    "war_bunker": {
        "pillar": "Pillar 3: Human Mind Flaws & Genius Loopholes",
        "keywords": ["war", "soldier", "army", "missile", "nuclear", "radar", "bunker", "tank", "officer", "soviet", "1983", "1944", "1943", "jung", "fauji", "satellite", "alarm", "red alert", "protocol"],
        "env": "Subterranean Command Bunker / Historic Street / Snow Night Horizon",
        "builders": ["createRoomInterior", "createDiegeticPoster", "createNeonSign", "createWeather('snow'|'sparks')", "createGodRay"],
        "models": ["./assets/models/castle/wall-corner-half-tower.glb", "./assets/models/city-suburban/building-type-a.glb", "./assets/models/furniture/desk.glb", "./assets/models/furniture/laptop.glb"],
        "outfits": ["soldier_ww2", "office_boss", "sheriff"],
    },
    "maritime_storm": {
        "pillar": "Pillar 2: Everyday Design & Invisible Physics",
        "keywords": ["ship", "ocean", "sea", "wave", "storm", "captain", "sail", "boat", "pirate", "water", "samundar", "jahaz", "toofan", "oil"],
        "env": "Dynamic Wave Ocean + Storm Clouds + Rain + Ship Deck",
        "builders": ["createOcean", "createWeather('rain')", "createGodRay", "createDiegeticPoster"],
        "models": ["./assets/models/pirate/ship-ghost.glb", "./assets/models/pirate/boat-row-large.glb", "./assets/models/pirate/barrel.glb"],
        "outfits": ["captain", "chef", "worker_hivis"],
    },
    "mystery_town": {
        "pillar": "Pillar 3: Human Mind Flaws & Genius Loopholes",
        "keywords": ["grave", "bell", "experiment", "psychology", "rat", "emperor", "town", "village", "house", "raat", "smoke", "trick", "loophole", "brain", "dimaag"],
        "env": "Suburban/Historic Street + Atmospheric Lighting + Interior Cutaways",
        "builders": ["createOrganicTree", "createGrassField", "createDiegeticPoster", "createWeather('dust'|'snow')", "createGodRay"],
        "models": ["./assets/models/city-suburban/building-type-a.glb", "./assets/models/city-suburban/building-type-e.glb", "./assets/models/graveyard/lantern-candle.glb", "./assets/models/city-roads/light-curved.glb"],
        "outfits": ["hoodie", "grandma", "scientist", "trucker", "office_blue"],
    },
}

CAMERA_GRAMMAR = [
    ("HOOK_MCU_PUSH", "F0-ready visual shock MCU with 32->27 FOV push-in + camHandheld breathing + squashAt arrival"),
    ("WIDE_REVEAL", "Whip-pan / drone pull-back revealing 3D world, backlit grass, and kinetic props (camWhip)"),
    ("TWO_SHOT_DYNAMIC", "Angled 3/4 two-shot with Garry reaction + smooth talkAt lip-sync & profile turning"),
    ("PHYSICAL_GAG_CUT", "1.5-2.5s visual comedy escalation (giant prop / slapstick crash / diegetic label — NO text wall!)"),
    ("POV_OR_LOW_ANGLE", "Driver cockpit POV / over-shoulder / dramatic low-angle push-in + handheld tremor"),
    ("SILENT_DRAMA_OR_ROLL", "0.4s silent deadpan beat or storm shift + camRoll (3-5 deg) + volumetric god ray"),
    ("TWIST_DISSOLVE_PAYOFF", "Crossfade dissolve / camShake impact + Garry final smirk & closing named concept board"),
]

MASCOT_OUTFIT = {
    "highway_vehicle": "hoodie",
    "office_corporate": "suit",
    "war_bunker": "detective",
    "maritime_storm": "zen",
    "mystery_town": "labcoat",
}


def detect_genre(full_text: str) -> tuple[str, dict]:
    t = full_text.lower()
    best_name, best_score = "mystery_town", -1
    for gname, spec in GENRE_RULES.items():
        sc = sum(t.count(k) * (2 if " " in k else 1) for k in spec["keywords"])
        if sc > best_score:
            best_name, best_score = gname, sc
    return best_name, GENRE_RULES[best_name]


def analyze_phrase(idx: int, total_shots: int, phr: dict, genre: str, fps: int = 60) -> dict:
    txt = phr["text"].lower()
    s, e = phr["s"], phr["e"]
    f0, f1 = int(round(s * fps)), int(round(e * fps))
    dur = e - s

    # Lighting beat progression (avoid false 'storm' on words like "fire employee")
    light = "day"
    if any(k in txt for k in ["night", "raat", "dark", "12:", "midnight", "radar", "bunker", "smoke", "dhuan", "storm", "toofan", "aag"]):
        light = "storm"
    elif idx >= max(2, total_shots - 2) or any(k in txt for k in ["sunset", "golden", "years", "saal", "later", "eventually", "shaam"]):
        light = "golden"

    # Character acting + expression + FX
    expr, l_arm, r_arm, fx, prop = "neutral", "hang", "point", [], None
    if any(k in txt for k in ["scream", "yell", "furious", "angry", "gussa", "cheekh", "chilla"]):
        expr, l_arm, r_arm, fx = "rage", "up", "up", ["steam"]
    elif any(k in txt for k in ["laugh", "funny", "money", "paisa", "cash", "joke", "mazaak"]):
        expr, l_arm, r_arm, fx, prop = "laugh", "belly", "hip", ["tears"], "cash"
    elif any(k in txt for k in ["crash", "slam", "hit", "broken", "attack", "hamla", "shock", "freeze", "stunned", "stump"]):
        expr, l_arm, r_arm, fx = "shock", "cheek", "up", ["sweat"]
    elif any(k in txt for k in ["Wait", "secret", "protocol", "clue", "think", "socha", "nervous", "fear", "khaufnak", "scared", "panic"]):
        expr, l_arm, r_arm, fx = "nervous", "temple", "hang", ["sweat"]
    elif any(k in txt for k in ["chop", "axe", "cut", "kaat"]):
        expr, l_arm, r_arm, prop = "rage", "lift", "up", "axe"
    elif any(k in txt for k in ["drive", "wheel", "car", "15 ", "steer"]):
        expr, l_arm, r_arm = "stern", "reach", "reach"
    elif any(k in txt for k in ["saved", "alive", "zinda", "smile", "love", "pyaar", "happy"]):
        expr, l_arm, r_arm = "grin", "wave", "thumb"

    # Foley SFX cue mapping
    sfx = []
    if idx == 0:
        sfx.append("whoosh_jump.wav")
    if any(k in txt for k in ["crash", "slam", "hit", "break", "toot", "thok"]):
        sfx.extend(["tire_screech", "crash_break.wav"])
    elif any(k in txt for k in ["chop", "cut", "axe"]):
        sfx.append("wood_chop")
    elif any(k in txt for k in ["storm", "rain", "thunder", "lightning", "alarm", "red alert", "nuclear"]):
        sfx.extend(["rain", "thunder"])
    elif any(k in txt for k in ["money", "cash", "paisa", "coin", "cent"]):
        sfx.append("ting_coin.wav")
    elif any(k in txt for k in ["walk", "run", "bhaag", "crowd", "bheed"]):
        sfx.append("footsteps.wav")
    elif idx == total_shots - 1:
        sfx.append("boom_sting")

    if idx == 0:
        cam_type, cam_note = CAMERA_GRAMMAR[0]
    elif idx == total_shots - 1:
        cam_type, cam_note = CAMERA_GRAMMAR[-1]
    else:
        cam_type, cam_note = CAMERA_GRAMMAR[1 + ((idx - 1) % (len(CAMERA_GRAMMAR) - 2))]

    transition = "cut"
    if idx == total_shots - 1 or (idx > 0 and idx == total_shots - 2):
        transition = "dissolve (8f)"
    elif light == "storm" and idx > 0:
        transition = "flash (4f) + kick"

    return {
        "shot": idx + 1,
        "id": f"shot_{idx+1:02d}",
        "time_s": [round(s, 2), round(e, 2)],
        "frames": [f0, f1],
        "duration_s": round(dur, 2),
        "pace_warning": dur > 2.8,
        "text": phr["text"],
        "light": light,
        "camera_type": cam_type,
        "camera_note": cam_note,
        "transition": transition,
        "acting": {"expr": expr, "L": l_arm, "R": r_arm, "fx": fx, "prop": prop},
        "sfx_cues": sfx,
        "is_twist_pivot": idx == max(1, total_shots - 2),
    }


def main() -> int:
    if os.environ.get("GARRYDOX_ALLOW_LEGACY_ENGINE") != "1":
        print(
            "BLOCKED: Legacy cartoon-short-kit director is disabled. "
            "Use garrydoxx-js-webgl-1 via js-studio/studio.py. "
            "Set GARRYDOX_ALLOW_LEGACY_ENGINE=1 only with explicit user approval.",
            file=sys.stderr,
        )
        return 2
    ap = argparse.ArgumentParser(description="Analyze phrases.json into a GarryDox v4.0 Ricks-grade Director Blueprint.")
    ap.add_argument("phrases_json", nargs="?", default="work/phrases.json")
    ap.add_argument("script_txt", nargs="?", default=None)
    ap.add_argument("--out", default="work")
    ap.add_argument("--fps", type=int, default=60, help="Target blueprint FPS (60 for v4 smooth motion, 30 legacy)")
    args = ap.parse_args()
    fps = max(1, int(args.fps))

    if not os.path.exists(args.phrases_json):
        print(f"Missing {args.phrases_json}", file=sys.stderr)
        return 1

    data = json.load(open(args.phrases_json, encoding="utf-8-sig"))
    phrases = data.get("phrases", [])
    if not phrases:
        print("No phrases found in phrases.json", file=sys.stderr)
        return 1

    # Merge only ultra-short fragments (< 1.1s) while keeping v4 shots punchy (1.5-2.6s ceiling)
    grouped = []
    for p in phrases:
        if grouped and ((grouped[-1]["e"] - grouped[-1]["s"]) < 1.1 or (p["e"] - p["s"]) < 0.9) and (p["e"] - grouped[-1]["s"]) <= 2.9:
            grouped[-1]["e"] = p["e"]
            grouped[-1]["text"] += " " + p["text"]
        else:
            grouped.append(dict(p))

    silent_beats = []
    for i in range(len(grouped) - 1):
        gap = grouped[i + 1]["s"] - grouped[i]["e"]
        if gap >= 0.35:
            silent_beats.append({"after_shot": i + 1, "start_s": round(grouped[i]["e"], 2), "end_s": round(grouped[i + 1]["s"], 2), "dur_s": round(gap, 2)})

    full_text = " ".join(p["text"] for p in grouped)
    if args.script_txt and os.path.exists(args.script_txt):
        full_text += "\n" + open(args.script_txt, encoding="utf-8-sig").read()

    genre_name, genre_spec = detect_genre(full_text)
    shots = [analyze_phrase(i, len(grouped), p, genre_name, fps=fps) for i, p in enumerate(grouped)]

    twist_shot = next((s for s in shots if s["is_twist_pivot"]), shots[-1])
    twist_drop = [round(max(0.0, twist_shot["time_s"][0] - 0.35), 2), round(twist_shot["time_s"][0] + 0.05, 2)]

    manifest = {
        "engine_version": "5.0",
        "fps": fps,
        "duration_s": data.get("duration", grouped[-1]["e"]),
        "total_frames": int(round(data.get("duration", grouped[-1]["e"]) * fps)),
        "frames30": data.get("frames30", int(round(grouped[-1]["e"] * 30))),
        "detected_genre": genre_name,
        "recommended_pillar": genre_spec["pillar"],
        "hero_mascot": f"T.garryCapybara(p, {{ outfit: '{MASCOT_OUTFIT.get(genre_name, 'hoodie')}' }})",
        "environment": genre_spec["env"],
        "recommended_builders": genre_spec["builders"],
        "recommended_models": genre_spec["models"],
        "recommended_outfits": genre_spec["outfits"],
        "twist_music_drop_s": twist_drop,
        "silent_reaction_beats": silent_beats,
        "v5_gates": [
            f"Export FPS = {fps} in story.js + use motion.js talkAt/squashAt/camWhip/camHandheld + 6-frame beat lead (-0.1s).",
            "Anti-Clone Semantic ID Guard: Copy RicksClips lighting/pacing physics only; NEVER copy characters or 1930s sets blindly. Cast Garry.",
            "Pre-Flight Lookdev Gate: Render 1 test still per lighting act BEFORE 60fps render; verify L* 48-56, Shadow 18-35%, Ink >= 2.2% via qa_gates.py.",
            "Physics & Grounding Gate: Anchor 3D props with placeOnSurface() / groundY (zero floating/sinking), and keep faces above MarginV=520 caption band.",
            "Use LIGHT_PRESETS_V5 (day -> storm/night -> golden payoff) with bloomThresh >= 1.15 so highlights never wash out.",
            "Save FX.createDiegeticPoster (lit:false, unlit high-contrast) for world signs/labels and closing Named Concept Reveal.",
        ],
        "shots": shots,
    }

    os.makedirs(args.out, exist_ok=True)
    m_path = os.path.join(args.out, "scene_manifest.json")
    with open(m_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)

    md_lines = [
        f"# GarryDox v5.0 Director & Logic Blueprint (`{genre_name}` @ `{fps}fps`)",
        f"- **Channel Pillar:** {manifest['recommended_pillar']}",
        f"- **Hero Mascot Cast:** `{manifest['hero_mascot']}`",
        f"- **Total Length:** `{manifest['duration_s']:.2f}s` (`{manifest['total_frames']}` frames @ `{fps}fps`) *(Target 36-44s sweet spot)*",
        f"- **Environment Setup:** {manifest['environment']}",
        "- **Look-Dev & QA Gate:** Run `python qa_gates.py preflight` + render 1 still per lighting act BEFORE full 60fps render.",
        f"- **3D Builders (`props3d.js`):** `{', '.join(manifest['recommended_builders'])}`",
        f"- **CC0 `.glb` Models (`web/assets/models`):** `{', '.join(manifest['recommended_models'])}`",
        f"- **Modern Cast Outfits (`roman.js`):** `{', '.join(manifest['recommended_outfits'])}`",
        f"- **Twist Music Silence Drop (`mix.py --twist-drop`):** `{twist_drop[0]},{twist_drop[1]}`",
        f"- **Silent Deadpan Beats (`>=0.35s` gaps):** `{len(silent_beats)}` detected",
        "",
        "## Shot-by-Shot Cinematography & Acting Plan",
        "| # | Frames | Time | Light | Camera | Acting / FX | SFX Cues | Narration Beat |",
        "| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
    ]
    for s in shots:
        a = s["acting"]
        act_str = f"`{a['expr']}` ({a['L']}/{a['R']})" + (f" +{','.join(a['fx'])}" if a["fx"] else "") + (f" [{a['prop']}]" if a["prop"] else "")
        sfx_str = ", ".join(s["sfx_cues"]) if s["sfx_cues"] else "-"
        pace_tag = " **[SPLIT >2.8s!]**" if s["pace_warning"] else ""
        txt_clean = s["text"].replace("|", "/")
        md_lines.append(f"| {s['shot']} | `{s['frames'][0]}-{s['frames'][1]}` | `{s['time_s'][0]}-{s['time_s'][1]}s` | `{s['light']}` | **{s['camera_type']}** ({s['transition']}){pace_tag} | {act_str} | `{sfx_str}` | {txt_clean} |")

    md_path = os.path.join(args.out, "DIRECTOR_BLUEPRINT.md")
    with open(md_path, "w", encoding="utf-8") as f:
        f.write("\n".join(md_lines) + "\n")

    print(f"director v4 ok: genre={genre_name}, fps={fps}, shots={len(shots)}, silent_beats={len(silent_beats)}, blueprint={md_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
