"""No video or WebGL. Run from js-studio via python tools/test_shot_life.py."""
import sys, unittest, tempfile, subprocess, shutil, math, json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from tools.shot_life import inspect_shot
import studio

class Life(unittest.TestCase):
    def setUp(self):
        self.s=dict(id='A',at=0,end=90,kind='medium',show=['C001'])
        self.rows=[]
        for i in range(90):
            x=math.sin(i*.15)
            a=dict(id='C001',neckBase=[5*x,0,0],handR=[12*x,0,0],world=[i,0,0])
            layers={k+'/detail':dict(depth=40+j*20,node=j,extent=.4,point=[x,0,0])
                    for j,k in enumerate(('fg','mg','bg'))}
            self.rows.append(dict(f=i,shot='A',actorsData=[a],worldProof=dict(eye=[i,1,0],layers=layers)))
    def inspect(self):inspect_shot(self.s,self.rows)
    def test_ok(self):self.inspect()
    def test_drift(self):
        for r in self.rows:r['actorsData'][0]['neckBase']=[0]*3
        self.assertRaises(ValueError,self.inspect)
    def test_tail(self):
        for r in self.rows[42:]:r['actorsData']=self.rows[41]['actorsData']
        self.assertRaises(ValueError,self.inspect)
    def test_flat(self):
        for r in self.rows:
            for v in r['worldProof']['layers'].values():v['depth']=6
        self.assertRaises(ValueError,self.inspect)
    def test_static_set(self):
        for r in self.rows:
            for v in r['worldProof']['layers'].values():v['point']=[0]*3
        self.assertRaises(ValueError,self.inspect)
    def test_insert(self):
        self.s['kind']='insert'
        for r in self.rows:r['actorsData']=[]
        self.assertRaises(ValueError,self.inspect)
        for r in self.rows:r['performance']=dict(props=dict(coin=dict(pos=[r['f'],0,0],box=[.1,.1,.3,.3])))
        self.inspect()
    def test_camera_alone_cannot_move_prop(self):
        self.s.update(kind='insert',hand_only=True)
        for r in self.rows:
            r['performance']=dict(props=dict(coin=dict(pos=[2,0,0],quat=[0,0,0,1],box=[.1+r['f']*.001,.1,.4,.3])))
        self.assertRaises(ValueError,self.inspect)
    def test_slide(self):
        for r in self.rows:r['actorsData'][0].update(planted=[True,False],soles=[[r['f']*4,0,0],[0]*3])
        self.assertRaises(ValueError,self.inspect)
    def test_revision_guard(self):
        from tools.studio_revision import verify, SKILL, DOCS
        with tempfile.TemporaryDirectory() as td:
            home=Path(td)
            folder=home/'.gemini/antigravity/skills'/SKILL
            src=ROOT.parent/'.agents/skills'/SKILL
            for name in DOCS:
                (folder/name).parent.mkdir(parents=True,exist_ok=True)
                shutil.copyfile(src/name,folder/name)
            files=studio.v6_files()
            verify(ROOT,studio.ENGINE,files,home)
            with self.assertRaises(ValueError):verify(ROOT,'legacy',files,home)
            with self.assertRaises(ValueError):verify(ROOT,studio.ENGINE,[],home)
            (folder/'SKILL.md').write_text('legacy')
            with self.assertRaisesRegex(ValueError,'Stale skill'):verify(ROOT,studio.ENGINE,files,home)
    def test_rigs(self):
        with tempfile.TemporaryDirectory() as td:
            d=Path(td)
            (d/'package.json').write_text('{"type":"module"}')
            for name in studio.v6_files():
                (d/name).parent.mkdir(exist_ok=True)
                shutil.copyfile(ROOT/'character-v6'/name,d/name)
            for name in ('three.module.js','three.core.js'):
                shutil.copyfile(ROOT/'episodes/ensemble-proof/vendor'/name,d/name)
            shutil.copyfile(ROOT/'tools/test_life_math.mjs',d/'test.mjs')
            subprocess.run(['node','test.mjs'],cwd=d,check=True)
            from tools.shot_life import movement
            seq=json.loads((d/'pose-proof.json').read_text())
            self.assertEqual(movement(dict(kind='medium',show=['C048'],at=0,end=90),seq),[])
if __name__=='__main__':unittest.main()
