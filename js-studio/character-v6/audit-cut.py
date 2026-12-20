"""Check the exact take for each frame. Pass base JSON then any replacement takes in chronological order."""
import sys,math,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from tools.acting_review import review
from tools.performance import check

take={}
for name in sys.argv[1:]:
    for r in json.loads(Path(name).read_text())['trace']:
        take[r['f']]=r
seq=[take[i+(10 if i>=127 else 0)+(5 if i>=235 else 0)] for i in range(450)]
rows=[dict(f=i,actorsData=s['actors'],shot=sum(s['t']>=c for c in [20.69,21.78,22.73,26.04,27.41,29.35,30.03])) for i,s in enumerate(seq)]
result=review(rows)
check(not result['review_fast_joints'],'Inspect elbows '+str(result))
slip=[]
gaps=[]
both=[0,0]
angles=[]
for i,r in enumerate(seq):
    if r['t']<22.73:
        for j,obj in enumerate(r['objects'][:2]):
            both[j]+=int(obj['holds']==[1,1])
            for k,h in enumerate(obj['holds']):
                if h==1:
                    gaps.append(math.dist(r['actors'][k]['handR'],obj['points'][k]))
    if not i or rows[i]['shot']!=rows[i-1]['shot']:continue
    def axis(cam):
        x,y,w,a,b=cam
        d=math.hypot(a,b,2*w)
        return [a/d,b/d,2*w/d]
    angles.append(math.degrees(2*math.asin(math.dist(axis(r['cam']),axis(seq[i-1]['cam']))/2)))
    if rows[i]['shot']==7:
        for x,y in zip(r['actors'],seq[i-1]['actors']):
            for k in ['footL','footR']:
                if abs(x[k][1])+abs(y[k][1])<1e-6:slip.append(math.dist(x[k],y[k]))
check(min(both)>=2 and max(gaps)<.1,'Contact lost')
check(len(slip)>600 and max(slip)<.01,'Foot drift')
result.update(frames=len(seq),grips=len(gaps),both=both,max_grip=max(gaps),planted_pairs=len(slip),max_drift=max(slip),max_angle=max(angles))
print(json.dumps(result,indent=2))
Path(sys.argv[1]).with_name('geometry-review.json').write_text(json.dumps(result,indent=2))
