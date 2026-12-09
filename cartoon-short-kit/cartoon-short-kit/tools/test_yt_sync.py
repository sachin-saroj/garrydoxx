import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import yt_sync  # noqa: E402


class _FakeResp:
    ok = True
    status_code = 200
    text = "{}"

    def __init__(self, data):
        self._data = data

    def json(self):
        return self._data


class TestYtSync(unittest.TestCase):
    def test_parse_iso_duration(self):
        self.assertEqual(yt_sync.parse_iso_duration("PT54S"), 54.0)
        self.assertEqual(yt_sync.parse_iso_duration("PT1M32S"), 92.0)
        self.assertEqual(yt_sync.parse_iso_duration("PT1H2M3S"), 3723.0)
        self.assertEqual(yt_sync.parse_iso_duration(""), 0.0)

    def test_norm_title_and_ist(self):
        self.assertEqual(
            yt_sync._norm_title("What If You Woke Up With 500 IQ? 🧠🔴🟢"),
            "what if you woke up with 500 iq",
        )
        self.assertEqual(
            yt_sync._utc_to_ist_label("2026-12-03T13:30:00Z"),
            "2026-12-03 19:00 IST",
        )
        self.assertEqual(
            yt_sync._to_utc_iso("2026-12-04 16:30 IST"),
            "2026-12-04T11:00:00Z",
        )

    def test_fetch_recent_videos_and_analytics(self):
        sess = MagicMock()
        sess.request.side_effect = [
            _FakeResp({"items": [{"contentDetails": {"videoId": "vid123"}}]}),
            _FakeResp(
                {
                    "items": [
                        {
                            "id": "vid123",
                            "snippet": {"title": "Test Short", "publishedAt": "2026-12-01T13:30:00Z"},
                            "contentDetails": {"duration": "PT46S"},
                            "statistics": {"viewCount": "1500", "likeCount": "95", "commentCount": "4"},
                            "status": {"privacyStatus": "public"},
                        }
                    ]
                }
            ),
            _FakeResp(
                {
                    "columnHeaders": [{"name": "video"}, {"name": "averageViewPercentage"}],
                    "rows": [["vid123", 84.5]],
                }
            ),
        ]

        vids = yt_sync.fetch_recent_videos(sess, "UUtest", limit=5)
        self.assertEqual(len(vids), 1)
        self.assertEqual(vids[0]["views"], 1500)
        self.assertEqual(vids[0]["duration_s"], 46.0)

        ana = yt_sync.fetch_video_analytics(sess, "2026-11-01", "2026-12-01", ["vid123"])
        self.assertEqual(ana["vid123"]["averageViewPercentage"], 84.5)

    def test_classify_checkpoint_and_retention_summary(self):
        self.assertEqual(yt_sync._classify_checkpoint_window(12.0), "pre_24h")
        self.assertEqual(yt_sync._classify_checkpoint_window(24.0), "24h")
        self.assertEqual(yt_sync._classify_checkpoint_window(72.0), "72h")
        self.assertEqual(yt_sync._classify_checkpoint_window(170.0), "7d")

        curve = [
            {"elapsedVideoTimeRatio": 0.01, "audienceWatchRatio": 1.20, "relativeRetentionPerformance": 0.55},
            {"elapsedVideoTimeRatio": 0.10, "audienceWatchRatio": 0.85, "relativeRetentionPerformance": 0.30},
            {"elapsedVideoTimeRatio": 0.50, "audienceWatchRatio": 0.60, "relativeRetentionPerformance": 0.50},
            {"elapsedVideoTimeRatio": 0.60, "audienceWatchRatio": 0.62, "relativeRetentionPerformance": 0.55},
            {"elapsedVideoTimeRatio": 0.99, "audienceWatchRatio": 0.35, "relativeRetentionPerformance": 0.65},
        ]
        summary = yt_sync._summarize_retention_curve(curve, 40.0)
        self.assertTrue(summary["settled"])
        self.assertEqual(summary["points"], 5)
        self.assertEqual(summary["checkpoints"]["50%"]["watch_pct"], 60.0)
        self.assertEqual(summary["steepest_drop"]["delta_pp"], -35.0)
        self.assertEqual(summary["biggest_spike"]["delta_pp"], 2.0)

    def test_fetch_audience_diagnostics_and_notify_param(self):
        sess = MagicMock()
        sess.request.side_effect = [
            _FakeResp(
                {
                    "columnHeaders": [{"name": "subscribedStatus"}, {"name": "views"}, {"name": "averageViewDuration"}, {"name": "averageViewPercentage"}],
                    "rows": [["UNSUBSCRIBED", 900, 32, 95.0], ["SUBSCRIBED", 10, 6, 12.0]],
                }
            ),
            _FakeResp(
                {
                    "columnHeaders": [{"name": "deviceType"}, {"name": "views"}, {"name": "averageViewDuration"}, {"name": "averageViewPercentage"}],
                    "rows": [["MOBILE", 700, 30, 88.0], ["TV", 200, 38, 102.0]],
                }
            ),
            _FakeResp(
                {
                    "columnHeaders": [{"name": "country"}, {"name": "views"}, {"name": "estimatedMinutesWatched"}, {"name": "averageViewDuration"}, {"name": "averageViewPercentage"}],
                    "rows": [["IN", 850, 400, 32, 94.0]],
                }
            ),
        ]
        aud = yt_sync.fetch_audience_diagnostics(sess, "2026-11-07", "2026-12-07")
        self.assertEqual(aud["subscribed_status"][0]["subscribedStatus"], "UNSUBSCRIBED")
        self.assertEqual(aud["device_type"][1]["deviceType"], "TV")
        self.assertEqual(aud["countries"][0]["country"], "IN")

    def test_cmd_upload_notify_subscribers_default_false_and_override(self):
        import argparse
        import tempfile
        from unittest.mock import patch

        with tempfile.TemporaryDirectory() as tmp:
            mp4 = Path(tmp) / "short.mp4"
            mp4.write_bytes(b"\x00\x00\x00\x18ftypmp42" + b"0" * 32)
            for flag, expected in [(False, "false"), (True, "true")]:
                sess = MagicMock()
                init_resp = MagicMock(ok=True, status_code=200, headers={"Location": "https://upload/loc"})
                put_resp = MagicMock(status_code=200)
                put_resp.json.return_value = {"id": "vid_up_1"}
                sess.post.return_value = init_resp
                sess.put.return_value = put_resp
                sess.request.return_value = _FakeResp(
                    {
                        "items": [
                            {
                                "snippet": {"title": "Test", "tags": ["a"], "defaultAudioLanguage": "hi"},
                                "status": {"privacyStatus": "private", "uploadStatus": "uploaded", "selfDeclaredMadeForKids": False},
                            }
                        ]
                    }
                )
                args = argparse.Namespace(
                    file=str(mp4),
                    title="Test Title",
                    desc="Desc",
                    desc_file=None,
                    tags="garrydox,shorts",
                    publish_at=None,
                    privacy="private",
                    category="24",
                    audio_lang="hi",
                    title_lang="hi",
                    thumbnail=None,
                    comment=None,
                    notify_subscribers=flag,
                )
                with patch("yt_sync.build_session", return_value=sess):
                    rc = yt_sync.cmd_upload(args)
                self.assertEqual(rc, 0)
                init_params = sess.post.call_args.kwargs["params"]
                self.assertEqual(init_params["notifySubscribers"], expected)

    def test_collect_kit_pinned_comments_and_pending_queue(self):
        import tempfile

        with tempfile.TemporaryDirectory() as tmp:
            tpath = Path(tmp)
            kit_a = tpath / "slug-a" / "YOUTUBE_KIT.md"
            kit_b = tpath / "slug-b" / "YOUTUBE_KIT.md"
            kit_a.parent.mkdir(parents=True)
            kit_b.parent.mkdir(parents=True)
            kit_a.write_text(
                "- **YouTube Video ID:** `vidA123`\n### Title\n`Alpha Title!`\n## Mandatory Pinned Comment\n`Comment A`\n",
                encoding="utf-8",
            )
            kit_b.write_text(
                "- **Primary Title:** `Beta Title!`\n## Pinned Comment\n`Comment B`\n",
                encoding="utf-8",
            )
            pending = tpath / "pending.json"
            yt_sync._queue_pending_comment("vidQ999", "Queued Q", path=pending)
            by_id, by_title = yt_sync.collect_kit_pinned_comments(shorts_dir=tpath, pending_path=pending)
            self.assertEqual(by_id["vidA123"], "Comment A")
            self.assertEqual(by_id["vidQ999"], "Queued Q")
            self.assertEqual(by_title["beta title"], "Comment B")

    def test_comment_scheduler_wrapper_and_args(self):
        import tempfile

        with tempfile.TemporaryDirectory() as tmp:
            wpath = Path(tmp) / "run_yt_comments.cmd"
            out = yt_sync.write_comment_scheduler_wrapper(wrapper_path=wpath)
            self.assertTrue(out.exists())
            txt = out.read_text(encoding="utf-8")
            self.assertIn("sync-comments", txt)
            cmd = yt_sync.build_comment_schtasks_args(wrapper_path=out)
            self.assertLessEqual(len(cmd[cmd.index("/TR") + 1]), 260)


if __name__ == "__main__":
    unittest.main()
