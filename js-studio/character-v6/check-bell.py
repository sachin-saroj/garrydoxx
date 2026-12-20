"""Geometry checks for the six-second continuous camera rehearsal."""
from pathlib import Path
import json, sys, math
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from acting_review import review

def verify(trace,duo=False):
    if [s['i'] for s in trace]!=list(range(180)):
        raise ValueError('Need every frame')
    stats=review([dict(f=s['i'],actorsData=s['actors']) for s in trace])
    if stats['review_fast_joints']:
        raise ValueError(stats)
    for s in trace:
        expected=['NANDU','GARRY'] if duo else ['C025']
        if [a['id'] for a in s['actors']]!=expected or any(a.get('space')!='volume' or a.get('drawn')!=3 for a in s['actors']):
            raise ValueError('Expected actual 3D wrist data')
        if not (0<s['edge']<1 and 0<=s['feet']<.001 and 0<=s['left']<.001):
            raise ValueError(('Crop or unreachable joint',s['i']))
        if 28<=s['i']<=145 and not (s['grip'] is not None and 0<=s['grip']<.001):
            raise ValueError(('Grip centre missed shaft',s['i']))
    jump=max(math.dist(a['eye'],b['eye']) for a,b in zip(trace,trace[1:]))
    if not 0<jump<6:
        raise ValueError('Unexpected camera displacement')
    print(dict(frames=len(trace),max_edge=max(s['edge'] for s in trace),max_camera_step=jump,**stats))

if __name__=='__main__':
    verify(json.loads(Path(sys.argv[1]).read_text())['trace'], '--duo' in sys.argv)
