#!/usr/bin/env python3
"""Emote symbols, the shop gem, the crown and the loot coffins. python3 fx.py OUT_DIR"""
import sys,math
from PIL import Image,ImageDraw
import numpy as np
out=sys.argv[1] if len(sys.argv)>1 else '.'
K=(13,8,18,255)
def c(h): return tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
def outline(im,col=K):
    a=np.array(im); m=a[...,3]>0; d=m.copy()
    for ax,v in((0,1),(0,-1),(1,1),(1,-1)): d|=np.roll(m,v,ax)
    a[d&~m]=col; return Image.fromarray(a)
def T(fn,w=32,h=32,ol=True,halo=None):
    im=Image.new('RGBA',(w,h)); fn(ImageDraw.Draw(im)); im=outline(im) if ol else im; return outline(im,halo) if halo else im
R,H,D,W,Y,P,V,B=map(c,('e31b23','ff5a4a','8f0d1a','fff6f0','ffcf3a','ff7ad8','7b3ff2','8fe8ff'))
def heart(k):
    def f(d):
        o=k; 
        for s in(-1,1): d.polygon([(16+s*8,13+o),(16+s*12,7-o*2),(16+s*15,6-o*2),(16+s*14,11),(16+s*15,14),(16+s*11,15),(16+s*8,18)],fill=c('5a0f24'))
        d.ellipse([7,8+o,16,17+o],fill=R); d.ellipse([15,8+o,24,17+o],fill=R); d.polygon([(7,14+o),(24,14+o),(16,24+o),(15,24+o)],fill=R)
        d.rectangle([9,10+o,11,11+o],fill=W); d.rectangle([9,12+o,9,12+o],fill=W); d.polygon([(12,16+o),(14,16+o),(13,19+o)],fill=W); d.polygon([(17,16+o),(19,16+o),(18,19+o)],fill=W); d.line([(11,15+o),(20,15+o)],fill=D)
    return f
def vein(k):
    def f(d):
        e=k; 
        for q in((8-e,14,13,13,13,8-e),(23+e,14,18,13,18,8-e),(8-e,18,13,19,13,24+e),(23+e,18,18,19,18,24+e)): d.line([(q[0],q[1]),(q[2],q[3]),(q[4],q[5])],fill=R,width=3); d.line([(q[0],q[1]),(q[2],q[3])],fill=H,width=1)
    return f
def sweat(k):
    def f(d):
        y=k*2; d.polygon([(17,5+y),(12,15+y),(22,15+y)],fill=B); d.ellipse([11,11+y,23,23+y],fill=B); d.rectangle([14,15+y,15,19+y],fill=W); d.rectangle([20,17+y,21,19+y],fill=c('4aa8e0'))
        d.polygon([(6,16+y),(4,20+y),(8,20+y)],fill=B)
    return f
def star(d,x,y,r,col): d.polygon([(x,y-r),(x+r*.28,y-r*.28),(x+r,y),(x+r*.28,y+r*.28),(x,y+r),(x-r*.28,y+r*.28),(x-r,y),(x-r*.28,y-r*.28)],fill=col)
def spark(k): return lambda d:(star(d,12,18,9-k*2,Y),star(d,12,18,4,W),star(d,23,9,4+k*2,P),star(d,23,24,3+k,B))
def glyph(rows,col,hi=None,s=3,ox=0,oy=0):
    def f(d):
        w=len(rows[0])*s; x0=(32-w)//2+ox; y0=(32-len(rows)*s)//2+oy
        for j,r in enumerate(rows):
            for i,ch in enumerate(r):
                if ch!='.': d.rectangle([x0+i*s,y0+j*s,x0+i*s+s-1,y0+j*s+s-1],fill=(hi or col) if ch=='h' else col)
    return f
Q=[".xxx.","xh.xx","...xx","..xx.","..x..",".....","..x.."]
X=["xxxx","xhxx","xhxx","xhxx",".xx.",".xx.","....","xxxx","xxxx"]
def bat(d,x,y,col): 
    for j,r in enumerate(["x...x...x","xx.xxx.xx","xxxxxxxxx",".x.xxx.x.","....x...."]):
        for i,ch in enumerate(r):
            if ch=='x': d.point((x+i,y+j),fill=col)
def ex(k): return lambda d:(glyph(X,Y,W,3,0,-k)(d))
def qu(k): return lambda d:(glyph(Q,V,c('b79bff'),4,0,-k)(d))
def dots(k):
    def f(d):
        for i in range(3): y=16-(3 if i==(k*2)%3 else 0); d.ellipse([5+i*8,y,10+i*8,y+5],fill=W)
    return f
def note(k): return lambda d:(d.rectangle([13,7+k,15,22+k],fill=P),d.rectangle([13,7+k,24,10+k],fill=P),d.rectangle([22,7+k,24,19+k],fill=P),d.ellipse([7,19+k,15,25+k],fill=P),d.ellipse([16,16+k,24,22+k],fill=P),d.rectangle([9,20+k,10,21+k],fill=W))
def moon(k):
    im=Image.new('L',(32,32)); m=ImageDraw.Draw(im); m.ellipse([5,8,23,26],fill=255); m.ellipse([10,5,27,21],fill=0); a=np.array(im)>0
    def f(d):
        for y,x in zip(*np.where(a)): d.point((int(x),int(y)),fill=Y if x>8 else W)
        s=5+k; x,y=19,6-k; d.line([(x,y),(x+s,y),(x,y+s),(x+s,y+s)],fill=W,width=2)
    return f
def steam(k): return lambda d:[(d.ellipse([16+s*(6+k*2)-4,10-k,16+s*(6+k*2)+4,18-k],fill=W),d.ellipse([16+s*(10+k*2)-3,6-k,16+s*(10+k*2)+3,12-k],fill=W),d.line([(16+s*3,22),(16+s*6,17)],fill=W,width=2)) for s in(-1,1)]
def gloom(k): return lambda d:[d.rectangle([5+i*5,5,6+i*5,[20,13,24,16,21][(i+k)%5]],fill=c('6a5cc8')) for i in range(5)]
def fire(k): return lambda d:(d.polygon([(16,4+k),(21,11),(24,8+k),(26,18),(22,26),(10,26),(6,18),(8,11-k),(12,14)],fill=R),d.polygon([(16,11+k),(20,17),(21,22),(18,26),(13,26),(10,21),(12,17)],fill=c('ff8a3d')),d.polygon([(16,17),(18,21),(17,26),(14,26),(13,22)],fill=Y))
def crown(k): return lambda d:(d.polygon([(5,25-k),(3,10-k),(10,16-k),(16,6-k),(22,16-k),(29,10-k),(27,25-k)],fill=Y),d.rectangle([5,21-k,27,25-k],fill=c('e09a1c')),d.line([(6,14-k),(7,20-k)],fill=W),d.line([(16,9-k),(16,16-k)],fill=W),[d.rectangle([x,22-k,x+2,24-k],fill=q) for x,q in((8,R),(15,W),(22,R))])
def gem(k,s=1): # a cut gem whose bottom facets are two fangs
    def f(d):
        A,B1,C1,E1=c('ff3b5c'),c('ff8fa8'),c('b0102e'),c('7a0820')
        d.polygon([(8,5),(24,5),(30,13),(22,27),(18,18),(16,16),(14,18),(10,27),(2,13)],fill=A)
        d.polygon([(8,5),(12,13),(2,13)],fill=B1); d.polygon([(8,5),(16,5),(12,13)],fill=c('ff6a84')); d.polygon([(16,5),(24,5),(20,13)],fill=A); d.polygon([(16,5),(20,13),(12,13)],fill=B1 if k else c('ffc2cf')); d.polygon([(24,5),(30,13),(20,13)],fill=C1)
        d.polygon([(2,13),(12,13),(10,27)],fill=A); d.polygon([(12,13),(16,16),(14,18),(10,27)],fill=C1); d.polygon([(12,13),(20,13),(16,16)],fill=c('ff6a84')); d.polygon([(20,13),(30,13),(22,27)],fill=C1); d.polygon([(20,13),(22,27),(18,18),(16,16)],fill=E1)
        d.polygon([(10,27),(7,21),(12,20)],fill=W); d.polygon([(22,27),(20,20),(25,21)],fill=W)
        x=5+k*9; d.line([(x,8),(x+3,8)],fill=W); d.point((x+1,7),fill=W); d.point((x+1,9),fill=W)
    return f
NAMES=['heart','vein','sweat','spark','q','ex','dots','note','moon','steam','gloom','fire','crown','gem']; FN=[heart,vein,sweat,spark,qu,ex,dots,note,moon,steam,gloom,fire,crown,gem]
sh=Image.new('RGBA',(32*len(NAMES),64))
for i,f in enumerate(FN):
    for k in(0,1): sh.paste(T(f(k),halo=None),(i*32,k*32))
sh.save(out+'/fx.png'); T(gem(0)).save(out+'/gem.png'); T(crown(0)).save(out+'/crown.png')
# coffins: 4 kinds, 3 frames (shut, cracked, open), 64x88
TIER=[('5a3a2a','3c2419','8a6040','c8a070'),('8f0d1a','520610','d02030','ff6a5a'),('6a2fc8','3a1580','9a6cff','d8c0ff'),('e09a1c','8a5608','ffcf3a','fff2b0')]
def coffin(t,k):
    b,dk,mi,hi=map(c,TIER[t]); im=Image.new('RGBA',(64,88)); d=ImageDraw.Draw(im); P=[(20,6),(44,6),(56,26),(46,82),(18,82),(8,26)]
    d.polygon(P,fill=dk)
    if k: 
        q=[(23,10),(41,10),(51,27),(43,78),(21,78),(13,27)]; d.polygon(q,fill=c('12060e'))
        for y in range(12,78,2): 
            for x in range(14,52): 
                if im.getpixel((x,y))==c('12060e') and (x+y)%4==0 and k==2: d.point((x,y),fill=hi)
    off={0:0,1:5,2:20}[k]; lid=[(x+off,y) for x,y in [(20,4),(44,4),(56,24),(46,80),(18,80),(8,24)]]
    if k==2: lid=[(x*.35+44,y+3) for x,y in [(20,4),(44,4),(56,24),(46,80),(18,80),(8,24)]]
    d.polygon(lid,fill=b); cx=sum(x for x,_ in lid)/6; f=.35 if k==2 else 1
    ins=[(cx+(x-cx)*.78,42+(y-42)*.86) for x,y in lid]; d.line(ins+[ins[0]],fill=mi,width=1); d.line([lid[5],lid[0],lid[1]],fill=hi,width=1)
    s=1 if k<2 else .4; y=24
    for sgn in(-1,1): d.polygon([(cx,y+3),(cx+sgn*5*s,y-3),(cx+sgn*13*s,y-6),(cx+sgn*11*s,y+1),(cx+sgn*12*s,y+6),(cx+sgn*7*s,y+4),(cx+sgn*3*s,y+9)],fill=hi)
    if k<2:
        g=T(gem(0)).resize((20,20),0); im.alpha_composite(g,(int(cx-10),42)); d.line([(cx-8,68),(cx+8,68)],fill=mi); d.line([(cx-6,72),(cx+6,72)],fill=mi)
    return outline(im)
co=Image.new('RGBA',(192,88*4))
for t in range(4):
    for k in range(3): co.paste(coffin(t,k),(k*64,t*88))
co.save(out+'/coffins.png')
b=Image.new('RGBA',(448,64+352),(34,24,44,255)); b.alpha_composite(sh); b.alpha_composite(co,(0,64)); b.resize((1344,1248),0).convert('RGB').save('/home/claude/art2/fxlook.png'); print(NAMES)
