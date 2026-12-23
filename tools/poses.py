#!/usr/bin/env python3
"""Vamp Girl and Spirit, from Javi's own paintings. tools/poses/*.png are the clean pixel poses (made from the paintings, one flat color per pixel);
this file turns those few poses into every frame crew.py needs: breathing, blinking, talking, walking, sitting, singing. crew.py calls rows(ch)."""
import os
import numpy as np
from PIL import Image
W,H,GY,CX,SEAT=120,144,139,58,109
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'poses')
def rgb(c): return tuple(int(c[i:i+2],16) for i in(0,2,4))
def load(ch): return {f[len(ch)+1:-4]:np.array(Image.open(os.path.join(D,f)).convert('RGBA')) for f in os.listdir(D) if f.startswith(ch+'-')}
def flip(o): return o[:,::-1].copy()
def sq(o,row,n=1):
    """take n rows out at `row`: everything above sinks, the feet stay put"""
    e=np.zeros((n,o.shape[1],4),np.uint8); return np.concatenate([e,o[:row],o[row+n:]])
def feet(o): xs=np.where(o[-9:,:,3]>0)[1]; return (xs.min()+xs.max())/2
def put(o,dy=0,ax=None,base=None,dx=0):
    f=np.zeros((H,W,4),np.uint8); x=round(CX-(feet(o) if ax is None else ax))+dx; y=(GY+1 if base is None else base)-o.shape[0]+dy
    x=max(1,min(W-1-o.shape[1],x)) if o.shape[1]<W-1 else 0
    y0,y1=max(0,y),min(H,y+o.shape[0]); f[y0:y1,x:x+o.shape[1]]=o[y0-y:y1-y]; return f
def stamp(o,rows,pal,x,y):
    o=o.copy()
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c in pal and 0<=y+j<o.shape[0] and 0<=x+i<o.shape[1]: o[y+j,x+i]=(*rgb(pal[c]),255)
    return o
SK='cb7c62'
LP=dict(k='7a2244',p='c4406e',q='e2628c',h='ffb8d0',m='4a0f26',w='fff6f0',t='b8405a',s=SK)
LIPS=["sssssssss","ss.pp.pps".replace('.','p').replace('ppppp','pp.pp',1).replace('.','s'),"spppppppp"[:9],"kkkkkkkkk","sqqhhqqqs","ssqqqqqss"]
OH=["ssppsppss","sppppppps","pkkkkkkkp","pkwwwwwkp","pkmtttmkp","sqkkkkkqs","ssqqhqqss"]
SMALL=["sssssssss","sspp.ppss".replace('.','p'),"sspkkkpss","ssqmtmqss","ssqqhqqss","sssqqqsss"]
def mouth(o,cx,cy,m): return stamp(o,m,LP,cx-4,cy-3)
def shear(o,x1,y1,amp):
    """the waving arm: rows further up move further"""
    r=o.copy(); r[:y1,:x1]=0
    for y in range(y1):
        d=round((y1-y)/y1*amp)
        for x in range(x1):
            if o[y,x,3] and 0<=x+d<o.shape[1] and not (r[y,x+d,3] and x+d>=x1): r[y,x+d]=o[y,x]
    return r
def legs(o,row,a,b):
    """dangling legs: left one goes a, right one goes b"""
    r=o.copy(); mid=int(feet(o)); r[row:]=0
    for s,d in((slice(0,mid),a),(slice(mid,o.shape[1]),b)):
        for y in range(row,o.shape[0]):
            k=round((y-row)/(o.shape[0]-row)*d)
            for x in range(s.start,s.stop):
                if o[y,x,3] and 0<=x+k<o.shape[1]: r[y,x+k]=o[y,x]
    return r
def girl(P,fx):
    b=mouth(P['base'],28,49,LIPS); d=P['dance']; shut=b.copy()
    for y in range(8,23):                                                     # her eyes shut, from the dancing pose
        for x in range(14,48):
            c=d[y+20,x]; t=(y+22,x-1)
            if c[3] and b[t][3] and int(c[:3].max())-int(c[:3].min())>=0 and x-1<46: shut[t]=c
    B,S,O,M=flip(b),flip(shut),flip(mouth(P['base'],28,49,OH)),flip(mouth(P['base'],28,49,SMALL)); K=88; N=53
    w1,w2,w3=mouth(P['w1'],53,50,LIPS),mouth(P['w2'],52,50,LIPS),mouth(P['w3'],53,51,LIPS)
    s=mouth(P['sit'],34,48,LIPS); so=mouth(P['sit'],34,48,SMALL); s2=mouth(P['sit'],34,48,OH); L=84; sb=lambda o:SEAT+o.shape[0]-82
    sh=s.copy()
    for y in range(8,23):
        for x in range(14,48):
            c=d[y+20,x]; t=(y+20,x+5)
            if c[3] and s[t][3] and x<46: sh[t]=c
    F={}
    F['idle']=[put(B),put(sq(B,K)),put(sq(sq(B,K),N)),put(sq(B,N))]; F['blink']=[put(S)]
    F['talk']=[put(O),put(sq(B,N)),put(sq(M,K)),put(sq(B,K))]; F['look']=[put(b),put(sq(b,K))]
    F['walk']=[put(w1),put(sq(w1,K)),put(w2,-1),put(w3),put(sq(w3,K)),put(w2,-1)]
    v=P['wave']; F['wave']=[put(flip(shear(v,22,44,a)),ax=v.shape[1]-1-feet(v),dy=y) for a,y in((0,0),(-3,0),(-5,-1),(-2,0))]
    F['sit']=[put(legs(s,L,a,c),base=sb(s)) for a,c in((0,0),(2,-1),(0,0),(-1,2))]; F['sitlook']=[put(flip(s),base=sb(s)),put(flip(sq(s,N)),base=sb(s))]
    F['sittalk']=[put(s2,base=sb(s)),put(so,base=sb(s))]
    j=flip(P['jump']); F['jump']=[put(j,-12),put(j,-17)]; F['land']=[put(sq(S,K-2,6))]
    F['nap']=[fx(put(sq(sh,N,1+k%2),base=sb(s)),'zz',k) for k in range(3)]
    g=flip(P['sing']); F['actA']=[fx(put(o),'notes',k) for k,o in enumerate((g,sq(g,K-2),sq(sq(g,K-2),N),sq(g,N)))]
    a=P['dance']; F['actB']=[fx(put(o,dx=x),'notes2',k) for k,(o,x) in enumerate(((a,-2),(sq(a,K,2),-3),(flip(a),2),(sq(flip(a),K,2),3)))]
    return F
def glint(o,k):
    """light slides across his lenses"""
    r=o.copy(); a=o.astype(int); ln=(o[...,3]>0)&(a[...,0]>a[...,1]*2)&(a[...,2]>a[...,1]*1.4)&(np.arange(o.shape[0])[:,None]<44)
    yy,xx=np.where(ln)
    for y,x in zip(yy,xx):
        if (x+y+k*5)%17 in(0,1,2): r[y,x,:3]=(255,190,232) if (x+y+k*5)%17==1 else (240,110,190)
    return r
def spirit(P,fx):
    b,st,so=P['base'],P['strum'],P['solo']; K=90; N=44; up=[-2,-3,-4,-3]; sb=lambda o:SEAT+o.shape[0]-86; F={}
    F['idle']=[put(o,u) for o,u in zip((b,sq(b,K),sq(sq(b,K),N),sq(b,N)),up)]; F['blink']=[put(glint(b,1),-2)]
    F['talk']=[put(glint(b,0),-2),put(glint(sq(b,N),1),-3),put(glint(sq(b,N,2),2),-3),put(glint(sq(b,N),3),-2)]; F['look']=[put(st,-2),put(sq(st,N),-3)]
    F['walk']=[put(P['w1'],-1),put(sq(P['w1'],K),-1),put(P['w2'],-3),put(P['w3'],-1),put(sq(P['w3'],K),-1),put(P['w2'],-3)]
    v=P['wave']; F['wave']=[put(shear(v,24,50,a),u,ax=feet(v)-6) for a,u in((0,-2),(3,-3),(5,-3),(2,-2))]
    s=P['sit']; F['sit']=[put(legs(s,90,a,c),base=sb(s)) for a,c in((0,0),(2,-1),(0,0),(-1,2))]; F['sitlook']=[put(glint(s,2),base=sb(s)),put(sq(s,N),base=sb(s))]; F['sittalk']=[put(glint(s,0),base=sb(s)),put(glint(sq(s,N),2),base=sb(s))]
    j=P['jump']; F['jump']=[put(j,-10),put(j,-15)]; F['land']=[put(sq(b,K-2,5))]; F['nap']=[fx(put(sq(s,N,1+k%2),base=sb(s)),'zz',k) for k in range(3)]
    F['actA']=[fx(put(glint(o,k),-2),'notes',k) for k,o in enumerate((st,sq(st,N),sq(sq(st,N),K),sq(st,K)))]
    def fade(f,a): f=f.copy(); f[...,3]=(f[...,3]*a).astype(np.uint8); return f
    F['actB']=[fx(fade(put(glint(o,k),u),a),'notes',k) for k,(o,u,a) in enumerate(((so,-3,1),(sq(so,K),-6,.88),(sq(so,N),-9,.72),(so,-6,.88)))]
    return F
def rows(ch,fx): return dict(girl=girl,spirit=spirit)[ch](load(dict(girl='girl',spirit='ghost')[ch]),fx)
