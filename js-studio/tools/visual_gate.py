import math
from collections import Counter

def real(x):
    return type(x) in (int,float) and math.isfinite(x)

def detail(x):
    return isinstance(x,str) and len(x.strip())>=3 and x.strip().lower() not in ('none','tbd','todo','flat','static','locked','ambient','default','placeholder','no motion','flat ambient')

def grade(plan):
    errors=[]
    shots=plan.get('shots')
    if not isinstance(shots,list): shots=[]
    n=len(shots)
    if n<12 or n!=plan.get('shot_count'): errors.append('Missing shots or count mismatch, minimum 12')
    duration=plan.get('duration_sec')
    if real(duration) and 55<=duration<=65 and n>16: errors.append('Maximum 16 shots at 55–65s')
    passed=Counter()
    cursor=0
    kinds=[]
    setups=[]
    angles=[]
    for i,s in enumerate(shots):
        if not isinstance(s,dict):
            errors.append(f'Shot {i} malformed')
            continue
        def group(k):
            return s[k] if isinstance(s.get(k),dict) else {}
        e,l,a=map(group,('environment_detail','lighting','animation_detail'))
        def check(section,checks):
            missing=[k for k,ok in checks.items() if not ok]
            if missing: errors.append(f'Shot {i} {section} invalid '+', '.join(missing))
            else: passed[section]+=1
        def fields(d,names):return {k:detail(d.get(k)) for k in names.split()}
        def items(x,count):return isinstance(x,list) and all(map(detail,x)) and len(set(x))>=count
        check('environment',{**fields(e,'wear clutter fg mg bg diegetic_props'),
            'materials':items(e.get('materials'),2),
            'depth':len({str(e.get(k)) for k in ('fg','mg','bg')})==3,
            **{k:e.get(k) is False and not s.get(k) and not plan.get(k) for k in ('primitive_geometry','empty_foreground','flat_wall_sign')}})
        direction=l.get('key_direction')
        palettes='golden_hour harsh_noon_with_shadows warm_shop_tungsten cold_blue_night storm_overcast sunset_orange dusty_haze'.split()
        check('lighting',{**fields(l,'dof shadows'),
            'palette':l.get('palette') in palettes,'color_grade':l.get('color_grade') in palettes,
            'color_temp':real(l.get('color_temp')) and 1600<=l['color_temp']<=12000,
            'key_direction':isinstance(direction,list) and len(direction)==3 and all(map(real,direction)) and direction[1]>0 and math.hypot(direction[0],direction[2])>.01,
            'rim_light':real(l.get('rim_light')) and l['rim_light']>0,
            'directional contrast':real(l.get('key_power')) and real(l.get('fill_power')) and l['key_power']>l['fill_power']>0,
            'atmosphere_fx':items(l.get('atmosphere_fx'),1),'vignette_grain':l.get('vignette_grain') is True})
        start,end=s.get('at'),s.get('end')
        clock=type(start)==type(end)==int and start==cursor and end>start
        keys=s.get('keys')
        valid=clock and isinstance(keys,list) and len(keys)>=2 and all(isinstance(k,list) and len(k)==8 and all(map(real,k)) and k[4]>0 and 0<k[7]<180 for k in keys)
        valid=valid and abs(keys[0][0]*30-start)<1 and abs(keys[-1][0]*30-end)<=1.01 and all(u[0]<b[0] for u,b in zip(keys,keys[1:]))
        angles.append(tuple(keys[0][1:]) if valid else ())
        kinds.append(str(s.get('kind')))
        setups.append(str(s.get('setup',s.get('kind'))))
        check('animation',{**fields(s,'kind reason action focus depth cue'),
            **fields(a,'anticipation follow_through prop_physics secondary_motion ambient_env_motion camera_motion'),
            'drift':a.get('drift') is True,
            'show':isinstance(s.get('show'),list) and (bool(s['show']) or s.get('kind')=='insert') and all(detail(x) for x in s['show']),
            'clock':clock and (75<=end-start<=135 or (end-start>135 and detail(s.get('hold_intent')))),
            'camera travel':valid and any(math.dist(keys[0][1:],k[1:])>=1 for k in keys),
            'setup':len(kinds)<3 or min(len(set(x[-3:])) for x in (kinds,setups,angles))>1})
        cursor=end if clock else -1
    if not real(duration) or abs(cursor-30*duration)>1: errors.append('Shot coverage differs from voice clock')
    for options in ('insert macro','high_angle top_down','low_angle','ots framed pov','extreme_wide','reaction','medium'):
        if not set(options.split()).intersection(kinds): errors.append('Missing angle '+options)
    result={k+'_score':round(100*passed[k]/max(n,1),1) for k in ('environment','lighting','animation')}
    result['visual_score']=round(sum(result.values())/3,1)
    return dict(**result,errors=errors,status='BLOCKED' if errors else 'PASS')

def plan_errors(plan):
    return grade(plan)['errors']

def verify_world(shots,rows):
    """Runtime sanity checks. Frustum membership is not a pixel visibility test."""
    if not rows:raise ValueError('Missing render samples')
    j=0
    for i,row in enumerate(rows):
        if i>=shots[j]['end']:j+=1
        s=shots[j]
        light=s['lighting']
        p=row.get('worldProof') or {}
        if (p.get('f')!=i or p.get('at')!=s['at'] or p.get('palette')!=light['palette']
                or p.get('key')!=light['key_power'] or p.get('rim')!=light['rim_light']
                or p.get('shadows') is not True):
            raise ValueError(f'Frame {i} missing shot lighting or shadow pass')
        for k,limit in dict(mapped=4,maps=2,range=12,casters=1,receivers=1,focus=1).items():
            if not real(p.get(k)) or p[k]<limit:raise ValueError(f'Frame {i} insufficient {k}')
        if not real(p.get('air')) or len(p.get('eye',[]))!=3 or not all(map(real,p['eye'])):
            raise ValueError(f'Frame {i} missing sky or camera trace')
        if i-s['at']>=44 and (i-s['at'])%15==14:
            span=[r['worldProof'] for r in rows[i-44:i+1]]
            if max(math.dist(p['eye'],x['eye']) for x in span)<.05:raise ValueError(f'Locked camera near {i}')
            if len({x['air'] for x in span})<2:raise ValueError(f'Frozen atmosphere near {i}')

def assess(rows):
    # Character space excludes movement due to the lens or a camera rail.
    previous={}
    expressions={}
    travel=Counter()
    foot=Counter()
    seen=Counter()
    sizes=[]
    edges={}
    bad_contacts=[]
    still=longest=0
    failures=[]
    switches=[]
    for i,r in enumerate(rows):
        changes=[]
        if i and rows[i-1].get('shot')!=r.get('shot'):
            switches.append(r['f'])
        actors=r.get('actorsData',[])
        if 'show' in r and sorted(a['id'] for a in actors)!=sorted(r['show']):
            failures.append(f"Cast differs at {r['f']}")
        if not actors and 'show' in r and r.get('kind')!='insert':
            failures.append(f"Empty action shot {r['f']}")
        for a in actors:
            who=a['id']
            seen[who]+=1
            key=str(r.get('shot',0))
            edge=a.get('headEdge')
            if type(edge) in (float,int) and edge>edges.get(key,{}).get('edge',0):
                edges[key]=dict(edge=edge,actor=who,frame=r['f'],suggested_span_multiplier=round(max(1,edge/.92),3))
            for side,c in a.get('contacts',{}).items():
                if c.get('blocked') or c.get('miss',1)>.1:
                    bad_contacts.append([r['f'],who,side])
            expressions.setdefault(who,Counter())[a.get('expr','?')]+=1
            if 'headSpan' in a:sizes.append(a['headSpan'])
            j,q=previous.get(who,(-2,None))
            if j==i-1:
                move=lambda key:math.dist(q[key],a[key])
                d=max(move(k) for k in ('handL','handR','elbowL','elbowR','headCenter','footL','footR'))
                travel[who]+=d
                foot[who]+=move('footL')+move('footR')
                changes.append(d)
            previous[who]=(i,a)
        still=still+1 if changes and max(changes)<.08 else 0
        longest=max(still,longest)
    if longest>=60:failures.append('Frozen local performance for two seconds')
    span=round(max(sizes)-min(sizes),4) if sizes else None
    if len(rows)>=225 and not switches and span is not None and span<.07:
        failures.append('No shot or meaningful subject scale change')
    return dict(worst_head_per_shot=edges,invalid_grips=bad_contacts,cuts=switches,head_span_range=span,expressions=expressions,frames=seen,
                body_travel=travel,foot_travel=foot,local_hold=longest,failures=failures)

if __name__=='__main__':
    import json,sys
    from pathlib import Path
    result=grade(json.loads(Path(sys.argv[1]).read_text(encoding='utf-8-sig')))
    print(json.dumps(result,indent=2))
    sys.exit(int(bool(result['errors'])))
