"""Reject motion supplied only by the camera, cuts, overlays or one lively opening."""
from collections import defaultdict
from math import dist, isfinite, ceil
from statistics import median

def span(points):
    # Largest axis excursion, independent of frame rate. Count real changes separately.
    if len(points)<2:return 0
    if any(len(p)!=3 or not all(isfinite(x) for x in p) for p in points):
        raise ValueError('Invalid geometry sample')
    return max(max(axis)-min(axis) for axis in zip(*points))

def moving(points,minimum):
    return span(points)>=minimum and sum(dist(a,b)>.025 for a,b in zip(points,points[1:]))>=min(5,len(points)//3)

def acts(seq,reaction=False):
    # Rig coordinates exclude camera and actor root translation. One wrist never suffices.
    torso=[a['neckBase'] for a in seq]
    if not moving(torso,1.4 if reaction else 2.2):return False
    for k in ('handR','handL','footR','footL','headCenter'):
        relative=[[v-u for v,u in zip(a[k],a['neckBase'])] for a in seq]
        if moving(relative,1.25 if reaction and k=='headCenter' else 3.2):return True
    return False

def prop_change(rows):
    tracks=defaultdict(list)
    for row in rows:
        for name,p in row.get('performance',{}).get('props',{}).items():
            x,y,X,Y=p['box']
            if min(1,X)-max(0,x)>.04 and min(1,Y)-max(0,y)>.04:
                tracks[name].append(p)
    for seq in tracks.values():
        if len(seq)<len(rows)*.6:continue
        if moving([p['pos'] for p in seq],1.2):return True
        q=[p['quat'] for p in seq]
        # Quaternion sign changes do not count.
        def delta(a,b):return min(dist(a,b),dist(a,[-x for x in b]))
        if max(delta(q[0],v) for v in q)>.09 and sum(delta(a,b)>.001 for a,b in zip(q,q[1:]))>=4:return True
    return False

def movement(s,rows):
    if len(rows)<15 or (len(rows)<30 and rows[-1]["f"]+1<s["end"]):return []
    errors=[]
    insert=s['kind']=='insert'
    hold=s.get('hold_intent')
    if isinstance(hold,str) and len(hold.strip())>=16 and len(rows)<=30 and s['end']-s['at']<=30:return []
    width=min(45,len(rows))
    for start in sorted(set(range(0,len(rows)-width+1,15))|{len(rows)-width}):
        window=rows[start:start+width]
        cast=defaultdict(list)
        for row in window:
            for a in row.get('actorsData',[]):cast[a['id']].append(a)
        leads=[s['lead']] if s.get('lead') else (s.get('show') or list(cast))[:1]
        if insert or not cast or s.get('action_subject')=='prop':
            if prop_change(window):continue
            errors.append(f"f{window[0]['f']} missing visible prop action")
            continue
        if not any(len(cast[k])>=width*.7 and acts(cast[k],s['kind']=='reaction') for k in leads):
            errors.append(f"f{window[0]['f']} lead lacks torso + independent limb/head response")
    if not insert:
        prev={}
        for row in rows:
            for a in row.get('actorsData',[]):
                b=prev.get(a['id'])
                if b and a.get('planted') and b.get('planted'):
                    for j in (0,1):
                        if a['planted'][j] and b['planted'][j] and dist(a['soles'][j],b['soles'][j])>1.3:
                            errors.append(f"f{row['f']} {a['id']} planted sole moved")
                prev[a['id']]=a
    if len(rows)>=45 and not insert and s.get('action_subject')!='prop':
        cast=defaultdict(list)
        for row in rows:
            for a in row.get('actorsData',[]):cast[a['id']].append(a)
        for k,seq in cast.items():
            if k not in leads and len(seq)>=45 and not acts(seq,True):errors.append(k+' frozen supporting actor')
    return errors

def environment(s,rows):
    required=('mg','bg') if s['kind'] in ('reaction','insert') else ('fg','mg','bg')
    depth_frames=0
    samples=defaultdict(list)
    for row in rows:
        layers=row.get('worldProof',{}).get('layers',{})
        depths=defaultdict(list)
        for key,v in layers.items():
            layer=key.split('/')[0]
            if v['extent']<.025 or not 0<v['depth']<1e6:continue
            depths[layer].append(v['depth'])
            samples[(key,v['node'])].append(v['point'])
        if all(depths[a] for a in required):
            z=[median(depths[a]) for a in required]
            if all(b-a>max(1,a*.03) for a,b in zip(z,z[1:])):depth_frames+=1
    errors=[]
    if depth_frames<ceil(.6*len(rows)):errors.append('missing projected depth '+','.join(required))
    if len(rows)>=24 and not any(len(p)>=len(rows)*.45 and moving(p,.22) for p in samples.values()):
        errors.append('no moving set detail in world space')
    return errors

def inspect_shot(s,rows):
    if not rows or any(r['f']!=rows[0]['f']+i or not s['at']<=r['f']<s['end'] or
                       (s.get('id') and r.get('shot')!=s['id']) for i,r in enumerate(rows)):
        raise ValueError('Shot trace does not match plan')
    errors=movement(s,rows)+environment(s,rows)
    if errors:raise ValueError(f"{s.get('id',s['at'])} at {rows[0]['f']} "+' | '.join(errors[:6]))

def verify(shots,rows):
    if not rows:raise ValueError('No shot evidence')
    cursor=0
    for s in shots:
        if s['at']!=cursor:raise ValueError('Gap in shot plan')
        if s['at']>=len(rows):break
        cursor=s['end']
        seq=rows[s['at']:s['end']]
        if not seq or seq[0]['f']!=s['at']:raise ValueError('Missing shot evidence')
        inspect_shot(s,seq)
    if rows[-1]['f']!=len(rows)-1 or len(rows)>shots[-1]['end']:raise ValueError('Invalid shot coverage')
