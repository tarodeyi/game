"""Original four movement score, sixteen bars each. Render with numpy, scipy, ffmpeg."""
import numpy as np
from scipy.signal import butter,sosfilt
from pathlib import Path
import subprocess as sp
from math import pi
R=44100
sin=np.sin
rand=np.random.default_rng(309)
freq=lambda p:440*2**((p-69)/12)
def filt(x,f,typ='low'):
 return sosfilt(butter(2,f,fs=R,btype=typ,output='sos'),x)
def encode(path,a,k=112):
 sp.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','pipe:','-b:a',str(k)+'k',path],input=a.astype('f').tobytes(),check=True)
def synth(style,bpm):
 unit=60/bpm/4
 size=round(R*unit*256)
 bus=np.zeros((size,2))
 percussion=bus.copy()
 delay=bus.copy()
 duck=np.ones(size)
 def time(sec):return np.arange(round(R*sec))/R
 def put(start,x,vol,pan=0,target=bus):
  i=round(start*unit*R)%size
  n=min(size-i,len(x))
  v=x[:,None]*vol*np.sqrt([1-pan,1+pan])
  target[i:i+n]+=v[:n]
  if n<len(x):target[:len(x)-n]+=v[n:]
 def kick(pos,g=1):
  t=time(.38);f=[53,50,52,47][style]
  x=sin(2*pi*(f*t+3.2*(1-np.exp(-t*41))+0.66*(1-np.exp(-t*430))))
  x=x*np.exp(-t*11)+rand.normal(size=t.size)*.19*np.exp(-t*430)
  put(pos,np.tanh(x*(2.7 if style==3 else 1.6)),.71*g,0,percussion)
  idx=(np.arange(t.size)+round(pos*unit*R))%size
  duck[idx]=np.minimum(duck[idx],1-.68*g*np.exp(-t*12))
 def snare(pos,g=1):
  t=time(.26)
  crack=filt(rand.normal(size=t.size),1500,'high')
  noise=.35*crack*np.exp(-t*16)
  for d in [0,.009,.017]:noise+=.21*crack*np.exp(-np.abs(t-d)*135)
  put(pos,np.tanh(noise+sin(2*pi*(192*t+.78*(1-np.exp(-t*56))))*np.exp(-t*25)),.55*g,0,percussion)
 def hat(pos,g,opened=False):
  t=time(.26 if opened else .09)
  z=filt(rand.normal(size=t.size),7400,'high')
  put(pos,z*np.exp(-t*(19 if opened else 69)),g*.095,rand.uniform(-.45,.45),percussion)
 def note(p,n,length,kind,g,pan=0):
  hold=unit*length
  t=time(hold+.1)
  env=np.minimum(1,t/.006)*np.clip((hold+.08-t)/.09,0,1)**2
  phase=2*pi*freq(n)*t
  if kind=='bass':
   x=np.tanh(1.7*sin(phase)+.52*sin(phase*2)+.27*sin(phase*3)+.16*sin(phase*5))
   env*=np.exp(-t*2.5)
  elif kind=='pluck':
   x=sin(phase+sin(phase*2)*np.exp(-t*12)*1.8)+.2*sin(3*phase)
   env*=np.exp(-t*7)
  elif kind=='chord':
   x=.48*sin(phase)+.32*sin(phase*1.004)+.15*sin(phase*2)
   env*=np.exp(-t*1.8)
  elif kind=='power':
   x=np.tanh((sin(phase)+.74*sin(phase*1.5)+.7*sin(phase*2.005))*3.2)
   x=filt(x,1950);env*=np.exp(-t*4)
  else:
   a=phase+.038*sin(t*37)+.28*(1-np.exp(-t*88))
   if style==0:
    x=filt(np.tanh((sin(a+.5*sin(2*a)*np.exp(-8*t))+.34*sin(2.002*a)+.28*sin(a*1.005))*2.5),3650)
    env*=np.exp(-1.75*t)
   elif style==1:
    x=sum(sin(a*k*detune)/k for k in range(1,8) for detune in [.994,1.006,1])*.32
   elif style==2:
    x=sin(a+sin(a*2)*np.exp(-t*10)*.9)+.29*sin(2.006*a)+.21*sin(3.997*a)
    env*=np.exp(-t*2.7)
   else:
    x=np.tanh(1.65*sin(a+.64*sin(2*a))+sin(.5*a)*.53)
    env*=.7+.3*cosine(t*26)
   put(p,x*env,g*.26,pan,delay)
  put(p,x*env,g,pan)
 cosine=np.cos
 # Recurring syncopated call and answer in D minor.
 calls=[[(0,12,2),(3,12,1),(4,15,2),(7,19,2),(10,17,1),(12,15,3)],
 [(0,10,2),(3,10,1),(4,15,2),(7,17,2),(10,15,1),(12,12,3)],
 [(0,12,2),(3,12,1),(4,15,2),(7,19,2),(10,22,1),(12,19,3)],
 [(0,17,2),(3,15,1),(5,12,2),(8,10,2),(11,12,4)]]
 for bar in range(16):
  pos=bar*16
  base=[38,40,41,36][style]
  root=base+[0,-4,3,-2][bar%4]
  chord=[0,3 if bar%4==0 else 4,7,12]
  fill=bar%4==3
  kicks=[[0,3,6,10,12],[0,4,8,12],[0,6,10],[0,4,8,12]][style]
  if style==2 and bar%2:kicks=[0,3,9,10]
  for k in kicks:kick(pos+k)
  for k in [4,12]:snare(pos+k)
  if style==2:snare(pos+7,.29);snare(pos+14,.22)
  if fill:
   for k in range(13,16):snare(pos+k,.28+(k-13)*.23)
  for k in range(16):
   if k%2==0 or bar%8>3 or style in (2,3):hat(pos+k,[.55,.23,1,.36][k%4],k%4==2 and style!=2)
  if bar%4==0:
   t=time(1.5)
   put(pos,filt(rand.normal(size=len(t)),5000,'high')*np.exp(-t*3.7),.082,0,percussion)
  if fill:
   t=time(unit*12)
   put(pos+4,filt(rand.normal(size=len(t)),3500,'high')*(t/t[-1])**3,.07,-.3)
  for k in range(0,16,2):
   b=[0,0,12,0,0,7,0,12][k//2]
   if style==2 and k%4:continue
   note(pos+k,root+b,3.7 if style==2 else 1.65,'bass',.35 if style!=3 or k%4 else .20)
  if style in (0,3):
   for k in ([0,3,6,8,11,14] if style==0 else [2,6,9,10,14]):
    note(pos+k,root+12,1.3,'power',.148,(-.57 if k%2 else .5))
  for part in [-1,1]:
   for j,v in enumerate(chord[:3]):
    note(pos,root+v+12+part*.05,15,'chord',.079,.64*part)
  for j in range(8):
   k=pos+j*2+(1 if style==2 else .06)
   note(k,root+chord[[0,2,3,1][j%4]]+24,1.75,'pluck',.097 if style in (1,2) else .058,(-1)**j*.63)
  phrase=calls[bar%4]
  if bar in (7,15):phrase=[(0,22,2),(3,19,2),(6,17,1),(8,15,2),(10,17,1),(12,12,3)]
  if 8<=bar<12:
   phrase=[(0,12,3),(6,7,1),(9,10,2),(12,7,2)] if bar%2==0 else [(2,10,2),(5,12,2),(8,15,3),(13,17,2)]
  for k,v,h in phrase:
   note(pos+k,base+12+v,h*.89,'lead',.232 if style!=1 else .17)
   if bar>=12:note(pos+k,base+v,h*.9,'lead',.105,-.3)
 for i in range(1,4):
  bus+=np.roll(delay,round(3*unit*R*i),axis=0)[:,::(-1 if i%2 else 1)]*.61**(i-1)
 mix=bus*duck[:,None]+percussion
 mix=np.tanh(filt(mix.T,33,'high').T*1.24)*.9
 print(style,round(len(mix)/R,2),'s',flush=True)
 return mix
if __name__=='__main__':
 demo=[]
 for style,bpm in enumerate([144,150,172,156]):
  music=synth(style,bpm)
  encode(str(Path(__file__).resolve().parents[1] / 'src' / f'{style}.mp3'),music)
  preview=music[:len(music)//2].copy()
  preview[-R//3:]*=np.linspace(1,0,R//3)[:,None]
  demo.append(preview)
 encode(str(Path(__file__).resolve().parents[1] / 'preview.mp3'),np.concatenate(demo),192)
