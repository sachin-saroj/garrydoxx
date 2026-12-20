from pathlib import Path
import numpy as np,subprocess as sp,wave
p=Path.home()/'OneDrive/Desktop/Garrydoxx/shorts/chik-sachet-empire/work/narration.mp3'
r=48000
z=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-ss','17.8','-i',p,'-ar','48000','-ac','1','-t','18.433333','-f','f32le','-']),np.float32).astype(float)
assert len(z)==553*1600
rng=np.random.default_rng(77)
def hit(t,d,hz,v,drift=0,a=.005):
 i=round((t-17.8)*r);x=np.arange(min(len(z)-i,int(d*r)))/r
 env=np.minimum(1,x/a)*np.exp(-4*x/d)*np.minimum(1,(d-x)/.035)
 if hz<0:y=np.interp(x,np.linspace(0,d,int(-hz*d)),rng.normal(size=int(-hz*d)))
 else:y=np.sin(np.pi*(2*hz*x+drift*x*x))
 z[i:i+len(x)]+=y*env*v
for t in [17.86,18.12,18.38,20.18,21.49,27.62,27.96,28.31,28.66,29,30.36,30.76,31.1,31.27,31.54,31.79,32.05,35.79]:
 hit(t,.104,175,.069,-835);hit(t,.072,-5800,.025)
for t in [18.13,18.36,18.54,18.64,19.64,20.3,20.73,21.55,22.08,27.51,28.01,28.69,29.08,30.76,31.25,31.71,32.03,32.51,34.63,34.91,35.59]:
 hit(t,.24,-12440,.019,a=.035)
for t,h in [(21.72,1175),(21.84,1568),(29.38,880)]:
 hit(t,.6,h,.04);hit(t,.4,h*2.02,.014)
hit(35.77,.35,99,.14,-215);hit(35.8,.21,-600,.095)
z[:180]*=np.linspace(0,1,180);z[-540:]*=np.linspace(1,0,540)
with wave.open('mix.wav','wb') as w:
 w.setparams((1,2,r,0,'NONE','NONE'))
 w.writeframes(np.int16(z*.91/np.max(abs(z))*32767).tobytes())
