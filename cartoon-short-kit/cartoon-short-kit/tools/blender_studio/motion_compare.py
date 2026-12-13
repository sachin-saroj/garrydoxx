"""Compare equal-length openings at 30 fps, using the GarryDoxx audit mask. Requires numpy."""
import csv, itertools, subprocess, sys
from pathlib import Path
import numpy as np


def measure(path):
    raw=subprocess.check_output(["ffmpeg","-v","error","-i",str(path),"-an","-vf",
        "fps=30,scale=144:256:flags=area","-frames:v","360","-pix_fmt","rgb24","-f","rawvideo","-"])
    a=np.frombuffer(raw,np.uint8).reshape(-1,256,144,3).astype(np.uint16)
    if len(a)!=360:
        raise ValueError(f"Need 12 seconds of video for {path}")
    y=((a[:,:,:,0]*77+a[:,:,:,1]*150+a[:,:,:,2]*29)>>8).astype(np.int16)
    diff=np.abs(np.diff(y,axis=0))
    m=diff[:,np.r_[0:142,215:256]].mean((1,2))
    runs=[]
    pos=0
    for quiet,group in itertools.groupby(m<2):
        count=len(list(group))
        if quiet and count>=15:
            runs.append((pos,count))
        pos+=count
    return [path.stem,round(float(np.median(m)),2),round(sum(k for i,k in runs)/30,2),
            round(max([k for i,k in runs]+[0])/30,2),int((diff.max((1,2))==0).sum()),
            " ".join(f"{i/30:.2f}-{(i+k)/30:.2f}" for i,k in runs)] + [
            round(float(np.median(m[i:i+30])),2) for i in range(0,359,30)]


if __name__=="__main__":
    output,*files=sys.argv[1:]
    rows=[measure(Path(f)) for f in files]
    with open(output,"x",newline="",encoding="utf8") as file:
        writer=csv.writer(file)
        writer.writerow(["clip","median_luma_change","quiet_seconds","longest_quiet","repeated_pairs",
                         "quiet_intervals"]+[f"sec_{i}" for i in range(12)])
        writer.writerows(rows)
    for row in rows:
        print(row[:6])
