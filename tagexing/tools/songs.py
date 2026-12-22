from bamboo import arrange
import numpy as np,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io.wavfile import write
from functools import lru_cache
rng=np.random.default_rng(139)
sr=32000
tau=np.pi*2
# Each character is an eighth note, "." continues the preceding note, "-" rests.
scores=[
('云上来信',100,62,[0,2,4,7,9,12,14,16,19,21],
'2.345.32 1...-012 3.42.10. 2...-12. 2.345.67 5..4321. 0.2.1.01 0....-01',
'5.756.42 3..2345. 7.856.54 5...-345 7.6.5.32 4..3210. 1.3.2.01 0....-23',
[0,9,7,7,0,9,5,0]),
('桃花快马',116,60,[0,2,3,5,7,10,12,14,15,19],
'4.46-754 2.2.104. 3.35-643 1..0123. 4.46-754 8.756.45 3.231.21 0...-024',
'8.87-646 5.545.34 7.75-424 3.321.01 6.46-754 8..7542. 3.2.1.21 0...0245',
[0,8,10,7,0,8,10,0]),
('破阵长风',136,64,[0,2,3,5,7,8,10,12,14,15],
'0.047.64 7.8.974. 6.636.43 2..3202. 0.047.64 7.8.9.87 6.436.42 0...-024',
'9..87.47 8.678.64 6..43.13 4.234.67 9.87-464 7.8.9.87 6.432.12 0...0246',
[0,8,10,7,0,8,10,0])]
def noise(t,hz):
 return sosfilt(butter(2,hz,fs=sr,btype='high',output='sos'),rng.normal(size=len(t)))
@lru_cache(None)
def sample(kind,m,d):
 t=np.arange(round(sr*d))/sr
 f=440*2**((m-69)/12)
 w=tau*f*t
 if kind in ('qin','pipa','bell'):
  sharp=kind=='pipa'
  v=sum(np.sin(w*k*(1+.000095*k*k)+.22*k*(1-np.exp(-42*t)))*np.exp(-t*(2.1+k*(.8 if sharp else .44)))*np.sin(k*(.43 if sharp else .82))/k**.95 for k in range(1,min(15,int(14500/f))))
  v+=.056*noise(t,2700)*np.exp(-90*t)
  if kind=='bell':v+=.18*np.sin(2.98*w)*np.exp(-3*t)
 elif kind in ['dizi','reed','bow']:
  p=w+tau*f*(.0026*(np.exp(-44*t)-1)+.00013*np.sin(tau*5.7*t)*np.minimum(1,t*4))
  v=sum(a*np.sin(k*p) for k,a in enumerate({'dizi':[0,1,.25,.13,.04,.035],'reed':[0,.84,.51,.24,.19,.13,.05],'bow':[0,.9,.42,.26,.16,.09,.08,.04]}[kind]))
  v=(v+.035*noise(t,1600))*(1-np.exp(-t*62))*np.exp(-.65*t)*(1+.032*np.sin(34*t))*np.clip((d-t)/.09,0,1)
 elif kind=='pad':
  v=sum(np.sin(w*k) for k in [.996,1.004,2.003])/2*np.clip(t/.24,0,1)*np.clip((d-t)/.43,0,1)
 elif kind=='bass':
  v=np.tanh(1.55*np.sin(w)+.38*np.sin(2*w)+.16*np.sin(3*w))*np.exp(-2*t)
 elif kind=='kick':
  v=np.sin(tau*(52*t+2.8*(1-np.exp(-56*t))))*np.exp(-9*t)+.17*noise(t,1200)*np.exp(-110*t)
 elif kind=='drum':
  v=(np.sin(tau*(106*t+.58*(1-np.exp(-65*t))))+.32*np.sin(tau*167*t))*np.exp(-11*t)+.31*noise(t,750)*np.exp(-27*t)
 elif kind=='clap':
  v=.54*noise(t,1200)*np.exp(-19*t)+.49*np.sin(tau*196*t)*np.exp(-21*t)
 else:v=noise(t,7100)*np.exp(-t*(10 if kind=='crash' else 47))
 return v*np.minimum(1,t*700)*np.minimum(1,(d-t)*100)
for idx,(name,bpm,key,scale,A,B,basses) in enumerate(scores):
 beat=60/bpm
 size=round(96*beat*sr)
 band=np.zeros((size,2));dry=band.copy()
 def play(k,at,m=0,d=.5,vol=.2,pan=0,wet=True):
  a=round(at*beat*sr)
  if a>=size:return
  x=sample(k,m,round(d,4))[:size-a]
  (band if wet else dry)[a:a+len(x)]+=x[:,None]*np.sqrt([1-pan,1+pan])*vol
 for b in range(24):
  at=4*b
  if b==0:
   for j in range(4):
    play('drum',j,vol=.49 if j==0 else .31,wet=False)
    play('qin',j,key+[0,7,12,14][j],1.5,.25)
   continue
  k=(b-1)%8
  bass=basses[k] if b<23 else 0
  if bass>=7:bass-=12
  root=key+bass
  if b==23:
   for j,n in enumerate([0,7,12,19,24]):play('qin',at+.04*j,key-12+n,2.2,.36)
   play('kick',at,vol=.56,wet=False);play('crash',at,d=.9,vol=.18);continue
  high=b>=17
  thin=b in [9,10,15,16]
  if b==22:k=6
  line=(B if 9<=b<=16 or 21<=b<=22 else A).split()[k]
  assert len(line)==8
  for j,c in enumerate(line):
   if not c.isdigit():continue
   n=key+scale[int(c)]
   length=1+len(line[j+1:])-len(line[j+1:].lstrip('.'))
   pos=at+j*.5
   lead=['dizi','pipa','bow'][idx] if not 9<=b<=16 else ['bell','dizi','reed'][idx]
   arrange(band,play,beat,key,scale,name,idx,b,line,j,pos,n,length,lead)
   if high or j==0:play('qin',pos,n-12,1,.26,-.27)
   if idx==1 and length>1:
    for h in range(1,3):play('pipa',pos+.12*h,n,.37,.16,.31)
  for j in range(4):
   p=at+j
   if b==22 and j>=3:continue
   play('kick' if j%2==0 or idx==2 else 'drum',p,vol=(.55 if j%2==0 else .38)*(.55 if thin else 1),wet=False)
   if j%2 and not thin:play('clap',p,d=.26,vol=.31,wet=False)
   if not thin:
    play('hat',p+.5,d=.14,vol=.13,pan=.26,wet=False)
    play('bass',p,root-24+(7 if j==2 and idx==1 else 0),beat*.87,.25,wet=False)
    if idx==2:play('bass',p+.5,root-12,beat*.37,.16,wet=False)
   if j%2==0 or not thin:
    play('qin',p,root+[0,7,12,7][j],1.13,.23,-.4)
    play('pipa',p+.5,root+[7,12,19,12][j],.71,.18,.43)
   if b%4==0 and j==3:
    for h in [1,2,3]:play('drum',p+h*.25,vol=.14+.05*h,wet=False)
  if b in [1,9,17,21]:play('crash',at,d=.96,vol=.21)
  if high or b>4:
   for h,n in enumerate([0,7,12]):play('pad',at,root+n,4*beat+.22,.106,(h-1)*.48)
  if b in [8,16,20]:
   for j,n in enumerate(scale[:8]):play('bell',at+3+j/8,key+n,.86,.14,j*.15-.5)
 for ch in range(2):
  t=np.arange(sr*2)/sr
  ir=rng.normal(size=len(t))*np.exp(-4*t)*(t>.032)
  band[:,ch]+=fftconvolve(band[:,ch],ir)[:size]*.20/np.linalg.norm(ir)
  delay=round(sr*beat*.75)
  band[delay:,ch]+=band[:-delay,1-ch]*.11
 out=dry+band;out*=.244/np.sqrt(np.mean(out**2))
 out=np.tanh(out*.99)*.91
 out[-sr//2:]*=np.linspace(1,0,sr//2)[:,None]
 print(name,len(out)/sr,np.mean(out**2)**.5)
 write('demo.wav',sr,(out*32767).astype('int16'))
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i','demo.wav','-b:a','96k',f'{idx}.mp3'],check=True)
