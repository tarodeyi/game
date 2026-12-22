import numpy as np
from scipy.signal import chirp,butter,sosfilt
from scipy.io.wavfile import write
from pathlib import Path
import subprocess, json,base64
rng=np.random.default_rng(391)
sr=24000
bank={};preview=[]
for a,d,pan in zip('LRFHJGEC',[.15,.16,.12,.235,.205,.215,.16,.31],[-.54,.54,0,.12,0,0,-.4,0]):
 t=np.arange(round(sr*d))/sr
 u=t/d
 def glide(f,g):return chirp(t,f,d,g,'logarithmic')
 def ping(h):return np.sin(np.pi*2*t*h)
 def air(lo,hi):return sosfilt(butter(2,[lo,hi],fs=sr,btype='band',output='sos'),rng.normal(size=len(t)))
 def puff(c,w):return np.exp(-((u-c)/w)**2)
 if a=='L':x=air(650,3400)*puff(.26,.25)+.27*glide(1050,230)*puff(.29,.28)
 if a=='R':x=air(1400,4900)*puff(.32,.24)+.25*glide(640,1860)*puff(.39,.27)
 if a=='F':x=(glide(2600,1250)+.8*air(2400,6000))*np.exp(-6*u)+.45*glide(470,140)*np.exp(-9*u)
 if a=='H':x=(air(230,1600)+.23*glide(400,93))*(puff(.19,.14)+.84*puff(.57,.22))
 if a=='J':x=glide(452,1356)*puff(.415,.254)+air(900,4100)*puff(.21,.19)
 if a=='G':x=(ping(1260)+.64*ping(1910)+.31*ping(3350))*np.exp(-4*u)+air(800,7500)*np.exp(-18*u)
 if a=='E':x=air(950,6200)*(puff(.18,.12)+.67*puff(.53,.18))
 if a=='C':x=glide(247,58)*np.exp(-4*u)+air(320,2800)*puff(.27,.25)+.23*glide(1470,680)*puff(.32,.28)
 x*=np.minimum(1,t*900)*np.minimum(1,(d-t)*62)
 x=np.tanh(.225*x/np.sqrt(np.mean(x*x)))
 bank[a]=base64.b64encode((x*30000).astype('<i2')).decode()
 preview.append(np.pad(x[:,None]*np.sqrt([1-pan,1+pan])*.65,((0,int(.57*sr)-len(x)),(0,0))))
Path('bank.json').write_text(json.dumps(bank))
write('eight.wav',sr,(np.concatenate(preview)*32767).astype('int16'))
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','eight.wav','-b:a','96k','../八招试听.mp3'],check=True)
