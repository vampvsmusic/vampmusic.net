#!/usr/bin/env python3
"""Art for the photo jobs (shoot.js): python3 tools/shoot.py
A phone sees the middle 195 of 640, so what matters is between x 222 and 418. People stand on y 352.
Makes art/sho-hall.png (hallway, the doorway is a hole), sho-door.png, sho-room.png, sho-mice.png (Grat on top, Toosie under: stand, talk, reach, caught, run, run), sho-cam.png (back of the camera, the screen is a hole), sho-camf.png (front), sho-bits.png (mic on a stand, sandwich)"""
import os,sys,random,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import session as S
from session import C,mix,light,dark,np,Image,ImageDraw,xx,yy
W,H=640,440
G={'S':"111100111001111",'T':"111010010010010",'U':"101101101101111",'D':"110101101101110",'I':"111010010010111",'O':"111101101101111",'A':"010101111101101",'V':"101101101101010",'M':"101111111101101",'P':"111101111100100"}
def text(d,s,x,y,c,k=2):
    for ch in s:
        if ch in G: [d.rectangle((x+(i%3)*k,y+(i//3)*k,x+(i%3)*k+k-1,y+(i//3)*k+k-1),fill=C(c)) for i,b in enumerate(G[ch]) if b=='1']
        x+=4*k
def tools(im):
    d=ImageDraw.Draw(im); return d,(lambda c,*q:d.rectangle(q,fill=C(c))),(lambda c,*q:d.ellipse(q,fill=C(c))),(lambda c,*q:d.polygon(q,fill=C(c))),(lambda c,w,*q:d.line(q,fill=C(c),width=w,joint='curve'))

# ------------------------------------------------------------ the live room, from inside it, lights on
def room():
    r=random.Random(7); im=Image.new('RGBA',(W,H),C('a48c7c')); d,B,E,P,L=tools(im); fl=276
    [B('9c8474',x,0,x,fl) for x in range(0,W,3) if r.random()<.5]
    B('3c3a44',0,0,W,34); B('55525e',0,34,W,35); B('1c1a22',0,36,W,39)
    for x in range(20,W,120): B('2c2a34',x,8,x+84,26); B('4a4854',x,8,x+84,9)
    for x in(140,320,500): E('1a181e',x-15,10,x+15,24); E('fff0d0',x-11,12,x+11,22); E('ffffff',x-6,14,x+6,20)
    def panel(x0,x1,y0,y1):
        B('2a1a18',x0-2,y0-2,x1+3,y1+4); B('c99a62',x0,y0,x1,y1); B('f0cc98',x0,y0,x1,y0+1); B('8a6238',x0,y1-1,x1,y1); B('1f6a70',x0+5,y0+5,x1-5,y1-5); B('154a52',x0+5,y0+5,x1-5,y0+8); B('154a52',x0+5,y0+5,x0+7,y1-5)
        for y in range(y0+10,y1-5,3): [B('2f838a',x,y,x+1,y) for x in range(x0+9+(y//3)%2*3,x1-6,6)]
    for a in(-12,56,526,594): panel(a,a+58,60,238)
    panel(228,412,58,206)
    # wooden blocks at different depths, either side of the middle
    for X in(130,432):
        B('2a1a18',X-3,57,X+79,241)
        for j in range(18):
            for i in range(7): q=r.random(); c=mix('6a3e2a','c48a54',q); x,y=X+i*11,60+j*10; B(c,x,y,x+9,y+8); B(mix(c,'fff0d0',.35),x,y,x+9,y); B(mix(c,'0d0714',.45),x,y+7,x+9,y+8); B(mix(c,'0d0714',.25),x+9,y,x+9,y+8)
    B('5c4c48',0,fl-14,W,fl); B('c8b0a0',0,fl-14,W,fl-13)
    # floor, boards coming towards you
    n=26
    for i in range(-n,n):
        x0,x1=320+i*20,320+(i+1)*20; X0,X1=320+i*46,320+(i+1)*46; c=('b08c6c','a6825f','b89474')[(i*7)%3]; P(c,(x0,fl),(x1,fl),(X1,H),(X0,H)); L('7c5c46',1,(x0,fl),(X0,H))
        for k in range(3): q=r.random(); y=fl+(H-fl)*q; a=x0+(X0-x0)*q; b=x1+(X1-x1)*q; L('7c5c46',1,(a,y),(b,y))
    # rug
    E('2a0c1c',206,318,434,392); E('7a1730',209,320,431,389); E('b02a44',222,325,418,384); E('8a1a34',240,332,400,377); E('a8243c',262,340,378,370)
    for i in range(34): a=i/34*math.tau; X=320+math.cos(a)*103; Y=354.5+math.sin(a)*32; B('f0c060',int(X)-1,int(Y),int(X)+1,int(Y)+1)
    # sofa on the left, kit on the right
    B('0a070c',40,214,206,306); B('26222c',43,217,203,252); B('3a3444',43,217,203,219); B('1c1822',43,254,203,296); B('3a3444',43,254,121,256); B('3a3444',125,254,203,256); B('0a070c',122,254,124,296); B('0a070c',34,238,48,306); B('2a2632',36,240,46,300); B('0a070c',198,238,212,306); B('2a2632',200,240,210,300); B('0a070c',46,306,52,312); B('0a070c',196,306,202,312)
    for x,y in((58,228),(162,226)): Q=[(x,y),(x+30,y-6),(x+36,y+24),(x+6,y+30)]; P('8a5a10',*Q); P('f0b02a',*[(a+2,b-1) for a,b in Q]); L('ffe08a',1,(x+2,y-1),(x+32,y-7))
    B('5a1226',96,214,134,280); [B('8a2040',x,214,x+1,280) for x in range(98,134,6)]; [B('f0c060',x,280,x,284) for x in range(97,134,4)]
    def drum(x,y,w,h):
        B('1a0e10',x-w-2,y,x+w+2,y+h+2); B('c08a50',x-w,y,x+w,y+h); B('e8b878',x-w+2,y,x-w+5,y+h); B('8a5a30',x+w-5,y,x+w,y+h); E('1a0e10',x-w-2,y-7,x+w+2,y+7); E('f4ece4',x-w,y-5,x+w,y+5); E('8a5a30',x-w,y+h-4,x+w,y+h+5); B('d8d0dc',x-w,y+6,x+w,y+7); [B('f4f0f8',q,y+9,q+1,y+h-5) for q in range(int(x-w+6),int(x+w-3),10)]
    for x,y0 in((462,146),(596,138),(528,190)): L('b8b0bc',2,(x,310),(x,y0)); L('8a8294',2,(x-12,312),(x,296),(x+12,312))
    E('1a0e10',478,214,582,318); E('c08a50',482,218,578,314); E('f4ece4',489,225,571,307); E('e6dcd6',496,232,564,300); text(d,'VAMP',514,260,'8a1a34',2) ; drum(500,186,22,26); drum(566,186,22,26); drum(452,250,24,44); drum(612,244,20,56)
    for x,y,w in((462,146,32),(596,138,34)): E('5a3a14',x-w,y-4,x+w,y+5); E('e8b84a',x-w,y-5,x+w,y+2); E('fff0b0',x-6,y-4,x+5,y-1)
    # lights: warm and soft, more steps so it's smooth
    im=dark(im,np.clip((np.hypot((xx-320)/1.35,(yy-230))-150)/260,0,1)*.6,16)
    for cx in(140,320,500): im=light(im,(1-np.abs(xx-cx)/(14+np.maximum(0,yy-24)*.5))*(yy>24)*np.clip(1-(yy-24)/380,0,1)*.6,'5a4022',16)
    im=light(im,(1-np.hypot((xx-320)/1.5,(yy-352)*1.5)/130)*.5,'5a3a1a',14); im=light(im,np.clip(1-np.hypot(xx-20,(yy-250)*.8)/190,0,1)*.45,'50104a',12); im=light(im,np.clip(1-np.hypot(xx-620,(yy-250)*.8)/190,0,1)*.45,'50104a',12)
    return im
# ------------------------------------------------------------ the hallway and the door
DX0,DY0,DX1,DY1=262,120,378,352
def hall():
    r=random.Random(3); im=Image.new('RGBA',(W,H),C('3a2036')); d,B,E,P,L=tools(im)
    for y in range(0,352,12):
        for x in range(-(y//12%2)*14,W,28): c=mix('43264a','321a34',r.random()); B(c,x,y,x+26,y+10); B(mix(c,'ffffff',.08),x,y,x+26,y)
    B('1a0e1a',0,340,W,352); B('6a3a4a',0,340,W,341)
    for i in range(-16,16): c=('4a1428','541830')[i%2]; P(c,(320+i*26,352),(320+(i+1)*26,352),(320+(i+1)*60,H),(320+i*60,H))
    B('0d0812',DX0-14,DY0-14,DX1+14,352); B('8a5a34',DX0-11,DY0-11,DX1+11,352); B('c89058',DX0-11,DY0-11,DX1+11,DY0-9); B('5a3820',DX0-3,DY0-3,DX1+3,352)
    B('0d0812',284,72,356,96); B('f2ead8',286,74,354,94); text(d,'STUDIO A',290,79,'8a1024',2)
    for x,y,g in((236,150,'e8b84a'),(236,226,'c8c2cc'),(404,150,'c8c2cc'),(404,226,'e8b84a'),(150,150,'e8b84a'),(150,226,'c8c2cc'),(490,150,'e8b84a'),(490,226,'e8b84a'),(70,186,'c8c2cc'),(566,186,'c8c2cc')):          # records on the wall
        x-=22 if x<320 else 0; B('0d0812',x-2,y-2,x+34,y+52); B('5a3a24',x,y,x+32,y+50); B('17131d',x+3,y+3,x+29,y+47); E(mix(g,'000000',.4),x+5,y+6,x+27,y+28); E(g,x+6,y+6,x+26,y+26); E(mix(g,'000000',.25),x+10,y+10,x+22,y+22); E(g,x+11,y+11,x+21,y+21); E('8a1024',x+14,y+14,x+18,y+18); B('d8d0c0',x+8,y+34,x+24,y+42); B('8a8076',x+10,y+37,x+22,y+37)
    im=dark(im,np.clip((np.hypot((xx-320)/1.1,yy-210)-90)/250,0,1)*.7,14); im=light(im,(1-np.hypot((xx-320)/1.3,yy-120)/190)*.6,'5a2c18',12)
    a=np.array(im); a[DY0:DY1,DX0:DX1+1]=0; return Image.fromarray(a)
def door():
    w,h=DX1-DX0+1,DY1-DY0; im=Image.new('RGBA',(w,h),C('6a2a2e')); d,B,E,P,L=tools(im); r=random.Random(5)
    for x in range(0,w,2): B(mix('742e32','5a2226',r.random()),x,0,x+1,h)
    B('a04a48',0,0,1,h); B('3a1218',w-2,0,w,h); B('3a1218',0,0,w,1)
    B('1a0a10',34,30,82,96); B('c8a050',36,32,80,94); B('0d0812',39,35,77,91); B('d88a4a',41,37,75,89); B('ffc890',41,37,75,46); P('ffe8c8',(48,37),(56,37),(44,89),(41,89),(41,80)); [B('c8a050',x,190,x+1,191) for x in(6,108)]
    B('2a1014',12,150,104,210); B('7c3438',14,152,102,208); B('1a0a10',94,112,110,134); B('e8c060',96,114,108,132); B('fff0b0',96,114,108,115); L('e8c060',4,(102,122),(84,122)); L('fff0b0',1,(102,121),(84,121))
    return im
# ------------------------------------------------------------ the two mice
MW,MH=92,100
def mouse(who,kind):
    im=Image.new('RGBA',(MW,MH)); d,B,E,P,L=tools(im); K='0d0812'; g=who=='grat'
    F=('5c5a72','8a88a4','b8b6d0','e0deF0'.lower()) if g else ('6a3e2a','a8683e','d09258','f4c890'); J=('0f4a3a','1c7a5a','34b07e') if g else ('6a1020','c0202e','f05058'); pk='f09aa8'
    cx=46; hy=36 if g else 44; bw=13 if g else 19; by0=hy+14; by1=84; run=kind in('run1','run2'); reach=kind=='reach'; shock=kind=='caught'; lean=6 if run else 0
    t=[(cx-bw+4,80),(cx-bw-10,86),(cx-bw-18,76),(cx-bw-15,64)]; L(K,5,*t); L(pk,3,*t)                                                    # tail
    for s in(-1,1):                                                                                                                       # legs
        x=cx+s*(6 if g else 9); fx=x; fy=94
        if run: q=(1 if kind=='run1' else -1)*s; fx=x+q*11; fy=94-(6 if q<0 else 0)
        L(K,10,(x,by1-4),(fx,fy-3)); L('23263f' if g else '2a2a34',7,(x,by1-4),(fx,fy-3)); E(K,fx-7,fy-6,fx+10,fy+3); E('f4f0f8' if g else 'ffb52e',fx-6,fy-5,fx+9,fy+1); B('d4142a' if g else 'f4f0f8',fx-4,fy,fx+8,fy+1)
    P(K,(cx-bw-1,by1),(cx-bw+1+lean,by0-1),(cx+bw-1+lean,by0-1),(cx+bw+1,by1)); P(J[1],(cx-bw+1,by1-1),(cx-bw+3+lean,by0),(cx+bw-3+lean,by0),(cx+bw-1,by1-1)); P(J[0],(cx+bw-6,by1-1),(cx+bw-7+lean,by0),(cx+bw-3+lean,by0),(cx+bw-1,by1-1)); L(J[2],1,(cx-bw+2,by1-3),(cx-bw+4+lean,by0+1)); B(J[0],cx-bw+1,by1-3,cx+bw-1,by1-1)
    if g: E(K,cx-5,by1-16,cx+5,by1-7); E(J[2],cx-4,by1-15,cx+4,by1-8)                                                                      # hoodie pocket
    else: [L(J[0],1,(cx-bw+2,y),(cx+bw-3,y)) for y in range(by0+9,by1-4,8)]; L(K,3,(cx-7,by0+4),(cx,by0+14),(cx+7,by0+4)); L('ffcf4a',1,(cx-7,by0+4),(cx,by0+14),(cx+7,by0+4)); E('ffcf4a',cx-3,by0+12,cx+3,by0+18)
    for s in(-1,1):                                                                                                                       # arms
        sx,sy=cx+s*(bw-1)+lean,by0+6
        if reach: q=((sx+s*2,sy),(cx+22,sy-8),(cx+(38 if s>0 else 34),sy-20-(s>0)*5))
        elif shock: q=((sx,sy),(sx+s*11,sy-3),(sx+s*13,sy-17))
        elif run: k=(1 if kind=='run1' else -1)*s; q=((sx,sy),(sx+k*8,sy+7),(sx+k*14,sy-1))
        elif kind=='talk' and s>0: q=((sx,sy),(sx+9,sy+5),(sx+13,sy-6))
        else: q=((sx,sy),(sx+s*4,sy+9),(sx-s*2,sy+18))
        L(K,9,*q); L(J[1] if g else F[1],6,*q); x,y=q[-1]; E(K,x-5,y-5,x+5,y+5); E(F[3],x-4,y-4,x+4,y+4)
    x=cx+lean; y=hy
    for s in(-1,1): e=13 if g else 12; ex=x+s*(17 if g else 19); ey=y-(17 if g else 14)+(4 if shock else 0); E(K,ex-e,ey-e,ex+e,ey+e); E(F[1],ex-e+1,ey-e+1,ex+e-1,ey+e-1); E(pk,ex-e+5,ey-e+5,ex+e-4,ey+e-4); E('c86a80',ex-e+7,ey-e+7,ex+e-7,ey-2)
    rw,rh=(18,17) if g else (22,17); E(K,x-rw-1,y-rh-1,x+rw+1,y+rh+1); E(F[1],x-rw,y-rh,x+rw,y+rh); E(F[2],x-rw+1,y-rh+1,x+rw-5,y+rh-5)
    E(F[3],x-12,y+1,x+12,y+rh-1)                                                                                                           # muzzle
    if g:                                                                                                                                  # beanie
        P(K,(x-19,y-6),(x-16,y-18),(x-4,y-25),(x+8,y-24),(x+17,y-16),(x+19,y-6)); P('d4142a',(x-17,y-8),(x-14,y-17),(x-4,y-23),(x+7,y-22),(x+15,y-15),(x+17,y-8)); B(K,x-20,y-10,x+20,y-3); B('8a1024',x-19,y-9,x+19,y-4); [B('d4142a',q,y-9,q+1,y-4) for q in range(x-17,x+18,5)]
    else:                                                                                                                                  # bucket hat
        P(K,(x-15,y-11),(x-12,y-25),(x+12,y-25),(x+15,y-11),(x+27,y-5),(x-27,y-5)); P('f4ece0',(x-13,y-11),(x-11,y-23),(x+11,y-23),(x+13,y-11)); P('d8ccbc',(x-24,y-6),(x-14,y-11),(x+14,y-11),(x+24,y-6)); B('ffb52e',x-13,y-13,x+13,y-11)
    for s in(-1,1):                                                                                                                       # eyes
        ex=x+s*8; r_=5 if shock else 4; E(K,ex-r_-1,y-r_,ex+r_+1,y+r_+1); E('ffffff',ex-r_,y-r_+1,ex+r_,y+r_); k=0 if shock else (2 if (reach or run) else 1); B(K,ex+k-1,y-1,ex+k+(0 if shock else 1),y+2)
        if not shock: L(F[0],2,(ex-5,y-4+(s<0)),(ex+5,y-4+(s>0)))
    E(K,x-3,y+3,x+3,y+7); E(pk,x-2,y+3,x+2,y+6)
    if kind in('talk',) or shock or run: E(K,x-7,y+8,x+7,y+(17 if shock else 15)); E('8a1a30',x-5,y+9,x+5,y+(16 if shock else 14)); B('ffffff',x-3,y+8,x-1,y+11); B('ffcf4a' if not g else 'ffffff',x+1,y+8,x+3,y+11)
    else: L(K,1,(x-6,y+9),(x,y+11),(x+7,y+8)); B(K,x-4,y+10,x+4,y+15); B('ffffff',x-3,y+10,x-1,y+14); B('ffcf4a' if not g else 'ffffff',x+1,y+10,x+3,y+14)
    for s in(-1,1): [L('f8f4fc',1,(x+s*11,y+7+i*2),(x+s*25,y+3+i*5)) for i in(0,1)]
    if shock: [B('9ae0ff',x+q,y-rh+w_,x+q+1,y-rh+w_+3) for q,w_ in((-24,4),(24,2),(27,10))]
    return im
# ------------------------------------------------------------ the camera: small, black, orange ring, nobody's logo
CAMW,CAMH=210,150; LCD=(60,48,144,104)
def cam():
    im=Image.new('RGBA',(CAMW,CAMH)); d,B,E,P,L=tools(im); K='08060c'
    P(K,(84,22),(90,12),(120,12),(126,22)); P('24242c',(86,22),(91,14),(119,14),(124,22)); B('08060c',94,16,116,24); B('1a2a3a',96,18,114,23); B('3a5a7a',97,18,103,19)                                    # eyepiece
    B(K,38,20,176,120); B('24242c',40,22,174,118); B('3c3c48',40,22,174,23); B('17171d',40,112,174,118); B('17171d',148,30,174,111)
    E(K,146,10,168,28); E('4a4a56',148,12,166,26); [B('24242c',x,13,x,25) for x in range(150,166,3)]; B(K,46,14,64,22); B('4a4a56',48,15,62,21); E('ff7a1a',52,14,58,18)                             # dials, the record button
    B(K,LCD[0]-5,LCD[1]-5,LCD[2]+5,LCD[3]+5); B('0f0f14',LCD[0]-3,LCD[1]-3,LCD[2]+3,LCD[3]+3)
    E(K,151,60,173,82); E('3c3c48',153,62,171,80); E('17171d',158,67,166,75); E('ff7a1a',160,69,164,73); [ (B(K,154+i*10,y,160+i*10,y+6),B('4a4a56',155+i*10,y+1,159+i*10,y+4)) for y in(40,90) for i in(0,1)]; B('d4142a',156,102,160,105)
    # hands in black gloves, sleeves off the bottom
    for s in(0,1):
        f=lambda x:x if not s else CAMW-1-x
        P(K,(f(0),150),(f(4),112),(f(20),92),(f(42),100),(f(56),150)); P('3a1c6a',(f(2),150),(f(7),116),(f(22),98),(f(39),104),(f(52),150)); P('5a30a8',(f(7),116),(f(22),98),(f(28),100),(f(12),120)); B(*(('d4142a',)+tuple(sorted((f(10),f(46)))[:1])+(118,)+tuple(sorted((f(10),f(46)))[1:])+(121,)))
        for i,(x,y,w) in enumerate(((20,60,24),(18,74,25),(19,88,25))): a,b=sorted((f(x),f(x+w))); d.rounded_rectangle((a-1,y-1,b+1,y+13),6,fill=C(K)); d.rounded_rectangle((a,y,b,y+12),6,fill=C('2e2a3a')); B('4a4458',a+4,y+1,b-5,y+2)
    d.rounded_rectangle((26,98,62,114),7,fill=C(K)); d.rounded_rectangle((27,99,61,113),7,fill=C('2e2a3a')); B('4a4458',32,100,54,101)
    a=np.array(im); a[LCD[1]:LCD[3],LCD[0]:LCD[2]]=0; im=Image.fromarray(a); f=Image.new('RGBA',(CAMW,CAMH)); d,B,E,P,L=tools(f)                                                                   # the finger, on its own, so it can press
    d.rounded_rectangle((154,2,170,34),7,fill=C(K)); d.rounded_rectangle((155,3,169,33),7,fill=C('2e2a3a')); B('4a4458',158,5,159,22)
    s=Image.new('RGBA',(CAMW*2,CAMH)); s.paste(im,(0,0)); s.paste(f,(CAMW,0)); return s
def camf():
    im=Image.new('RGBA',(150,104)); d,B,E,P,L=tools(im); K='08060c'
    P(K,(56,24),(62,8),(94,8),(100,24)); P('2a2a34',(58,24),(64,10),(92,10),(98,24)); B('4a4a58',64,10,92,11); B(K,16,8,34,24); B('4a4a56',18,10,32,24); [B('24242c',x,10,x,20) for x in range(20,32,3)]; E(K,110,12,132,26); E('4a4a56',112,14,130,26); E('ff7a1a',36,16,46,24)
    d.rounded_rectangle((6,20,144,98),7,fill=C(K)); d.rounded_rectangle((8,22,142,96),6,fill=C('24242c')); B('44444f',12,22,138,23); d.rounded_rectangle((8,28,30,96),6,fill=C('17171d')); [B('2c2c36',x,y,x,y) for y in range(32,94,3) for x in range(11+(y%2),29,3)]; text(d,'VAMP',66,14,'e8e2ee',1) ; E('5a1a20',36,30,42,36); E('ff5a5a',37,31,40,34)
    E(K,42,22,118,98); E('3a3a46',44,24,116,96); E('ff7a1a',46,26,114,94); E(K,48,28,112,92); E('2c2c36',50,30,110,90); [L('17171d',1,(80+math.cos(a/24*math.tau)*28,60+math.sin(a/24*math.tau)*28),(80+math.cos(a/24*math.tau)*30,60+math.sin(a/24*math.tau)*30)) for a in range(24)]; E(K,56,36,104,84); E('1a1430',59,39,101,81); E('3a2470',64,44,96,76); E('6a40c0',69,49,91,71); E('140c24',74,54,86,66); E('e8dcff',66,45,75,53); E('8ad0ff',86,68,91,72)
    return im
def bits():
    im=Image.new('RGBA',(120,170)); d,B,E,P,L=tools(im); K='0d0812'
    # mic on a stand: the base at 0..59, y 168 on the floor
    L(K,5,(30,60),(30,160)); L('8a8298',3,(30,60),(30,160)); [ (L(K,5,(30,152),(x,166)),L('8a8298',3,(30,152),(x,166))) for x in(12,30,48)]; B(K,26,96,34,104); B('4a4456',27,97,33,103)
    # the mic itself, 60..119, so it can be carried off
    x=90; E(K,x-22,14,x+22,58); E('00000000'[:6],x-19,17,x+19,55); a=np.array(im); 
    a[17:56,x-19:x+20]=0; im=Image.fromarray(a); d,B,E,P,L=tools(im); [L('6a6278',1,(x+math.cos(q)*20,36+math.sin(q)*20),(x+math.cos(q)*9,36+math.sin(q)*13)) for q in(.6,2.5,3.8,5.6)]
    d.rounded_rectangle((x-10,10,x+10,62),9,fill=C(K)); d.rounded_rectangle((x-8,12,x+8,60),8,fill=C('d8d2e0')); B('ffffff',x-6,16,x-5,54); [B('8a8298',x-7,y,x+7,y) for y in range(16,36,3)]; [B('8a8298',q,14,q,35) for q in range(x-6,x+8,3)]; B('a49cb4',x-8,37,x+8,39); B('d4142a',x-1,45,x+1,47)
    # sandwich
    P(K,(2,30),(8,12),(28,4),(48,12),(54,30)); P('d8944a',(4,28),(10,14),(28,7),(46,14),(52,28)); P('f4c88a',(10,16),(28,9),(40,13),(20,18)); B('6ac04a',3,24,53,27); B('d4303a',5,28,51,30); B('f4d060',4,31,52,32); d.rounded_rectangle((3,32,53,42),4,fill=C(K)); d.rounded_rectangle((5,32,51,40),4,fill=C('d8944a'))
    return im
if __name__=='__main__':
    sv=lambda im,n:(S.np.array(im)[...,3].min()==255 and im.convert('RGB').quantize(220,dither=0) or im).save(n,optimize=True)
    for n,f in(('hall',hall),('door',door),('room',room),('cam',cam),('camf',camf),('bits',bits)): sv(f(),f'sho-{n}.png'); print(n,os.path.getsize(f'sho-{n}.png'))
    k=('stand','talk','reach','caught','run1','run2'); s=Image.new('RGBA',(MW*6,MH*2)); [s.paste(mouse(w,q),(i*MW,j*MH)) for j,w in enumerate(('grat','toosie')) for i,q in enumerate(k)]; sv(s,'sho-mice.png')
