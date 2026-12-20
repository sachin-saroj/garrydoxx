import numpy as np,wave
r=48000
rng=np.random.default_rng(3)
y=np.zeros(round(13.6*r))
def sound(t,d,hz,v,dec=3,attack=.01,drift=0):
 x=np.arange(round(d*r))/r
 env=np.minimum(1,x/attack)*np.exp(-dec*x/d)*np.minimum(1,(d-x)/.045)
 if hz>0:
  z=np.sin(2*np.pi*(hz*x+drift*x*x/2))
 else:
  z=np.interp(x,np.linspace(0,d,int(-hz*d)+1),rng.normal(size=int(-hz*d)+1))
 start=round(t*r)
 y[start:start+len(x)]+=v*z*env
sound(0,13.6,-550,.012,0,.2)
sound(0,13.6,-5100,.003,0,.3)
for n in range(29):
 for a in (0,.084):sound(.1+n*.46+a,.135,183,.023,5,.005,-350)
for t in [.015,.52,.97,1.38,1.82,2.37,2.72,3.02,4.02,4.34,8.45,8.76,9.11,9.38,9.62,9.86,10.10,10.34,10.58,10.83,11.1,11.47,12.77,13.03]:
 sound(t,.128,154,.16,5,.003,-660)
 sound(t,.093,-2900,.056,4,.002)
for t,d in [(1.67,.88),(7.29,.61)]:
 for f in (481,605,719):sound(t,d,f,.052,1,.086,-26)
for t in [4.46,5.01,5.21,5.37,5.7,6.4,6.79,7.42,8.17,11.7,12.14,12.23]:
 sound(t,.235,-6550,.039,3,.048)
for t in [4.49,5.89,12.3]:
 for f in [321,827,1242]:sound(t,.18,f,.074,6,.002)
for t,f in [(12.41,784),(12.58,1175)]:
 sound(t,.91,f,.093,4)
 sound(t,.69,f*2.01,.028,6)
with wave.open('sound.wav','wb') as w:
 w.setparams((1,2,r,0,'NONE','NONE'))
 w.writeframes(np.int16(y/np.max(abs(y))*25000).tobytes())
