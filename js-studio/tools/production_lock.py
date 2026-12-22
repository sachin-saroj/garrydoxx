"""One policy for JS preview, full render, release and YouTube upload."""
import json, hashlib, subprocess, re
from pathlib import Path
from .performance import digest, check
from .story_gate import validate_plan
from .editorial import concrete

ROOT=Path(__file__).resolve().parents[1]
def read(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))

def check_plan(ep):
    p=ep/'plan.json'
    check(p.is_file() and not p.is_symlink(),'Missing plan.json')
    plan=read(p)
    check(plan.get('slug')==ep.name,'Wrong episode plan')
    check(not plan.get('visual_rehearsal'),'World tests cannot authorize a production render')
    errors,warnings,_=validate_plan(plan,p)
    check(not errors and not warnings,'Fix before rendering: '+' | '.join(errors+warnings))
    return plan

def key(ep):
    h=hashlib.sha256()
    h.update(bytes.fromhex(digest(ROOT/'capture.js')))
    for d in (ep,ROOT/'character-v6',ROOT/'lib',ROOT/'assets'/'textures'):
        for p in sorted(d.rglob('*')):
            rel=p.relative_to(d)
            if not p.is_file() or rel.parts[0] in ('preview_qa','node_modules','frames'): continue
            if d.name=='character-v6' and p.suffix not in ('.js','.mjs'): continue
            if d==ep and p.name=='episode.json' and p.parent==ep:
                cfg=read(p)
                h.update(json.dumps({k:cfg.get(k) for k in ('engine','slug','seed','fps')},sort_keys=True).encode())
                continue
            h.update(str(d.name+'/'+rel.as_posix()).encode()+bytes.fromhex(digest(p)))
    return h.hexdigest()

def check_trace(rows):
    seen=set()
    for row in rows:
        ids=row.get('v6',[])
        check(isinstance(ids,list) and len(ids)==row['actors'],'Missing V6 acting on frame '+str(row['f']))
        check(all(isinstance(i,str) and (i in ('GARRY','NANDU') or
                  (re.fullmatch(r'C[0-9]{3}',i) and 1<=int(i[1:])<=144)) for i in ids),'Unknown cast ID')
        seen.update(ids)
    check(seen,'No V6 performance recorded')
    from .acting_review import review as inspect_joints
    for r in rows:
        recorded={a['id'] for a in r.get('actorsData',[])}
        expected=set(r['v6'])
        check(len(recorded)==len(r['v6']) and recorded==expected,'Missing dimensional cast at frame '+str(r['f']))
        held={c.get('actor', c.get('id')) for c in r.get('contacts',[])}
        for a in r.get('actorsData',[]):
            check(a.get('space')=='volume' and a.get('drawn')==3,
                  f"Frame {r['f']} actor {a['id']} must draw inkVolume head and body")
            def visible(point):
                return (isinstance(point,list) and len(point)==3 and
                        all(type(x) in (float,int) and -1<=x<=1 for x in point))
            tag=f"Frame {r['f']} actor {a['id']}"
            contacts=a.get('contacts')
            check(isinstance(contacts,dict),tag+' missing hand telemetry')
            insert_hand_only=(r.get('kind')=='insert' and a.get('insertHandOnly') is True)
            if insert_hand_only:
                check(bool(contacts),tag+' insert hand-only requires active hand socket contact')
                check(not visible(a.get('face')),tag+' insert hand-only cannot hide a visible face')
            else:
                check(visible(a.get('face')),tag+' head centre outside camera or missing')
                edge=a.get('headEdge')
                check(type(edge) in (float,int) and 0<=edge<=1.02,tag+' cropped head silhouette')
            if a['id'] in held:
                check(contacts,tag+' declared grip without a rendered hand target')
            for side,contact in contacts.items():
                check(side in ('L','R') and isinstance(contact,dict),tag+' invalid hand')
                check(contact.get('blocked') is False,tag+' grip behind head or torso '+side)
                miss=contact.get('miss')
                check(type(miss) in (int,float) and 0<=miss<=.1,tag+' missed grip '+side)
                check(visible(contact.get('ndc')),tag+' offscreen grip '+side)
    from .visual_gate import assess
    findings=assess(rows)['failures']
    check(not findings,str(findings[:3]))
    report=inspect_joints(rows)
    check(not report['review_fast_joints'],'Check abrupt local limb motion '+str(report['review_fast_joints'][:4]))
    return seen

def review(ep):
    a=read(ep/'preview_qa'/'approval.json')
    folder=(ROOT/'runs'/a['run']).resolve()
    check(folder.parent==(ROOT/'runs').resolve(),'Wrong review path')
    run=read(folder/'run.json')
    movie=folder/'preview.mp4'
    check(run.get('audio') is True,'Missing preview sound')
    check(run['mode']=='preview' and run['slug']==ep.name and run['frames']==225 and run['fps']==30,'Not a studio preview')
    check(run.get('creative_sha256')==a.get('creative_sha256'),'Approval does not match sources')
    check(a.get('approved') is True and re.fullmatch(r'[\w .-]{2,64}',a.get('reviewer','').strip())
          and a['reviewer'].strip().lower() not in ('pending','unknown','todo','none','false','tbd'),'Owner review required')
    for k in ('sources','hook_sync','retention_3_15','acting_contact','camera_world','muted','normal_speed'):
        check(concrete(a.get(k)),'Missing review note: '+k)
    check(run['movie_sha256']==a['movie_sha256']==digest(movie),'Wrong preview movie')
    check(run['creative_sha256']==key(ep),'Story, actor or source changed. Preview again')
    check(run['audit_sha256']==digest(folder/'audit.json'),'Preview audit changed')
    samples=read(folder/'audit.json')['samples']
    check([x['f'] for x in samples]==list(range(225)),'Incomplete preview trace')
    check_trace(samples)
    from .visual_gate import verify_world
    shots=read(ep/'plan.json')['shots']
    verify_world(shots,samples)
    from .shot_life import verify
    verify(shots,samples)
    return movie

def before(ep,full):
    plan=check_plan(ep)
    cfg=read(ep/'episode.json')
    check(cfg.get('direction_version')==plan.get('direction_version')==2 and plan.get('shots'),'New productions require a v2 voice-timed shot plan')
    if full:
        check(abs(cfg['frames']/30-plan['duration_sec'])<=1/30,'Match the timeline to the native audio')
        review(ep)
    return key(ep)

def match_opening(ep,movie):
    from .performance import opening
    preview=review(ep)
    opening({'opening':dict(mode='pinned',path=str(preview),sha256=digest(preview),frames=225),'frames':225},movie)
    import numpy as np
    def samples(p):
        b=subprocess.check_output(['ffmpeg','-v','error','-i',str(p),'-t','7.4','-vn','-ac','1','-ar','8000','-f','f32le','-'])
        return np.frombuffer(b,dtype='<f4')
    a,b=samples(preview),samples(movie)
    check(len(a)==len(b)==59200 and np.std(a)>.0001 and np.corrcoef(a,b)[0,1]>.98,'Audio opening changed. Review updated preview')

def release_record(ep,out,dest):
    check(out.parent==(ROOT/'runs').resolve(),'Use a direct runs subdirectory')
    data=dict(slug=ep.name,run=out.name,sha256=digest(dest),creative=key(ep),
              review=digest(out/'visual-review.json'),qa=digest(out/'qa_report.json'))
    with Path(str(dest)+'.release.json').open('x',encoding='utf8') as f: json.dump(data,f)

def upload_check(movie):
    from .delivery_guard import validate_qa, inspect_review
    from .performance import fingerprint
    receipt=Path(str(movie)+'.release.json')
    check(receipt.is_file(),'No verified release receipt. Review via delivery_guard.py first.')
    rec=read(receipt)
    for k in ('slug','run'): check(re.fullmatch('[a-zA-Z0-9_-]+',rec[k]),'Unsafe release path')
    ep=ROOT/'episodes'/rec['slug']
    out=ROOT/'runs'/rec['run']
    check(ep.resolve()==ep and out.resolve()==out,'Redirected release')
    check(before(ep,True)==rec['creative'],'Stale release')
    run=read(out/'run.json')
    check(run.get('creative_sha256')==rec['creative'],'Unreviewed creative inputs')
    check(run['mode']=='episode' and run['slug']==ep.name and run['source_sha256']==fingerprint(ep),'Stale episode')
    check(rec['sha256']==digest(movie)==run['movie_sha256']==digest(out/'candidate.mp4'),'Upload differs from reviewed movie')
    check(rec['review']==digest(out/'visual-review.json') and rec['qa']==digest(out/'qa_report.json') and run['audit_sha256']==digest(out/'audit.json'),'Changed QA')
    rows=read(out/'audit.json')['samples']
    check_trace(rows)
    from .shot_life import verify
    verify(read(ep/'plan.json')['shots'],rows)
    validate_qa(read(out/'qa_report.json'))
    inspect_review(read(out/'visual-review.json'),rec['sha256'],rows)
    match_opening(ep,movie)
