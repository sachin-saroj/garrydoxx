"""Offline rehearsal QA. No publishing or substitution for owner review."""
import json,sys,subprocess,math
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from tools.production_lock import check_trace
from tools.visual_gate import assess

def measure(path):
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-t','15','-vf','fps=30,scale=180:320:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'])
    lum=np.frombuffer(raw,np.uint8).reshape(-1,320,180,3)@np.array([.299,.587,.114],np.float32)
    dif=np.abs(np.diff(lum,axis=0)).mean((1,2))
    return dict(frames=len(lum),median=round(float(np.median(dif)),3),still=round(float(np.mean(dif<1)*100),2),contrast=round(float(lum.std()),2))

def screen_movie(movie,report):
    # Bounded-memory analysis of every 30fps frame, including the tail.
    proc=subprocess.Popen(['ffmpeg','-v','error','-i',str(movie),'-vf','scale=180:320:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
    last=None
    delta=[]
    run=longest=0
    while True:
        raw=proc.stdout.read(180*320*3)
        if not raw:break
        lum=np.frombuffer(raw,np.uint8).reshape(320,180,3)@np.array([.299,.587,.114],np.float32)
        if last is not None:
            d=float(np.abs(lum-last).mean())
            delta.append(d)
            run=run+1 if d<1 else 0
            longest=max(run,longest)
        last=lum
    if proc.wait() or not delta:raise ValueError('Cannot measure render')
    result=dict(frames=len(delta)+1,still_pct=round(float(np.mean(np.array(delta)<1)*100),3),
                longest_hold_frames=longest,median=float(np.median(delta)))
    report.write_text(json.dumps(result,indent=2))
    if longest>=60 or result['still_pct']>15:
        raise ValueError('Review frozen action in '+str(report)+' before continuing')
    return result

def inspect(rows):
    if [r['f'] for r in rows]!=list(range(450)):raise ValueError('Missing clock samples')
    failures=[]
    try:
        check_trace(rows)
    except ValueError as exc:
        failures.append(str(exc))
    contacts=sum(len(a['contacts']) for r in rows for a in r['actorsData'])
    if contacts<10:failures.append('No sustained prop interaction')
    for i,row in enumerate(rows):
        if i and (row.get('cut') or row.get('shot')!=rows[i-1].get('shot')):
            if not (row.get('cut') is True and type(row.get('shot')) is int and row['shot']==rows[i-1].get('shot',-1)+1 and str(row.get('reason') or '').strip()):
                failures.append(f'Unmotivated cut {i}')
        elif i and math.dist(rows[i-1]['eye'],row['eye'])>25:failures.append(f'Camera jump {i}')
        for a in row['actorsData']:
            if abs(a['face'][0])>.83:failures.append(f'Face edge {i} {a["id"]}')
    return contacts,failures

if __name__=='__main__':
    folder=Path(sys.argv[1])
    rows=json.loads((folder/'film.json').read_text())['trace']
    video=measure(folder/'film.mp4')
    refs=[measure(p) for p in sys.argv[2:]]
    contacts,errors=inspect(rows)
    if video['frames']!=450 or video['still']>15:errors.append('Review held poses or incomplete capture')
    if refs and video['contrast']<min(s['contrast'] for s in refs)*.65:errors.append('Flat tonal range')
    try:
        screen_movie(folder/'film.mp4',folder/'motion.json')
    except ValueError as exc:
        errors.append(str(exc))
    result=dict(direction=assess(rows),video=video,references=refs,contacts=contacts,failures=errors)
    (folder/'review.json').write_text(json.dumps(result,indent=2))
    print({k:v for k,v in result.items() if k!="direction"})
    if errors:sys.exit(1)
