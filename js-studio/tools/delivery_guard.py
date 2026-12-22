"""Fail closed on incomplete staging, measured QA or human visual evidence."""
from pathlib import Path
import json,hashlib,subprocess,sys,shutil,re
ROOT=Path(__file__).resolve().parents[1]
def require(ok,reason):
    if not ok: raise ValueError(reason)
def read(path):
    return json.loads(path.read_text(encoding='utf8'))
def preflight(ep):
    src='\n'.join(p.read_text(encoding='utf8') for p in [ep/'market.js',ep/'film.js',ep/'cast.js',*(ep/'modules').glob('*.js')])
    src=re.sub(r'/\*.*?\*/|//[^\n]*','',src,flags=re.S)
    for needle in ('lib/direction.js','stage.frame(','stage.inspect(','regions'):
        require(needle in src,'Missing direction evidence in source: '+needle)
def validate_qa(q):
    require(q.get('status')=='PASS' and q.get('mode')=='final' and q.get('exit_code')==0 and q.get('failures')==[], 'Measured QA failed or incomplete')
def inspect_review(review,digest,rows):
    require(review.get('movie_sha256')==digest and review.get('approved') is True,'Missing approval for this cut')
    require(bool(review.get('reviewer','').strip()),'Unknown reviewer')
    for field in ('location_variety','explanatory_boards','grip_visibility','audio_rights','normal_speed_playback'):
        require(isinstance(review.get(field),str) and len(review[field].strip())>10,'Review '+field)
    for shot in set(r['shot'] for r in rows):
        require(len(review.get('shots',{}).get(shot,'').strip())>10,'Inspect shot '+shot)
def release(ep,out,dest):
    from tools.world_review import validate,composition
    from tools.verify_cast import verify
    from tools.production_lock import before,check_trace,match_opening,release_record
    require(out.parent==(ROOT/'runs').resolve(),'Use runs/<run>')
    creative=before(ep,True)
    preflight(ep)
    cfg=read(ep/'episode.json')
    movie=out/'candidate.mp4'
    run=read(out/'run.json')
    require(run.get('creative_sha256')==creative,'Stale episode inputs')
    digest=hashlib.sha256(movie.read_bytes()).hexdigest()
    require(run.get('movie_sha256')==digest and run.get('mode')=='episode','Unverified movie')
    from tools.performance import action,opening,fingerprint,digest as file_hash
    require(run.get('slug')==cfg['slug']==ep.name and run.get('source_sha256')==fingerprint(ep),'Different episode or stale sources. Rerender.')
    require(run.get('audit_sha256')==file_hash(out/'audit.json'),'Stale trace')
    rows=read(out/'audit.json')['samples']
    check_trace(rows)
    from tools.shot_life import verify as verify_life
    require(len(rows)==cfg['frames'],'Incomplete delivery trace')
    verify_life(read(ep/'plan.json')['shots'],rows)
    match_opening(ep,movie)
    action(cfg,rows)
    opening(cfg,movie)
    for shot,spec in cfg['performance'].items():
        require((out/f"{spec['peak']:03}.jpg").is_file(),'Missing action peak '+shot)
    validate(cfg,rows)
    for r in rows: composition(r)
    verify(out/'audit.json',ep/'episode.json')
    require(read(out/'world-review.json') and read(out/'cast-review.json'),'Missing traces')
    for i,row in enumerate(rows):
        if not i or i==len(rows)-1 or row['shot']!=rows[i-1]['shot']:
            require((out/f'{i:03}.jpg').is_file(),'Missing visual evidence at '+str(i))
    q=out/'qa_report.json'
    check=subprocess.run([sys.executable,ROOT.parent/'cartoon-short-kit/cartoon-short-kit/tools/qa_gates.py','measure','--input',movie,'--json',q])
    require(check.returncode==0,'Measured QA returned failure')
    validate_qa(read(q))
    review=read(out/'visual-review.json')
    inspect_review(review,digest,rows)
    for shot in cfg['performance']:
        for field in ('acting','readability','set_light','occlusion'):
            require(len(review.get('inspection',{}).get(shot,{}).get(field,'').strip())>10,'Missing visual check '+shot+' '+field)
    require(file_hash(movie)==digest and fingerprint(ep)==run['source_sha256'],'Cut changed during review')
    require(not Path(str(dest)+'.release.json').exists(),'Release receipt already exists')
    require(dest.suffix.lower()=='.mp4' and not dest.exists(),'Choose a fresh MP4 destination')
    dest.parent.mkdir(exist_ok=True,parents=True)
    with movie.open('rb') as src,dest.open('xb') as dst: shutil.copyfileobj(src,dst)
    release_record(ep,out,dest)
if __name__=='__main__':
    sys.path.insert(0,str(ROOT))
    release(*(Path(s).resolve() for s in sys.argv[1:]))
