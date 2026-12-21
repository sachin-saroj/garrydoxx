import unittest,sys,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from tools.visual_gate import grade,verify_world

class World(unittest.TestCase):
    def setUp(self):
        self.p=json.loads((ROOT/'episodes/mango/plan.json').read_text())
        self.s=self.p['shots'][0]
        self.assertEqual(grade(self.p)['errors'],[])

    def reject(self,needle):
        self.assertIn(needle,str(grade(self.p)['errors']))

    def test_primitive_empty_board(self):
        for flag in ('primitive_geometry','empty_foreground','flat_wall_sign'):
            self.s['environment_detail'][flag]=True
            self.reject(flag)
            self.s['environment_detail'][flag]=False

    def test_flat_ambient(self):
        self.s['lighting'].update(key_power=0,rim_light=0,palette='flat ambient')
        self.reject('directional contrast')

    def test_motion(self):
        del self.s['animation_detail']
        self.reject('anticipation')

    def test_tripod(self):
        self.s['keys'][1][1:]=self.s['keys'][0][1:]
        self.reject('camera travel')

    def test_setup(self):
        for shot in self.p['shots'][:3]:shot['setup']='same'
        self.reject('setup')

    def test_duration(self):
        self.s['end']=155
        self.reject('clock')

    def test_diversity(self):
        self.p['shots'][5]['kind']='medium'
        self.reject('Missing angle')

    def test_legacy(self):
        self.assertEqual(grade({})['status'],'BLOCKED')

    def test_no_render_evidence(self):
        with self.assertRaisesRegex(ValueError,'shadow pass'):verify_world(self.p['shots'],[{}])

if __name__=='__main__':unittest.main()
