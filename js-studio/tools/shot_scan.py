"""Read-only diagnostics for a live render or archived checkpoints. No inference of approval."""
from pathlib import Path
from PIL import Image
import numpy as np,json,sys
def inspect(rows):
    missed=[r['f'] for r in rows if r.get('actors',0)>sum(x['kind']=='face' for x in r['regions'])]
    contacts=[c for r in rows for c in r.get('contacts',[])]
    movement={}
    for c in contacts:
        movement.setdefault(c['id'],[]).append(c['hand'])
    return dict(samples=len(rows),untracked=len(missed),first=missed[:1],hand_travel_cm={k:round(float(np.linalg.norm(np.ptp(v,axis=0)))*100,1) for k,v in movement.items()})
def scan(out):
    for p in sorted((out/'checkpoints').glob('*/audit.json')):
        if p.parent.name.startswith('.'): continue
        rows=json.loads(p.read_text(encoding='utf8'))['samples']
        data=inspect(rows)
        values=[]
        for row in rows[::6]:
            with Image.open(p.parent/'frames'/('%03d.jpg'%row['f'])) as img:
                img.draft('L',(135,240))
                values.append(np.asarray(img.convert('L').resize((90,160)),dtype=float)[12:108])
        if len(values)>1:data['median_200ms']=round(float(np.median(np.abs(np.diff(values,axis=0)).mean((1,2)))),2)
        print(p.parent.name,data,flush=True)
if __name__=='__main__':scan(Path(sys.argv[1]))
