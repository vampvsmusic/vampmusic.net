#!/usr/bin/env python3
"""Draws the whole crew, full body. python3 crew.py -> crew.png (one row each), crew.json (frame names), look.png (contact sheet).
Everybody shares one skeleton (hips, knees, feet, elbows, hands), so a new move is a new pose, not a new drawing.
Everybody faces the viewer turned a little to THEIR left (screen right). The site flips them to face the other way."""
import json,math
import numpy as np
from PIL import Image,ImageDraw
W,H,CX,GY,HIP,SH=120,144,58,139,101,73                       # frame, middle, ground, hip height, shoulder height
SEAT=109                                                     # where a ledge goes when they sit
K=(13,8,18)
def rgb(c): return tuple(int(c[i:i+2],16) for i in(0,2,4)) if isinstance(c,str) else c
def mul(c,f,t=(60,10,90),m=.12): c=rgb(c); return tuple(int(max(0,min(255,v*f*(1-m)+t[i]*m))) for i,v in enumerate(c))
def up(c,f=.28): return tuple(int(v+(255-v)*f) for v in rgb(c))
def sh(m,x,y):
    o=np.zeros_like(m); hh,ww=m.shape; o[max(0,y):hh+min(0,y),max(0,x):ww+min(0,x)]=m[max(0,-y):hh-max(0,y),max(0,-x):ww-max(0,x)]; return o
class Fig:
    def __init__(s): s.a=np.zeros((H,W,4),np.uint8); s.o=[0,0]
    def _m(s,fn): i=Image.new('L',(W,H)); fn(ImageDraw.Draw(i)); return np.array(i)>0
    def P(s,pts): q=[(round(x+s.o[0]),round(y+s.o[1])) for x,y in pts]; return s._m(lambda d:d.polygon(q,fill=255,outline=255))
    def E(s,x0,y0,x1,y1): return s._m(lambda d:d.ellipse([round(x0+s.o[0]),round(y0+s.o[1]),round(x1+s.o[0]),round(y1+s.o[1])],fill=255))
    def L(s,pts,w):                                          # a soft tube: sleeves, legs
        q=[(x+s.o[0],y+s.o[1]) for x,y in pts]; ws=w if isinstance(w,(list,tuple)) else [w]*len(q)
        def f(d):
            for (a,b),(c,e),w0,w1 in zip(q,q[1:],ws,ws[1:]):
                n=max(2,int(math.hypot(c-a,e-b)*1.5))
                for i in range(n+1): t=i/n; r=(w0+(w1-w0)*t)/2; x=a+(c-a)*t; y=b+(e-b)*t; d.ellipse([x-r,y-r,x+r-.6,y+r-.6],fill=255)
        return s._m(f)
    def put(s,m,c,line=1,shade=1,hi=1,only=None):
        if only is not None: m=m&only
        if line:
            d=m|sh(m,1,0)|sh(m,-1,0)|sh(m,0,1)|sh(m,0,-1); s.a[d&~m]=(*K,255)
        s.a[m]=(*rgb(c),255)
        if shade:
            q=m&~(sh(m,-3,0)&sh(m,-2,-2)); s.a[q]=(*mul(c,.66),255)
        if hi: q=m&~sh(m,1,1); s.a[q&~sh(m,1,0)]=(*up(c,.22),255)
        return m
    def grad(s,m,stops,line=1):                              # bands with a dithered seam, no smooth gradients
        if line: d=m|sh(m,1,0)|sh(m,-1,0)|sh(m,0,1)|sh(m,0,-1); s.a[d&~m]=(*K,255)
        for y,x in zip(*np.where(m)):
            yy=y-s.o[1]+(1.5 if (x+y)%2 else -1.5); c=stops[0][1]
            for t,k in stops:
                if yy>=t: c=k
            s.a[y,x]=(*rgb(c),255)
        q=m&~sh(m,-2,0); s.a[q]=[(*mul(tuple(p[:3]),.72),255) for p in s.a[q].tolist()]
    def box(s,c,x0,y0,x1,y1): x0,x1=round(x0+s.o[0]),round(x1+s.o[0]); y0,y1=round(y0+s.o[1]),round(y1+s.o[1]); s.a[max(0,y0):max(0,y1+1),max(0,x0):max(0,x1+1)]=(*(K if c=='k' else rgb(c)),255)
    def ln(s,c,pts,w=1):
        q=[(round(x+s.o[0]),round(y+s.o[1])) for x,y in pts]; s.a[s._m(lambda d:d.line(q,fill=255,width=w))]=(*(K if c=='k' else rgb(c)),255)
    def map(s,rows,pal,x,y,flip=0):
        for j,r in enumerate(rows):
            r=r[::-1] if flip else r
            for i,ch in enumerate(r):
                if ch in pal: s.box(pal[ch],x+i,y+j,x+i,y+j)
    def rim(s,c):                                            # the hot edge light from the paintings, on the left side only
        m=s.a[...,3]>0; core=m&sh(m,1,0)&sh(m,-1,0)&sh(m,0,1)&sh(m,0,-1); e=core&~sh(core,1,0); lum=s.a[...,:3].astype(int).sum(-1)
        ys=np.arange(H)[:,None]; e&=(lum>60)&(ys<130); s.a[e]=[(*[int(v*.35+k*.65) for v,k in zip(p[:3],rgb(c))],255) for p in s.a[e].tolist()]
    def im(s): return Image.fromarray(s.a)
# ---------------------------------------------------------------- heads: origin is the middle of the face, t turns it
def cans(f,c,t,r=18,top=-23,disc=1,pad='1a1830',y=-1,face=None):
    """over-ear headphones: near cup big, far cup thin"""
    band=f.E(-r-1,top-1,r+1,25)&~f.E(-r+2,top+2,r-2,25); lim=np.zeros_like(band); lim[:round(y+f.o[1])]=1; f.put(band&(lim>0),c,1,0,1)
    f.put(f.P([(-r-3,y-6),(-r+1,y-7),(-r+1,y+9),(-r-3,y+8)]),pad,1,0,0); f.put(f.E(-r-6,y-6,-r-1,y+8),c,1,1,1)
    f.put(f.P([(r-1,y-8),(r+3,y-7),(r+3,y+10),(r-1,y+10)]),pad,1,0,0); f.put(f.E(r,y-8,r+9,y+10),c,1,1,1)
    if disc: f.put(f.E(r+3,y-4,r+7,y+6),mul(c,.7),0,0,0); f.box(up(c,.6),r+4,y-3,r+5,y-1)
def girl_head(f,t=2,blink=0,talk=0,mood='half',lag=0,part='front'):
    """drawn like the rest of the crew: flat skin, one shade, one light. From the painting: chin up, heavy lids with a flicked lash, thick brows, full lips,
    wispy bangs, one long lock down the front running purple to pink, a hot orange strand on the other side"""
    S,S1,S2='db8a66','b5634c','f2ae86'; H0,H1,H2,H3,H4='21164f','3a2690','7436cf','d6249a','ff5fa8'; LK=[(-99,H1),(2,H2),(15,H3),(31,H4)]
    if part=='back':
        f.grad(f.P([(-18,-14),(0,-23),(18,-14),(20,6),(20+lag,28),(16+lag,41),(12+lag,34),(-10+lag,33),(-15+lag,42),(-20+lag,30),(-20,6)]),[(-99,H0),(8,'4a1f86'),(20,'8f1f86'),(31,'c22a86')]); neck(f,S); return
    f.put(f.P([(-15,-13),(-15,2),(-12,9),(-6,15),(-1,18),(4,18),(9,14),(13,8),(15,1),(15,-13),(0,-20)]),S)
    f.box('e9786f',-12+t,6,-8+t,7); f.box('e9786f',8+t,6,11+t,7)                                 # blush
    up_=mood=='open'
    for i,x in((0,-13),(1,3)):                                                                     # eyes: cat-shaped, heavy lid, a lash that flicks out and up. Both look the same way, off to the side
        q=lambda v,e: (x+t+(9-v if not i else v),e)                                                # v counts from her nose outward
        P=lambda c,v0,v1,e0,e1=None: [f.box(c,*q(v,e0),*q(v,e0 if e1 is None else e1)) for v in range(v0,v1+1)]
        if blink and not (talk==3 and i): P('k',1,2,2); P('k',2,7,3); P('k',7,9,2); P('k',9,10,1); P('b0446c',2,7,1); continue
        P('b0446c',2,8,-4); P('b0446c',1,9,-3)                                                     # shadow on the lid
        P('k',0,2,-1); P('k',1,9,-2); P('k',6,10,-3); P('k',9,11,-4); P('k',11,11,-5)              # lash line, thicker toward the outside
        for c,e in((0,-1),(0,0),(0,1))+(((0,2),) if up_ else ()): P('fff4ee',2 if e<1 else 3,8,e)
        for e in(-1,0,1)+((2,) if up_ else ()): f.box('7a35e0',x+t+5,e,x+t+7,e)
        f.box('16082e',x+t+6,-1,x+t+6,1); f.box('ffffff',x+t+5,-1,x+t+5,-1); P('k',1,1,0); P('k',9,9,-1,0); e=2 if not up_ else 3; P('k',3,8,e); P(S1,3,7,e+1)
    y=-3 if up_ or mood=='joy' else 0
    f.put(f.P([(-14+t,-8+y),(-10+t,-9+y),(-3+t,-6+y),(-3+t,-5+y),(-9+t,-7+y),(-14+t,-7+y)]),'150c38',0,0,0); f.put(f.P([(2+t,-7+y),(9+t,-10+y),(14+t,-9+y),(14+t,-8+y),(9+t,-8+y),(3+t,-5+y)]),'150c38',0,0,0)   # brows: angry on one side, up on the other
    f.box(S1,t-1,8,t+2,8); f.box(S1,t-2,7,t-2,7); f.box(S2,t,4,t+1,6)                               # nose
    x=t-4
    if talk==1: f.map(["..pp.pp..",".ppppppp.","ppkkkkkpp","pkwwwwwkp",".qkmmmkq.","..qqhqq..","...qqq..."],dict(p='a82458',k='3a0a22',m='7a1a44',w='ffffff',q='ff6fa6',h='ffd9e8'),x,10)
    elif talk==2: f.map(["..pp.pp..","..ppppp..",".pkkkkkp.",".pkmmmkp.",".qqkkkqq.","..qqhqq.."],dict(p='a82458',k='3a0a22',m='7a1a44',q='ff6fa6',h='ffd9e8'),x,10)
    elif talk==3 or mood=='joy': f.map([".......pp","..pp.pppk",".ppppppk.","kkkkkkkq.",".qqqhqq..","..qqqq..."],dict(p='a82458',k='5a1236',q='ff6fa6',h='ffd9e8'),x,9)
    else: f.map(["..pp.pp..",".ppppppp.","ppppppppp","kkkkkkkkk",".qqqhhqq.",".qqqqqqq.","..qqqqq.."],dict(p='a82458',k='5a1236',q='ff6fa6',h='ffd9e8'),x,10)
    f.box('6b2a34',9+t,9,9+t,9)                                                                    # beauty mark
    # hair: a dark cap, bangs that come apart in points, then the locks
    f.put(f.P([(-16,3),(-18,-8),(-13,-19),(-3,-24),(8,-23),(16,-15),(17,-3),(14,-12),(10,-17),(7,-12),(5,-17),(2,-10),(0,-17),(-3,-10),(-5,-16),(-8,-12),(-10,-16),(-13,-5),(-14,-10)]),H1,1,1,0)
    f.ln('5b45c8',[(-11,-15),(-5,-20),(3,-21)],2); f.ln('8f7cf0',[(-8,-18),(-2,-21)],1); f.ln(H0,[(1,-20),(3,-14)],1); f.ln(H0,[(8,-19),(8,-13)],1)
    f.grad(f.P([(-17,-6),(-14,-4),(-14,10),(-13+lag,26),(-16+lag,38),(-19+lag,24),(-18,6)]),LK); f.ln('ff9a3d',[(-17,-4),(-18,8),(-18+lag,30)],1)
    cans(f,'ffc02e',t,18,-25)
    f.grad(f.P([(9,-20),(15,-15),(18,-4),(18,12),(19+lag,28),(15+lag,45),(12+lag,38),(10+lag,47),(8+lag,32),(11,14),(13,0),(12,-9)]),LK); f.ln('a56bff',[(14,-10),(15,6)],1); f.ln('ff8cc8',[(14+lag*.5,18),(13+lag,34)],1)
def face(f,S,t,jaw=9,w=15,ear=0):
    if ear: f.put(f.P([(-w-3,-3),(-w+1,-3),(-w+1,6),(-w-2,4)]),S)
    f.put(f.P([(-w,-13),(-w,1),(-w+2,9),(-jaw,15),(-3,19),(4,19),(jaw,15),(w-2,9),(w,1),(w,-13),(0,-17)]),S)
def neck(f,S): f.put(f.P([(-5,12),(6,12),(7,27),(-7,27)]),mul(S,.7),1,0,0)
def slit(f,x,y,c,blink,w=8,look=0):
    if blink: f.box('k',x,y+2,x+w,y+3); return
    f.box('k',x-1,y-1,x+w,y+1); f.box('k',x,y+1,x+w,y+4); f.box(c,x+1,y+2,x+w-1,y+3); f.box(up(c,.75),x+3+look,y+2,x+4+look,y+3)
def mouth(f,x,talk,c='3a1220',smirk=0):
    if talk: f.box('k',x-4,12,x+4,15); f.box('f6f0ea',x-3,12,x+2,12); f.box('b8405a',x-1,14,x+2,15)
    else: f.ln(c,[(x-4,13+smirk),(x-1,13),(x+4,13-smirk)],1)
def silver_head(f,t=2,blink=0,talk=0,mood='',lag=0,part='front'):
    if part=='back': neck(f,'b06650'); return
    S='b06650'; face(f,S,t); f.put(f.P([(9,-14),(16,-11),(16,0),(11,-4)]),'5b3f86',0,0,0)
    slit(f,-12+t,-2,'ffd23d',blink); slit(f,3+t,-2,'ffd23d',blink); f.ln('k',[(-13+t,-6),(-4+t,-4)],2); f.ln('k',[(3+t,-4),(12+t,-7)],2)
    f.box(mul(S,.7),t+0,7,t+2,8); mouth(f,t,talk); f.ln('5b2838',[(9+t,5),(11+t,9)],1); f.ln('5b2838',[(12+t,5),(9+t,9)],1); f.ln('5b2838',[(8+t,12),(10+t,11)],1)
    f.put(f.P([(-16,-3),(-17,-12),(-12,-20),(-2,-24),(9,-22),(16,-14),(11,-15),(4,-14),(0,-9),(-3,-4),(-6,4),(-8+lag,12),(-10,2),(-12+lag,9),(-14,1)]),'e6e0ff'); f.ln('ffffff',[(-12,-14),(-6,-19),(2,-20)],2); f.ln('b3a5ea',[(-9,-6),(-4,-13)],1); f.ln('b3a5ea',[(-2,-10),(4,-16)],1)
    cans(f,'ff9a3d',t,18,-25)
def fang_head(f,t=2,blink=0,talk=0,mood='',lag=0,part='front'):
    if part=='back': neck(f,'96505e'); return
    S='96505e'; face(f,S,t,10,15,1); f.a[f._m(lambda d:d.arc([f.o[0]-19,f.o[1]+5,f.o[0]-14,f.o[1]+11],0,360,fill=255))]=(*rgb('ffc93d'),255)
    f.put(f.P([(-15,-6),(-18,-14),(-14,-13),(-15,-21),(-9,-17),(-6,-25),(-1,-18),(4,-26),(7,-18),(13,-22),(12,-15),(18,-15),(15,-6),(8,-11),(-8,-11)]),'efe6ff'); f.ln('b9a4e8',[(6,-14),(12,-17)],2)
    f.ln('k',[(-12+t,-7),(-4+t,-5)],2); f.ln('k',[(4+t,-5),(12+t,-7)],2)
    f.put(f.P([(-15,-4),(16,-4),(15,5),(5+t,5),(2+t,1),(-1+t,1),(-4+t,5),(-14,5)]),'17131f',1,0,1)
    if not blink:
        for x in(-11,5): f.put(f.P([(x+t,-2),(x+3+t,-2),(x+1+t,3),(x-1+t,3)]),'ffb52e',0,0,0)
    f.box(mul(S,.7),t,8,t+3,8); mouth(f,t,talk,'2a0c18',1); f.map(["ww","ww",".w"],dict(w='fff8ec'),t+(2 if not talk else -3),13)
def dreads_head(f,t=2,blink=0,talk=0,mood='',lag=0,part='front'):
    B='32509e'; locs=[[(0,-20),(-10,-27),(-18+lag,-24)],[(0,-20),(-6,-32),(-12+lag,-35)],[(1,-20),(2,-33),(5+lag,-37)],[(2,-20),(10,-31),(17+lag,-31)],[(2,-20),(13,-26),(21+lag,-20)]]
    if part=='back': neck(f,'80493a'); return
    S='80493a'; face(f,S,t); f.put(f.P([(-16,-4),(-16,-12),(-10,-19),(0,-22),(10,-19),(16,-12),(16,-4),(11,-9),(0,-12),(-11,-9)]),B)
    for x in(-8,-2,4,10): f.ln('1d2f66',[(x,-11),(x*.5+1,-20)],1)
    for q in locs: f.put(f.L(q,[5,4,3]),B,1,0,1); f.box('ffc93d',(q[1][0]+q[2][0])/2,(q[1][1]+q[2][1])/2,(q[1][0]+q[2][0])/2+1,(q[1][1]+q[2][1])/2+1)
    f.put(f.E(-5,-25,7,-16),B); f.ln('1d2f66',[(-3,-20),(4,-20)],1)
    slit(f,-12+t,-2,'ff9d2e',blink); slit(f,3+t,-2,'ff9d2e',blink); f.ln('k',[(-13+t,-6),(-4+t,-4)],2); f.ln('k',[(3+t,-4),(12+t,-6)],2)
    f.box(mul(S,.7),t,7,t+3,8); mouth(f,t,talk); f.box('241018',t-2,17,t+2,19); f.ln('241018',[(-6+t,11),(-5+t,10),(6+t,10),(7+t,11)],1); 
    for x,w in((-22,5),(17,8)): f.put(f.E(x,-8,x+w,9),'ffc93d'); f.put(f.E(x+2,-4,x+w-2,5),'2a1c4a',0,0,0)
def king_head(f,t=2,blink=0,talk=0,mood='',lag=0,part='front'):
    """smooth round head sunk into the collar, not a box"""
    if part=='back': return
    B='434093'; f.put(f.P([(-20,-6),(-17,-15),(-9,-20),(3,-21),(14,-18),(21,-9),(23,3),(21,14),(13,22),(-1,25),(-14,21),(-21,11)]),B)
    f.put(f.P([(-15,-14),(-7,-18),(2,-19),(-3,-15),(-12,-8)]),'6562c4',0,0,0); f.ln('2c2968',[(-14,17),(-3,21),(10,19)],1)
    if talk: f.put(f.P([(-12+t,8),(12+t,7),(9+t,15),(0+t,18),(-9+t,15)]),'4a0f2c',1,0,0); f.ln('ff5a7a',[(-4+t,15),(5+t,14)],2)
    else: f.ln('k',[(-13+t,6),(-8+t,11),(0+t,12),(8+t,10),(13+t,5)],1)
    for x,y in((-8,9),(-3,11),(4,11),(9,8)): f.map(["www",".w.",".w."] if x in(-8,9) else ["ww",".w"],dict(w='fff6e2'),x+t,y)
    R='ff9a2e'; L1='ff3b1f' if not blink else '8e1a14'
    for x0,x1 in((-16,-3),(2,15)):
        f.put(f.P([(x0+t,-7),(x1+t,-8),(x1-1+t,2),(x0+1+t,3)]),R,1,0,0); f.put(f.P([(x0+2+t,-5),(x1-2+t,-6),(x1-3+t,0),(x0+3+t,1)]),L1,0,0,0)
        if not blink: f.box('ffd23d',(x0+x1)/2-2+t,-4,(x0+x1)/2+2+t,-2); f.box('fff6c8',(x0+x1)/2-1+t,-3,(x0+x1)/2+t,-3)
    f.box(R,-3+t,-6,2+t,-5)
    for x,w,p in((-27,7,-21),(20,10,20)): f.put(f.P([(p-1,-9),(p+3,-9),(p+3,10),(p-1,10)]),'14121e',1,0,0); f.put(f.E(x,-10,x+w,11),'23213a'); f.put(f.E(x+2,-5,x+w-2,6),'5a57a8' if p>0 else '3a3870',0,0,0)
    f.put(f.P([(-15,-15),(-18,-34),(-9,-25),(-6,-37),(1,-26),(8,-38),(11,-25),(21,-34),(17,-15),(1,-18)]),'ffc02e')
    f.ln('fff0a8',[(-14,-24),(-13,-18)],2); f.ln('fff0a8',[(-6,-32),(-5,-22)],1); f.ln('fff0a8',[(4,-34),(4,-24)],1); f.put(f.P([(-15,-19),(1,-22),(17,-19),(17,-15),(1,-18),(-15,-15)]),'e09a1c',0,0,1)
    for x,y,c in((-10,-19,'ff3b4d'),(0,-21,'ffffff'),(10,-20,'ff3b4d')): f.box(c,x,y,x+2,y+1)
def rex_head(f,t=2,blink=0,talk=0,mood='',lag=0,part='front'):
    V='9440bc'; V2='5a2080'
    if part=='back': return
    j=4 if talk else 0; f.put(f.P([(-13,8),(6,10),(9,26),(-12,26)]),V2,1,0,0)
    f.put(f.P([(-14,8+j//2),(20,9+j),(25,12+j),(20,18+j),(-6,21+j),(-16,16)]),V2)
    if talk: f.put(f.P([(-6,9),(21,9),(21,13),(-6,14)]),'6b0f2a',0,0,0); f.ln('ff5a7a',[(0,13),(14,13)],1)
    f.put(f.P([(-23,2),(-21,-13),(-11,-19),(5,-18),(12,-11),(25,-8),(31,-2),(30,7),(20,10),(-2,10),(-12,16),(-20,13)]),V)
    f.ln('6b2a94',[(14,2),(24,3)],1); f.ln('6b2a94',[(-14,4),(-8,8)],1)
    for x in range(-3,29,5): f.map(["www","www",".w."],dict(w='fff4dc'),x,9)
    f.box('k',22,-5,24,-4); f.box('c78be0',13,-9,19,-8); f.box('c78be0',-12,-14,-6,-14)
    f.put(f.P([(-13,-11),(5,-10),(16,-8),(15,0),(6,0),(3,-3),(0,1),(-11,0)]),'f4f0ea',1,0,0); f.put(f.P([(-10,-8),(1,-7),(-1,-1),(-9,-2)]),'15121c',0,0,0); f.put(f.P([(7,-6),(13,-6),(12,-2),(7,-2)]),'15121c',0,0,0)
    if not blink: f.put(f.P([(-8,-7),(-4,-7),(-6,-3),(-8,-3)]),'ffffff',0,0,0); f.box('ffffff',9,-5,10,-4)
    f.put(f.P([(-20,-12),(-17,-22),(-7,-27),(5,-25),(12,-17),(11,-11),(2,-16),(-9,-17)]),'c02032'); f.put(f.P([(-20,-12),(-19,-17),(-8,-22),(4,-21),(12,-16),(11,-11),(2,-16),(-9,-17)]),'ffc02e',1,0,1)
    for x,y,c in((-14,-17,'e02a2a'),(-7,-20,'ffffff'),(0,-19,'e02a2a'),(6,-16,'ffffff')): f.put(f.P([(x,y-2),(x+2,y),(x,y+2),(x-2,y)]),c,0,0,0)
    f.put(f.E(-28,-11,-13,9),'17151f'); f.put(f.E(-25,-8,-16,6),'2c2a38',0,0,0); f.put(f.P([(-20,-6),(-17,-1),(-20,4),(-23,-1)]),'ffffff',0,0,0); f.put(f.P([(-20,-3),(-19,-1),(-20,1),(-21,-1)]),'17151f',0,0,0)
def dino_head(f,t=2,blink=0,talk=0,mood='',lag=0,part='front'):
    O='f2a33a'
    if part=='back':
        for x,y in((-15,-17),(-8,-22),(0,-24),(8,-20)): f.put(f.P([(x-4,y+8),(x-1,y-2),(x+4,y+8)]),'fff0c2')
        return
    j=3 if talk else 0; f.put(f.P([(-9,8),(7,8),(9,26),(-10,26)]),mul(O,.75),1,0,0)
    f.put(f.P([(-12,11+j),(17,11+j),(22,15+j),(15,20+j),(-6,20+j),(-14,15)]),'c9742a')
    if talk: f.put(f.P([(-8,11),(20,11),(20,15),(-8,15)]),'6b1f1f',0,0,0); f.ln('ff8a7a',[(2,15),(14,15)],1)
    f.put(f.P([(-18,3),(-17,-11),(-9,-17),(8,-17),(16,-11),(18,-3),(25,2),(26,9),(19,13),(-8,13),(-16,11)]),O); f.put(f.P([(6,8),(20,3),(24,6),(16,8)]),'ffd27a',0,0,0)
    f.box('k',19,3,20,4); f.ln('8a4a1a',[(-10,11),(-3,10),(20,11)],1); f.box('d8862a',-13,4,-12,6); f.box('d8862a',-9,7,-8,8)
    f.put(f.P([(-19,-7),(-18,-15),(-9,-20),(8,-20),(17,-15),(18,-8),(8,-11),(-9,-11)]),'6a2a8a'); f.ln('ff9ae0',[(-3,-17),(2,-14),(6,-17)],1)
    f.put(f.P([(-15,-9),(1,-9),(4,-6),(6,-9),(20,-8),(19,1),(8,1),(4,-3),(0,1),(-13,1)]),'1c1a3a',1,0,1)
    for a,b in((-12,-2),(8,17)): f.put(f.P([(a,-6),(b,-6),(b-1,-1),(a+1,-1)]),'c247c2',0,0,0); blink or f.put(f.P([(a+1,-6),(a+4,-6),(a+2,-1),(a+1,-1)]),'ffc4f4',0,0,0)
# ---------------------------------------------------------------- clothes and bodies
def shoe(f,x,y,c,side=1,sole='fff6ea'):
    f.put(f.P([(x-7,y-9),(x+3,y-10),(x+6,y-6),(x+11,y-4),(x+12,y),(x-7,y)] if side else [(x-7,y-6),(x-4,y-10),(x+4,y-10),(x+7,y-6),(x+8,y),(x-8,y)]),c)
    f.put(f.P([(x-8,y-1),(x+(12 if side else 8),y-1),(x+(12 if side else 9),y+1),(x-8,y+1)]),sole,1,0,0)
    f.ln('ffffff',[(x-(2 if side else 3),y-7),(x+(4 if side else 3),y-7)],1); f.ln(mul(c,.6),[(x-5,y-4),(x+(3 if side else -4),y-3)],1)
def chain(f,w,y,n=3,c='ffc02e'):
    for i in range(-w,w+1,2): yy=y+n-abs(i)*n/w*1.0*abs(i)/w; f.box('k',i-1,yy-1,i+1,yy+1); 
    for i in range(-w,w+1,2): yy=y+n-abs(i)*n/w*1.0*abs(i)/w; f.box(c if (i//2)%2 else 'ffe28a',i-1,yy-1,i,yy)
def bat(f,x,y,c='eef0f8'): f.map(["w...w...w","ww.www.ww","wwwwwwwww",".w.www.w.","....w...."],dict(w=c),x-4,y)
C=dict( # sw shoulder half width, hw hip half width, lw leg width, aw arm width
 girl=dict(sw=14,hw=9,lw=10,aw=8,top='1b1926',sleeve='1b1926',leg='2b2440',shoe='f3f0fa',sole='ff4fa0',skin='cb7c62',rim='ff8fd0',legL=39),
 king=dict(sw=23,hw=21,lw=15,aw=13,top='7a3aa6',sleeve='1b2140',leg='241f3c',shoe='2b2745',sole='ffb52e',skin='434093',rim='ff9a2e',legL=36,coat='1b2140'),
 rex=dict(sw=19,hw=16,lw=13,aw=11,top='1a1822',sleeve='15131b',leg='201d2c',shoe='15131b',sole='eef0f8',skin='9440bc',rim='d9b8ff',legL=37,coat='15131b'),
 fang=dict(sw=17,hw=11,lw=11,aw=9,top='ded6f2',sleeve='29306c',leg='1c2250',shoe='ff8a3d',sole='fff6ea',skin='96505e',rim='ff8a3d',legL=39,coat='29306c'),
 silver=dict(sw=17,hw=12,lw=11,aw=10,top='2b2560',sleeve='2b2560',leg='1c1a3e',shoe='3a3466',sole='ff9a3d',skin='b06650',rim='ff5f9e',legL=39),
 dreads=dict(sw=17,hw=11,lw=11,aw=10,top='5a2a80',sleeve='1e2146',leg='1a1c3a',shoe='ff9a3d',sole='fff6ea',skin='80493a',rim='ff7a4d',legL=39,coat='1e2146'),
 dino=dict(sw=18,hw=13,lw=13,aw=11,top='5a1f6e',sleeve='e6e0f2',leg='2a3270',shoe='8a2a7a',sole='fff6ea',skin='f2a33a',rim='ff9ae0',legL=36,coat='e6e0f2'),
 spirit=dict(sw=12,hw=11,lw=9,aw=8,top='f3eeff',sleeve='2f3052',leg='f3eeff',shoe='f3eeff',sole='d9ccff',skin='f3eeff',rim='ffffff',legL=36))
HEAD=dict(girl=girl_head,king=king_head,rex=rex_head,fang=fang_head,silver=silver_head,dreads=dreads_head,dino=dino_head)
def guitar(f,ch,P):
    b,n=('ef5a2a','6b2a3a') if ch=='spirit' else ('d0329c','5a2030'); s=P.get('strum',0); r=P.get('ring',0); tip=P.get('neck',(30,-20) if ch=='spirit' else (37,-6)); bx,by=(-8,16) if ch=='spirit' else (-6,18)
    f.put(f.L([(bx+6,by-3),tip],[4,4]),n,1,0,1); f.put(f.P([(tip[0]-2,tip[1]+2),(tip[0]+1,tip[1]-4),(tip[0]+8,tip[1]-7),(tip[0]+7,tip[1]-1),(tip[0]+2,tip[1]+4)]),b if ch=='spirit' else 'ffc27a')
    f.put(f.P([(bx-13,by+3),(bx-11,by-5),(bx-4,by-4),(bx+2,by-9),(bx+8,by-6),(bx+6,by-1),(bx+9,by+4),(bx+4,by+11),(bx-3,by+9),(bx-9,by+12)]),b); f.put(f.P([(bx-6,by),(bx+2,by-4),(bx+5,by+2),(bx,by+7),(bx-6,by+5)]),'fff4e2',0,0,0)
    f.box('k',bx-4,by+2,bx+1,by+3)
    for o in(0,2): f.ln('ffffff' if r else 'cfc8dc',[(bx-3,by+2+o),((bx+tip[0])/2,(by+tip[1])/2+o+(1 if r==1 else -1 if r==2 else 0)),(tip[0],tip[1]+o)],1)
def body(ch,P):
    c=C[ch]; f=Fig(); g=P.get; ox,oy=g('ox',0),g('oy',0); sd=g('side',0); t=g('t',2); lean=g('lean',0); sw,hw=c['sw'],c['hw']
    if sd: sw=round(sw*.86); hw=round(hw*.9)
    leg=c['legL']; hy=GY-leg+oy; sy=hy-(28 if ch not in('king',) else 31); hx=g('hx',0)+lean*1.3; hdy=g('hy',0)
    head=(CX+ox+hx,sy-(20 if ch not in('king','rex','dino') else 17)+hdy); lag=g('lag',0)
    f.o=list(head); HEAD[ch](f,t,part='back',lag=lag)
    HX,HY=CX+ox,hy; f.o=[HX,HY]; LT=g('legs',((-hw*.5,leg*.5),(-hw*.6,leg),(hw*.5,leg*.5),(hw*.6,leg)))
    SX=CX+ox+lean
    def leg_(i,k,ft):
        f.o=[HX,HY]; lw=c['lw']; f.put(f.L([(i*hw*.5,-1),k,(ft[0],ft[1]-5)],[lw+1,lw+2,lw+4] if ch=='girl' else [lw+2,lw+4,lw+2]),c['leg'])
        lo,hi_=mul(c['leg'],.55),up(c['leg'],.2); w=lw/2
        f.ln(lo,[(k[0]-w,k[1]-1),(k[0]+1,k[1]+1)],1); f.ln(lo,[(k[0]+w,k[1]+4),(k[0]-1,k[1]+5)],1); f.ln(hi_,[(k[0]-w+1,k[1]-6),(k[0]-w+1,k[1]-2)],1)
        f.ln(lo,[(ft[0]-w,ft[1]-11),(ft[0]+w-2,ft[1]-10)],1); f.ln(lo,[(ft[0]-w+2,ft[1]-8),(ft[0]+w,ft[1]-7)],1)
        if ch=='dino': f.put(f.L([(ft[0]-4,ft[1]-8),(ft[0]+4,ft[1]-8)],4),'7a86d6',1,0,1)
        if ch in('girl','silver'): f.ln('ff5f9e' if ch=='girl' else 'ff9a3d',[(k[0]+c['lw']/2-2,k[1]-5),(ft[0]+c['lw']/2-2,ft[1]-9)],1)
        shoe(f,ft[0],ft[1],c['shoe'],1 if sd or g('feet') else 0,c['sole'])
    def arm(i,e,h,near):
        f.o=[SX,sy]; s=(i*(sw-1),4); a=c['aw']; f.put(f.L([s,(s[0]+e[0],s[1]+e[1]),(s[0]+h[0],s[1]+h[1])],[a+2,a+2,a-1]),c['sleeve'])
        ex,ey=s[0]+e[0],s[1]+e[1]; lo=mul(c['sleeve'],.55); f.ln(lo,[(ex-a/2,ey-1),(ex,ey+1)],1); f.ln(lo,[(ex-a/2+1,ey+3),(ex+1,ey+4)],1); f.ln(up(c['sleeve'],.3),[(s[0]-a/2+2,s[1]+1),(ex-a/2+1,ey-5)],1)
        if ch not in('rex',): cx_,cy_=s[0]+h[0],s[1]+h[1]; f.box(c['rim'] if ch!='dino' else 'c9bfe0',cx_-a/2+1,cy_-1,cx_+a/2-2,cy_)
        if ch=='dreads': f.ln('ff5f9e',[(s[0]-i*0+i*(a/2-2),s[1]+3),(s[0]+e[0]+i*(a/2-2),s[1]+e[1])],1)
        if ch=='rex': [f.put(f.P([(s[0]+d-2,s[1]-4),(s[0]+d,s[1]-10),(s[0]+d+2,s[1]-4)]),'eef0f8',1,0,0) for d in((-5,0) if i<0 else (0,5))]
        dx,dy=h[0]-e[0],h[1]-e[1]; n=math.hypot(dx,dy) or 1; q=(s[0]+h[0]+dx/n*3,s[1]+h[1]+dy/n*3); r=3 if ch in('girl','spirit') else 5 if ch in('king','rex') else 4
        f.put(f.E(q[0]-r,q[1]-r,q[0]+r,q[1]+r),c['skin'])
        if ch in('fang','dreads') and near: f.box('ffc93d',q[0]-r,q[1]-r-1,q[0]+r,q[1]-r)
        return SX+q[0],sy+q[1]
    A=g('arms',((-3,12),(-3,24),(3,12),(3,24))); hands={}
    if ch=='rex': f.o=[HX,HY]; f.put(f.L([(-6,-6),(-24,12+g('tail',0)),(-40,18+g('tail',0)*2),(-50,10+g('tail',0)*2)],[14,11,7,3]),c['skin'])
    if ch=='dino': f.o=[HX,HY]; f.put(f.L([(-5,-4),(-20,14+g('tail',0)),(-34,20+g('tail',0)*2)],[12,9,4]),c['skin'])
    if c.get('coat') and ch=='king':                                             # long coat behind him
        f.o=[SX,sy]; w=g('coat',0); f.put(f.P([(-sw-2,2),(sw+2,2),(sw+9+w,28),(sw+10+w,50),(sw-3,55),(-sw+3,55),(-sw-10+w,50),(-sw-9+w,28)]),mul(c['coat'],.8))
    front=g('armsfront',0)
    if sd: leg_(1,LT[2],LT[3]); hands['R']=arm(1,A[2],A[3],0); leg_(-1,LT[0],LT[1])
    else: leg_(-1,LT[0],LT[1]); leg_(1,LT[2],LT[3])
    f.o=[SX,sy]; hd=hy-sy; dx=HX-SX                                              # torso
    if ch=='girl': f.put(f.P([(-sw,5),(-9,-1),(9,-1),(sw,5),(sw+1,16),(sw-1+dx,hd+4),(-sw+1+dx,hd+4),(-sw-1,16)]),c['top'])
    else: f.put(f.P([(-sw,4),(-7,-1),(7,-1),(sw,4),(sw+(3 if ch=='king' else 0),hd*.6),(hw+2+dx,hd+3),(-hw-2+dx,hd+3),(-sw-(3 if ch=='king' else 0),hd*.6)]),c['top'])
    x=t*.8
    if ch=='girl':
        f.put(f.P([(-11,-9),(-9,-10),(9,-10),(12,-8),(12,3),(-11,3)]),'211e2b'); f.ln('ffd9ee',[(12,-8),(12,1),(sw,5)],1); f.ln('8c88a0',[(x-1,2),(x-3,16)],1); bat(f,x-1,-1)
        f.map(["w...pp.pp","ww.ppppp.",".www.p...","..ww.wwww","..w.w.ww."],dict(w='ffffff',p='ff5fb0'),2,10)
        for i in range(-sw+2,sw-1,3): f.ln('ffffff',[(i+dx,hd+4),(i+dx,hd+1+(i%2))],1)
    if ch=='king':
        f.put(f.P([(-15,20),(15,20),(17,32),(-17,32)]),mul(c['top'],.88),1,0,1)
        for i in range(6): f.ln('ff7a3d' if i%2 else 'ffffff',[(-10+i*4,12),(-8+i*4,17)],1)
        f.ln('ffffff',[(-11,17),(13,17)],1)
        cw=g('coat',0); 
        for i in(-1,1): f.put(f.P([(i*(sw+3),0),(i*13,-2),(i*14,16),(i*(20)+cw*.5,46),(i*(sw+11)+cw,48),(i*(sw+10)+cw,24)]),c['coat'])
        [f.ln('ffb52e',[(i*14,18),(i*20+cw*.5,45)],1) for i in(-1,1)]; f.box('ff5f9e',-sw-3,18,-sw+1,21); f.box('ff9a2e',sw+1,14,sw+3,16)
    if ch=='rex':
        f.put(f.P([(-9,-4),(9,-4),(10,4),(-10,4)]),'2a2835'); f.ln('8a8698',[(x,2),(x,16)],1); bat(f,x,5)
        for i in range(5): f.ln('ffffff',[(-9+i*4,14),(-8+i*4,19)],1)
        for i in(-1,1): f.put(f.P([(i*(sw+1),2),(i*10,0),(i*11,14),(i*12,hd+4),(i*(sw+2),hd+5)]),c['coat']); f.ln('eef0f8',[(i*11,8),(i*12,hd+3)],1); f.put(f.P([(i*(sw+3),-3),(i*8,-4),(i*9,9),(i*15,5)]),'26232f'); f.box('eef0f8',i*13,3,i*13+1,4)
    if ch=='fang':
        for i in(-1,1): f.put(f.P([(i*sw,3),(i*7,-1),(i*7,14),(i*8,hd+4),(i*(hw+4),hd+4)]),c['coat'])
        f.ln('4a1a30',[(-4,1),(-2,4)],1); chain(f,6,5,7)
        for i in(-1,1): f.put(f.E(i*9-4,-4,i*9+4,7),'ff2f8a'); f.box('ffc93d',i*9-1,0,i*9+1,3)
        for i in(-1,1): f.ln('ff8a3d',[(i*8,15),(i*9,hd+3)],1); f.ln(mul(c['coat'],.55),[(i*13,17),(i*(hw+3),19)],1)
        bat(f,14,9,'ffc93d')
    if ch=='silver':
        f.put(f.P([(-13,-2),(0,4),(13,-2),(15,6),(0,11),(-15,6)]),'3a3380'); f.put(f.P([(-10,18),(10,18),(12,27),(-12,27)]),'231e52',1,0,1); f.ln('ff9a3d',[(-14,12),(14,12)],1); f.ln('ff5f9e',[(-14,14),(14,14)],1); chain(f,6,5,9); f.ln('ffc02e',[(-4,6),(0,19),(4,6)],1)
    if ch=='dreads':
        for i in(-1,1): f.put(f.P([(i*sw,3),(i*7,-2),(i*6,14),(i*8,hd+4),(i*(hw+4),hd+4)]),c['coat']); f.ln('ff5f9e',[(i*7,0),(i*6,14),(i*8,hd+3)],1)
        bat(f,-14,9,'ff9a3d'); f.ln(mul(c['coat'],.5),[(11,17),(15,18)],1); f.ln('e4e4f0',[(-4,0),(0,12),(4,0)],1); glow=g('glow',0); f.put(f.E(-3,10,3,17),'ff9a2e'); f.box('fff2b0' if glow else 'ffd23d',-1,12,1,14)
    if ch=='dino':
        for i in(-1,1): f.put(f.P([(i*sw,3),(i*8,-2),(i*8,14),(i*10,hd+6),(i*(hw+5),hd+6)]),c['coat']); f.put(f.P([(i*13,-3),(i*6,-2),(i*9,10),(i*14,4)]),'ffffff')
        f.ln('ffc02e',[(-4,0),(1,11),(5,0)],1); f.box('ffc02e',0,10,2,14); f.box('8a5cff',10,8,13,9)
    prop=P.get('prop'); f.o=[SX,sy]
    if prop: prop(f,0)
    if ch=='dino' and not g('noaxe'): f.ln('2a1c4a',[(9,1),(-14,20)],3); guitar(f,ch,P)
    if ch!='king' or not g('headfront',1): pass
    if ch in('king','rex'):                                                     # collars stand up behind the jaw
        f.o=[SX,sy]
        if ch=='king':
            for i in(-1,1): f.put(f.P([(i*8,6),(i*19,-12),(i*39,-24),(i*34,-9),(i*41,-4),(i*28,10)]),c['coat'])
            f.put(f.P([(-16,-3),(0,3),(16,-3),(17,3),(0,9),(-17,3)]),mul(c['top'],1.1))
    front or None
    if not front:
        if not sd: hands['R']=arm(1,A[2],A[3],0)
        hands['L']=arm(-1,A[0],A[1],1)
    f.o=list(head); HEAD[ch](f,t,g('blink',0),g('talk',0),g('mood','half') if ch=='girl' else '',lag)
    if ch=='king':
        f.o=[SX,sy]; f.put(f.P([(-21,-3),(-12,3),(0,6),(12,3),(21,-3),(20,8),(0,16),(-20,8)]),'8a48b8'); f.ln('5a2a80',[(-15,5),(0,10),(15,5)],1)
        f.ln('d9c2f0',[(-4,12),(-4,20)],1); f.ln('d9c2f0',[(5,12),(5,19)],1); chain(f,13,8,11); f.put(f.E(9,0,18,9),'23213a'); f.put(f.E(11,2,16,7),'5a57a8',0,0,0)
    if front:
        if not sd: hands['R']=arm(1,A[2],A[3],0)
        hands['L']=arm(-1,A[0],A[1],1)
    f.o=[SX,sy]
    if prop: prop(f,1)
    f.rim(c['rim']); f.o=[0,0]
    if g('fx'): f.o=[CX,0]; g('fx')(f)
    return f
def ghost(P):
    """Spirit is one white shape from hair to tail, like a drop of light with goggles and a guitar"""
    f=Fig(); g=P.get; c='f3eeff'; oy=g('oy',0); ox=g('ox',0); w=g('wisp',0); ln=g('lean',0); f.o=[CX+ox,GY+oy-2]; s=[0,2,0,-2]; a=lambda i:s[(w+i)%4]
    sit=g('sit',0); y=-95; q=[(-15+ln,y+3),(-17+ln,y+16),(-14+ln*.8,y+28),(-17+ln*.5,y+38),(-19,y+56),(-21+a(0),y+74),(-15+a(1),y+84),(-12+a(1),y+78),(-6+a(2),y+92),(0+a(3),y+80),(6+a(3),y+90),(10+a(0),y+78),(17+a(1),y+84),(19+a(2),y+72),(18,y+56),(17+ln*.5,y+38),(14+ln*.8,y+28),(17+ln,y+16),(15+ln,y+3),(0+ln,y-6)]
    f.put(f.P(q),c,1,0,0); m=f.P(q); sd=m&~(sh(m,-5,0)); f.a[sd]=(*rgb('cdbdf5'),255); sd=m&~sh(m,-2,0); f.a[sd]=(*rgb('a996e6'),255)
    ys,xs=np.where(m)                                                            # the light inside him moves: a drifting weave, not a flat fill
    for yy,xx in zip(ys,xs):
        r=yy-f.o[1]
        if r>-52 and ((xx*2+int(yy*1.0)+w*3+int(3*math.sin(yy*.35+w*1.57)))%11==0) and (xx+yy)%2: f.a[yy,xx]=(*rgb('bfe9ff' if (yy//6)%2 else 'ffc9f2'),255)
        if r>-22 and (xx+yy)%2 and (r+22)/22>((xx*7+yy*3)%10)/10: f.a[yy,xx]=0
    f.o=[CX+ox+ln,GY+oy-2+y+15+g('hy',0)]
    f.put(f.P([(-15,-9),(-22+a(0),-13),(-16,-15),(-21,-24),(-11,-20),(-11,-31),(-4,-23),(3+a(1)*.5,-34),(7,-24),(16,-29),(14,-20),(22,-19),(16,-12),(10,-14),(0,-12),(-10,-14)]),'ffffff',1,0,0); f.ln('cdbdf5',[(8,-16),(14,-21)],2); f.ln('cdbdf5',[(-1,-17),(2,-26)],1)
    t=g('t',2); G='ffb52e'; f.box(G,t-1,-2,t+2,0)
    for x in(-17+t,1+t):
        f.put(f.E(x,-9,x+16,8),G); f.put(f.E(x+3,-6,x+13,5),'4a1260',0,0,0)
        if g('blink'): f.box('b77ad0',x+4,0,x+12,0)
        elif g('wave'):
            for i,h in enumerate((2,5,3,6,2)): h=(h+w*2)%6+1; f.box('ff7ad8',x+4+i*2,-h//2,x+4+i*2,h//2)
        else: f.ln('ff9ae0',[(x+5,2),(x+9,-4)],2); f.box('ffffff',x+10,-3,x+11,-2)
    if g('talk'): f.put(f.E(t-3,10,t+4,15),'5a3a9a',0,0,0)
    else: f.ln('b5a4ea',[(t-3,12),(t,13),(t+4,12)],1)
    f.o=[CX+ox+ln*.5,GY+oy-2+y+36]
    arms=g('arms',((-6,12),(-2,20),(8,6),(16,2))); 
    def arm(i,e,h): s=(i*12,0); f.put(f.L([s,(s[0]+e[0],s[1]+e[1]),(s[0]+h[0],s[1]+h[1])],[7,7,6]),c,1,1,0); f.put(f.E(s[0]+h[0]-3,s[1]+h[1]-3,s[0]+h[0]+3,s[1]+h[1]+3),'ffffff',1,0,0)
    if g('noaxe'): arm(1,arms[2],arms[3]); arm(-1,arms[0],arms[1])
    else: f.ln('ff9a2e',[(9,-4),(-14,14)],3); f.o[1]+=2; guitar(f,'spirit',P); f.o[1]-=2; arm(1,arms[2],arms[3]); arm(-1,arms[0],(arms[1][0],arms[1][1]+g('strum',0)))
    if g('fade'): f.a[...,3]=(f.a[...,3]*g('fade')).astype(np.uint8)
    f.o=[CX,0]; g('fx') and g('fx')(f); return f
# ---------------------------------------------------------------- props and little effects
NOTE=["..kkkk","..kwwk","..kkkw".replace('w','k'),"..k..k","kkk.kk","kkkkkk"]
def note(f,x,y,c,big=1): f.map(["..www","..w.w","..w..","www..","www.."] if big else [".w",".w","ww"],dict(w=c),x,y)
def notes(k,l=(-44,60),r=(38,50),a='ffffff',b='ff7ad8'): return lambda f:(note(f,l[0]+k%2*2,l[1]-k*4,a),note(f,r[0]-k%2*2,r[1]-(k+2)%4*4,b,k%2))
def table(f,w=30,y=26,c='2a2738',legs=1):
    f.put(f.P([(-w,y),(w,y),(w+3,y+7),(-w-3,y+7)]),c)
    if legs: [f.put(f.P([(i*(w-3)-1,y+8),(i*(w-3)+2,y+8),(i*(w-1)+2,GY-f.o[1]),(i*(w-1)-1,GY-f.o[1])]),'1a1826',1,0,0) for i in(-1,1)]
def deck(k):
    def p(f,front):
        if front: return
        table(f,30,20); f.put(f.P([(-28,15),(28,15),(30,21),(-30,21)]),'3a3648')
        for x in(-14,14): f.put(f.E(x-11,14,x+11,21),'0f0e14'); f.put(f.E(x-3,16,x+3,19),'e02a2a',0,0,0); a=k*1.57; f.box('ffffff',x+7*math.cos(a),17.5+2*math.sin(a),x+7*math.cos(a)+1,17.5+2*math.sin(a))
    return p
def pads(k):
    def p(f,front):
        if front: return
        table(f,26,21); f.put(f.P([(-18,12),(18,12),(21,22),(-21,22)]),'2f2c40')
        for r in range(3):
            for c in range(4): on=(c*3+r*5+k*2)%7==0; f.box(('ff4f9a','ffc93d','4fe8ff','9a6cff')[c] if on else '56516e',-14-r+c*8,13+r*3,-9-r+c*8,14+r*3)
    return p
def board(k):
    def p(f,front):
        if front: return
        table(f,32,21); f.put(f.P([(-28,12),(28,12),(32,22),(-32,22)]),'2f2c40')
        for i in range(8): v=[(1,5,3,6,2,4,5,1),(2,4,4,5,3,4,3,2),(4,3,5,4,4,2,2,3),(3,4,4,5,3,3,4,2)][k][i]; f.ln('6a6684',[(-24+i*7,14),(-25+i*7.2,20)],1); f.box('ff9a3d' if i!=3 else 'ffffff',-26+i*7,13+v,-23+i*7,14+v)
        [f.box('5cf2a0' if j<3+(k+i)%3 else '3a3648',18+i*4,13-0+3-j,20+i*4,13+3-j) for i in(0,1) for j in range(3)]
    return p
def book(k):
    def p(f,front):
        if not front: return
        f.put(f.P([(-10,16),(0,19),(10,16),(12,25),(0,28),(-12,25)]),'fff8ec'); f.ln('k',[(0,19),(0,28)],1)
        for i in range(3): f.ln('8a86a0',[(-8,19+i*2),(-8+(6 if i<k else 3 if i==k else 0),20+i*2)],1)
        x=-4+k*2; f.ln('k',[(x,21+k),(x+6,13+k)],3); f.ln('ffc93d',[(x,21+k),(x+6,13+k)],1)
    return p
def micp(x,y):
    def p(f,front):
        if front: f.put(f.L([(x,y+3),(x-1,y+11)],[3,3]),'3a3650'); f.put(f.E(x-3,y-4,x+4,y+3),'6a6684'); f.box('d8d6ea',x-1,y-3,x,y-2)
    return p
def cup(x,y,tilt=0):
    def p(f,front):
        if front: f.put(f.P([(x-3,y-5),(x+4,y-5+tilt),(x+3,y+4+tilt),(x-2,y+4)]),'fff6ea'); f.box('ff9a3d',x-2,y-1,x+3,y+1); f.box('5a2a1a',x-2,y-5,x+3,y-5)
    return p
def sub(x,y,n):
    def p(f,front):
        if front: f.put(f.P([(x-9,y-3),(x+9-n*3,y-3),(x+9-n*3,y+4),(x-9,y+4)]),'e0a050'); f.box('5cc060',x-8,y,x+7-n*3,y); f.box('e04a3a',x-8,y+1,x+7-n*3,y+1)
    return p
def boom(x,y,k):
    def p(f,front):
        if front: return
        f.put(f.P([(x-13,y-8),(x+13,y-8),(x+13,y+8),(x-13,y+8)]),'2f2c40'); f.put(f.P([(x-8,y-12),(x+8,y-12),(x+8,y-9),(x-8,y-9)]),'56516e',1,0,0); r=k%2
        for i in(-7,7): f.put(f.E(x+i-5-r,y-4-r,x+i+5+r,y+6+r),'8a86a8'); f.put(f.E(x+i-2,y-1,x+i+2,y+3),'14121e',0,0,0)
        for i in range(3): f.box('ff7a3d',x-1+i*2-1,y-6,x-1+i*2-1,y-3-[0,2,1,2][(k+i)%4]+1)
    return p
def ball(x,y):
    return lambda f,front: front and f.put(f.P([(x-3,y-2),(x,y-4),(x+3,y-2),(x+3,y+2),(x,y+3),(x-3,y+2)]),'fff8ec')
def phone(x,y): return lambda f,front: front and (f.put(f.P([(x-3,y-5),(x+3,y-5),(x+3,y+5),(x-3,y+5)]),'1a1826'),f.box('8fe8ff',x-2,y-4,x+2,y+3))
def zz(k): return lambda f:[f.map(["www",".w.".replace('.','.'),"w..","www"] if 0 else ["wwww","..w.",".w..","wwww"],dict(w='cfc6f0'),18+i*7,58-i*9-k*2) for i in range(1+k%3)]
# ---------------------------------------------------------------- the moves
Y=[0,1,2,1]
def frames(ch):
    c=C[ch]; gh=ch=='spirit'; big=ch in('king','rex'); L=c['legL']; hw=c['hw']
    mk=(lambda **P:ghost(P)) if gh else (lambda **P:body(ch,P)); F=[]; idx={}
    def add(name,l): idx[name]=[len(F),len(l)]; F.extend(l)
    gtr=ch in('dino','spirit'); GA=((-6,10),(3,14),(7,9),(12,3)) if ch=='dino' else ((-7,8),(2,17),(9,4),(15,-1))
    base=dict(arms=GA) if gtr else dict(arms=((-7,11),(1,20),(6,12),(5,24)) if not big else ((-5,13),(-3,24),(5,13),(3,24)))
    if ch=='king': base=dict(arms=((-6,13),(4,20),(6,13),(-4,20)))
    lg=lambda a,b: ((-hw*.5-a*.3,L*.5),(-hw*.6,L-b),(hw*.5+a*.3,L*.5),(hw*.6,L-b))
    def st(k,**x):
        d=dict(base); 
        if ch=='girl': d.update(arms=((-7,10),(1,20),(6,12),(3,25)),lean=1,hx=-1,pocket=1)
        d.update(oy=[0,1,1,0][k] if not gh else [0,-1,-2,-1][k],legs=((-hw*.55-1,L*.5),(-hw*.6-1,L-[0,1,1,0][k]),(hw*.7+4+[0,1,1,0][k],L*.44),(hw*.8+6,L-[0,1,1,0][k])),lag=[0,0,1,1][k],wisp=k,tail=[0,1,2,1][k]); d.update(x); return d
    add('idle',[mk(**st(k)) for k in range(4)]); add('blink',[mk(**st(0,blink=1))])
    ta=[None,((-5,10),(-12,6),(3,12),(1,23)),((-5,11),(-10,12),(4,11),(9,9)),None] if not gtr else [None]*4
    add('talk',[mk(**st(k,talk=[1,0,2,0][k] if ch=='girl' else [1,0,1,0][k],t=[2,3,2,1][k],**(dict(arms=ta[k]) if ta[k] else {}))) for k in range(4)])
    add('look',[mk(**st(0,t=-1,hx=-1)),mk(**st(1,t=-4,hx=-2,blink=0))])                    # turns the head the other way
    st6=[(9,-8),(5,-3),(-1,3),(-8,9),(-4,5),(2,0)]; W6=[]
    for k in range(6):
        p=k/6*2*math.pi; s=math.sin(p); s2=math.sin(p+math.pi); r=9 if not big else 8
        def ft(q): v=math.sin(q); lift=max(0,math.cos(q))*7; return (v*r,L-lift)
        a=ft(p); b=ft(p+math.pi); kn=lambda q:(math.sin(q)*r*.55+3+max(0,math.cos(q))*3,L*.5-max(0,math.cos(q))*2)
        dy=[1,0,-1,1,0,-1][k]; fix=lambda z:(z[0],z[1]-dy)
        ar=((-s*7,11),(-s*12+2,21),(-s2*7,11),(-s2*12+2,21)); d=dict(side=1,t=5,oy=dy,legs=(fix(kn(p)),fix(a),fix(kn(p+math.pi)),fix(b)),arms=ar if not gtr else GA,lag=-3 if k%3 else -2,wisp=k,lean=2,tail=[0,1,2,1,0,-1][k],coat=[-2,-3,-4,-2,-3,-4][k],noaxe=0)
        if gh: d.update(oy=[0,-2,-3,-2,0,1][k],lean=6,t=4)
        W6.append(mk(**d))
    add('walk',W6)
    wv=[(8,-9),(4,-12),(8,-9),(12,-7)]; up1=lambda k:((-3,12),(-1,23),(9,0),(9+wv[k][0]*.6-3,-10+wv[k][1]*.4))
    if ch=='king': up1=lambda k:((-6,13),(4,20),(12,2),(13+[0,-3,0,4][k],-9))
    add('wave',[mk(**st(k%2,arms=up1(k) if not gh else ((-7,8),(2,17),(8,-6),(10+[0,-3,0,3][k],-16)),talk=3 if ch=='girl' else (k<2)*1,mood='joy' if k in(1,2) else 'half',armsfront=1)) for k in range(4)])
    sw=[0,2,4,2]; d0=SEAT-(GY-L)-6
    def sit(k,**x):
        a,b=sw[k],4-sw[k]; d=dict(base); arms=((-6,10),(-7,20),(6,10),(7,20)) if not gtr else GA
        if ch=='king': arms=((-6,13),(4,20),(6,13),(-4,20))
        d.update(oy=d0,legs=((-hw*.7,7),(-hw*.75+a-2,26-a*.5),(hw*.7,7),(hw*.75+b-2,26-b*.5)),arms=arms,wisp=k,feet=0,lag=[0,1,1,0][k],tail=-6)
        if gh: d.update(oy=8)
        d.update(x); return d
    add('sit',[mk(**sit(k)) for k in range(4)]); add('sitlook',[mk(**sit(1,t=-3,hx=-1)),mk(**sit(2,t=5,hx=1))])
    add('sittalk',[mk(**sit(k,talk=k%2)) for k in(0,1)])
    J=dict(legs=((-hw*.9,L*.3),(-hw*.8-3,L*.62),(hw*.9,L*.3),(hw*.8+5,L*.55)),arms=((-9,2),(-14,-9),(9,2),(14,-9)),oy=-3,mood='open',talk=1,lag=0,noaxe=0,armsfront=1,hy=-1)
    if gtr: J.update(arms=GA)
    add('jump',[mk(**dict(J,wisp=1)),mk(**dict(J,oy=-6,wisp=2,legs=((-hw*.8,L*.4),(-hw*.6,L*.8),(hw*.8,L*.4),(hw*.6+3,L*.75))))])
    add('land',[mk(**st(0,oy=9,legs=((-hw*.9-6,L*.32),(-hw*.8,L-9),(hw*.9+6,L*.32),(hw*.8,L-9)),blink=1,hy=2))])
    add('nap',[mk(**sit(0,blink=1,hy=3+k,hx=3,t=3,fx=zz(k))) for k in range(3)])
    E=ACT[ch](mk,st,sit,GA); add('actA',E[0]); add('actB',E[1])
    H4=[]                                                                        # just an arm sticking up from below, waving
    for k in range(4):
        f=Fig(); f.o=[CX,GY]; w=[-5,3,9,3][k]; a=c['aw']+2; r=6 if big else 4 if ch in('girl','spirit') else 5; x,y=w*1.5,-40
        f.put(f.L([(0,8),(0,-16),(w,-34)],[a+2,a,a-1]),c['sleeve']); f.put(f.E(x-r,y-r,x+r,y+r+1),c['skin'])
        for i in(-1,0,1): f.put(f.L([(x+i*r*.62,y-r*.5),(x+i*r*(1.0)+w*.12,y-r-4)],3 if not big else 4),c['skin'],1,0,1)
        f.put(f.E(x-r+1,y-r+2,x+r-1,y+r),c['skin'],0,1,1)
        if ch=='dreads': f.ln('ff5f9e',[(a/2-1,0),(a/2-1,-16)],1)
        if ch in('fang','dreads'): f.put(f.P([(w-4,-33),(w+4,-34),(w+4,-31),(w-4,-30)]),'ffc93d',1,0,0)
        if ch=='rex': [f.put(f.P([(-a/2-1,-6-i*8),(-a/2-6,-9-i*8),(-a/2-1,-11-i*8)]),'eef0f8',1,0,0) for i in(0,1)]
        if ch=='girl': f.ln('ff5f9e',[(w-3,-31),(w+3,-31)],1)
        f.rim(c['rim']); f.o=[0,0]; H4.append(f)
    add('hand',H4); return F,idx
def act_girl(mk,st,sit,GA):
    m=lambda k:micp(-6+[0,1,0,-1][k],-7)
    A=[mk(**st(k,talk=[2,1,2,1][k],blink=[1,1,0,1][k],mood='half',arms=((-4,9),(4,-3),(9,3),(15,[-2,-5,-8,-5][k])),armsfront=1,prop=m(k),fx=notes(k),lag=[1,2,0,-1][k],t=[1,2,3,2][k])) for k in range(4)]
    B=[mk(**st(k,ox=[-3,0,3,0][k],lean=[2,0,-2,0][k],hx=[-3,0,3,0][k],blink=1 if k%2 else 0,talk=3,mood='joy' if k%2 else 'half',arms=(((-8,2),(-5,-10),(7,10),(2,18)),((-9,5),(-13,-4),(9,5),(13,-4)),((-7,10),(-2,18),(8,2),(5,-10)),((-9,5),(-13,-4),(9,5),(13,-4)))[k],armsfront=1,lag=[3,0,-3,0][k],fx=notes(k,(-46,70),(40,60),'ffc02e','ff7ad8'))) for k in range(4)]; return A,B
def act_king(mk,st,sit,GA):
    def staff(k):
        x,y=37,[-2,-10,-16,-10][k]
        def p(f,front):
            if front: f.put(f.L([(x,y-14),(x,y+30)],3),'ffc02e'); f.put(f.E(x-5,y-23,x+5,y-13),'ff3b4d'); f.box('ffd0d0',x-3,y-21,x-1,y-19); [f.ln('ffd23d',[(x+a*8,y-18+b*8),(x+a*11,y-18+b*11)],1) for a,b in((1,0),(-1,0),(.7,-.7),(-.7,-.7),(0,-1)) if k in(1,2)]
        return p
    A=[mk(**st(k,talk=[0,1,1,0][k],arms=((-6,13),(4,20),(10,6),(13,[2,-6,-12,-6][k])),armsfront=1,prop=staff(k),coat=[0,2,3,1][k])) for k in range(4)]
    B=[mk(**st(k,arms=((-6,13),(4,20),(9,4),(8,-14)),blink=k%2,hx=[0,-1,-2,-1][k],hy=[0,1,2,1][k],prop=boom(34,-24,k),fx=notes(k,(-52,60),(50,32),'ffc02e','ff7a3d'),armsfront=1)) for k in range(4)]; return A,B
def act_rex(mk,st,sit,GA):
    A=[mk(**st(k,arms=((-3,10),(4+[0,4,8,4][k],17),(3,10),(-4,17)),armsfront=1,prop=deck(k),blink=k==3,hy=Y[k],t=2)) for k in range(4)]
    B=[mk(**st([0,1,0,1][k],arms=((-6,10),(9,[4,-6,-6,3][k]),(5,13),(3,24)),armsfront=1,prop=sub(-2,[4,-6,-6,3][k]-1,[0,0,1,2][k]),talk=[0,1,0,1][k],blink=[0,0,1,1][k])) for k in range(4)]; return A,B
def act_fang(mk,st,sit,GA):
    A=[mk(**st([0,0,1,1][k],arms=((-5,10),(5,17),(5,10),(-3+[0,2,4,2][k],14)),prop=book(k),armsfront=1,hy=2,blink=k==2,t=1)) for k in range(4)]
    P=[(24,6),(27,-14),(38,-40),(46,-56)]
    B=[mk(**st(0,arms=((-3,12),(-1,23),((6,9),(9,2)) and (6,9),[(10,2),(11,-12),(17,-8),(14,4)][k]),prop=ball(*P[k]) if k<3 else None,armsfront=1,talk=[0,0,1,0][k],t=[2,4,5,3][k])) for k in range(4)]; return A,B
def act_silver(mk,st,sit,GA):
    A=[mk(**st(k,arms=((-4,10),([-2,1,5,2][k],16),(4,10),([2,2,-2,-4][k],15)),armsfront=1,prop=board(k),blink=k==1,hy=1,t=[0,1,3,2][k])) for k in range(4)]
    B=[mk(**st(k,arms=((-3,12),(-1,23),(8,3),(7,-14)),armsfront=1,blink=1,lean=[0,2,4,2][k],hx=[0,1,3,1][k],fx=notes(k,(-40,66),(40,40),'ffd23d','e6e0ff'))) for k in range(4)]; return A,B
def act_spirit(mk,st,sit,GA):
    A=[mk(**st(k,arms=GA,strum=[-4,2,4,0][k],ring=[0,1,2,1][k],blink=k==1,wave=k!=1,lean=[-2,0,2,0][k],fx=notes(k,(-44,62),(42,44),'ffffff','bfe9ff'))) for k in range(4)]
    B=[mk(**st(k,arms=GA,oy=[-2,-6,-9,-6][k],ring=1+k%2,strum=[-3,3,-3,3][k],blink=1,wisp=k,neck=[(30,-20),(28,-26),(26,-30),(28,-26)][k],fade=[1,.85,.65,.85][k])) for k in range(4)]; return A,B
def act_dino(mk,st,sit,GA):
    A=[mk(**st(k,arms=((-6,10),(3,14+[-4,3,-4,3][k]),(7,7),([12,11,10,11][k],[3,-1,-4,-1][k])),strum=1,ring=1+k%2,talk=[1,1,0,1][k],oy=[0,-2,-4,-2][k],legs=((-10,17),(-9,36+[0,2,4,2][k]),(9,17),([9,11,13,11][k],36+[0,-4,-9,-4][k])),neck=[(37,-6),(35,-13),(32,-19),(35,-13)][k],hy=[0,-1,-2,-1][k],fx=notes(k,(-48,60),(44,40),'ffcf6b','ff9ae0'))) for k in range(4)]
    B=[mk(**st(0,arms=((-6,10),(3,14),(9,6),(20,[-2,-4,-2,0][k])),ring=k==0,hx=3,hy=1,blink=k==2,t=4,fx=lambda f,k=k:(f.ln('ffcf6b',[(46,50),(46+[-6,-2,3,0][k],41)],2),f.box('ffcf6b',38,51,54,52)))) for k in range(4)]; return A,B
def act_dreads(mk,st,sit,GA):
    A=[mk(**st(k,arms=((-4,9),([-2,3,6,1][k],[12,8,12,8][k]),(4,9),([-2,2,-5,1][k],[8,12,8,12][k])),armsfront=1,prop=pads(k),glow=k%2,hy=Y[k],lag=[1,-1,-2,1][k],t=1)) for k in range(4)]
    B=[mk(**st([0,1,0,1][k],arms=((-3,12),(-1,23),(6,10),([1,0,-3,1][k],[10,3,-4,9][k])),armsfront=1,prop=cup(12+[4,3,0,4][k],[9,2,-5,8][k],[0,0,2,0][k]),blink=k in(1,2))) for k in range(4)]; return A,B
ACT=dict(girl=act_girl,king=act_king,rex=act_rex,fang=act_fang,silver=act_silver,spirit=act_spirit,dino=act_dino,dreads=act_dreads)
CAST=['girl','king','rex','fang','silver','spirit','dino','dreads']
AURA=dict(girl='ff7ad8',king='ffb52e',rex='c79bff',fang='ff8a3d',silver='ffd23d',spirit='bfe9ff',dino='ffcf6b',dreads='8aa2ff')
def aura(im,ch,k):
    """a thin line of light hugging the outline: one solid pixel, then a broken one. No blur, no gradient. Spirit's licks upward like a flame"""
    a=np.array(im); m=a[...,3]>0; big=lambda q:q|sh(q,1,0)|sh(q,-1,0)|sh(q,0,1)|sh(q,0,-1); yy,xx=np.mgrid[0:H,0:W]; c=rgb(AURA[ch]); o=np.zeros_like(a)
    e1=big(m); e2=big(e1)
    if ch=='spirit':
        g=e2.copy()
        for i in range(1,8): g|=sh(m,int(round(math.sin(k*1.57+i*.8))),-i)&(((xx*5+(xx//3)*7+k*3)%(i+2))==0)
        o[g&~e1]=(*c,120); o[e1&~m]=(*c,170); o[(e2&~e1)&((xx+yy+k)%3==0)]=(*rgb('ffc9f2'),150)
    else: o[e2&~e1]=(*c,42); o[e1&~m]=(*c,135)
    o[m]=a[m]; return Image.fromarray(o)
def cute(ch):
    """Vamp Girl and Spirit come from Javi's paintings (poses.py). Only the arm that pokes up from below is still drawn here"""
    import poses
    def fx(a,kind,k):
        f=Fig(); f.a=a; f.o=[CX,0]; (zz(k) if kind=='zz' else notes(k,(-50,52),(44,40),'ffffff','bfe9ff' if ch=='spirit' else 'ff7ad8') if kind=='notes' else notes(k,(-52,64),(46,50),'ffc02e','ff7ad8'))(f); return f.a
    F0,idx=frames(ch); R=poses.rows(ch,fx); F=list(F0)
    for n,l in R.items():
        assert len(l)==idx[n][1],n
        for i,a in enumerate(l): f=Fig(); f.a=a; F[idx[n][0]+i]=f
    return F,idx
if __name__=='__main__':
    rows=[cute(n) if n in('girl','spirit') else frames(n) for n in CAST]; n=len(rows[0][0]); idx=rows[0][1]; o=Image.new('RGBA',(W*n,H*len(CAST)))
    for r,(F,_) in enumerate(rows):
        for i,f in enumerate(F): o.paste(aura(f.im(),CAST[r],i),(i*W,r*H))
    o.save('crew.png'); json.dump(dict(w=W,h=H,ground=GY,seat=SEAT,cols=n,rows=CAST,anim=idx),open('crew.json','w')); print(o.size,n,idx)
    pick=[idx[k][0]+d for k,d in(('idle',0),('talk',1),('look',1),('walk',0),('walk',2),('wave',1),('sit',0),('jump',0),('actA',1),('actB',2))]
    b=Image.new('RGBA',(W*len(pick),H*len(CAST)),(38,16,44,255))
    for r in range(len(CAST)):
        for j,i in enumerate(pick): t=o.crop((i*W,r*H,i*W+W,r*H+H)); b.alpha_composite(t,(j*W,r*H))
    b.convert('RGB').resize((b.width*2,b.height*2),0).save('look.png')
