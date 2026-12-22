"""Offline regression suite. --render also exercises the immutable WebGL pilot server."""
import math, json, tempfile, sys, shutil, unittest, hashlib
from pathlib import Path
from unittest.mock import patch
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
import studio
from tools import production_lock as lock
from tools.story_gate import validate_plan

def fixture(who):
    a=dict(id=who,size=1,x=0,y=0,turn=1,headCenter=[0,-32,0],neckBase=[0,0,0],space='volume',drawn=3,headEdge=.8,face=[0,0,0],contacts={})
    for k in ('L','R'):
        a.update({'sh'+k:[0,0,0],'elbow'+k:[0,20,0],'hand'+k:[0,39,0],'foot'+k:[0,75,0]})
    return a

class Locks(unittest.TestCase):
    def test_projected_grip(self):
        a=fixture('NANDU')
        a['contacts']={'R':dict(blocked=False,ndc=[.2,-.6,.98],miss=0)}
        row=dict(f=0,actors=1,v6=['NANDU'],actorsData=[a])
        lock.check_trace([row])
        with self.assertRaises(ValueError):
            lock.check_trace([dict(row,contacts=[dict(id='NANDU')],actorsData=[fixture('NANDU')])])
        for invalid in (dict(headEdge=1.4),dict(contacts={'R':dict(blocked=True,ndc=[0,0,0],miss=0)}),dict(face=[1.4,0,0]),dict(contacts=None),
                        dict(contacts={'R':dict(blocked=False,ndc=[0,0,0],miss=1.2)}),
                        dict(contacts={'R':dict(blocked=False,ndc=[0,1.5,0],miss=0)})):
            with self.assertRaises(ValueError):
                lock.check_trace([dict(row,actorsData=[dict(a,**invalid)])])
    def test_no_flat_fallback(self):
        for who in ['C025','NANDU','GARRY']:
            for missing in [[],[dict(fixture(who),drawn=0)],[dict(fixture(who),drawn=1)],[dict(fixture(who),space='card')]]:
                with self.assertRaises(ValueError):
                    lock.check_trace([dict(f=0,actors=1,v6=[who],actorsData=missing)])
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.ep=Path(tmp.name)/'shopping-cart-fake-crowd'
        self.ep.mkdir()
        for name in ('plan.json','RESEARCH_EVIDENCE.md'):
            shutil.copy(ROOT/'episodes'/self.ep.name/name,self.ep)
        self.plan=lock.read(self.ep/'plan.json')
        # Only the temporary test copy receives a shot list.
        example=lock.read(ROOT/'episodes/mango/plan.json')['shots']
        import copy
        self.plan['direction_version']=2
        self.plan['shots']=[]
        for i in range(15):
            shot=copy.deepcopy(example[i%12])
            shot.update(at=102*i,end=102*(i+1))
            shot['keys'][0][0]=shot['at']/30
            shot['keys'][-1][0]=(shot['end']-1)/30
            self.plan['shots'].append(shot)
        (self.ep/'plan.json').write_text(json.dumps(self.plan),encoding='utf8')
    def test_positive(self):
        lock.check_plan(self.ep)
    def test_broken(self):
        for changes in (dict(verified_claims=[]),dict(fact_check_status='pending'),
                        dict(viewer_question=''),dict(evidence_sha256='x'),dict(duration_sec=180),
                        dict(title='Quiz #shorts'),dict(hook_0_3s='Quiz?'),dict(claim_type='fictionalized'),
                        dict(research_evidence_path='../RESEARCH_EVIDENCE.md')):
            self.assertTrue(validate_plan({**self.plan,**changes},self.ep/'plan.json')[0],changes)
        self.plan['script_beats'][0]['t']='0-1s'
        self.assertIn('WPM',str(validate_plan(self.plan,self.ep/'plan.json')[0]))
    def test_empty_evidence(self):
        (self.ep/'RESEARCH_EVIDENCE.md').write_bytes(b'')
        self.plan['evidence_sha256']=hashlib.sha256(b'').hexdigest()
        self.assertTrue(validate_plan(self.plan,self.ep/'plan.json')[0])
    def test_no_approval(self):
        (self.ep/'episode.json').write_text('{"frames":1530,"direction_version":2}')
        with self.assertRaises(FileNotFoundError):lock.before(self.ep,True)
        with self.assertRaises(ValueError):lock.upload_check(self.ep/'candidate.mp4')
        for rows in ([],[dict(f=0,actors=1,v6=[])]):
            with self.assertRaises(ValueError):lock.check_trace(rows)
    def test_camera_cannot_rescue_frozen_actors(self):
        rows=[dict(f=i,eye=[i,0,1],actors=1,v6=['NANDU'],actorsData=[fixture('NANDU')]) for i in range(90)]
        with self.assertRaisesRegex(ValueError,'Frozen local'):
            lock.check_trace(rows)

    def test_direction(self):
        from tools.visual_gate import plan_errors
        sample=dict(kind='action',reason='impact',action='jump',focus='step',lighting='dawn',depth='gate',cue='jump')
        plan=dict(duration_sec=3,shot_count=3,shots=[dict(sample,at=i*30,end=(i+1)*30) for i in range(3)])
        self.assertTrue(plan_errors(plan))
        plan=lock.read(ROOT/'episodes/mango/plan.json')
        self.assertFalse(plan_errors(plan))
        plan['shots'][1]['at']+=1
        self.assertTrue(plan_errors(plan))
        del plan['shots'][1]['cue']
        self.assertTrue(plan_errors(plan))

    def test_preview_binding(self):
        root=self.ep.parent
        (root/'capture.js').write_text('fixture')
        folder=root/'runs'/'sample'
        folder.mkdir(parents=True)
        approval=self.ep/'preview_qa'/'approval.json'
        approval.parent.mkdir()
        movie=folder/'preview.mp4'
        movie.write_bytes(b'fixture')
        audit=folder/'audit.json'
        for shot in self.plan['shots']:
            shot['show']=['GARRY']
        (self.ep/'plan.json').write_text(json.dumps(self.plan),encoding='utf8')
        def proof(f):
            shot=self.plan['shots'][f//102]
            return dict(f=f,at=shot['at'],palette=shot['lighting']['palette'],rim=shot['lighting']['rim_light'],key=shot['lighting']['key_power'],shadows=True,
                        layers={k+'/detail':dict(node=i,extent=.3,depth=25+15*i,point=[math.sin(f/8),0,0]) for i,k in enumerate(('fg','mg','bg'))},
                        mapped=15,maps=3,range=50,casters=3,receivers=3,focus=45,eye=[f,1,0],air=f*.001)
        audit.write_text(json.dumps(dict(samples=[dict(f=f,worldProof=proof(f),performance=dict(props=dict(tray=dict(pos=[f*.25,0,0],box=[.2,.2,.6,.5]))),actors=1,v6=['GARRY'],actorsData=[dict(fixture('GARRY'),neckBase=[2*math.sin(f/8),0,0],handR=[-4*math.sin(f/8),39,0])]) for f in range(225)])))
        with patch.object(lock,'ROOT',root):
            run=dict(audio=True,mode='preview',slug=self.ep.name,frames=225,fps=30,movie_sha256=lock.digest(movie),
                     creative_sha256=lock.key(self.ep),audit_sha256=lock.digest(audit))
            (folder/'run.json').write_text(json.dumps(run))
            record=dict(run,run='sample',approved=True,reviewer='Test fixture')
            for field in ('sources','hook_sync','retention_3_15','acting_contact','camera_world','muted','normal_speed'):
                record[field]='review note for '+field
            approval.write_text(json.dumps(record))
            self.assertEqual(lock.review(self.ep),movie)
            for edits in (dict(approved=False),dict(reviewer='pending'),dict(movie_sha256='stale'),dict(sources='')):
                approval.write_text(json.dumps({**record,**edits}))
                with self.assertRaises(ValueError):lock.review(self.ep)
            approval.write_text(json.dumps(record))
            movie.write_bytes(b'changed')
            with self.assertRaises(ValueError):lock.review(self.ep)
    def test_anatomy(self):
        human=fixture('C033')
        row=dict(f=1,actors=1,actorsData=[human],v6=['C033'])
        lock.check_trace([row])
        for bad in (dict(headCenter=[0,-50,0]),dict(handR=[0,77,0]),dict(headCenter=[30,0,0])):
            with self.assertRaises(ValueError):
                lock.check_trace([row,dict(row,f=2,actorsData=[{**human,**bad}])])
    def test_changed(self):
        a=lock.key(self.ep)
        (self.ep/'film.js').write_text('changed')
        self.assertNotEqual(a,lock.key(self.ep))
    @unittest.skipUnless('--render' in sys.argv,'use --render to include Chrome')
    def test_browser(self):
        with patch.object(studio,'ROOT',ROOT):
            m=studio.validate()
            for name in m['source']:
                target=self.ep/name
                target.parent.mkdir(exist_ok=True,parents=True)
                shutil.copy(ROOT/'pilot'/name,target)
            (self.ep/'market.js').write_text("import * as T from './vendor/three.module.js';export const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas')})")
            (self.ep/'film.js').write_text("""
import * as T from './vendor/three.module.js'
import {inkVolume} from './lib/v6/dimension.mjs'
import {renderer} from './market.js'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,9/16,1,1000)
scene.add(new T.HemisphereLight(0xffffff,0xffcccc,2))
camera.position.set(0,80,300)
const cast=['C025','NANDU','GARRY'].map(id=>inkVolume(scene,id))
export function draw(f){
 cast.forEach((actor,i)=>actor.root.visible=i===f)
 cast[f].pose(f/30)
 renderer.render(scene,camera)
 return {f,actors:1}
}""")
            a=studio.render_shot(self.ep,m['source'],None,dict(id='v6',start=0,end=2),3,810,1440,False,self.ep/'out')
            self.assertEqual(len(lock.check_trace(a['samples'])),3)

if __name__=='__main__':unittest.main(argv=[sys.argv[0]])
