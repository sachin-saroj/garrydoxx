"""Local integrity and short decode test, excluding uncached catalogue entries."""
import collections,json,subprocess as sp
from soundbank import CACHE,catalogue,file,verified

def decode(batch):
    args=['ffmpeg','-nostdin','-loglevel','error','-xerror']
    for a in batch:args+=['-t','1','-i',str(file(a))]
    for i in range(len(batch)):args+=['-map',f'{i}:a:0']
    r=sp.run(args+['-f','null','-'],capture_output=True)
    if r.returncode:
        if len(batch)==1:raise RuntimeError((batch[0]['path'],r.stderr[:220]))
        mid=len(batch)//2
        decode(batch[:mid]);decode(batch[mid:])

if __name__=='__main__':
    keys={p.stem for p in CACHE.glob('*') if p.suffix!='.part'}
    items={a['hash']:a for a in catalogue() if a['hash'] in keys}
    if not items:raise SystemExit('Empty audio cache')
    rows=list(items.values())
    for start in range(0,len(rows),32):
        batch=rows[start:start+32]
        for a in batch:
            if not verified(a,file(a).read_bytes()):raise ValueError(a['path'])
        decode(batch)
        if start%256==0:print(start,len(rows),flush=True)
    report=dict(counts=dict(collections.Counter(a['kind'] for a in rows)),bytes=sum(file(a).stat().st_size for a in rows),assets=list(items))
    (CACHE/'verified.json').write_text(json.dumps(report))
    print(report['counts'],report['bytes'])
