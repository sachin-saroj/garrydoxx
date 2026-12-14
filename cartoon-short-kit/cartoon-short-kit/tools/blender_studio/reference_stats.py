"""Like-for-like portrait clip study. A diagnostic, independent from the final gates."""
import argparse, json, subprocess
from pathlib import Path
import numpy as np

def stats(p):
    args=['ffmpeg','-v','error','-xerror','-i',str(p),'-an','-vf','fps=30,scale=108:192',
          '-pix_fmt','rgb24','-f','rawvideo','-']
    raw=subprocess.check_output(args)
    frames=np.frombuffer(raw,np.uint8).reshape(-1,192,108,3)
    if len(frames)<2: raise ValueError(p)
    rgb=frames[::5].astype('f')
    y=rgb@np.array([.299,.587,.114],dtype='f')
    sat=100*(rgb.max(3)-rgb.min(3))/np.maximum(1,rgb.max(3))
    changes=[]
    for j in range(0,len(frames)-1,120):
        z=frames[j:j+121,np.r_[12:115,152:181]].astype('f')@np.array([.299,.587,.114],dtype='f')
        changes.extend(np.abs(np.diff(z,axis=0)).mean((1,2)))
    changes=np.array(changes)
    values=[y.mean(),sat.mean(),*np.percentile(y,[10,90]),np.median(changes),
            np.mean(changes<1)*100,np.mean(changes>18)*100]
    labels=('luma','saturation','p10','p90','median_change','below_1_pct','above_18_pct')
    return dict(file=p.name,frames=len(frames),**{k:round(float(v),2) for k,v in zip(labels,values)})

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('clips',nargs='+',type=Path)
    cli.add_argument('--output',type=Path,required=True)
    a=cli.parse_args()
    rows=[stats(p) for p in a.clips]
    with a.output.open('x',encoding='utf8') as f: json.dump(rows,f,indent=2)
    print(rows)
