"""Validate raw actor, camera and independent socket evidence. No artistic verdict."""
import json, math, sys
from pathlib import Path

def require(ok, reason):
    if not ok:
        raise ValueError(reason)

def vector(values, n):
    require(isinstance(values,list) and len(values)==n and all(type(v) in (float,int) and math.isfinite(v) for v in values), 'Missing or invalid coordinates')
    return values

def audit(data, expected, schedule, planted=False, spatial=()):
    rows=data['samples']
    require(data['renderer'] and len(rows)==expected and expected>0, 'Missing frames')
    for actor,start,end in schedule:
        require(isinstance(actor,str) and actor and type(start)==type(end)==int and 0<=start<=end<expected,'Bad grip schedule')
    require(set(spatial).issubset({item[0] for item in schedule}), 'Undeclared spatial grip')
    prev=set()
    tests=total=0
    peak_px=peak_mm=slide=0
    for i,row in enumerate(rows):
        require(row['f']==i, 'Frame sequence')
        require(type(row['obstacles']) is int and row['obstacles']>0 and type(row['actors']) is int and row['actors']>=0,'Probe coverage')
        vector(row['eye'],3)
        require(all(type(row[k]) is int and row[k]==0 for k in ('camHits','overlapHits')),f'Collision frame {i}')
        if planted:
            require(len(row['feet'])==row['actors']*2 and row['feet'],'No foot evidence')
            for j,pt in enumerate(row['feet']):
                slide=max(slide,1000*math.dist(vector(pt,3),rows[0]['feet'][j]),abs(pt[1]*1000))
            require(slide<=2, f'Foot movement {i}')
        locks={actor for actor,start,end in schedule if start<=i<=end}
        contacts={v['id']:v for v in row['contacts']}
        require(len(contacts)==len(row['contacts']) and set(contacts)==locks, f'Grip schedule {i}')
        require(not locks or row['actors']>0,'Contact without actor')
        if locks and prev!=locks:
            fault={v['id']:v for v in row['challenge']}
            require(set(fault)==locks,'Missing 12px physical challenge')
            tests+=1
        errs=[]
        for actor,v in contacts.items():
            if actor in spatial or 'tipGaps' in v:
                if v.get('profile') in ('wrap','pinch'):
                    depth=v.get('penetration')
                    require(type(depth) in (float,int) and 0<=depth<=.002,f'Finger surface penetration {i}')
                require(v.get('locked') is True and all(abs(x)<=.002 for x in vector(v.get('tipGaps'),5)),f'Finger gap {i}')
            total+=1
            gap=1000*math.dist(vector(v['hand'],3),vector(v['anchor'],3))
            px=math.dist(vector(v['screen'],2),vector(v['goal'],2))
            errs.append(px)
            require(px<=2 and gap<=2 and abs(v['px']-px)<.001,f'Contact error {i}')
            peak_mm=max(peak_mm,gap)
            peak_px=max(peak_px,px)
            if prev!=locks:
                bad=fault[actor]
                require(bad['anchor']==v['anchor'] and bad['goal']==v['goal'] and
                        math.dist(vector(bad['screen'],2),[v['screen'][0]+12,v['screen'][1]])<.1 and
                        math.dist(vector(bad['hand'],3),v['anchor'])>.002 and
                        math.dist(bad['screen'],v['goal'])>2, f'Invalid negative control {i}')
        if errs:
            require(abs(row['contactErrorPx']-max(errs))<.001,'Contradictory report')
        prev=locks
    require(not schedule or tests>0,'No challenge')
    return dict(frames=len(rows),contacts=total,challenge_runs=tests,max_px=peak_px,max_mm=peak_mm,foot_mm=slide if planted else None,artistic='REVIEW')

def verify(trace,config):
    data=json.loads(Path(trace).read_text(encoding='utf8'))
    cfg=json.loads(Path(config).read_text(encoding='utf8'))
    return audit(data,cfg['frames'],cfg['grips'],cfg.get('planted',False),cfg.get('spatialGrips',[]))

if __name__=='__main__':
    print(json.dumps(verify(*sys.argv[1:]),indent=2))
