"""Regression coverage for final movie acceptance."""
import unittest
from qa_gates import evaluate

MOOD = (34, 64, 14, 56)
GOOD = dict(fast_pct=38, still_pct=28, motion_median_1s=5.5, flat_secs_pct=20,
            max_dead_run_s=3, hook_early_0_5s=2, hook_motion_0_2s=16,
            flicker_stride=None, audio_lufs=-16, audio_true_peak_db=-1,
            L_mean=48, shadow_pct=32, warm_pct=8, cool_pct=8, ink_pct=2.2,
            blowout_pct=4.99, beats_per_min=62, hard_cuts=2)


class FinalQA(unittest.TestCase):
    def test_boundaries(self):
        r = GOOD.copy()
        self.assertEqual(evaluate(r, MOOD), 0)
        self.assertEqual((r["warnings"], r["status"]), ([], "PASS"))

    def test_bad_render(self):
        r = dict(GOOD, fast_pct=65.1, audio_lufs=-17)
        self.assertEqual(evaluate(r, MOOD), 4)
        self.assertEqual(set(r["failures"]), {"fast_pct", "audio_lufs"})

    def test_blockers(self):
        for key, value, code in [
            ("fast_pct", 38.1, 4), ("still_pct", 28.1, 4), ("max_dead_run_s", 4, 4),
            ("motion_median_1s", 5.49, 4), ("flat_secs_pct", 20.1, 4),
            ("audio_lufs", -12.9, 5), ("audio_lufs", -16.1, 5),
            ("audio_true_peak_db", -.9, 5), ("audio_true_peak_db", float("nan"), 5),
            ("flicker_stride", [2, 0, 10], 3)]:
            with self.subTest(key=key, value=value):
                self.assertEqual(evaluate({**GOOD, key: value}, MOOD), code)

    def test_missing_audio(self):
        r = GOOD.copy()
        del r["audio_lufs"]
        self.assertEqual(evaluate(r, MOOD), 5)
        for mode in ("preview", "stills"):
            self.assertEqual(evaluate(r, MOOD, mode), 0)
            self.assertEqual(r["status"], "PREVIEW")

    def test_advisory(self):
        r = dict(GOOD, hard_cuts=3, ink_pct=2, blowout_pct=5)
        evaluate(r, MOOD)
        self.assertEqual(set(r["warnings"]), {"hard_cuts", "ink_pct", "blowout_pct"})
