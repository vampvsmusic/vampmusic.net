"""The pendant logo: chrome star vs. bat wings. python3 logo.py -> star.png (sits behind art/logo.png), icon.png, starmini.png, wingmini.png"""
import math,numpy as np
from PIL import Image,ImageDraw
R='/home/claude/vampmusic.net/art/'; wings=Image.open(R+'logo.png').convert('RGBA'); K=(13,8,18,255)
def rgb(c,a=255): return tuple(int(c[i:i+2],16) for i in(0,2,4))+(a,)
def star(S,cx,cy,r,inner=.46,out=2,lo=0):
    """ten facets, each a flat metal tone, hot colour only where the light catches an edge"""
    W,H=S; im=Image.new('RGBA',S); d=ImageDraw.Draw(im); P=[]
    for i in range(10): a=-math.pi/2+i*math.pi/5; q=r if i%2==0 else r*inner; P.append((cx+q*math.cos(a),cy+q*math.sin(a)))
    m=Image.new('L',S); ImageDraw.Draw(m).polygon(P,fill=255); M=np.array(m)>0; big=M.copy()
    for _ in range(out): big=big|np.roll(big,1,0)|np.roll(big,-1,0)|np.roll(big,1,1)|np.roll(big,-1,1)
    a=np.array(im); a[big]=K
    T=['f7f4ff','8d86a8','d9d3ea','5f587c','ffffff','6f6890','c8c1de','4a4466','efe9ff','a59dc2']; im=Image.fromarray(a); d=ImageDraw.Draw(im)
    for i in range(10): d.polygon([(cx,cy),P[i],P[(i+1)%10]],fill=rgb(T[i]))
    a=np.array(im); ins=M.copy()
    for _ in range(max(2,int(r*.045))): ins=ins&np.roll(ins,1,0)&np.roll(ins,-1,0)&np.roll(ins,1,1)&np.roll(ins,-1,1)
    e=M&~ins; yy,xx=np.where(e); C=['ff5f9e','ff9a3d','ffd23d','8fe8ff','a57bff']                                   # oil-slick rim, like the pendant
    for y,x in zip(yy,xx): k=int(((math.atan2(y-cy,x-cx)+math.pi)/(2*math.pi)*len(C)*2+((x+y)%2)*.35))%len(C); a[y,x]=rgb(C[k])
    a[big&~M]=K; return Image.fromarray(a),P
W,H=wings.size; S=(W,int(H*1.62)); st,_=star(S,W//2,int(S[1]*.535),S[1]*.53); st.save(R+'star.png'); print('star',S)
prev=Image.new('RGBA',S,(12,8,14,255)); prev.alpha_composite(st); prev.alpha_composite(wings,(0,int(S[1]*.06)))
def wing(n,flip=0,c='e31b23',c2='8f0d1a'):
    im=Image.new('RGBA',(n,n)); d=ImageDraw.Draw(im); s=n/24
    p=[(23,3),(15,5),(8,1),(6,6),(3,11),(0,20),(4,16),(7,15),(9,17),(10,22),(13,16),(15,15),(17,16),(19,21),(21,14),(23,12)]; q=[(x*s,y*s) for x,y in p]
    m=Image.new('L',(n,n)); ImageDraw.Draw(m).polygon(q,fill=255); M=np.array(m)>0; b=M|np.roll(M,1,0)|np.roll(M,-1,0)|np.roll(M,1,1)|np.roll(M,-1,1); a=np.array(im); a[b]=K; a[M]=rgb(c); im=Image.fromarray(a); d=ImageDraw.Draw(im)
    for x,y in((10,20),(18,19),(1,18)): d.line([(9*s if x<18 else 21*s,3*s if x<18 else 5*s),(x*s,y*s)],fill=rgb('6b0a16'),width=max(1,round(s*.8)))
    d.line([(q[0]),(q[1]),(q[2]),(q[3]),(q[4]),(q[5])],fill=rgb('ff5a4a'),width=1); return im.transpose(0) if flip else im
w=wing(26); w.save(R+'wingmini.png'); sm,_=star((26,26),13,14,12.5,.45,1); sm.save(R+'starmini.png')
ic,_=star((44,40),24,22,19,.46,1); ww=wing(34); face=Image.open(R+'icon.png').convert('RGBA') if 0 else None
ic.alpha_composite(wing(28),(0,11)); ic.save(R+'icon.png')
o=Image.new('RGB',(S[0]*3+260,S[1]*3),(12,8,14)); o.paste(prev.resize((S[0]*3,S[1]*3),0).convert('RGB'),(0,0))
for i,x in enumerate((ic,w,sm)): t=Image.new('RGBA',x.size,(30,20,34,255)); t.alpha_composite(x); o.paste(t.resize((x.width*5,x.height*5),0).convert('RGB'),(S[0]*3+20,20+i*190))
o.save('logo_look.png')
