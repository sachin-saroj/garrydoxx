"""Delivery checks. Run on every frame, independent of whole-movie QA."""
import hashlib,json,math,subprocess
from pathlib import Path
from itertools import groupby
def check(ok,msg):
    if not ok:raise ValueError(msg)
def digest(p):
    h=hashlib.sha256()
    with p.open('rb') as stream:
        for chunk in iter(lambda:stream.read(1048576),b''): h.update(chunk)
    return h.hexdigest()
def fingerprint(ep):
    root=Path(__file__).resolve().parents[1]
    h=hashlib.sha256()
    for folder in (ep,root/'lib',root/'assets'/'textures',root/'character-v6'):
        for p in sorted(folder.rglob('*')):
            if p.relative_to(folder).parts[0] in ('node_modules','frames','preview_qa'): continue
            if folder.name=='character-v6' and p.suffix not in ('.js','.mjs'): continue
            if p.is_file() and p.suffix.lower() in {'.js','.mjs','.html','.json','.glb','.png','.jpg','.jpeg','.svg','.woff2'}:
                h.update(p.relative_to(folder).as_posix().encode()+b'\0'+bytes.fromhex(digest(p)))
    return h.hexdigest()
def vector(v,n):
    check(isinstance(v,list) and len(v)==n and all(type(x) in (int,float) and math.isfinite(x) for x in v),'Invalid performance vector')
    return v
def span(points):
    return math.hypot(*(max(d)-min(d) for d in zip(*points)))
def action(cfg,rows,start=0):
    check([r['f'] for r in rows]==list(range(start,start+cfg['frames'])),'Incomplete trace')
    plan=cfg.get('performance',{})
    check(isinstance(plan,dict) and set(plan)=={r['shot'] for r in rows},'Declare performance for every shot')
    for name,group in groupby(rows,key=lambda r:r['shot']):
        seq=list(group)
        spec=plan[name]
        check(spec.get('type') in ('acting','prop','transfer','hold'),'Unknown action '+name)
        peak=spec['peak']
        check(seq[0]['f']<=peak<=seq[-1]['f'],'Bad action peak '+name)
        check(len(spec.get('intent','').strip())>=12,'Missing story intent '+name)
        check(any(r['performance']['cast'] or r['performance']['props'] for r in seq),'No subject '+name)
        for r in seq:
            tag=name+' frame '+str(r['f'])
            faces={x['id']:x for x in r['regions'] if x['kind']=='face'}
            cast=r['performance']['cast']
            props=r['performance']['props']
            insert_ho=(r.get('kind')=='insert' and bool(r.get('actorsData')) and all(a.get('insertHandOnly') is True for a in r['actorsData']))
            if insert_ho:
                check(all(bool(a.get('contacts')) for a in r['actorsData']),'Insert hand-only missing hand contact '+tag)
            else:
                check(len(cast)==r['actors'] and set(cast)==set(faces),'Untracked face '+tag)
                for k,v in cast.items():
                    x,y,w,h=[v[z] for z in ('x','y','rx','ry')]
                    check(v['depth']>0 and w>0 and h>0 and min(x-w,y-h,1-x-w,1-y-h)>=.02,'Head cropped '+tag)
                    check(math.hypot(x-faces[k]['x'],y-faces[k]['y'])<.015,'Wrong face proxy '+tag)
                    vector(v['head'],3)
                    check(len(v['shoulders'])==2,'Shoulders '+tag)
                    for p in v['shoulders']:vector(p,3)
            for k,v in props.items():
                l,t,u,b=vector(v['box'],4)
                check(.015<=l<u<=.985 and .015<=t<b<=.985,'Full prop cropped '+k+' '+tag)
                vector(v['pos'],3)
                q=vector(v['quat'],4)
                check(abs(math.hypot(*q)-1)<.001,'Bad prop rotation '+tag)
            expected={k for k,a,b in cfg.get('grips',[]) if a<=r['f']<=b}
            check({c['id'] for c in r['contacts']}==expected,'Contact schedule '+tag)
            for c in r['contacts']:
                check(c.get('locked') is True and max(map(abs,vector(c['tipGaps'],5)))<=.002,'Open fingers or detached grip '+tag)
                x,y=vector(c['screen'],2)
                check(.025<=x/1080<=.975 and .025<=y/1920<=.975,'Grip offscreen '+tag)
        for grip in spec.get('movingGrips',[]):
            hands=[vector(c['hand'],3) for r in seq for c in r['contacts'] if c['id']==grip]
            check(len(hands)>1 and span(hands)>=.02,'Static moving grip '+grip)
        if spec['type']=='hold':
            check(len(seq)<=36,'Long static hold '+name)
            continue
        key=spec['subject']
        def moves(block):
            if spec['type']=='acting':
                bodies=[x['performance']['cast'][key] for x in block]
                return max(span([v['head'] for v in bodies]),*(span([v['shoulders'][i] for v in bodies]) for i in (0,1)))>=.018
            ps=[x['performance']['props'][key] for x in block]
            return span([p['pos'] for p in ps])>=.02 or any(abs(sum(a*b for a,b in zip(p['quat'],ps[0]['quat'])))<.998 for p in ps)
        check(moves(seq),'Camera-only or weak action '+name)
        for i in range(0,len(seq)-89,15):check(moves(seq[i:i+90]),'Three seconds without subject action '+name+' '+str(seq[i]['f']))
        if spec['type']=='transfer':
            giver,receiver=spec['grips']
            a,b,c,d=spec['interval']
            check(giver!=receiver and seq[0]['f']<=a<b<=peak<=c<d<=seq[-1]['f'] and c-b>=2,'Invalid shared grip '+name)
            offsets={}
            for r in seq:
                f=r['f']
                if not a<=f<=d:continue
                contacts={v['id']:v for v in r['contacts']}
                prop=r['performance']['props'][key]
                for k,on in [(giver,f<=c),(receiver,f>=b)]:
                    check((k in contacts)==on,'Wrong transfer owner '+str(f))
                    if not on:continue
                    v=contacts[k]
                    check(v['locked'] is True,'Open hand during transfer '+str(f))
                    h=vector(v['hand'],3)
                    delta=[x-y for x,y in zip(h,prop['pos'])]
                    x,y,z,w=prop['quat']
                    def cross(t):return [z*t[1]-y*t[2],x*t[2]-z*t[0],y*t[0]-x*t[1]]
                    first=cross(delta)
                    local=[j+2*(w*k+l) for j,k,l in zip(delta,first,cross(first))]
                    check(math.dist(local,offsets.setdefault(k,local))<.004 and math.hypot(*local)<.5,'Detached transfer '+str(f))
            check(math.dist(*offsets.values())>.02,'Hands occupy one socket')
    return True

def opening(cfg,path):
    lock=cfg.get('opening')
    check(isinstance(lock,dict),'Declare original or pinned opening')
    if lock=={'mode':'original'}:return
    import numpy as np
    n=lock['frames']
    check(lock['mode']=='pinned' and type(n)==int and 0<n<=cfg['frames'],'Bad opening lock')
    src=Path(lock['path'])
    check(src.resolve()!=path.resolve() and digest(src)==lock['sha256'],'Wrong opening source')
    def raw(p):
        b=subprocess.check_output(['ffmpeg','-v','error','-i',str(p),'-frames:v',str(n),'-vf','scale=108:192:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'])
        check(len(b)==n*108*192*3,'Short opening')
        return np.frombuffer(b,np.uint8).reshape(n,-1).astype('int16')
    delta=np.abs(raw(src)-raw(path)).mean(axis=1)
    check(delta.mean()<2 and delta.max()<5,'Opening mismatch, peak error '+str(delta.max()))
