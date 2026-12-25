#!/usr/bin/env python3
"""The recording session scene (session.js): python3 tools/session.py
Drawn at 640x440. A phone sees the middle 195 across, so everything that matters is between x 222 and 418.
The room goes by photos of Red Dot Recording in Miami: teal panels in blonde wood, amber needle meters, white fader panel, black leather
armrest. The glass is really on the engineer's right. Here it's straight ahead so you can look at him.
Makes art/ses-back.png (the live room), ses-front.png (glass, speakers, the desk), ses-client.png (him: rest, talk, look over, and the same three as a shadow), ses-glare.png, ses-keys.png"""
import os,random,math
import numpy as np
from PIL import Image,ImageDraw
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','art'))
W,H=640,440; BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16
def rgb(c): return tuple(int(c[i:i+2],16) for i in(0,2,4))
def C(c,a=255): return (*rgb(c),a)
def mix(a,b,t): a,b=rgb(a),rgb(b); return '%02x%02x%02x'%tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))
yy,xx=np.mgrid[0:H,0:W].astype(float); bay=BAY[yy.astype(int)%4,xx.astype(int)%4]
def step(k,n): return np.clip(np.floor(np.clip(k,0,1)*n+bay*.98)/n,0,1)
def light(im,k,col,n=7):
    """adds stepped, dithered light so it stays pixel"""
    a=np.array(im).astype(float); m=a[...,3:]>0; a[...,:3]=np.where(m,a[...,:3]+np.array(rgb(col))*step(k,n)[...,None],a[...,:3]); return Image.fromarray(a.clip(0,255).astype('u1'),'RGBA')
def dark(im,k,n=6):
    a=np.array(im).astype(float); a[...,:3]*=1-step(k,n)[...,None]; return Image.fromarray(a.clip(0,255).astype('u1'),'RGBA')
WX0,WY0,WX1,WY1=122,54,518,214                                       # the glass

# ------------------------------------------------------------ the live room
def back():
    r=random.Random(4); im=Image.new('RGBA',(W,H),C('0d0714')); d=ImageDraw.Draw(im); B=lambda c,*q:d.rectangle(q,fill=C(c)); fl=176
    B('8c7a70',WX0-20,40,WX1+20,fl); [B('83716a',x,40,x,fl) for x in range(WX0-20,WX1+20,3) if r.random()<.5]
    def panel(x0,x1,y0=58,y1=158):                                   # teal cloth in a blonde wood frame
        B('2a1a18',x0-1,y0-1,x1+2,y1+3); B('c99a62',x0,y0,x1,y1); B('e8c088',x0,y0,x1,y0); B('8a6238',x0,y1-1,x1,y1); B('1c5a60',x0+3,y0+3,x1-3,y1-3); B('123e46',x0+3,y0+3,x1-3,y0+5); B('123e46',x0+3,y0+3,x0+4,y1-3)
        for y in range(y0+6,y1-3,2):
            for x in range(x0+5+(y//2)%2*2,x1-3,4): B('2a747a',x,y,x,y)
    [panel(a,a+34) for a in(128,168,208,396,436,476)]; panel(256,382,58,140)
    B('5c4c48',WX0-20,fl-6,WX1+20,fl); B('a89488',WX0-20,fl-6,WX1+20,fl-6)
    for i,y in enumerate(range(fl,WY1+14,5)):                        # floor
        c=('9a7a64','a4846c')[i%2]; B(c,WX0-20,y,WX1+20,y+4); B('6a4e42',WX0-20,y+4,WX1+20,y+4)
        for x in range(WX0-20+(i*41)%70,WX1+20,70): B('6a4e42',x,y,x,y+4)
    d.ellipse((226,186,412,226),fill=C('2a0c1c')); d.ellipse((229,188,409,223),fill=C('7a1730')); d.ellipse((240,191,398,220),fill=C('a8243c')); d.ellipse((254,194,384,216),fill=C('6a1228'))
    for i in range(18): a=i/18*math.tau; X=319+math.cos(a)*84; Y=205.5+math.sin(a)*15; B('e8b050',int(X),int(Y),int(X)+1,int(Y))
    # the drum kit, natural wood
    def drum(x,y,w,h_): d.rectangle((x-w-1,y,x+w+1,y+h_+1),fill=C('1a0e10')); B('c08a50',x-w,y,x+w,y+h_); B('e8b878',x-w+1,y,x-w+3,y+h_); B('8a5a30',x+w-3,y,x+w,y+h_); E=d.ellipse; E((x-w-1,y-4,x+w+1,y+4),fill=C('1a0e10')); E((x-w,y-3,x+w,y+3),fill=C('f0e8e0')); E((x-w,y+h_-2,x+w,y+h_+3),fill=C('8a5a30')); B('d8d0dc',x-w,y+4,x+w,y+4)
    for x,y in((432,196),(508,196),(470,196)): d.line([(x,y),(x,130)],fill=C('b8b0bc'))
    d.ellipse((440,150,500,206),fill=C('1a0e10')); d.ellipse((442,152,498,204),fill=C('c08a50')); d.ellipse((446,156,494,200),fill=C('f4ece4')); d.ellipse((450,160,490,196),fill=C('e6dcd6')); drum(448,142,11,14); drum(490,142,11,14); drum(424,172,13,24); drum(513,176,8,20)
    for x,y,w in((432,132,17),(508,126,18),(420,158,11)): d.ellipse((x-w,y-3,x+w,y+3),fill=C('5a3a14')); d.ellipse((x-w,y-3,x+w,y+1),fill=C('e8b84a')); d.ellipse((x-3,y-2,x+3,y),fill=C('fff0b0'))
    # black sofa, yellow cushions, and a plant
    B('0a070c',126,158,220,204); B('1e1a24',128,160,218,176); B('2c2634',128,160,218,161); B('17131c',128,177,218,196); B('2c2634',128,177,172,178); B('2c2634',175,177,218,178); B('0a070c',173,177,174,196)
    for x in(134,196): Q=[(x,166),(x+16,162),(x+20,178),(x+4,181)]; d.polygon(Q,fill=C('8a5a10')); d.polygon([(a+1,b-1) for a,b in Q],fill=C('f0b02a')); d.line([Q[0],Q[1]],fill=C('ffe08a'))
    B('5a1226',160,160,182,190); [B('7a1c36',x,160,x,190) for x in range(162,182,4)]
    # stool legs behind him, the lamp that's way too bright on its stand
    B('0a0508',316,40,318,64); 
    im=dark(im,np.clip((np.hypot((xx-320)/1.5,yy-120)-60)/120,0,1)*.74)
    im=light(im,1-np.hypot((xx-320)/1.25,(yy-112))/150,'4a2410',9)
    im=light(im,(1-np.abs(xx-320)/(20+(yy-60)*.9))*(yy>60)*.55*(1-np.abs(yy-200)/220),'6a3a20',6)
    return im

# ------------------------------------------------------------ him
CW,CH=104,136
def client(kind):
    """an iguana in a coat, on a stool, facing you. (52,?) is his middle"""
    im=Image.new('RGBA',(CW,CH)); d=ImageDraw.Draw(im); B=lambda c,*q:d.rectangle(q,fill=C(c)); E=lambda c,*q:d.ellipse(q,fill=C(c)); Pn=lambda c,*q:d.polygon(q,fill=C(c)); LN=lambda c,w,*q:d.line(q,fill=C(c),width=w,joint='curve')
    K='0d0812'; G=('1f5a3a','2f8a4e','4fb85c','8fe06a'); J=('23104a','3c1c78','5a30a8','8450d8')          # skin, coat
    up=-2 if kind=='look' else 0
    # tail, off the stool to the right and curled back up
    t=[(40,110),(26,119),(13,117),(6,107),(8,96),(16,93),(20,99)]; LN(K,9,*t); LN(G[0],7,*t); LN(G[1],4,*t); LN(G[2],1,*[(x,y-2) for x,y in t]); [LN(G[0],2,(x-2,y-3),(x+2,y+3)) for x,y in((30,117),(18,118),(9,111),(7,101))]
    for i,(x,y) in enumerate(((32,116),(24,120),(15,119),(8,112),(5,103),(9,95))): B(G[3],x,y,x+1,y+1)
    # stool
    B(K,34,112,70,119); B('5a3a30',35,113,69,116); B('8a5c44',35,113,69,113); LN(K,4,(40,119),(34,135)); LN(K,4,(64,119),(70,135)); LN('8a8094',2,(40,119),(34,135)); LN('8a8094',2,(64,119),(70,135)); B('8a8094',37,127,67,128)
    # legs and shoes
    for s in(-1,1):
        x=52+s*13; Pn(K,(x-8,100),(x+8,100),(x+9+s*2,122),(x-9+s*2,122)); Pn('17131f',(x-6,100),(x+6,100),(x+7+s*2,121),(x-7+s*2,121)); B('2c2638',x-6+(s>0)*2,102,x-5+(s>0)*2,118); X=x+s*3; B(K,X-9,120,X+9,129); B('e8e2ee',X-8,121,X+8,125); B('d4142a',X-8,126,X+8,128); B('ffffff',X-8,121,X+8,121)
    # coat: big shoulders, collar up
    Pn(K,(18,72),(30,58),(74,58),(86,72),(88,108),(76,113),(28,113),(16,108)); Pn(J[1],(20,73),(31,60),(73,60),(84,73),(86,107),(75,111),(29,111),(18,107))
    for y in(70,80,90,100): LN(J[0],2,(19,y+3),(32,y),(44,y+2)); LN(J[0],2,(85,y+3),(72,y),(60,y+2)); LN(J[2],1,(20,y+5),(32,y+2),(42,y+4)); LN(J[2],1,(84,y+5),(72,y+2),(62,y+4))
    LN(J[3],1,(20,73),(31,60)); LN(J[2],1,(73,60),(84,73))
    Pn('0f0c16',(44,60),(60,60),(57,111),(47,111)); Pn('2a2436',(46,62),(48,62),(50,111),(48,111))
    LN('b87a1c',3,(42,66),(46,78),(52,82),(58,78),(62,66)); LN('ffcf4a',1,(42,66),(46,78),(52,82),(58,78),(62,66)); E(K,47,79,57,89); E('ffcf4a',48,80,56,88); E('b87a1c',50,82,54,86); B('fff0b0',49,81,50,81)
    # hands folded in his lap, three claws each
    for s in(-1,1):
        x=52+s*8; E(K,x-9,97,x+9,109); E(G[1],x-8,98,x+8,108); LN(G[2],1,(x-6,100),(x+4,100)); [LN(K,1,(x+i*4,103),(x+i*4,109)) for i in(-1,0,1)]; [B('f0e6c0',x+i*4+1,108,x+i*4+2,109) for i in(-2,-1,0,1)]
    B('ffcf4a',40,103,43,105)
    # collar
    Pn(K,(27,64),(34,48),(46,66),(40,74)); Pn(J[2],(29,64),(34,51),(44,66),(40,72)); Pn(K,(77,64),(70,48),(58,66),(64,74)); Pn(J[1],(75,64),(70,51),(60,66),(64,72)); LN(J[3],1,(34,51),(44,66))
    # dewlap: the flap under his chin
    o=up; Pn(K,(38,52+o),(66,52+o),(60,72),(52,77),(44,72)); Pn(G[1],(40,52+o),(64,52+o),(58,71),(52,75),(46,71)); Pn('d88a3a',(45,56+o),(59,56+o),(55,69),(52,72),(49,69)); [LN('a85a24',1,(47+i*2,58+o),(50+i,70)) for i in range(4)]
    # head: wide, jowls out to the sides
    Pn(K,(28,28+o),(36,18+o),(52,15+o),(68,18+o),(76,28+o),(80,44+o),(72,57+o),(52,61+o),(32,57+o),(24,44+o)); Pn(G[2],(30,28+o),(37,20+o),(52,17+o),(67,20+o),(74,28+o),(78,44+o),(71,55+o),(52,59+o),(33,55+o),(26,44+o))
    Pn(G[1],(66,20+o),(74,28+o),(78,44+o),(71,55+o),(56,59+o),(62,46+o),(66,32+o)); Pn(G[3],(37,21+o),(52,18+o),(56,20+o),(40,25+o),(33,31+o),(31,28+o))
    for x,y in((30,37),(33,41),(29,42),(71,36),(74,40),(70,42),(40,24),(46,21),(52,23),(58,21),(64,24),(49,25),(55,26)): B(G[0],x,y+o,x+1,y+o); B(G[3],x,y-1+o,x,y-1+o)
    [LN(G[0],2,(X,46+o),(X+s_*3,57+o)) for X,s_ in((36,1),(68,-1))]
    for x in(31,73): E(K,x-6,43+o,x+6,55+o); E(G[3],x-5,44+o,x+5,54+o); E(G[2],x-2,46+o,x+4,53+o); B('eaffc0',x-3,46+o,x-2,46+o)                       # the round scale iguanas have on each cheek
    # snout and mouth
    Pn(G[2],(40,40+o),(64,40+o),(68,52+o),(52,57+o),(36,52+o)); Pn(G[3],(42,40+o),(60,40+o),(58,43+o),(44,43+o)); B(K,46,43+o,47,44+o); B(K,56,43+o,57,44+o)
    if kind=='talk': Pn(K,(36,48+o),(52,50+o),(68,48+o),(64,57+o),(52,60+o),(40,57+o)); Pn('8a1a30',(39,50+o),(52,52+o),(65,50+o),(61,56+o),(52,58+o),(43,56+o)); [B('fff6e8',40+i*4,50+o,41+i*4,51+o) for i in range(6)]; E('ff7a8a',46,54+o,58,58+o); B('ffcf4a',56,50+o,58,52+o)
    else: LN(K,1,(35,49+o),(44,52+o),(56,52+o),(67,47+o),(70,45+o)); B('ffcf4a',61,50+o,62,51+o)
    # headphones and shades. Looking over them, you get one eye each
    LN(K,6,(24,38+o),(25,26+o),(33,17+o),(52,13+o),(71,17+o),(79,26+o),(80,38+o)); LN('4a4460',3,(24,38+o),(25,26+o),(33,17+o),(52,13+o),(71,17+o),(79,26+o),(80,38+o)); LN('8a80a8',1,(26,25+o),(34,17+o),(52,13+o))
    # spikes, tallest in the middle
    for i,(x,h) in enumerate(((33,6),(38,9),(43,12),(48,14),(53,15),(58,14),(63,12),(68,9),(73,6))):
        b=15+abs(x-52)**2*.021+o; Pn(K,(x-4,b),(x+4,b),(x+(x-52)*.22,b-h-1)); Pn(('ff5a72' if i%2 else 'd4142a'),(x-2,b),(x+3,b),(x+(x-52)*.22,b-h)); LN('ffb0a0',1,(x-1,b-2),(x+(x-52)*.22,b-h+2))
    for x in(23,81): B(K,x-6,27+o,x+6,43+o); B('d4142a',x-5,28+o,x+5,42+o); B('ff6a72',x-5,28+o,x-4,41+o); B('7a0c1c',x-2,31+o,x+3,39+o)
    g=o+(6 if kind=='look' else 0)
    if kind=='look':
        for x in(42,62): E(K,x-6,25+o,x+6,36+o); E('ffd23a',x-5,26+o,x+5,35+o); B(K,x-1,26+o,x+1,35+o); LN(G[1],3,(x-6,26+o),(x+6,26+o)); B('ffffff',x+2,29+o,x+3,30+o)
    Pn(K,(30,28+g),(74,28+g),(74,33+g),(70,40+g),(57,40+g),(53,33+g),(51,33+g),(47,40+g),(34,40+g),(30,33+g)); LN('5a5070',1,(31,28+g),(73,28+g)); [LN('ff5a9a',1,(X,38+g),(X+6,31+g)) for X in(36,59)]; [LN('8a7aff',1,(X+3,38+g),(X+9,31+g)) for X in(36,59)]
    return im
def shadow(im):
    """the same him with the light behind: black, with a burning edge. The spikes and tail are the only hint"""
    a=np.array(im).astype(int); m=a[...,3]>0; h,w=m.shape
    def s(m,x,y): o=np.zeros_like(m); o[max(0,y):h+min(0,y),max(0,x):w+min(0,x)]=m[max(0,-y):h-max(0,y),max(0,-x):w-max(0,x)]; return o
    e1=m&~(s(m,1,0)&s(m,-1,0)&s(m,0,1)&s(m,0,-1)); i=m&~e1; e2=i&~(s(i,1,0)&s(i,-1,0)&s(i,0,1)); Y=np.arange(h)[:,None]*np.ones((1,w)); o=np.zeros((h,w,4),'u1')
    o[m]=(*rgb('120812'),255); o[e2&(Y<108)]=(*rgb('8a3a2a'),255); o[e2&(Y<62)]=(*rgb('ff9a4a'),255); o[e1]=(*rgb('5a2a2c'),255); o[e1&(Y<112)]=(*rgb('ffb060'),255); o[e1&(Y<70)]=(*rgb('fff2d0'),255); return Image.fromarray(o,'RGBA')

def glare():
    """the light in your eyes, over everything in the live room. Alpha only goes in steps"""
    cx,cy=320,98; r=np.hypot(xx-cx,yy-cy); th=np.arctan2(yy-cy,xx-cx); I=np.exp(-(r/34)**2)*1.5+.62*np.exp(-r/52)
    for i in range(14): a=i/14*math.tau+.2; L=(150,80,112)[i%3]; dd=np.abs(np.angle(np.exp(1j*(th-a)))); I+=np.exp(-(dd*r/(3.2+r*.012))**2)*np.clip(1-r/L,0,1)*.62
    I+=np.exp(-((yy-cy)/2.6)**2)*np.exp(-np.abs(xx-cx)/90)*.6
    I=step(I/1.35,14); k=np.clip(I*1.7-.5,0,1)[...,None]; c=np.array(rgb('ff9a4e'))*(1-k)+np.array(rgb('fffaf0'))*k; return Image.fromarray(np.dstack([c,np.clip(I*1.12,0,1)*255]).astype('u1'),'RGBA')

# ------------------------------------------------------------ the control room and the desk
def front(pal):
    r=random.Random(9); im=Image.new('RGBA',(W,H),C('1a1220')); d=ImageDraw.Draw(im); B=lambda c,*q:d.rectangle(q,fill=C(c)); Pn=lambda c,*q:d.polygon(q,fill=C(c)); E=lambda c,*q:d.ellipse(q,fill=C(c)); LN=lambda c,w,*q:d.line(q,fill=C(c),width=w)
    wall=pal['wall']
    B(wall,0,0,W,240); [B(mix(wall,'000000',.07),x,26,x,240) for x in range(0,W,3) if r.random()<.5]
    for x0,x1,c in((0,112,'24484e'),(528,W,'24484e')):               # dark teal cloth either side
        B(c,x0,34,x1,240); [B(mix(c,'ffffff',.07),x,y_,x,y_) for y_ in range(36,240,2) for x in range(x0+(y_//2)%2*2,x1,4)]; B('0f2226',x0,34,x1,35)
    B('3c3a40',0,0,W,18); B('2a282e',0,18,W,27); B('5a5860',0,18,W,18); B('141218',0,28,W,31)          # the hanging ceiling
    [(E('1a181e',x-9,5,x+9,14),E('8a8078',x-8,5,x+8,13),E('fff0d0',x-6,6,x+6,12),E('ffffff',x-3,8,x+3,10)) for x in(84,204,320,436,556)]
    # the big speakers in the wall
    for X in(20,540):
        B('0a0610',X-4,44,X+84,190); B('2a1f34',X,48,X+80,186); B('3a2c46',X,48,X+80,49); 
        for Y,R in((92,30),(150,30)): E('0a0610',X+40-R,Y-R,X+40+R,Y+R); E('1c1524',X+43-R,Y+3-R,X+37+R,Y-3+R); E('3a3044',X+40-R+8,Y-R+8,X+40+R-8,Y+R-8); E('221a2c',X+40-R+10,Y-R+10,X+40+R-10,Y+R-10); E('4a4056',X+40-9,Y-9,X+40+9,Y+9); E('7a7088',X+34,Y-7,X+40,Y-2)
        B('0a0610',X+20,54,X+60,60); B('c8a050',X+30,56,X+50,57)
    # frame round the glass, thick because there's two panes
    for i,c in enumerate(('0a0610','9a6c3c','e0b078','c08c54','6a4626','0a0610')): q=9-i*1.7; B(c,int(WX0-q),int(WY0-q),int(WX1+q),int(WY1+q))
    a=np.array(im); a[WY0:WY1+1,WX0:WX1+1]=0; im=Image.fromarray(a); d=ImageDraw.Draw(im)
    # red light over the glass (session.js turns it on)
    B('0a0610',296,30,344,45); B('3a0f18',298,32,342,43)
    # ---- the desk
    TY,BY=226,404                                                   # back edge of the channels, front edge
    def y(v): return TY+(BY-TY)*(v**1.12)
    def hw(v): return 292+v*96                                       # half width
    def P(u,v): return (320+u*hw(v),y(v))
    B('0a0610',12,200,628,TY+2)                                      # meter bridge
    B('3a3a40',14,201,626,201); B('141318',14,202,626,TY-1)
    n=48
    # wedge
    Pn('0a0610',(320-hw(0)-6,TY-2),(320+hw(0)+6,TY-2),(320+hw(1)+10,BY+4),(320-hw(1)-10,BY+4)); Pn(pal['desk'],P(-1,0),P(1,0),P(1,1),P(-1,1))
    cs=.215                                                          # the middle section, u either side
    us=[i/n*2-1 for i in range(n+1)]
    for i in range(n):
        u0,u1=us[i],us[i+1]; m=(u0+u1)/2
        if abs(m)<cs: continue
        if i%2: Pn(mix(pal['desk'],'000000',.16),P(u0,0),P(u1,0),P(u1,.63),P(u0,.63))
        LN('121116',1,P(u0,0),P(u0,.63)); LN('a89e94',1,P(u0,.668),P(u0,1))
        x0,_=P(u0,0); x1,_=P(u1,0)                                   # a meter each

    for row,y_ in enumerate((204,214)):                              # two rows of little needle meters, lit amber
        for x_ in range(20,622,14):
            if 262<x_+6<378 and row==1: continue
            B('050308',x_-1,y_-1,x_+11,y_+8); B('d8965a',x_,y_,x_+10,y_+7); B('ffd8a0',x_+1,y_,x_+9,y_+3); B('a8602c',x_,y_+7,x_+10,y_+7); LN('3a1a10',1,(x_+5,y_+7),(x_+3+(x_*7+row*3)%5,y_+2))
    B('0a0a0e',264,213,376,223); [B('2c2c34',266+i*7,215,270+i*7,220) for i in range(16)]
    Pn('ddd6cc',P(-1,.665),P(1,.665),P(1,1),P(-1,1)); Pn('f4eee2',P(-1,.63),P(1,.63),P(1,.668),P(-1,.668))   # white fader panel, and the strip where you write on it
    for v,t in((.17,0),(.31,0),(.57,0),(.63,0)): LN('0f0c14',1,P(-1,v),P(1,v)); 
    def knob(u,v,cap,R=None):
        x_,y_=P(u,v); s=R or (2.2+v*1.5); E('08060c',x_-s-1,y_-s*.8,x_+s+1,y_+s*1.0+1.6); E(mix(cap,'000000',.42),x_-s,y_-s*.72+1.2,x_+s,y_+s*.78+1.2); E(cap,x_-s,y_-s*.8,x_+s,y_+s*.62); d.point((x_-s*.5,y_-s*.45),fill=C(mix(cap,'ffffff',.6))); a_=r.uniform(-2.4,.2)-.6; LN('fffaf0',1,(x_,y_-.4),(x_+math.cos(a_)*s*.75,y_-.4+math.sin(a_)*s*.6))
    rows=pal['rows']
    for i in range(n):
        u0,u1=us[i],us[i+1]; m=(u0+u1)/2; w=u1-u0
        if abs(m)<cs: continue
        for v,c in rows: knob(m-w*.2,v,c)
        for v in(.09,.24,.33,.49): knob(m+w*.2,v,'b8b2bc',1.8)
        x_,y_=P(m,.595); B('08060c',x_-3,y_-2,x_+3,y_+3); B('e02a3a' if i%5 else 'ff6a70',x_-2,y_-1,x_+2,y_+2); B('ff9a9a',x_-2,y_-1,x_+2,y_-1)   # the red line of buttons
        for v,c in rows:                                             # little square buttons beside the knobs, some lit
            x_,y_=P(m+w*.32,v); on=r.random()<.22; B('08060c',x_-1,y_-1,x_+2,y_+2); B(r.choice(('ffb52e','4fe06a','ff3a52','fff0a0')) if on else '4a4456',x_,y_,x_+1,y_+1)
        x_,y0=P(m,.70); xe,y1=P(m,.965); Pn('050308',(x_-1,y0),(x_+1,y0),(xe+1,y1),(xe-1,y1))
        for k in range(6): q=.70+.265*k/5; X_,Y_=P(m+w*.3,q); LN('8a8078',1,(X_,Y_),(X_+2,Y_))
        q=.70+.265*min(.95,max(.08,.42+.22*math.sin(i*.8)+r.uniform(-.12,.12))); X_,Y_=P(m,q); s=4+q; B('08060c',X_-s,Y_-4,X_+s,Y_+5); c=pal['cap'][i%8==0]; B(c,X_-s+1,Y_-3,X_+s-1,Y_+3); B(mix(c,'ffffff',.5),X_-s+1,Y_-3,X_+s-1,Y_-3); B('0d0812',X_-s+1,Y_,X_+s-1,Y_)
        X_,Y_=P(m,.648); LN('2a2030',1,(X_-3,Y_),(X_+r.randint(-1,4),Y_+r.randint(-1,1)))      # names in marker
    # ---- the middle: buttons, the big round level knob, a phone-size screen
    Pn(mix(pal['desk'],'000000',.3),P(-cs,0),P(cs,0),P(cs,1),P(-cs,1)); LN('050308',2,P(-cs,0),P(-cs,1)); LN('050308',2,P(cs,0),P(cs,1)); LN(pal['trim'],1,P(-cs+.01,0),P(-cs+.01,1)); LN(pal['trim'],1,P(cs-.01,0),P(cs-.01,1))
    for vv in range(7):
        for uu in range(11):
            u=-cs+.026+uu*.0375; v=.05+vv*.052
            if .085<abs(u):
                x_,y_=P(u,v); c=r.choice(('3a3448','3a3448','4a4456','4a4456','7a2a36','2a5a48','8a6a28')); s=3; B('08060c',x_-s-1,y_-2,x_+s+1,y_+3); B(c,x_-s,y_-1,x_+s,y_+1); B(mix(c,'ffffff',.35),x_-s,y_-1,x_+s,y_-1)
    for u in(-.15,-.11,.11,.15): knob(u,.47,'d8d0e0',5); knob(u,.56,pal['big'],5)
    x_,y_=P(0,.2); B('050308',x_-22,y_-13,x_+22,y_+14); B('14222a',x_-20,y_-11,x_+20,y_+12); [B(('5ad0c0','ffb52e','5ad0c0','8a80a8')[k%4],x_-17,y_-8+k*5,x_-17+[26,14,30,20][k],y_-8+k*5+1) for k in range(4)]
    x_,y_=P(0,.5); E('050308',x_-17,y_-12,x_+17,y_+15); E('2a2434',x_-15,y_-9,x_+15,y_+13); E('8a8298',x_-14,y_-11,x_+14,y_+8); E('b8b0c4',x_-11,y_-9,x_+11,y_+4); E('9a92a8',x_-9,y_-7,x_+9,y_+3); LN('d4142a',2,(x_,y_-3),(x_-8,y_-8))
    for u in(-.17,-.135,-.1,-.065,.065,.1,.135,.17): X_,Y_=P(u,.80); xa,ya=P(u,.68); xb,yb=P(u,.92); Pn('050308',(xa-1,ya),(xa+1,ya),(xb+1,yb),(xb-1,yb)); q=P(u,.72+.12*r.random()); B('08060c',q[0]-5,q[1]-4,q[0]+5,q[1]+5); B('d4142a' if u in(.065,-.065) else 'e8e2ee',q[0]-4,q[1]-3,q[0]+4,q[1]+3); B('0d0812',q[0]-4,q[1],q[0]+4,q[1])
    # ---- arm rest: fat black leather, wrinkled
    B('060508',0,BY+2,W,H); B(pal['rest'],0,BY+5,W,H); B('4a4852',0,BY+6,W,BY+7); B('2e2c34',0,BY+8,W,BY+10)
    for _ in range(150): X=r.randint(0,W); Y=r.randint(BY+10,H); LN(r.choice(('2c2a32','0c0b0f','34323a')),1,(X,Y),(X+r.randint(3,9),Y+r.randint(-2,2)))
    # a fern on the right, an orange salt lamp by the speakers
    for a_ in range(15): t=-2.9+a_*.19; L_=26+(a_*7)%14; X=586+math.cos(t)*L_; Y=196+math.sin(t)*L_; LN('0a1a14',4,(586,200),(586+math.cos(t)*L_*.6,192+math.sin(t)*L_*.8),(X,Y)); LN(('2a6a4a','3a8a58','1f5a44')[a_%3],2,(586,200),(586+math.cos(t)*L_*.6,192+math.sin(t)*L_*.8),(X,Y))
    B('120c14',574,196,598,204); Pn('8a3410',(182,202),(178,186),(184,174),(192,172),(200,180),(202,202)); Pn('ff8a3a',(184,200),(181,187),(186,177),(192,175),(198,183),(199,200)); Pn('ffc47a',(187,196),(186,186),(190,180),(195,186),(195,196)); B('1a0e10',180,200,204,204)
    # the keyboard, and a mouse
    Pn('0a0610',(250,404),(392,404),(398,433),(244,433)); Pn('d8d2e0',(252,405),(390,405),(396,430),(246,430))
    for j in range(5):
        y_=407+j*4.6; a_=252-j*1.1; b_=391+j*1.1; k=26
        for i in range(k):
            if i==19: continue
            x_=a_+(b_-a_)*i/k; hot=(i in(24,) and j==3); B('7a7286',x_+1,y_+3,x_+4,y_+3); B('f8f4fc' if not hot else 'ff3a52',x_+1,y_,x_+4,y_+2)
    E('0a0610',404,408,420,430); E('e8e2ee',406,409,418,428); LN('9a92a8',1,(412,410),(412,416))
    B('0a0610',176,409,204,432); E('f2ead8',178,407,202,415); E('3a1a10',181,409,199,414); B('d4142a',178,412,202,430); E('f2ead8',178,407,202,415); E('3a1a10',181,409,199,413); B('ffffff',182,417,184,427)      # coffee
    # ---- small speakers and the screen, on top of the bridge
    for X in(212,430):
        B('0a0610',X,150,X+34,202); B('1f1a26',X+1,151,X+33,201); B('3a3444',X+1,151,X+33,151); E('0a0610',X+4,170,X+30,196); E('f2ece4',X+5,171,X+29,195); E('d8cfc8',X+7,174,X+28,195); E('f8f4ee',X+8,174,X+26,192); E('e0d8d0',X+12,178,X+22,188); E('0a0610',X+9,154,X+20,165); E('3a3444',X+10,155,X+19,164); E('8a8298',X+13,158,X+16,161)
    B('0a0610',360,146,424,196); B('2a2434',361,147,423,195); B('0c0a12',363,149,421,190); B('0a0610',386,196,398,203); B('2a2434',378,201,406,204); B('5a5268',390,192,394,192)
    # what lights it: warm from above, red low down, the light out of the glass across the desk
    im=dark(im,np.clip((np.hypot((xx-320)/1.25,(yy-250)/1.0)-150)/190,0,1)*.62,7)
    for cx in(84,204,320,436,556): im=light(im,(1-np.abs(xx-cx)/(8+np.maximum(0,yy-18)*.42))*(yy>18)*np.clip(1-(yy-18)/190,0,1)*.62,'5a3a20',6)
    im=light(im,(1-np.hypot((xx-320)/2.1,yy-226)/105)*(yy>200)*.62,'4a2a18',7); im=light(im,np.clip((yy-330)/110,0,1)*np.clip(1-np.abs(np.abs(xx-320)-250)/190,0,1)*.7,'3a0c1c',6)
    for cx in(60,580): im=light(im,(1-np.hypot((xx-cx)/1.1,(yy-214)/1.3)/110)*(yy<204)*.62,'6a1030',7)      # the red wash up the wall
    im=light(im,(1-np.hypot(xx-191,yy-186)/52)*.55,'5a2408',6)
    return im
def reflect(im):
    """a little of the control room in the glass"""
    a=np.array(im).astype(float); q=(xx-WX0)-(yy-WY0)*.7; m=(xx>=WX0)&(xx<=WX1)&(yy>=WY0)&(yy<=148); s=m&(((q>40)&(q<58))|((q>64)&(q<69))|((q>330)&(q<352))); g=(bay<.5)&s; a[g]=(255,226,200,34); a[s&~g]=(255,226,200,18)
    e=m&((yy<WY0+3)|(xx<WX0+3)); a[e]=(10,6,16,150); return Image.fromarray(a.astype('u1'),'RGBA')

# ------------------------------------------------------------ looking down at the keyboard
KEYS={}
def keys(pal):
    im=Image.new('RGBA',(W,H),C(pal['rest'])); d=ImageDraw.Draw(im); B=lambda c,*q:d.rectangle(q,fill=C(c)); r=random.Random(2)
    for y_ in range(0,60): B(mix('4a4448','ddd6cc',min(1,y_/26)),0,y_,W,y_)
    for i in range(-2,44):                                            # the bottom of the faders
        x=i*16+2; B('050308',x+6,0,x+7,34); y_=[8,14,22,17,26,11][(i*5)%6]; B('08060c',x,y_-7,x+13,y_+8); B('e8e2ee' if i%8 else 'd4142a',x+1,y_-6,x+12,y_+6); B('ffffff',x+1,y_-6,x+12,y_-6); B('0d0812',x+1,y_,x+12,y_)
    B('bcb2a6',0,46,W,46)
    B('0a0610',0,60,W,64); B(mix(pal['rest'],'ffffff',.22),0,65,W,67); [d.line([(X,Y),(X+r.randint(6,18),Y+r.randint(-4,4))],fill=C(r.choice(('2c2a32','100f14','34323a')))) for X,Y in((r.randint(0,W),r.randint(74,H)) for _ in range(420))]
    U=30; X0,Y0=-134,118; B('0a0610',X0-14,Y0-18,436,Y0+U*6+14); B('cfc8d8',X0-12,Y0-16,434,Y0+U*6+10); B('f4f0f8',X0-12,Y0-16,434,Y0-14); B('a79fb4',X0-12,Y0+U*6+7,434,Y0+U*6+10)
    F={'0':["111","101","101","101","111"],'1':["010","110","010","010","111"],'2':["111","001","111","100","111"],'3':["111","001","111","001","111"],'4':["101","101","111","001","001"],'5':["111","100","111","001","111"],'6':["111","100","111","101","111"],'7':["111","001","010","010","010"],'8':["111","101","111","101","111"],'9':["111","101","111","001","111"],'.':["000","000","000","000","010"],'+':["000","010","111","010","000"],'-':["000","000","111","000","000"],'*':["000","101","010","101","000"],'/':["001","001","010","100","100"],'=':["000","111","000","111","000"],'c':["111","100","100","100","111"]}
    A=dict(Q=["111","101","101","111","001"],W=["101","101","101","111","101"],E=["111","100","110","100","111"],R=["110","101","110","101","101"],T=["111","010","010","010","010"],Y=["101","101","010","010","010"],U=["101","101","101","101","111"],I=["111","010","010","010","111"],O=["111","101","101","101","111"],P=["111","101","111","100","100"],A=["010","101","111","101","101"],S=["111","100","111","001","111"],D=["110","101","101","101","110"],F=["111","100","110","100","100"],G=["111","100","101","101","111"],H=["101","101","111","101","101"],J=["001","001","001","101","111"],K=["101","101","110","101","101"],L=["100","100","100","100","111"],Z=["111","001","010","100","111"],X=["101","101","010","101","101"],C=["111","100","100","100","111"],V=["101","101","101","101","010"],B=["110","101","110","101","110"],N=["110","101","101","101","101"],M=["101","111","111","101","101"]); F.update(A)
    def key(x,y,w,t='',name=None,hot=0,h=1):
        x0,y0,x1,y1=x+1,y+1,x+w*U-3,y+h*U-3; B('6a6278',x0,y0+3,x1,y1+2); B('ffffff' if not hot else 'ff8a94',x0,y0,x1,y1-1); B('f4f0f8' if not hot else 'e8203a',x0+1,y0+1,x1,y1-1); B('ddd6e4' if not hot else 'b81028',x0+1,y1-3,x1,y1-1); 
        if t in F:
            s=2; X=x0+(x1-x0)//2-2; Y=y0+(y1-y0)//2-6
            for j,q in enumerate(F[t]): [B('3a3448' if not hot else 'ffffff',X+i*s,Y+j*s,X+i*s+s-1,Y+j*s+s-1) for i,c in enumerate(q) if c=='1']
        if name: KEYS[name]=(x0,y0,x1,y1+2)
        return x0,y0,x1,y1
    for i in range(13): key(X0+i*U,Y0,1)
    for j,(row,off) in enumerate((("1234567890-=",1),("QWERTYUIOP",1.5),("ASDFGHJKL",1.75),("ZXCVBNM",2.25))):
        y=Y0+U*(j+1); key(X0,y,off)
        x=X0+off*U
        for c in row: key(x,y,1,c); x+=U
        while x<X0+13*U-1: w=min(1 if j<3 and x+2*U<=X0+13*U else (X0+13*U-x)/U,3); key(x,y,w); x+=w*U
    y=Y0+U*5; key(X0,y,1); key(X0+U,y,1); key(X0+2*U,y,1); key(X0+3*U,y,1.25); sp=key(X0+4.25*U,y,7,'','space'); cm=key(X0+11.25*U,y,1.75,'','cmd',0)
    d.rectangle((sp[0]+60,sp[1]+15,sp[2]-60,sp[1]+16),fill=C('b0a8bc'))
    cx,cy=(cm[0]+cm[2])//2,(cm[1]+cm[3])//2; q=C('3a3448')                # the command sign
    d.rectangle((cx-3,cy-4,cx+3,cy+2),outline=q); [d.rectangle((cx+a-1 if a>0 else cx+a-2,cy+b-1,cx+a+2 if a>0 else cx+a+1,cy+b+2),outline=q) for a,b in((-5,-6),(4,-6),(-5,3),(4,3))]
    N0=X0+13*U+54
    for j,row in enumerate((('c','=','/','*'),('7','8','9','-'),('4','5','6','+'),('1','2','3',''),)):
        for i,c in enumerate(row):
            if j==3 and i==3: key(N0+3*U,Y0+U*4,1,'','enter',0,2)
            else: key(N0+i*U,Y0+U*(j+1),1,c,'n'+c if c.isdigit() else None,1 if c=='3' else 0)
    key(N0,Y0+U*5,2,'0','n0'); key(N0+2*U,Y0+U*5,1,'.')
    for i in range(4): key(N0+i*U,Y0,1)
    im=dark(im,np.clip((np.hypot((xx-352)/1.2,(yy-230))-120)/250,0,1)*.68,7); im=light(im,(1-np.hypot(xx-330,(yy-40)*.8)/330)*.5,'5a3018',7)
    x0,y0,x1,y1=KEYS['n3']; im=light(im,(1-np.hypot(xx-(x0+x1)/2,yy-(y0+y1)/2)/46)*.6,'7a1020',6)
    return im
PAL=dict(wall='a8866a',trim='5a5a66',desk='45464e',rest='1c1b21',big='4a7ad0',cap=('e8e2ee','d4142a'),
 rows=((.045,'c8c2cc'),(.135,'8a8492'),(.2,'c8c2cc'),(.285,'c8c2cc'),(.375,'d4303a'),(.42,'3aa060'),(.465,'3a6ad0'),(.51,'6a4a34'),(.55,'c8c2cc')))
if __name__=='__main__':
    import json
    def save(im,n,q=200):
        a=np.array(im)
        if (a[...,3]==255).all(): im.convert('RGB').quantize(q,dither=0).save(n,optimize=True)
        else: im.save(n,optimize=True)
        print(n,im.size,os.path.getsize(n))
    save(back(),'ses-back.png'); f=reflect(front(PAL)); save(f,'ses-front.png'); save(glare(),'ses-glare.png'); save(keys(PAL),'ses-keys.png'); print(json.dumps(KEYS))
    fr=[client(k) for k in('rest','talk','look')]; s=Image.new('RGBA',(CW*3,CH*2)); [ (s.paste(i,(n*CW,0)),s.paste(shadow(i),(n*CW,CH))) for n,i in enumerate(fr)]; save(s,'ses-client.png')
