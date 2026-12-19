"""Check actual frames and depth declarations. Never infer art quality from prop count."""
import json, math, sys
from pathlib import Path
from PIL import Image, ImageStat

def measure(path):
    with Image.open(path) as src:
        src.load()
        if src.width*16 != src.height*9:
            raise ValueError(f'Expected vertical 9:16 {path}')
        a=src.convert('L').resize((180,320),Image.Resampling.BOX)
    hist=a.histogram()
    stat=ImageStat.Stat(a)
    if stat.stddev[0]<3:
        raise ValueError(f'Nearly blank frame {path}')
    tiles=[ImageStat.Stat(a.crop((x,y,x+20,y+20))).stddev[0]
           for y in range(0,320,20) for x in range(0,180,20)]
    return dict(mean=round(stat.mean[0],1),contrast=round(stat.stddev[0],1),
                darkPct=round(sum(hist[:25])/576,2),whitePct=round(sum(hist[249:])/576,2),
                flatTilePct=round(100*sum(t<5 for t in tiles)/len(tiles),1))

# Historical project IDs only. Changing cast.js must never opt new slugs out.
LEGACY={'ensemble-proof','pani-puri-99k','plot-beehive-tax','train-sandbox-physics'} | {
    f'{prefix}-{suffix}' for prefix in ('ink','ink2','test')
    for suffix in ('a-kirana-chik','b-street-traffic','c-kitchen-pour','d-acting-garry')}

def composition(row):
    regions=row.get('regions')
    if not isinstance(regions,list) or not regions or not isinstance(row.get('shot'),str) or not row['shot'].strip():
        raise ValueError('Missing camera beat or story subject')
    seen=set()
    faces=[]
    for r in regions:
        if not isinstance(r,dict) or not r.get('id') or r['id'] in seen or r.get('kind') not in ('face','object'):
            raise ValueError('Missing or duplicate story subject')
        seen.add(r['id'])
        x,y,w,h=(r.get(k) for k in ('x','y','rx','ry'))
        if not all(type(v) in (int,float) and math.isfinite(v) for v in (x,y,w,h)) or min(w,h)<=0 or min(x-w,y-h,1-x-w,1-y-h)<.035:
            raise ValueError('Story subject outside safe frame')
        if r['kind']=='face':
            for a,b,u,v in faces:
                if math.hypot((x-a)/(w+u),(y-b)/(h+v))<1.03:
                    raise ValueError('Overlapping faces')
            faces.append((x,y,w,h))

def validate(config, samples=()):
    if 'worlds' not in config and config.get('slug') in LEGACY:
        return None
    plans=config.get('worlds')
    if not isinstance(plans,dict) or not plans:
        raise ValueError('Plan each set in episode.json worlds, see WORLD.md')
    fields=['place','action','foreground','midground','distance','key','variation']
    for name,plan in plans.items():
        if not isinstance(name,str) or not name.strip() or not isinstance(plan,dict):
            raise ValueError('Invalid location')
        if any(not isinstance(plan.get(f),str) or not plan[f].strip() for f in fields) or len({plan[f].strip().lower() for f in fields})<len(fields):
            raise ValueError(f'Incomplete place, staging, light or variation for {name}')
    seen=set()
    for row in samples:
        m=row.get('world')
        if not isinstance(m,dict) or not isinstance(m.get('id'),str) or m['id'] not in plans:
            raise ValueError(f"Unplanned world at frame {row.get('f')}")
        z=m.get('focus')
        if type(z) not in (float,int) or not math.isfinite(z) or z<=0:
            raise ValueError(f"Invalid focus at frame {row.get('f')}")
        if config.get('slug') not in LEGACY:
            composition(row)
        seen.add(m['id'])
    return seen

def verify(config, samples, frames, out):
    seen=validate(config,samples)
    if seen is None:
        return
    plans=config['worlds']
    report={}
    for i,row in enumerate(samples):
        name=row['world']['id']
        z=row['world']['focus']
        if i==0 or i==len(samples)-1 or i%15==0 or samples[i-1]['world']['id']!=name:
            report[i]=dict(id=name,focus=z,**measure(frames/f'{i:03d}.jpg'))
    if seen!=set(plans):
        raise ValueError('Declared location missing from rendered timeline')
    (out/'world-review.json').write_text(json.dumps(report,indent=2),encoding='utf8')

if __name__=='__main__':
    for p in sys.argv[1:]:
        print(Path(p).name,measure(p))
