"""Local review only. No reference footage is bundled or published."""
import sys,json,subprocess as sp,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import numpy as np

out,old,refs=map(lambda s:Path(s).resolve(),sys.argv[1:])
movie=out/'CHIK-Cinema.mp4'
def decode(p,t,n):
 raw=sp.check_output(['ffmpeg','-v','error','-threads','3','-ss',str(t),'-i',str(p),'-vf','fps=30,scale=270:480:flags=area','-frames:v',str(n),'-an','-f','rawvideo','-pix_fmt','rgb24','-'])
 return np.frombuffer(raw,dtype=np.uint8).reshape(n,480,270,3)
before=decode(old,0,465)
before=np.concatenate([before[:127],before[137:245],before[250:465]])
after=decode(movie,0,450)
cases=[(5,0,70),(1,0,68),(5,6.3,54),(2,17.1,55),(6,11,52),(4,11.6,56),(5,21.6,95)]
right=np.concatenate([decode(refs/f'Ref-{i}.mp4',t,n) for i,t,n in cases])
enc=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','858x556','-r','30','-i','-','-c:v','libx264','-threads','4','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',out/'Comparison.mp4'],stdin=sp.PIPE)
font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',17)
sheet=Image.new('RGB',(858,556*3))
for j in range(450):
 frame=Image.new('RGB',(858,556),'#101826')
 d=ImageDraw.Draw(frame)
 ref=next(cases[k][0] for k,b in enumerate(np.cumsum([r[2] for r in cases])) if b>j)
 for k,(v,title) in enumerate(zip((before,after,right),('CHIK  /  V6','CHIK  /  CINEMA',f"RICKâ€™S CLIPS  /  REF {ref}"))):
  x=12+282*k
  d.text((x,9),title,font=font,fill='#6ce9d1' if k==1 else '#f0f2f8')
  frame.paste(Image.fromarray(v[j]),(x,38))
 d.text((12,525),f'{j/30:05.2f}s    /    Same CHIK voice timing    â€¢    Different reference action    â€¢    Muted study',font=font,fill='#bdcada')
 enc.stdin.write(frame.tobytes())
 if j in [110,211,423]:sheet.paste(frame,(0,[110,211,423].index(j)*556))
enc.stdin.close()
assert enc.wait()==0
sheet.save(out/'comparison.jpg',quality=94)
for p in (movie,out/'Comparison.mp4'):
 sp.run(['ffmpeg','-v','error','-xerror','-i',p,'-f','null','-'],check=True)
for name,clip in [('V6',before),('new',after),('refs',right)]:
 x=clip[:,22:339].astype(np.float32)@np.array([.299,.587,.114],dtype=np.float32)
 diff=abs(np.diff(x,axis=0)).mean((1,2))
 print(name,'median',float(np.median(diff)),'low',int((diff<1).sum()))
