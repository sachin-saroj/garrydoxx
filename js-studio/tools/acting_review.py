"""Runtime geometry review, using actor-plane coordinates before camera projection."""
import math
from collections import defaultdict

def review(rows):
    prev={}
    stats=defaultdict(float)
    events=[]
    for r in rows:
        ids=set()
        for a in r.get('actorsData',[]):
            who=a['id']
            size=a['size']
            if who in ids or not math.isfinite(size) or size<=0:
                raise ValueError('Invalid scale or duplicate actor instance '+who)
            ids.add(who)
            def dist(l,h):
                p,q=a[l],a[h]
                dim=3 if a.get("space")=="volume" else 2
                if len(p)!=dim or len(q)!=dim or not all(math.isfinite(z) for z in p+q):
                    raise ValueError('Invalid pose coordinate')
                return math.dist(p,q)/size
            gap=dist('headCenter','neckBase')
            stats['neck_max']=max(stats['neck_max'],gap)
            if not 25<gap<39:
                raise ValueError(f"Detached head {who} frame {r['f']}")
            for side in 'LR':
                arm=dist('sh'+side,'elbow'+side)
                forearm=dist('elbow'+side,'hand'+side)
                if not (10<arm<35 and .90<forearm/arm<1.01):
                    raise ValueError(f"Broken arm {who} frame {r['f']}")
            old=prev.get(who)
            if old and old[0]+1==r['f'] and old[1]==r.get('shot') and old[2]['turn']==a['turn']:
                for key in ('headCenter','handR','elbowR','handL','elbowL','footR','footL'):
                    b=old[2]
                    delta=math.hypot(a[key][2]-b[key][2] if a.get('space')==b.get('space')=='volume' else 0,*[(a[key][i]-a[k])/size-(b[key][i]-b[k])/b['size'] for i,k in enumerate(('x','y'))])
                    stats[key]=max(stats[key],round(delta,3))
                    if delta>14:events.append([r['f'],who,key,round(delta,2)])
            prev[who]=(r['f'],r.get('shot'),a)
    return dict(maxima=dict(stats),review_fast_joints=events)

if __name__=='__main__':
    import json,sys
    from pathlib import Path
    data=json.loads(Path(sys.argv[1]).read_text())
    if 'trace' in data:
        rows=[dict(f=i,actorsData=s['actors'],shot=sum(s['t']>=c for c in [20.69,21.78,22.73,26.04,27.41,29.35,30.03])) for i,s in enumerate(data['trace'])]
    else: rows=data['samples']
    print(json.dumps(review(rows),indent=2))
