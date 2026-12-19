"""Build a wordless 8s timing test. Never modify supplied narration."""
import sys,subprocess as sp,json,re
from pathlib import Path
import numpy as np
from soundbank import catalogue,file,verified,fetch
rate=48000
out=Path(sys.argv[1])
items=catalogue()
mix=np.zeros((rate*8,2))
assets={}
cues=[]
def cue(key,t,duration,db,pan=0,pitch=1,seek=0):
    item=next(a for a in items if a['hash'].startswith(key))
    if key not in assets:
        if not fetch(item):raise RuntimeError(item['path'])
        b=sp.check_output(['ffmpeg','-v','error','-i',str(file(item)),'-t','16','-ar',str(rate),'-ac','2','-f','f32le','-'])
        assets[key]=np.frombuffer(b,np.float32).reshape(-1,2)
    data=assets[key][int(rate*seek):]
    if item['kind']=='fx':
        onset=np.where(np.max(abs(data),axis=1)>np.max(abs(data))*.08)[0][0]
        data=data[max(0,onset-96):]
    start=round(t*rate)
    n=min(len(mix)-start,int(duration*rate),int((len(data)-1)/pitch))
    assert n>100
    s=np.arange(n)*pitch
    a=np.column_stack([np.interp(s,np.arange(len(data)),x) for x in data.T])
    a*=10**(db/20)/np.max(abs(a))
    fade=np.minimum(1,np.arange(n)/96)*np.minimum(1,np.arange(n)[::-1]/min(n*.38,rate*.21))
    if item['kind']=='music':
        u=np.arange(n)/rate
        fade*=1-.89*np.clip(np.minimum((u-3.1)/.45,(5.55-u)/.57),0,1)
    mix[start:start+n]+=a*fade[:,None]*[1-max(0,pan),1+min(0,pan)]
    cues.append(dict(asset=item['path'],hash=item['hash'],frame=round(t*30),gain=db,pitch=pitch))
cue('065fc4b2b0',0,8,-10,seek=2)
cue('ef77f82b96',0,8,-29)
for f,key,p in [(6,'9daf6e7e',1),(13,'9074c082',1.04),(20,'9daf6e7e',.94),(27,'9074c082',.85),(83,'9daf6e7e',1.08),(90,'9074c082',.89),(97,'9daf6e7e',1.06),(104,'9074c082',1)]:
    cue(key,f/30,.17,-23 if f<90 else -20,.1,p)
cue('114002a5',110/30,.48,-10,.12,1.08)
for j,f in enumerate([111,112,114,115,118,119,123,124,129,134,145,149,157]):
    cue(['917759c8','2f5dfa14','5807f8fc'][j%3],f/30,.15,-15-j*.54,(j%3-1)*.34,1.07+.117*(j%5))
for f,p in [(112,1.28),(118,1.65),(128,1.14),(146,1.54)]:cue('ee00fa26',f/30,.27,-19,.04,p)
cue('f504b912',137/30,.52,-11,.13,1.18)
cue('9daf6e7e',142/30,.31,-18,.13,1.02)
a=mix.astype('f4').tobytes()
def run(filt,end):
    p=sp.run(['ffmpeg','-y','-hide_banner','-f','f32le','-ar','48000','-ac','2','-i','-','-af',filt,*end],input=a,capture_output=True,check=True)
    return p.stderr.decode(errors='replace')
flt='highpass=f=48,lowpass=f=13300,loudnorm=I=-15:TP=-2:LRA=9'
d=json.loads(re.findall(r'\{[^{}]+\}',run(flt+':print_format=json',['-f','null','-']))[-1])
run(flt+':measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}:linear=true'.format(**d),['-ar','48000','-c:a','aac','-b:a','192k',str(out)])
out.with_suffix('.json').write_text(json.dumps(cues,indent=2))
