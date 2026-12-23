"""The studio everybody works in, for the banner. art/studio-day.png and studio-night.png, 1000x300 (chunky 500x150 doubled). The staff are drawn on top live by banner.js"""
import random,sys,os
import numpy as np
from PIL import Image,ImageDraw
sys.path.insert(0,os.path.dirname(__file__)); os.chdir(os.path.dirname(os.path.abspath(__file__)))
import desk
from desk import rgb
R0=Image.open('../art/room.png').convert('RGBA'); A={"arcade":(0,0,36,66),"mic":(37,0,22,64),"lamp":(95,0,22,58),"plant":(224,0,24,42),"console":(62,67,84,38),"amp":(147,67,34,38),"couch":(182,67,64,36),"record":(118,108,24,24),"poster":(35,108,22,30),"rug":(0,145,64,16)}
W,H,F=500,150,112                                             # F: where the wall meets the floor
def make(day):
    desk.rnd=random.Random(7); im=desk.scene(day,66).crop((0,0,W,H)).convert('RGBA') if 0 else desk.scene(day,66,False).crop((0,0,W,H)).convert('RGBA'); d=ImageDraw.Draw(im); r=random.Random(3)
    C=lambda c:(*rgb(c),255); B=lambda c,x0,y0,x1,y1:d.rectangle((x0,y0,x1,y1),fill=C(c))
    def put(k,x,y,flip=0): a=A[k]; i=R0.crop((a[0],a[1],a[0]+a[2],a[1]+a[3])); i=i.transpose(0) if flip else i; im.alpha_composite(i,(x,y-a[3]))
    # acoustic foam on both ends, gold records between
    for X in(2,W-60):
        for y in range(16,88,12):
            for x in range(0,48,12): k=(x//12+y//12)%2; B('1a1030' if not day else '2a1a44',X+x,y,X+x+11,y+11); [B('38235a' if not day else '4c3178',X+x+2+(0 if k else j*4),y+2+(j*4 if k else 0),X+x+(9 if k else 3+j*4),y+(3+j*4 if k else 9)) for j in range(2)]
    # floor boards, darker toward you
    fl=('4a2a2c','56323a','3c2126') if day else ('2c1826','351d2e','21111d')
    B('0d0714',0,F-3,W,F+1); B('5a3568' if day else '3d2250',0,F-3,W,F-3)
    for i,y in enumerate(range(F+1,H,6)):
        B(fl[i%2],0,y,W,y+5); B(fl[2],0,y+5,W,y+5)
        for x in range(-40+(i*37)%80,W,80): B(fl[2],x,y,x,y+5)
        for _ in range(9): x=r.randint(0,W); B(fl[2],x,y+2,x+r.randint(4,14),y+2)
    # furniture along the back, big console in the middle
    put('arcade',12,F+8); put('lamp',57,F+5); put('plant',84,F+5); put('amp',118,F+7); put('console',208,F+8); put('mic',312,F+6); put('amp',342,F+7,1); put('plant',384,F+5); put('couch',418,F+10,1)
    rug=R0.crop((0,145,64,161)).resize((256,30),0); im.alpha_composite(rug,(122,F+8)) if 0 else None
    a=np.array(im)[...,:3].astype(float); yy,xx=np.mgrid[0:H,0:W]; bay=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16
    # three lamps over the room: warm cones, stepped so it stays pixel
    for cx,s in((110,.8),(250,1),(390,.8)):
        k=np.clip(1-np.abs(xx-cx)/(26+yy*.62),0,1)*np.clip(1-yy/210,0,1)*s; st=np.floor(k*5+bay[yy%4,xx%4]*.95)/5; a+=np.array((62,30,34) if day else (74,20,46))*st[...,None]*(.75 if day else .8)
    sh=np.clip((np.abs(xx-W/2)-185)/110,0,1); sh=np.floor(sh*4+bay[yy%4,xx%4]*.9)/4; a*=1-sh[...,None]*(.22 if day else .4)
    im=Image.fromarray(a.clip(0,255).astype(np.uint8)); return im.resize((W*2,H*2),0)
for n,k in(('day',1),('night',0)): i=make(k); i.quantize(224,dither=0).convert('P').save(f'../art/studio-{n}.png'); print(n,i.size,os.path.getsize(f'../art/studio-{n}.png'))
