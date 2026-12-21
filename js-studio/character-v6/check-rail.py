# Offline rail rehearsal. Never use this as delivery approval.
import json, sys, subprocess
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from tools.production_lock import check_trace

def review_rail(rows):
    if [r['f'] for r in rows]!=list(range(450)):
        raise ValueError('Need 450 consecutive frames')
    if check_trace(rows)!={'NANDU','GARRY'}:
        raise ValueError('Unexpected cast')
    for r in rows:
        f=r['f']
        if len(r['actorsData'])!=2 or not 0<=r['feetSlip']<.1:
            raise ValueError(f'Foot reach or cast at {f}')
        if (r['latch']!='locked' and f<246) or (f>=263 and r['latch']!='released'):
            raise ValueError(f'Catch state at {f}')
        if (f<265 and r['signal']!='red') or (f>278 and r['signal']!='green'):
            raise ValueError(f'Signal timing at {f}')
        for actor,side,metric,expected in [
            ('NANDU','R','gripMiss',54<=f<=115 or 160<=f<=279),
            ('GARRY','L','garryGripMiss',242<=f<=271)]:
            a=next(a for a in r['actorsData'] if a['id']==actor)
            if expected and (side not in a['contacts'] or r[metric] is None or not 0<=r[metric]<=.1):
                raise ValueError(f'Missed {actor} contact at {f}')

def motion(movie):
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(movie),'-vf','scale=180:320:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'])
    gray=np.frombuffer(raw,np.uint8).reshape(450,320,180,3) @ np.array([.299,.587,.114],dtype=np.float32)
    delta=np.abs(np.diff(gray,axis=0)).mean((1,2))
    print('Median luma change',round(float(np.median(delta)),2),'near-static %',round(100*float(np.mean(delta<1)),2))
    if np.mean(delta<1)>.15:
        raise ValueError('Review staging and held poses in this rehearsal. Do not add shake.')

if __name__=='__main__':
    review_rail(json.loads(Path(sys.argv[1]).read_text())['trace'])
    if len(sys.argv)>2:
        motion(sys.argv[2])
    print('Rail rehearsal checks passed. Review the release and both hand silhouettes visually.')
