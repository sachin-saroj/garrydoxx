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

def verify(config, samples, frames, out):
    if 'worlds' not in config:  # Preserve the original pilot and legacy replay.
        return
    plans=config['worlds']
    if not isinstance(plans,dict) or not plans:
        raise ValueError('Plan each set in episode.json worlds, see WORLD.md')
    seen=set()
    report={}
    for i,row in enumerate(samples):
        m=row.get('world') or {}
        name=m.get('id')
        if name not in plans:
            raise ValueError(f'Unplanned world at frame {i}')
        plan=plans[name]
        fields=['place','action','foreground','midground','distance','key','variation']
        if any(not isinstance(plan.get(f),str) or not plan[f].strip() for f in fields) or len({plan[f].strip().lower() for f in fields})<len(fields):
            raise ValueError(f'Incomplete place, staging, light or variation for {name}')
        z=m.get('focus')
        if type(z) not in (float,int) or not math.isfinite(z) or z<=0:
            raise ValueError(f'Invalid camera focus at frame {i}')
        seen.add(name)
        if i==0 or i==len(samples)-1 or i%15==0 or samples[i-1]['world']['id']!=name:
            report[i]=dict(id=name,focus=z,**measure(frames/f'{i:03d}.jpg'))
    if seen!=set(plans):
        raise ValueError('Declared location missing from rendered timeline')
    (out/'world-review.json').write_text(json.dumps(report,indent=2),encoding='utf8')

if __name__=='__main__':
    for p in sys.argv[1:]:
        print(Path(p).name,measure(p))
