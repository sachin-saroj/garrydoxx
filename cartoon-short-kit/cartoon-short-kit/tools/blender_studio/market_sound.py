"""Original 30 fps market cue. Synthesized percussion, footsteps, air and plucked strings."""
from pathlib import Path
import sys, wave, random, math, array
from math import sin,exp,tau,pi
rate=48000
mix=array.array('f',[0])*(rate*12)
rng=random.Random(17)

def note(frame,hz,gain,duration,tail=5,slide=0,bright=.28):
    phase=0
    start=round(rate*frame/30)
    for i in range(min(int(duration*rate),len(mix)-start)):
        u=i/(duration*rate)
        phase+=tau*(hz+slide*u)/rate
        tone=sin(phase)+bright*exp(-6*u)*(sin(phase*2.012)+.48*sin(phase*3.01))
        mix[start+i]+=tone*gain*exp(-tail*u)*min(1,i/110,60*(1-u))

def rustle(frame,duration,gain,width,air=False):
    low=slow=0
    start=round(frame*rate/30)
    for i in range(min(int(duration*rate),len(mix)-start)):
        u=i/(duration*rate)
        low+=width*(rng.uniform(-1,1)-low)
        slow+=width*.32*(low-slow)
        env=sin(pi*u)**2 if air else exp(-5*u)*min(1,i/60)
        mix[start+i]+=(low-slow)*gain*env

def step(f):
    note(f,144,.128,.087,6,-82,.11)
    rustle(f,.135,.25,.33)
    rustle(f+1,.10,.075,.75)

def pluck(f,midi,gain=.09,d=.37):
    hz=440*2**((midi-69)/12)
    note(f,hz,gain,d,4,0,.44)
    note(f+.23,hz*1.006,.54*gain,d,5)
    note(f+3,hz,.16*gain,d*.79,5)

# Walk timing comes from walk_world's swing boundaries.
for f in [9,19,28,38,47,56,66,75,309,319,329,339,349,359]:
    step(f)
for i,m in enumerate([62,66,69,74,71,69,66,64,62,57,62]):
    pluck(i*9.4,m,.072)
    if i%2==0:
        pluck(i*9.4,m-12,.09,.56)
for f in (0,38,75,167,186,271,310,330,350):
    note(f,108,.085,.25,5,-47)
    rustle(f+.12,.18,.046,.61)
for f in range(0,360,48):
    rustle(f,1.7,.036,.07,True)
for f in (14,21,282,289):
    note(f,1810,.014,.117,3,490,.05)
    note(f+1.5,2040,.011,.086,4,-420,.03)
# Two throws and contrasting contacts.
for f in (119,208):
    rustle(f-5,.41,.34,.05,True)
    note(f,390,.056,.26,3,550,.04)
    rustle(f+10,.39,.135,.095,True)
for f,m in [(121,74),(127,78),(133,81),(140,78),(176,62),(181,69),(187,73),
            (209,76),(215,81),(220,86)]:
    pluck(f,m,.061)
note(148,227,.32,.138,5,-176)
rustle(148,.16,.42,.29)
note(149,102,.21,.21,5,-37)
note(233,354,.23,.156,4,-267)
rustle(233,.075,.155,.38)
for pitch in (1175,1760,2349):
    note(235,pitch,.069,.74,5,0,.09)
note(252,489,.105,.32,3,-225,.55)
for i,m in enumerate([69,66,64,62,54,57,62,69,71,74]):
    pluck(272+i*8.4,m,.086,.45)
for m in [50,62,66,69,74]:
    pluck(350,m,.077,.33)
# The child's palms meet on the middle frame of each fourteen-frame cycle.
for frame in (292,306,320,334):
    rustle(frame,.074,.21,.64)
    rustle(frame+.35,.09,.105,.26)
    note(frame,595,.05,.052,6,-182)
peak=max(abs(x) for x in mix)
out=array.array('h',(int(26900*x/peak*min(1,(len(mix)-j)/1300)) for j,x in enumerate(mix)))
with wave.open(str(Path(sys.argv[1])),"wb") as wav:
    wav.setparams((1,2,rate,0,"NONE","NONE"))
    wav.writeframes(out.tobytes())
