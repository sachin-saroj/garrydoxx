import datetime as dt
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ig_sync  # noqa: E402


class _FakeResp:
    def __init__(self, data, status_code=200):
        self._data = data
        self.status_code = status_code
        self.ok = 200 <= status_code < 300
        self.text = json.dumps(data)

    def json(self):
        return self._data


class TestIgSync(unittest.TestCase):
    def test_ist_slots_and_parsing(self):
        # 2026-12-08 Tue, 2026-12-11 Fri, 2026-12-12 Sat, 2026-12-13 Sun
        self.assertEqual(ig_sync._ist_slot_time_for_date(dt.date(2026, 12, 8)), "19:00")
        self.assertEqual(ig_sync._ist_slot_time_for_date(dt.date(2026, 12, 11)), "18:00")
        self.assertEqual(ig_sync._ist_slot_time_for_date(dt.date(2026, 12, 12)), "11:00")
        self.assertEqual(ig_sync._ist_slot_time_for_date(dt.date(2026, 12, 13)), "19:30")

        parsed = ig_sync._parse_ist_ts("2026-12-12 11:00 IST")
        self.assertEqual(ig_sync._format_ist_label(parsed), "2026-12-12 11:00 IST")
        self.assertEqual(
            parsed.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "2026-12-12T05:30:00Z",
        )

    def test_build_schedule_from_kit(self):
        kit = ig_sync.DEFAULT_KIT_PATH
        ig_dir = ig_sync.REPO_ROOT / "ig-ready"
        sched = ig_sync.build_schedule_from_kit(kit, ig_dir, dt.date(2026, 12, 8))
        items = sched["items"]
        self.assertEqual(len(items), 7)
        self.assertEqual(items[0]["scheduled_ist"], "2026-12-08 19:00 IST")
        self.assertEqual(items[3]["scheduled_ist"], "2026-12-11 18:00 IST")
        self.assertEqual(items[4]["scheduled_ist"], "2026-12-12 11:00 IST")
        self.assertEqual(items[5]["scheduled_ist"], "2026-12-13 19:30 IST")
        for it in items:
            self.assertNotIn("`", it["caption"])
            self.assertEqual(it["status"], "pending")

    def test_publish_reel_resumable_flow(self):
        with tempfile.TemporaryDirectory() as tmp:
            mp4 = Path(tmp) / "test.mp4"
            mp4.write_bytes(b"\x00\x00\x00\x18ftypmp42" + b"0" * 64)

            sess = MagicMock()
            sess.request.side_effect = [
                _FakeResp({"id": "cont_1", "uri": "https://rupload.facebook.com/ig-api-upload/v22.0/cont_1"}),
                _FakeResp({"success": True}),
                _FakeResp({"status_code": "IN_PROGRESS"}),
                _FakeResp({"status_code": "FINISHED"}),
                _FakeResp({"id": "media_99"}),
                _FakeResp(
                    {
                        "id": "media_99",
                        "media_type": "VIDEO",
                        "permalink": "https://www.instagram.com/reel/ABC/",
                        "timestamp": "2026-12-08T14:00:00+0000",
                    }
                ),
            ]
            bundle = {"ig_user_id": "178414000", "access_token": "tok_test_123456"}
            with patch("ig_sync.time.sleep", return_value=None):
                res = ig_sync.publish_reel(
                    sess,
                    bundle,
                    file_path=mp4,
                    caption="Test Reel #garrydox",
                    thumb_offset_ms=1500,
                    use_drive=False,
                    poll_interval_s=0.01,
                )

            self.assertEqual(res["container_id"], "cont_1")
            self.assertEqual(res["media_id"], "media_99")
            self.assertEqual(res["permalink"], "https://www.instagram.com/reel/ABC/")

            # Verify binary upload call headers
            upload_call = sess.request.call_args_list[1]
            self.assertEqual(upload_call.args[0], "POST")
            self.assertIn("rupload.facebook.com", upload_call.args[1])
            self.assertEqual(upload_call.kwargs["headers"]["file_size"], str(mp4.stat().st_size))
            self.assertEqual(upload_call.kwargs["headers"]["offset"], "0")

    def test_run_due_schedule_respects_time_and_max_per_run(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            mp4_1 = tmp_path / "r1.mp4"
            mp4_2 = tmp_path / "r2.mp4"
            mp4_1.write_bytes(b"mp4-one")
            mp4_2.write_bytes(b"mp4-two")
            qpath = tmp_path / "queue.json"
            qdata = {
                "account": "@garrydoxx",
                "items": [
                    {
                        "id": "r1",
                        "slot": 1,
                        "scheduled_ist": "2026-12-08 19:30 IST",
                        "video_file": str(mp4_1),
                        "caption": "One",
                        "status": "pending",
                    },
                    {
                        "id": "r2",
                        "slot": 2,
                        "scheduled_ist": "2026-12-09 19:30 IST",
                        "video_file": str(mp4_2),
                        "caption": "Two",
                        "status": "pending",
                    },
                ],
            }
            qpath.write_text(json.dumps(qdata), encoding="utf-8")

            now_ist = ig_sync._parse_ist_ts("2026-12-08 19:35 IST")
            dry = ig_sync.run_due_schedule(qpath, now=now_ist, dry_run=True)
            self.assertEqual(len(dry), 1)
            self.assertEqual(dry[0]["action"], "would_publish")

            with patch(
                "ig_sync.publish_reel",
                return_value={
                    "container_id": "c1",
                    "media_id": "m1",
                    "permalink": "https://instagram.com/reel/m1/",
                    "timestamp": "2026-12-08T14:05:00Z",
                    "bytes": 7,
                },
            ):
                pub = ig_sync.run_due_schedule(
                    qpath,
                    now=now_ist,
                    dry_run=False,
                    max_per_run=1,
                    sess=MagicMock(),
                    bundle={"ig_user_id": "1", "access_token": "tok"},
                )
            self.assertEqual(len(pub), 1)
            saved = json.loads(qpath.read_text(encoding="utf-8"))
            self.assertEqual(saved["items"][0]["status"], "published")
            self.assertEqual(saved["items"][0]["published_media_id"], "m1")
            self.assertEqual(saved["items"][1]["status"], "pending")

    def test_insights_and_comments(self):
        sess = MagicMock()
        sess.request.side_effect = [
            _FakeResp({"data": [{"id": "m1", "caption": "Reel 1\nMore", "media_type": "VIDEO", "permalink": "https://ig/1", "timestamp": "2026-12-08T14:00:00Z"}]}),
            _FakeResp({"data": [{"name": "views", "values": [{"value": 1200}]}, {"name": "reach", "values": [{"value": 980}]}, {"name": "saved", "values": [{"value": 45}]}]}),
            _FakeResp({"data": [{"id": "m1", "caption": "Reel 1"}]}),
            _FakeResp({"data": [{"id": "c1", "text": "Nice!", "username": "u1", "replies": {"data": []}}, {"id": "c2", "text": "Old", "username": "u2", "replies": {"data": [{"id": "r1"}]}}]}),
            _FakeResp({"id": "rep_1"}),
        ]
        bundle = {"ig_user_id": "178414000", "access_token": "tok_test"}

        reels = ig_sync.fetch_recent_reels(sess, bundle, limit=5)
        self.assertEqual(len(reels), 1)
        self.assertEqual(reels[0]["views"], 1200)
        self.assertEqual(reels[0]["saved"], 45)

        unreplied = ig_sync.fetch_recent_comments(sess, bundle, unreplied_only=True)
        self.assertEqual(len(unreplied), 1)
        self.assertEqual(unreplied[0]["comment_id"], "c1")

        rep = ig_sync.reply_to_comment(sess, bundle, "c1", "Thanks!")
        self.assertEqual(rep["id"], "rep_1")

    def test_schtasks_tr_within_windows_limit(self):
        with tempfile.TemporaryDirectory() as tmp:
            qpath = Path(tmp) / "ig_schedule.json"
            wpath = Path(tmp) / "run_ig_due.cmd"
            ig_sync.write_scheduler_wrapper(qpath, wrapper_path=wpath)
            self.assertTrue(wpath.exists())
            cmd = ig_sync.build_schtasks_args(qpath, wrapper_path=wpath)
            tr_idx = cmd.index("/TR") + 1
            self.assertLessEqual(len(cmd[tr_idx]), 260)

    def test_resolve_credentials_and_short_token_from_config(self):
        with tempfile.TemporaryDirectory() as tmp:
            cfg = Path(tmp) / "instagram_app.json"
            cfg.write_text(
                json.dumps({"app_id": "123", "app_secret": "sec456", "short_token": "tok789"}),
                encoding="utf-8",
            )
            with patch.object(ig_sync, "APP_CONFIG_PATH", cfg):
                aid, asec = ig_sync._resolve_app_credentials()
                tok = ig_sync._resolve_short_token()
            self.assertEqual((aid, asec, tok), ("123", "sec456", "tok789"))

    def test_parse_batch_b_and_append_schedule(self):
        kit = ig_sync.DEFAULT_KIT_PATH
        ig_dir = ig_sync.REPO_ROOT / "ig-ready"
        b_items = ig_sync.parse_batch_b_from_kit(kit, ig_dir)
        self.assertEqual(len(b_items), 8)
        self.assertEqual(b_items[0]["yt_id"], "UA5909K2Oqg")
        self.assertEqual(b_items[-1]["yt_id"], "biiZNf8Mnaw")
        for it in b_items:
            self.assertIn("Follow @garrydoxx", it["caption"])
            self.assertNotIn("`", it["caption"])

        with tempfile.TemporaryDirectory() as tmp:
            qpath = Path(tmp) / "sched.json"
            base = ig_sync.build_schedule_from_kit(kit, ig_dir, dt.date(2026, 12, 8))
            qpath.write_text(json.dumps(base), encoding="utf-8")
            added = ig_sync.append_items_to_schedule(qpath, b_items)
            self.assertEqual(len(added), 8)
            self.assertEqual(added[0]["slot"], 8)
            self.assertEqual(added[0]["scheduled_ist"], "2026-12-15 19:00 IST")
            self.assertEqual(added[-1]["slot"], 15)
            # Re-running append is idempotent
            self.assertEqual(len(ig_sync.append_items_to_schedule(qpath, b_items)), 0)

    def test_publish_reel_drive_staging_and_cleanup(self):
        with tempfile.TemporaryDirectory() as tmp:
            mp4 = Path(tmp) / "reel.mp4"
            jpg = Path(tmp) / "thumb.jpg"
            mp4.write_bytes(b"\x00\x00\x00\x18ftypmp42" + b"0" * 64)
            jpg.write_bytes(b"\xff\xd8\xff\xe0" + b"0" * 32)

            drive_sess = MagicMock()
            drive_init_vid = MagicMock(ok=True, status_code=200, headers={"Location": "https://upload/vid"})
            drive_put_vid = _FakeResp({"id": "drv_vid_1"})
            drive_perm_vid = _FakeResp({"id": "perm1"})
            drive_init_cov = MagicMock(ok=True, status_code=200, headers={"Location": "https://upload/cov"})
            drive_put_cov = _FakeResp({"id": "drv_cov_2"})
            drive_perm_cov = _FakeResp({"id": "perm2"})
            drive_sess.post.side_effect = [
                drive_init_vid,
                drive_perm_vid,
                drive_init_cov,
                drive_perm_cov,
            ]
            drive_sess.put.side_effect = [drive_put_vid, drive_put_cov]

            sess = MagicMock()
            sess.request.side_effect = [
                _FakeResp({"id": "cont_drv"}),
                _FakeResp({"status_code": "FINISHED"}),
                _FakeResp({"id": "media_drv"}),
                _FakeResp({"id": "media_drv", "permalink": "https://www.instagram.com/reel/DRV/", "timestamp": "2026-12-07T17:00:00Z"}),
            ]
            bundle = {"ig_user_id": "178414000", "access_token": "tok_test"}
            with patch("ig_sync.time.sleep", return_value=None):
                res = ig_sync.publish_reel(
                    sess,
                    bundle,
                    file_path=mp4,
                    cover_path=jpg,
                    caption="Drive Reel",
                    use_drive=True,
                    drive_sess=drive_sess,
                )

            self.assertEqual(res["media_id"], "media_drv")
            self.assertEqual(res["permalink"], "https://www.instagram.com/reel/DRV/")
            container_payload = sess.request.call_args_list[0].kwargs["json"]
            self.assertIn("drv_vid_1", container_payload["video_url"])
            self.assertIn("drv_cov_2", container_payload["cover_url"])
            self.assertEqual(drive_sess.delete.call_count, 2)

    def test_run_due_retries_before_permanent_fail(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            mp4 = tmp_path / "r1.mp4"
            mp4.write_bytes(b"mp4-one")
            qpath = tmp_path / "queue.json"
            qpath.write_text(
                json.dumps(
                    {
                        "items": [
                            {
                                "id": "r1",
                                "scheduled_ist": "2026-12-08 19:00 IST",
                                "video_file": str(mp4),
                                "caption": "Retry test",
                                "status": "pending",
                                "max_retries": 2,
                            }
                        ]
                    }
                ),
                encoding="utf-8",
            )
            now_ist = ig_sync._parse_ist_ts("2026-12-08 19:05 IST")
            with patch("ig_sync.publish_reel", side_effect=RuntimeError("502 temporary error")):
                with self.assertRaises(RuntimeError):
                    ig_sync.run_due_schedule(
                        qpath, now=now_ist, max_per_run=1, sess=MagicMock(), bundle={"ig_user_id": "1", "access_token": "tok"}
                    )
                mid = json.loads(qpath.read_text(encoding="utf-8"))
                self.assertEqual(mid["items"][0]["status"], "pending")
                self.assertEqual(mid["items"][0]["retry_count"], 1)

                with self.assertRaises(RuntimeError):
                    ig_sync.run_due_schedule(
                        qpath, now=now_ist, max_per_run=1, sess=MagicMock(), bundle={"ig_user_id": "1", "access_token": "tok"}
                    )
                final = json.loads(qpath.read_text(encoding="utf-8"))
                self.assertEqual(final["items"][0]["status"], "failed")
                self.assertEqual(final["items"][0]["retry_count"], 2)


if __name__ == "__main__":
    unittest.main()
