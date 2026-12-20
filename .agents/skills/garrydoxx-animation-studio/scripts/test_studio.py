import json
import tempfile
import unittest
from pathlib import Path
from PIL import Image, ImageDraw

from studio import (
    ROOT,
    audit_js,
    find_repo_root,
    observe,
    plan,
    read,
    records,
    search_records,
    track_head,
)


class Checks(unittest.TestCase):
    def setUp(self):
        self.p = read(ROOT / "assets/pickup.json")
        self.e = read(ROOT / "assets/synthetic.json")

    def test_valid(self):
        self.assertEqual(plan(self.p)["beats"], 2)
        self.assertEqual(observe(self.p, self.e)["visual_review"], "UNVERIFIED")

    def test_negative(self):
        for index, field, value in [
            (1, "gap_mm", 2.5),
            (0, "visible", False),
            (2, "owner", "floor"),
            (1, "foot_slide_mm", 4),
            (2, "penetration_mm", 2),
            (3, "visible_ids", ["C033"]),
            (4, "visible_ids", ["C033", "C033", "C033"]),
            (2, "frame", 13),
            (1, "gap_mm", float("nan")),
        ]:
            with self.subTest(field=field), self.assertRaises(ValueError):
                e = read(ROOT / "assets/synthetic.json")
                e["samples"][index][field] = value
                observe(self.p, e)

    def test_missing(self):
        self.e["samples"].pop(1)
        with self.assertRaises(ValueError):
            observe(self.p, self.e)

    def test_ids(self):
        ids = [r["id"] for r in records() if "id" in r]
        self.assertEqual(len(set(ids)), 216)
        self.p["beats"][0]["actor"] = "M049"
        with self.assertRaises(ValueError):
            plan(self.p)

    def test_live_search(self):
        if not find_repo_root(ROOT):
            self.skipTest("Repo catalogue not present")
        hits = search_records("kirana", include_live=True)
        self.assertTrue(any(h.get("live_status") == "PRODUCTION_READY" for h in hits))

    def test_audit_js_fail_closed(self):
        with tempfile.TemporaryDirectory() as tmp:
            td = Path(tmp)
            good = td / "good.json"
            bad_contact = td / "bad_contact.json"
            bad_cam = td / "bad_cam.json"
            circular = td / "circular.json"

            good_data = {
                "renderer": "TestWebGL",
                "start": 0,
                "end": 2,
                "samples": [
                    {"f": 0, "contactErrorPx": 0.4, "camHits": 0, "overlapHits": 0},
                    {"f": 1, "contactErrorPx": 1.1, "camHits": 0, "overlapHits": 0},
                    {"f": 2, "contactErrorPx": 0.0, "camHits": 0, "overlapHits": 0},
                ],
            }
            for row in good_data["samples"]:
                row.update(obstacles=3,eye=[0,0,1],auditSummary={"hits":0},activeHandWorld=[0,0,0],activeGripWorld=[0,0,0],activeHandPos=[100,100])
            good.write_text(json.dumps(good_data), encoding="utf-8")

            bad_p = json.loads(json.dumps(good_data))
            for row in bad_p["samples"]:
                row.update(contactErrorPx=12.0,activeHandWorld=[.04,0,0],activeHandPos=[112,100])
            bad_contact.write_text(json.dumps(bad_p), encoding="utf-8")

            cam_p = json.loads(json.dumps(good_data))
            cam_p["samples"][2]["camHits"] = 1
            bad_cam.write_text(json.dumps(cam_p), encoding="utf-8")

            circular.write_text(json.dumps(good_data), encoding="utf-8")

            res = audit_js(good, require_contact=True, perturb_path=bad_contact)
            self.assertEqual(res["frames"], 3)
            self.assertTrue(res["perturb_check"].startswith("FAIL_CLOSED_VERIFIED"))

            with self.assertRaises(ValueError):
                audit_js(bad_contact, require_contact=True)
            with self.assertRaises(ValueError):
                audit_js(bad_cam, require_contact=True)
            with self.assertRaises(ValueError):
                # Must fail if perturbation did NOT fail the contact gate
                audit_js(good, require_contact=True, perturb_path=circular)

    def test_track_head_still_vs_jitter(self):
        with tempfile.TemporaryDirectory() as tmp:
            still_dir = Path(tmp) / "still"
            jitter_dir = Path(tmp) / "jitter"
            still_dir.mkdir()
            jitter_dir.mkdir()

            for i in range(6):
                im = Image.new("RGB", (200, 200), (30, 30, 50))
                d = ImageDraw.Draw(im)
                d.ellipse((80, 80, 120, 120), fill=(252, 249, 244))
                im.save(still_dir / f"{i:03d}.png")

                im2 = Image.new("RGB", (200, 200), (30, 30, 50))
                d2 = ImageDraw.Draw(im2)
                dx = (i % 2) * 10
                d2.ellipse((80 + dx, 80, 120 + dx, 120), fill=(252, 249, 244))
                im2.save(jitter_dir / f"{i:03d}.png")

            r_still = track_head(still_dir, 0.0, 6, 100, 100)
            self.assertEqual(r_still["hold_stillness"], "PASS")
            self.assertEqual(r_still["median_speed_D"], 0.0)

            r_jitter = track_head(jitter_dir, 0.0, 6, 100, 100)
            self.assertEqual(r_jitter["hold_stillness"], "ABOVE_HOLD_LIMIT")
            self.assertGreater(r_jitter["median_speed_D"], 0.15)


if __name__ == "__main__":
    unittest.main()
