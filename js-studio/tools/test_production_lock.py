"""Offline regression suite. --render also exercises the immutable WebGL pilot server."""
import json, tempfile, sys, shutil, unittest, hashlib
from pathlib import Path
from unittest.mock import patch
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
import studio
from tools import production_lock as lock
from tools.story_gate import validate_plan

class Locks(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.ep=Path(tmp.name)/'shopping-cart-fake-crowd'
        self.ep.mkdir()
        for name in ('plan.json','RESEARCH_EVIDENCE.md'):
            shutil.copy(ROOT/'episodes'/self.ep.name/name,self.ep)
        self.plan=lock.read(self.ep/'plan.json')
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
        (self.ep/'episode.json').write_text('{"frames":1530}')
        with self.assertRaises(FileNotFoundError):lock.before(self.ep,True)
        with self.assertRaises(ValueError):lock.upload_check(self.ep/'candidate.mp4')
        for rows in ([],[dict(f=0,actors=1,v6=[])]):
            with self.assertRaises(ValueError):lock.check_trace(rows)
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
        audit.write_text(json.dumps(dict(samples=[dict(f=f,actors=1,v6=['C033']) for f in range(225)])))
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
            (self.ep/'market.js').write_text("import * as T from './vendor/three.module.js';export const renderer=new T.WebGLRenderer()")
            (self.ep/'film.js').write_text("""
import {act,cast} from './lib/v6/acting.mjs'
import {targets} from './lib/v6/contact.mjs'
const ctx=document.querySelector('canvas').getContext('2d')
export function draw(f){
 ctx.fillStyle='#ffce72';ctx.fillRect(0,0,810,1440)
 act(ctx,cast[0],f/30,405,970,4,{attention:[[0,[1,0]]],accents:[[0,1]],tracks:{},states:{expr:[[0,'Curious']]}})
 return {f,actors:1}
}""")
            a=studio.render_shot(self.ep,m['source'],None,dict(id='v6',start=0,end=2),3,810,1440,False,self.ep/'out')
            self.assertEqual(len(lock.check_trace(a['samples'])),1)

if __name__=='__main__':unittest.main(argv=[sys.argv[0]])
