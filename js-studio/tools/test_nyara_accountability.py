"""Regression tests covering Preview 17 discrepancies + valid positive cases."""
import json, math, sys, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from tools.shot_accountability import check_rows, eval_plan_keys
from tools.production_lock import check_trace

def make_actor(aid, face=(0, 0, 0), hand_contact=True, insert_hand=False, hand_x=0):
    a = dict(
        id=aid, size=1, x=0, y=0, turn=1,
        headCenter=[0, -32, 0], neckBase=[0, 0, 0],
        space='volume', drawn=3, headEdge=0.72, face=list(face),
        contacts={'R': dict(blocked=False, ndc=[0.1, 0.0, 0.5], miss=0.0)} if hand_contact else {},
    )
    if insert_hand:
        a['insertHandOnly'] = True
    for k in ('L', 'R'):
        a.update({f'sh{k}': [0, 0, 0], f'elbow{k}': [0, 20, 0], f'hand{k}': [hand_x, 39, 0], f'foot{k}': [0, 75, 0]})
    return a

def make_plan(kind='insert', show=None, hand_only=False, focus_target='cash'):
    return dict(
        shots=[dict(
            id='S01', at=0, end=111, kind=kind,
            show=[] if show is None else show,
            hand_only=hand_only,
            focus_target=focus_target,
            keys=[[0.0, 0, 66, 20, 100, 0, 8, 40], [3.7, 0, 66, 20, 86, 6, 10, 36]],
        )]
    )

class NyaraAccountability(unittest.TestCase):
    def test_prev17_real_audit_fails_insert_honesty(self):
        snap = ROOT / 'runs' / 'nyara-prev17-snapshot'
        if not (snap / 'audit.json').is_file():
            self.skipTest('prev17 snapshot missing')
        old_plan = json.loads((snap / 'episode' / 'plan.json').read_text(encoding='utf8'))
        old_audit = json.loads((snap / 'audit.json').read_text(encoding='utf8'))['samples'][:5]
        errs = check_rows(old_plan, old_audit)
        self.assertTrue(any('insert declares show=[]' in e for e in errs), errs)

    def test_insert_rejects_visible_heads_even_when_declared(self):
        plan = make_plan('insert', show=['C048'], hand_only=True)
        row = dict(f=0, shot='S01', kind='insert', actors=1, v6=['C048'],
                   actorsData=[make_actor('C048', face=(0.0, 0.2, 0.5), hand_contact=True, insert_hand=True)])
        errs = check_rows(plan, [row])
        self.assertTrue(any('exposes full head' in e for e in errs), errs)
        with self.assertRaises(ValueError):
            check_trace([row])

    def test_wrong_visible_cast_rejected(self):
        plan = make_plan('medium', show=['C048', 'C011'])
        row = dict(f=0, shot='S01', kind='medium', actors=1, v6=['C048'], actorsData=[make_actor('C048')])
        errs = check_rows(plan, [row])
        self.assertTrue(any('!=' in e for e in errs), errs)

    def test_face_replacing_prop_rack_focus_rejected(self):
        plan = make_plan('insert', show=['C048'], hand_only=True, focus_target='sack')
        exp = eval_plan_keys(plan['shots'][0]['keys'], 0.0)
        row = dict(
            f=0, shot='S01', kind='insert', actors=1, v6=['C048'],
            actorsData=[make_actor('C048', face=(0.0, 1.8, 0.5), hand_contact=True, insert_hand=True)],
            world=dict(id='shivam_shop', focus=185.0),
            cameraProof=dict(eye=exp['eye'], fov=exp['fov'], focusTarget='C048_head', focusDist=185.0),
        )
        errs = check_rows(plan, [row])
        self.assertTrue(any('focus target' in e for e in errs), errs)

    def test_frozen_local_acting_not_rescued_by_camera(self):
        rows = [dict(f=i, eye=[i * 2.0, 80, 300], actors=1, v6=['C048'],
                     actorsData=[make_actor('C048')]) for i in range(90)]
        with self.assertRaisesRegex(ValueError, 'Frozen local'):
            check_trace(rows)

    def test_moving_brush_without_owner_rejected(self):
        plan = make_plan('medium', show=['C048'])
        row = dict(f=0, shot='S01', kind='medium', actors=1, v6=['C048'],
                   actorsData=[make_actor('C048')],
                   toolProof=[dict(id='floor_broom', moving=True, owner=None, hand=None, contactDist=42.0)])
        errs = check_rows(plan, [row])
        self.assertTrue(any('lacks hand owner' in e for e in errs), errs)

    def test_positive_valid_hands_only_insert(self):
        plan = make_plan('insert', show=['C048', 'C011'], hand_only=True, focus_target='cash')
        exp = eval_plan_keys(plan['shots'][0]['keys'], 0.0)
        row = dict(
            f=0, shot='S01', kind='insert', actors=2, v6=['C048', 'C011'],
            actorsData=[
                make_actor('C048', face=(-0.2, 1.65, 0.5), hand_contact=True, insert_hand=True),
                make_actor('C011', face=(0.3, 1.70, 0.5), hand_contact=True, insert_hand=True),
            ],
            world=dict(id='shivam_shop', focus=exp['dist']),
            cameraProof=dict(eye=exp['eye'], fov=exp['fov'], focusTarget='cash', focusDist=exp['dist']),
            toolProof=[dict(id='floor_broom', moving=False, owner=None, hand=None, contactDist=0.0)],
        )
        self.assertEqual(check_rows(plan, [row]), [])
        check_trace([row])

    def test_positive_actor_free_macro_insert_and_deliberate_hold(self):
        plan = make_plan('insert', show=[], hand_only=False, focus_target='gold_flecks')
        exp = eval_plan_keys(plan['shots'][0]['keys'], 0.0)
        row = dict(
            f=0, shot='S01', kind='insert', actors=0, v6=[], actorsData=[],
            world=dict(id='workshop', focus=exp['dist']),
            cameraProof=dict(eye=exp['eye'], fov=exp['fov'], focusTarget='gold_flecks', focusDist=exp['dist']),
        )
        self.assertEqual(check_rows(plan, [row]), [])
        # Deliberate stillness <= 36 frames on a real actor passes check_trace
        hold_rows = [dict(f=i, actors=1, v6=['C048'], actorsData=[make_actor('C048')]) for i in range(30)]
        check_trace(hold_rows)

if __name__ == '__main__':
    unittest.main(verbosity=2)
