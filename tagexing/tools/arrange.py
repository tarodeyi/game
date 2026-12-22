from pathlib import Path
s=Path('songs.py').read_text(encoding="utf-8")
s=s[:s.index('scores=')]+"""scores=[
('雪落空庭',88,60,[0,2,3,7,8,10,12,14,15,19],
'6...53.2 3..20... 1.23..21 0.....-3 5.6..856 3...2.10 2..31..2 0.....-1',
'8...7.56 5.32..03 6.5.3.21 3.....23 6..586.5 3.2..103 1.2.31.. 0.....-3',[0,8,10,0,8,5,7,0]),
('灯市游龙',124,65,[0,2,4,7,9,12,14,16,19,21],
'3-235.53 4.54-320 1-123.21 0.02-323 4-345.67 5.33-201 2.10-121 0..-0123',
'7-678.75 6.56-432 3-235.34 5..-3456 7-567.85 4.34-201 2-312.01 0...-123',[0,9,5,7,9,0,7,0]),
('潮生夜渡',108,57,[0,2,3,5,7,10,12,14,15,19],
'0..24-54 2.10-124 3..56-43 1..2-043 2..46-78 7.64-523 4..21.02 0....-24',
'6..78-76 5.42-345 4..25-36 4..3-124 8.76-457 6..42.10 3.42-121 0....-24',[0,8,5,10,0,8,10,0]),
('踏火行军',148,62,[0,1,3,5,7,8,10,12,13,15],
'0-004-43 2.32-010 3-336-65 4..32.14 7-774-32 3.431.01 2-214-31 0...-014',
'7.987.47 6-665-42 3.674.23 4-443-14 7.87-654 3.43-210 1-213-41 0...0014',[0,1,10,0,8,5,1,0]),
('星河御风',132,59,[0,2,4,6,7,9,11,12,14,16],
'4.579..8 7.45-242 3.457..5 4..20.24 5.789..7 8.75-424 2..413.1 0...-245',
'9.87-457 8..76.54 7.54-234 5..42.10 4.579..8 7.45-320 1..24.21 0....245',[0,9,2,7,9,4,7,0])]
for song in scores:
 for phrase in song[4:6]:
  assert all(len(part)==8 for part in phrase.split()),phrase
"""+s[s.index('def noise'):]
s=s.replace("elif kind=='pad':","""elif kind=='glass':
  v=(np.sin(w)+.34*np.sin(2*w+.8*np.sin(3*w)*np.exp(-6*t))+.13*np.sin(4.008*w))*np.exp(-3.3*t)
 elif kind=='pluck':
  v=(np.sin(w+1.52*np.sin(2*w)*np.exp(-8*t))+.24*np.sin(w*2.01))*np.exp(-4*t)
 elif kind=='horn':
  v=np.tanh(1.8*np.sin(w)+.57*np.sin(w*2)+.26*np.sin(w*3))*np.exp(-1.75*t)*np.minimum(1,t*25)
 elif kind=='pad':""")
s=s.replace("['dizi','pipa','bow']","['glass','reed','pluck','horn','dizi']").replace("['bell','dizi','reed']","['bow','pipa','dizi','bow','glass']")
s=s.replace('pos=at+j*.5','pos=at+j*.5+(.065 if idx==1 and j%2 else 0)')
s=s.replace('if idx==1 and length>1:',"""if idx==0:play('bell',pos,n+12,1.2,.095,-.38)
   if idx==3:play('pipa',pos,n-12,.5,.35,.32)
   if idx==4 and j%2==0:play('glass',pos+.25,n+12,.43,.108,.4)
   if idx==1 and length>1:""")
i=s.index("   play('kick' if");j=s.index('  if b in [1,9',i)
s=s[:i]+"""   soft=.6 if thin else 1
   if idx==0:
    play('drum',p,vol=.32 if j%2==0 else .17,wet=False)
    play('qin',p,root+[0,7,12,7][j],1.56,.23,-.44)
    if j%2:play('glass',p+.5,root+19,.79,.13,.53)
   if idx==1:
    play('drum',p,vol=.44,wet=False)
    if j%2:play('clap',p,d=.23,vol=.28,wet=False)
    play('bass',p,root-24+7*(j==2),beat*.72,.27,wet=False)
    play('pipa',p+.565,root+[12,7,19,12][j],.48,.3,-.37)
   if idx==2:
    play('kick' if j%2==0 else 'clap',p,vol=.47 if j%2==0 else .26,wet=False)
    if j==2:play('kick',p+.5,vol=.27,wet=False)
    play('bass',p+(.5 if j==1 else 0),root-12 if j==3 else root-24,beat,.28,wet=False)
    play('hat',p+.5,d=.14,vol=.14,wet=False)
    play('qin',p,root+[0,7,12,19][j],1.1,.21,.52)
   if idx==3:
    play('drum',p,vol=.5,wet=False)
    play('kick',p,vol=.46*soft,wet=False)
    if j==2:play('clap',p,vol=.4,wet=False)
    if not thin:play('drum',p+.5,vol=.27,pan=.48,wet=False)
    play('horn',p,root-12,.28,.19,-.41)
   if idx==4:
    play('kick',p,vol=.56*soft,wet=False)
    play('bass',p+.5,root-24,.22,.34,wet=False)
    if j%2:play('clap',p,vol=.27,wet=False)
    play('hat',p+.5,d=.18,vol=.16,wet=False)
    for h in range(4):play('pluck',p+h/4,root+[0,7,12,19][h],.35,.145,(h-1.5)*.42)
   if idx and b%4==0 and j==3:
    for h in [1,2,3]:play('drum',p+h*.25,vol=.13+.05*h,wet=False)
"""+s[j:]
s=s.replace("if b in [1,9,17,21]","if idx and b in [1,9,17,21]").replace("out=np.tanh(out*.99)*.91","out=np.tanh(out*.245/np.sqrt(np.mean(out**2)))*.91").replace("'96k',f'{idx}.mp3'","'112k',f'{idx+3}.mp3'")
exec(s)
