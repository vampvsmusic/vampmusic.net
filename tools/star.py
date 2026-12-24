"""Draws the cosmic star for the logo and the light switch: python3 tools/star.py. One for each mode."""
import numpy as np
from PIL import Image
N=256; y,x=np.mgrid[0:N,0:N].astype('f4'); c=(N-1)/2; x=(x-c)/c; y=(y-c)/c; r=np.hypot(x,y)+1e-4; th=np.arctan2(y,x)
rng=np.random.default_rng(7)
def star(aura,hot,core,name):
    I=np.exp(-(r/core)**2)*2.2 + .055/(r+.05)*np.exp(-(r/.52)**2)*1.6            # the ball, then its glow
    rays=np.zeros_like(r)
    A=[(k*np.pi/2,.98,.03) for k in range(4)]+[(np.pi/4+k*np.pi/2,.7,.026) for k in range(4)]
    A+=[(k*np.pi/8+np.pi/16+rng.uniform(-.09,.09),rng.uniform(.36,.62),.02) for k in range(16)]
    for a,L,w in A:                                                              # light going out every way
        u=x*np.cos(a)+y*np.sin(a); v=-x*np.sin(a)+y*np.cos(a); t=np.clip(1-u/L,0,1)*(u>0)
        rays+=np.exp(-(v/(w*(t*2.2+.25)))**2)*t**1.25
    I=I+rays*1.25; I*=np.clip((1-r)/.12,0,1)
    a=1-np.exp(-I*1.5); h=np.clip((I-.75)/1.1,0,1)[...,None]; m=np.clip(I/.75,0,1)[...,None]
    rgb=np.array(aura)*(1-m)+np.array(hot)*m; rgb=rgb*(1-h)+255*h
    Image.fromarray(np.dstack([rgb,a*255]).clip(0,255).astype('u1'),'RGBA').resize((192,192),Image.LANCZOS).save('art/'+name)
star((255,20,52),(255,110,120),.23,'star-vamp.png')
star((236,84,0),(255,160,20),.25,'star-light.png')
