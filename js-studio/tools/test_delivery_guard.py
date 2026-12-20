"""Offline tests for the release boundary. Never touch production outputs."""
import unittest,sys,tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from tools.delivery_guard import validate_qa,inspect_review,preflight

class GuardTests(unittest.TestCase):
    def test_report(self):
        good=dict(status='PASS',mode='final',exit_code=0,failures=[])
        validate_qa(good)
        for change in [dict(status='FAIL'),dict(mode='preview'),dict(exit_code=4),dict(failures=['fast_pct'])]:
            with self.assertRaises(ValueError):
                validate_qa({**good,**change})
    def test_review(self):
        rows=[dict(shot='test')]
        good=dict(movie_sha256='fixture',approved=True,reviewer='fixture',
                  location_variety='Side street and market',explanatory_boards='Only physical props',
                  grip_visibility='Both hands visible',audio_rights='Original fixture only',
                  normal_speed_playback='Timing matches fixture',shots={'test':'Action unobstructed'})
        inspect_review(good,'fixture',rows)
        for change in [dict(movie_sha256='old'),dict(approved=False),dict(shots={}),dict(audio_rights='')]:
            with self.assertRaises(ValueError):
                inspect_review({**good,**change},'fixture',rows)
    def test_static_bypass(self):
        with tempfile.TemporaryDirectory() as d:
            ep=Path(d)
            for p in ('market.js','film.js','cast.js'):
                (ep/p).write_text('// lib/direction.js stage.frame( stage.inspect( regions')
            with self.assertRaises(ValueError):preflight(ep)
if __name__=='__main__':unittest.main()
