#!/usr/bin/env python3
"""The faces of Vamp Girl and Spirit, cut out of Javi's paintings (tools/poses). crew.py puts them on the same bodies everybody else has,
so they walk, sit, wave and play like the rest of the crew. girl(kind) and spirit(look) give back (behind the body, in front of the body)."""
import os
import numpy as np
from PIL import Image,ImageDraw
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'poses'); K=(13,8,18)
def rgb(c): return tuple(int(c[i:i+2],16) for i in(0,2,4))
def load(n): return np.array(Image.open(os.path.join(D,n+'.png')).convert('RGBA'))
def sh(m,x,y):
    o=np.zeros_like(m); hh,ww=m.shape; o[max(0,y):hh+min(0,y),max(0,x):ww+min(0,x)]=m[max(0,-y):hh-max(0,y),max(0,-x):ww-max(0,x)]; return o
def grow(m): return m|sh(m,1,0)|sh(m,-1,0)|sh(m,0,1)|sh(m,0,-1)
def line(o):
    """one clean dark line around it, the same one everybody has"""
    m=o[...,3]>0; dark=m&(o[...,:3].astype(int).sum(-1)<96); o[dark]=(*K,255); e=grow(m)&~m; o[e]=(*K,255); return o
def flat(o,n):
    """fewer colors, so it reads as drawn and not painted. Then the same small push in color the rest of the crew has"""
    m=o[...,3]>0; q=Image.fromarray(o[...,:3]).quantize(n,method=Image.Quantize.MEDIANCUT,dither=0).convert('RGB'); c=np.array(q).astype(float)
    lum=c.mean(-1,keepdims=True); c=lum+(c-lum)*1.22; o=o.copy(); o[...,:3]=np.where(m[...,None],c.clip(0,255),0).astype(np.uint8); return o
def stamp(o,rows,pal,x,y):
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c in pal: o[y+j,x+i]=(*rgb(pal[c]),255)
SK='cb7c62'
LP=dict(k='7a2244',p='c4406e',q='e2628c',h='ffb8d0',m='4a0f26',w='fff6f0',t='b8405a',s=SK)
LIPS=dict(rest=["sssssssss","sspppppss","spppppppp","kkkkkkkkk","sqqhhqqqs","ssqqqqqss"],
 oh=["ssppsppss","sppppppps","pkkkkkkkp","pkwwwwwkp","pkmtttmkp","sqkkkkkqs","ssqqhqqss"],
 small=["sssssssss","sspppppss","sspkkkpss","ssqmtmqss","ssqqhqqss","sssqqqsss"],
 grin=["ssssssssk","sspppppkk","kpppppkks","kkwwwwkss","sqkkkkqss","ssqqhqqss"])
CHIN=55
def girl(kind='rest',shut=0):
    b=load('girl-base'); d=load('girl-dance')
    if shut:                                                                   # her eyes closed, from the dancing painting
        for y in range(27,46):
            for x in range(11 if y>30 else 15,49):
                c=d[y,x+1]
                if c[3] and b[y,x][3] and not (x>45 and int(b[y,x][2])>int(b[y,x][1])+30): b[y,x]=c
    stamp(b,LIPS[kind],LP,24,46); b=flat(b,26); r,g,bl=(b[...,i].astype(int) for i in range(3)); h,w=r.shape; yy,xx=np.mgrid[0:h,0:w]; a=b[...,3]>0
    hair=a&(bl>g+8); body=(yy>=57)&(xx>=20)&(xx<=41); low=(yy>=CHIN)&(yy<91)&hair&~body
    lock=((xx>=9)&(xx<=17)&(yy<69)&((r>110)|(yy<58)&(xx<15)))|((xx>=40)&(xx<=52)&(yy<71)&(xx<=53-(yy-55)*.45))
    head=a&(yy<CHIN)&~((yy>50)&(xx>22)&(xx<42)&(r<60)); f=np.zeros_like(b); f[head|(low&lock)]=b[head|(low&lock)]
    k=np.zeros_like(b); s=low|(a&(yy<CHIN)); k[s]=b[s]
    for y in range(CHIN-6,h):                                                  # hair goes on behind her, where the painting has her body
        q=np.where(low[y])[0] if y>=CHIN else np.array([8,64])
        if len(q)<2: continue
        for x in range(q.min(),q.max()+1):
            if k[y,x,3]==0 and y<80+(x*3)%7+(x%3): k[y,x]=(*rgb('241a4c' if y<62 else '3d1a5c' if y+(x%2)<72 else '7a1757'),255)
    k,f=line(k),line(f); seam=(yy>=CHIN-1)&(f[...,:3].sum(-1)<60)&(f[...,3]>0)&(k[...,:3].astype(int).sum(-1)>96)&((xx<9)|(xx>52)|((xx>17)&(xx<20))|((xx>41)&(yy<CHIN+2))); f[seam]=0
    return k[:,::-1].copy(),f[:,::-1].copy()
def spirit(look=0,talk=0,wave=0,shut=0,tuft=0):
    """white hair and scarf from the painting, with the big round glasses and little smile he had first"""
    b=flat(load('ghost-base'),20)[:,::-1].copy(); h,w=b.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; W=w-1
    r,g,bl=(b[...,i].astype(int) for i in range(3)); a=b[...,3]>0; X=W-xx                         # X counts like the painting does
    m=a&(yy<45)&(X<51)&~((yy>38)&((X<12)|(X>33)))&~((X>44)&(yy>27)); f=np.zeros_like(b); f[m]=b[m]
    warm=m&((r>bl+40)|((r>g+30)&(yy>18)))
    for y,x in zip(*np.where(warm)): f[y,x]=(*rgb('c9bfe6' if X[y,x]>43 else 'f6f2ff'),255)          # the painting's own glasses come off
    for y in range(30,47):
        for x in range(w):
            q=W-x
            if 11<=q<=44 and y<=44+(q>16)*(q<40)*2: f[y,x]=(*rgb('c9bfe6' if q>39 or y>44 else 'f6f2ff'),255)
    f=line(f)
    im=Image.fromarray(f); dr=ImageDraw.Draw(im); E=lambda x0,y0,x1,y1,c: dr.ellipse((x0,y0,x1,y1),fill=(*rgb(c) ,255))
    ey=29; cx=W-27+look
    dr.rectangle((cx+16,ey-4,W-4,ey),fill=(*rgb('b5641a'),255)); dr.rectangle((cx-20,ey-4,cx-14,ey),fill=(*rgb('b5641a'),255))
    for s in(-1,1):
        x=cx+s*10; E(x-11,ey-11,x+10,ey+10,'0d0812'); E(x-10,ey-10,x+9,ey+9,'ffb52e'); dr.arc((x-10,ey-10,x+9,ey+9),200,290,fill=(*rgb('fff0a8'),255)); dr.arc((x-10,ey-10,x+9,ey+9),20,110,fill=(*rgb('d9801c'),255)); E(x-7,ey-7,x+6,ey+6,'0d0812'); E(x-6,ey-6,x+5,ey+5,'5a1470')
        if shut: dr.rectangle((x-4,ey-1,x+3,ey),fill=(*rgb('d08ae6'),255))
        elif wave:
            for i,v in enumerate((2,5,3,6,2)): v=(v+wave*2)%6+1; dr.rectangle((x-5+i*2,ey-v//2,x-5+i*2,ey+v//2),fill=(*rgb('ff7ad8'),255))
        else: dr.line((x-4,ey+3,x+1,ey-4),fill=(*rgb('ff7ad8'),255),width=2); dr.rectangle((x+1,ey-4,x+3,ey-3),fill=(255,255,255,255))
    dr.rectangle((cx-1,ey-2,cx,ey),fill=(*rgb('ffb52e'),255))
    if talk: E(cx-3,ey+11,cx+3,ey+15,'5a1470')
    else: dr.line([(cx-4,ey+12),(cx-1,ey+14),(cx+1,ey+14),(cx+4,ey+12)],fill=(*rgb('8a78c8'),255))
    f=np.array(im)
    if tuft:                                                                   # the top of his hair leans like it's in a draft
        o=f.copy(); o[:16]=0
        for y in range(16):
            d_=round((16-y)/16*tuft*2)
            for x in range(w):
                if f[y,x,3] and 0<=x+d_<w: o[y,x+d_]=f[y,x]
        f=o
    return f
