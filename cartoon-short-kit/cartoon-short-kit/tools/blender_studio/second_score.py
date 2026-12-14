"""Original 30 fps cafe cue. Synthesized percussion, footsteps, air and plucked strings."""
from pathlib import Path
import sys, wave, random, math, array
from math import sin,exp,tau,pi
from timing import toss_frame
rate=48000
mix=array.array('f',[0])*(rate*13)
rng=random.Random(17)

def note(frame,hz,gain,duration,tail=5,slide=0,bright=.28):
    phase=0
    start=round(rate*toss_frame(frame)/30)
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


# Tables, dishes, door chime, footsteps behind the lead.
for f in range(0,450,35): rustle(f-0.0,2.2,.023,.065,True)
for f in (4,11,63,76,312,393):
    for hz in (1396,2077,3435):
        note(f,hz,.015,.49,6,0,.03)
for f in (14,27,41,55,68,82,95,109,180,205,231):
    step(f)
# Muted bass and syncopated string voicings.
for i,f in enumerate([0,15,30,45,60,75,90,105,268,283,298,313,328,393,408,423,438]):
    root=[48,55,45,52,41,48,43,50][i%8]
    pluck(f,root,.086,.49)
    rustle(f+7,.14,.055,.8)
    if i%2==0:
        for v in [12,19,28]: pluck(f+5,root+v,.025,.21)
for i,v in enumerate([76,72,69,72,74,76,79,76,72,69,67,64]):
    pluck(7+i*8,v,.059,.23)
# Hand closes on paper and ice shifts.
for f in (31,37,48,54,258,275,334,385):
    rustle(f,.09,.18,.41)
    note(f,1012,.038,.126,5,-92,.09)
    note(f+.7,1389,.032,.121,6,32,.06)
# Shoulder contact, elastic rebound and air.
rustle(108,.23,.36,.28)
note(110,196,.29,.17,5,-150)
note(113,382,.12,.285,4,-205)
rustle(120,.48,.27,.086,True)
note(125,287,.095,.53,3,762,.05)
for f,v in [(134,72),(143,76),(155,79),(170,83),(187,86),(207,83),(222,79),(234,76)]:
    pluck(f,v,.047,.8)
for i in (144,168,192,216):
    note(i,772,.05,.062,5,-345,.11)
    rustle(i,.11,.097,.48)
rustle(218,.57,.115,.054,True)
note(233,925,.045,.39,.85,-690,.01)
note(250,259,.31,.14,5,-185)
note(250,102,.186,.22,5,-32)
rustle(250,.14,.42,.35)
for hz in (1047,1318,1568): note(261,hz,.042,.93,5,0,.09)
# Ice through the straw. Withhold the next chord for Chintu's double take.
for i in range(12):
    f=350+i*1.59
    rustle(f,.095,.16,.195,True)
    note(f,rng.uniform(370,520),.069,.086,3,336,.14)
note(372,703,.16,.234,4,-504,.42)
for f,v in ((384,59),(392,55),(406,52),(419,48)):
    pluck(f,v,.106,.48)
for v in (48,60,67,76,81):
    pluck(435,v,.076,.51)
for foot in [187,201,215,229,243,257,271]:
    rustle(foot,.13,.13,.25)
peak=max(abs(x) for x in mix)
out=array.array('h',(int(26900*x/peak*min(1,(len(mix)-j)/1300)) for j,x in enumerate(mix)))
with wave.open(str(Path(sys.argv[1])),"wb") as wav:
    wav.setparams((1,2,rate,0,"NONE","NONE"))
    wav.writeframes(out.tobytes())
