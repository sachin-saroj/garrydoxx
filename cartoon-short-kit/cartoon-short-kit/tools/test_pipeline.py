#!/usr/bin/env python3
"""Automated regression tests for GarryDox v5.2 audio, timing, caption, asset & QA tooling."""
import json
import os
import subprocess
import sys
import tempfile
import unittest
import wave
from pathlib import Path

import numpy as np

TOOLS_DIR = Path(__file__).resolve().parent
KIT_ROOT = TOOLS_DIR.parent
sys.path.insert(0, str(TOOLS_DIR))

import captions  # noqa: E402
import cleanup_workspace  # noqa: E402
import foley  # noqa: E402
import mix  # noqa: E402
import qa_gates  # noqa: E402
import timing  # noqa: E402


class TestPipelineTools(unittest.TestCase):
    def test_hinglish_syllable_rules(self):
        self.assertEqual(timing.syll("karne"), 2)
        self.assertEqual(timing.syll("jaane"), 2)
        self.assertEqual(timing.syll("wale"), 2)
        self.assertEqual(timing.syll("time"), 1)
        self.assertEqual(timing.syll("make"), 1)

    def test_foley_stereo_panning_and_wav_export(self):
        with tempfile.TemporaryDirectory() as tmp:
            sfx_p = os.path.join(tmp, "pan.wav")
            tl = foley.FoleyTimeline(total_sec=1.5, sr=48000, fps=60, stereo=True)
            tl.play_builtin("pop_ui", sec=0.1, dur=0.2, gain=0.8, pan=-0.9)
            tl.play_builtin("pop_ui", sec=0.8, dur=0.2, gain=0.8, pan=0.9)
            tl.write_wav(sfx_p)
            with wave.open(sfx_p, "rb") as w:
                self.assertEqual(w.getnchannels(), 2)
                self.assertEqual(w.getframerate(), 48000)
                pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, 2)
            # First hit panned hard left -> left RMS >> right RMS
            left_energy_hit1 = float(np.mean(pcm[4800:14400, 0].astype(np.float64) ** 2))
            right_energy_hit1 = float(np.mean(pcm[4800:14400, 1].astype(np.float64) ** 2))
            self.assertGreater(left_energy_hit1, right_energy_hit1 * 5.0)
            # Second hit panned hard right -> right RMS >> left RMS
            left_energy_hit2 = float(np.mean(pcm[38400:48000, 0].astype(np.float64) ** 2))
            right_energy_hit2 = float(np.mean(pcm[38400:48000, 1].astype(np.float64) ** 2))
            self.assertGreater(right_energy_hit2, left_energy_hit2 * 5.0)

    def test_stereo_mixer_with_real_cc_music(self):
        inv_mp3 = KIT_ROOT / "assets" / "music" / "investigations.mp3"
        self.assertTrue(inv_mp3.exists(), f"Missing {inv_mp3}")
        credit = mix.detect_cc_attribution(str(inv_mp3))
        self.assertIsNotNone(credit)
        self.assertIn("Kevin MacLeod", credit)
        self.assertIn("incompetech.com", credit)

        with tempfile.TemporaryDirectory() as tmp:
            v_wav = os.path.join(tmp, "voice.wav")
            out_wav = os.path.join(tmp, "mix_raw.wav")
            attr_txt = os.path.join(tmp, "audio_attribution.txt")
            t = np.linspace(0, 2.0, 96000, endpoint=False, dtype=np.float32)
            voice = (np.sin(2 * np.pi * 220 * t) * 0.35 * 32767.0).astype(np.int16)
            with wave.open(v_wav, "wb") as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(48000)
                w.writeframes(voice.tobytes())

            r = subprocess.run(
                [sys.executable, str(TOOLS_DIR / "mix.py"), v_wav, str(inv_mp3), "--music-db", "-11.0", "--twist-drop", "1.0,1.4", "--out", out_wav, "--attr-out", attr_txt],
                capture_output=True, text=True,
            )
            self.assertEqual(r.returncode, 0, r.stderr)
            with wave.open(out_wav, "rb") as w:
                self.assertEqual(w.getnchannels(), 2)
            self.assertTrue(os.path.exists(attr_txt))
            self.assertIn("Creative Commons", open(attr_txt, encoding="utf-8").read())

    def test_captions_generation_defaults(self):
        with tempfile.TemporaryDirectory() as tmp:
            words_p = os.path.join(tmp, "words.json")
            ass_p = os.path.join(tmp, "captions.ass")
            json.dump([{"w": "500", "s": 0.1, "e": 0.4}, {"w": "crore", "s": 0.4, "e": 0.8}], open(words_p, "w"))
            r = subprocess.run(
                [sys.executable, str(TOOLS_DIR / "captions.py"), words_p, "--out", ass_p],
                capture_output=True, text=True,
            )
            self.assertEqual(r.returncode, 0, r.stderr)
            ass_txt = open(ass_p, encoding="utf-8").read()
            self.assertIn("Style: Default,Arial Black,94,", ass_txt)
            self.assertIn(",520,1", ass_txt)

    def test_qa_gates_preflight_caption_band_both_bounds(self):
        with tempfile.TemporaryDirectory() as tmp:
            bad_low = os.path.join(tmp, "low.ass")
            bad_high = os.path.join(tmp, "high.ass")
            good = os.path.join(tmp, "good.ass")
            for p, mv in [(bad_low, 300), (bad_high, 820), (good, 520)]:
                open(p, "w", encoding="utf-8").write(
                    f"[V4+ Styles]\nStyle: Default,Arial Black,94,&H00FFFFFF,&H000000FF,&H000D0D0D,&H90000000,-1,0,0,0,100,100,0,0,1,6,2,2,60,60,{mv},1\n"
                )
            ns_base = dict(story=os.path.join(tmp, "none.js"), manifest=os.path.join(tmp, "none.json"))
            self.assertEqual(qa_gates.cmd_preflight(argparse_ns(captions=bad_low, **ns_base)), 1)
            self.assertEqual(qa_gates.cmd_preflight(argparse_ns(captions=bad_high, **ns_base)), 1)
            self.assertEqual(qa_gates.cmd_preflight(argparse_ns(captions=good, **ns_base)), 0)

    def test_qa_gates_visual_measures_dark_vs_balanced(self):
        dark_frame = np.full((64, 36, 3), 25, dtype=np.uint8)
        bright_frame = np.full((64, 36, 3), 135, dtype=np.uint8)
        d_res = qa_gates.measure_visual_frames([dark_frame])
        b_res = qa_gates.measure_visual_frames([bright_frame])
        self.assertLess(d_res["L_mean"], 20.0)
        self.assertGreater(d_res["shadow_pct"], 95.0)
        self.assertTrue(45.0 <= b_res["L_mean"] <= 62.0)

    def test_qa_gates_per_second_motion_and_dead_hold_detection(self):
        # 1) Static background + flashing boxes inside caption band (y=60%..79%) MUST still fail dead-hold gate!
        static_cap = np.full((91, 160, 90), 80.0, dtype=np.float32)
        for f in range(91):
            static_cap[f, 102:118, 20:70] = 240.0 if (f % 4 < 2) else 10.0
        res_static = qa_gates.profile_per_second_motion(static_cap, analysis_fps=30.0)
        self.assertEqual(res_static["flat_secs_pct"], 100.0)
        self.assertEqual(res_static["max_dead_run_s"], 3)
        self.assertEqual(res_static["flat_seconds"], [0, 1, 2])

        # 2) Active camera pan across striped background outside caption band -> zero flat seconds
        moving = np.zeros((91, 160, 90), dtype=np.float32)
        for f in range(91):
            xs = (np.arange(90) + f * 6) % 24
            moving[f, :, :] = np.where(xs < 12, 200.0, 40.0)[None, :]
        res_mov = qa_gates.profile_per_second_motion(moving, analysis_fps=30.0)
        self.assertEqual(res_mov["flat_secs_pct"], 0.0)
        self.assertEqual(res_mov["max_dead_run_s"], 0)
        self.assertGreater(res_mov["motion_median_1s"], 10.0)

    def test_catalog_assets_on_disk(self):
        cat = json.load(open(KIT_ROOT / "assets" / "catalog.json", encoding="utf-8"))
        for grp, paths in cat["models"].items():
            for rel in paths:
                self.assertTrue((KIT_ROOT / rel.lstrip("./")).exists(), f"Missing model {rel}")
        for sfx in cat["sfx_files"]:
            self.assertTrue((KIT_ROOT / "assets" / "sfx" / sfx).exists(), f"Missing SFX {sfx}")

    def test_cleanup_workspace_protects_active_and_respects_root(self):
        with tempfile.TemporaryDirectory() as tmp:
            ws = Path(tmp)
            (ws / "cartoon-short-kit" / "cartoon-short-kit" / "assets" / "sfx").mkdir(parents=True)
            (ws / "memory").mkdir()
            (ws / "memory" / "ACTIVE_STATE.md").write_text("Current Focus: gruen-mall-trap", encoding="utf-8")
            active_f = ws / "shorts" / "gruen-mall-trap" / "frames_blender" / "f_0000.png"
            superseded_f = ws / "shorts" / "gruen-mall-trap" / "frames" / "f0000.png"
            active_f.parent.mkdir(parents=True)
            superseded_f.parent.mkdir(parents=True)
            active_f.write_bytes(b"PNG" * 600)
            superseded_f.write_bytes(b"OLD" * 600)

            man = cleanup_workspace.collect_cleanup_manifest(ws)
            rels = {c["rel_path"].replace("\\", "/") for c in man["candidates"]}
            self.assertIn("gruen-mall-trap", man["active_protected_slugs"])
            self.assertNotIn("shorts/gruen-mall-trap/frames_blender/f_0000.png", rels)
            self.assertIn("shorts/gruen-mall-trap/frames/f0000.png", rels)
            with self.assertRaises(ValueError):
                cleanup_workspace.send_to_recycle_bin([Path(tmp).parent / "outside.txt"], ws)


def argparse_ns(**kw):
    import types
    return types.SimpleNamespace(**kw)


if __name__ == "__main__":
    unittest.main()
