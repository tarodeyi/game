"""Breath, air-column and membrane model for the arranged flute voices."""
import numpy as np
from scipy.signal import butter,sosfilt
from functools import lru_cache
sr=32000
pi=np.pi
# Main register, contrasting voice, reprise call and answering phrase.
voices=[
 ('qu','xiao','5.675.32','1.235...'),
 ('bang','qu','4-647.54','24210...'),
 ('xiao','bang','7.479.87','64640...'),
 ('xiao','qu','6...53.2','3.210...'),
 ('bang','qu','3-235753','4.321.0.'),
 ('xiao','xiao','0..24.54','2..10...'),
 ('bang','xiao','0-047474','3-421.0.'),
 ('qu','bang','4.579.87','54240...')]
@lru_cache(None)
def wind(kind,midi,seconds,figure):
 rng=np.random.default_rng(midi*199+figure)
 f=440*2**((midi-69)/12)
 t=np.arange(round(sr*seconds))/sr
 xiao=kind=='xiao'
 bright=kind=='bang'
 def ease(x):
  y=np.clip(x,0,1)
  return y*y*(3-2*y)
 end=seconds-t
 # Fingering transitions, short tongued notes and delayed vibrato.
 env=ease(t/(.049 if xiao else .019))*ease(end/min(.13 if xiao else .068,seconds*.35))
 wob=ease((t-.067)/.24)*np.sin(2*pi*t*(4.85+figure*.17)+.3*np.sin(t*12))
 cents=-(92 if xiao else 41)*np.exp(-t/(.034 if xiao else .013))+wob*(14 if xiao else 10)
 cents-=42*ease((.066-end)/.066)
 if figure==1:cents+=190*(1-ease((t-.031)/.016))
 if figure==2:cents-=195*(1-ease((t-.023)/.023))
 if figure==3 and seconds>.37:cents+=185*ease((t-.135)/.014)*(1-ease((t-.177)/.013))
 flutter=np.interp(t,np.arange(0,seconds+.04,.016),rng.normal(0,2,len(np.arange(0,seconds+.04,.016))))
 phase=2*pi/sr*np.cumsum(f*2**((cents+flutter)/1200))
 coeff=[1,.29,.135,.052,.032,.016] if xiao else [1,.48,.32,.15,.102,.068,.034] if bright else [1,.39,.19,.093,.054,.032]
 jet=rng.normal(size=len(t))
 air=sosfilt(butter(2,[950 if xiao else 2100,6500],fs=sr,btype='band',output='sos'),jet)
 v=sum(a*env**(.34*k)*np.sin(k*phase+.29*k+.007*k*air) for k,a in enumerate(coeff,1))
 if not xiao:v+=.046*np.tanh(3.5*np.sin(phase*2+.63*np.sin(phase)))*np.sin(phase*3)
 v=v*(.96+.047*wob+.12*np.exp(-t*17))*(1-.1*t/seconds)
 v+=air*((.09 if xiao else .045)+.19*np.exp(-t*42))
 return env*v
def arrange(band,play,beat,key,scale,name,idx,b,line,j,pos,n,length,lead):
 song=idx+3 if name not in ['云上来信','桃花快马','破阵长风'] else idx
 front,second,call,answer=voices[song]
 kind=second if 9<=b<=16 else front
 # Let the original pluck or bowed line step forward every fourth bar.
 gap=b in (4,8,12,16,20) and j<4
 play(lead,pos,n,beat*length*.52+.055,(.25 if gap else .092)*(1.75 if lead=='pipa' else 1),-.24)
 if gap:return
 def add(at,pitch,ln,orn,amp,side):
  dur=beat*ln
  s=wind(kind,pitch,round(dur+.018,4),orn)
  start=round(at*beat*sr)
  band[start:start+len(s)]+=s[:,None]*amp*np.sqrt([1-side,1+side])
 if b in (17,18,21,22):
  if j!=0:return
  phrase=call if b in (17,21) else answer
  for z,num in enumerate(phrase):
   if num.isdigit():
    run=1+len(phrase[z+1:])-len(phrase[z+1:].lstrip('.'))
    add(4*b+z*.5,key+scale[int(num)]+(12 if song in (1,6) else 0),.49*run,2 if z==0 else 0,.31,.11)
  return
 ornament=(b+song)%4 if length>=2 or j==0 else 0
 octave=12 if kind!="xiao" and song in (1,2,3,5,6) else 0
 if kind=='xiao' and key<60:octave=0
 add(pos,n+octave,length*(.5 if kind=='xiao' else .463),ornament,(.32 if kind=='xiao' else .266)*(1.08 if j==0 else .95),.095 if kind!='xiao' else -.105)
