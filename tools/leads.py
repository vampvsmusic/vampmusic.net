#!/usr/bin/env python3
"""The two shift leads. python3 leads.py ART_DIR
Vampy gets his suit painted onto every frame of vampy.png (run once: it reads vampy-plain.png and writes vampy.png).
HALO, the star from the logo, is drawn here from one skeleton: halo.png plus halo.json (which frames make which move)."""
import sys,os,math,json,numpy as np
from PIL import Image,ImageDraw
A=sys.argv[1]; W,H=176,96; K=(13,8,18)
def rgb(c): return tuple(int(c[i:i+2],16) for i in(0,2,4)) if isinstance(c,str) else c
# ------------------------------------------------------------- Vampy's suit
def suit():
    p=A+'/vampy-plain.png'
    if not os.path.exists(p): Image.open(A+'/vampy.png').save(p)
    v=Image.open(p).convert('RGBA'); n=0; SK=set([142,157,158,159,160,161,162,163,174])|set(range(139,146))
    J,JL,JD,SH,T,TD,G=map(rgb,('39406a','5c669c','262b4c','fff6ea','ff3b4d','a3142a','ffcf3a'))
    for f in range(246):
        if f in SK: continue
        x0,y0=f%12*W,f//12*H; fr=v.crop((x0,y0,x0+W,y0+H)); a=np.array(fr); w=(a[...,3]>0)&(a[...,:3].min(-1)>225); w[:, :80]=0; w[:,97:]=0
        ys=[y for y in range(H) if w[y].sum()>=2]
        if not ys: continue
        dark=lambda y:0<=y<H and a[y,84:93,3].min()>0 and a[y,84:93,:3].max()<75
        lo=ys[-1]; hi=ys[0]; upr=all(dark(lo-k) for k in(6,9,12)); dn=hi<14 and all(dark(hi+k) for k in(6,9,12))
        if not(upr or dn): continue
        fy=lo if upr else hi; s=-1 if upr else 1                            # s walks from the feet toward the head
        top=next((k for k in range(8,30) if not(0<=fy+s*k<H) or (a[fy+s*k,72:104,3]>0).all() and a[fy+s*k,74:102,:3].max()<75),19); top=min(max(top,15),20)
        def px(x,k,c): 
            y=fy+s*k
            if 0<=y<H and a[y,x,3]>0: a[y,x,:3]=c
        def put(x,k,c):
            y=fy+s*k
            if 0<=y<H: a[y,x]=(*c,255)
        for k in range(3,top):
            half=round(5+(k-3)/(top-3)*4.4); 
            for x in range(88-half,88+half+1):
                c=J if x<88+half-3 else JD
                if (x-88)%4==2 and x<92: c=JL if (k%2) else J
                if x in(88-half,88+half): c=K
                put(x,k,c)
            vv=max(0,(k-(top-9))*.55)
            for x in range(round(88-vv),round(88+vv)+1):
                if vv>.4: put(x,k,SH)
            if vv>.4: put(round(88-vv)-1,k,JL); put(round(88+vv)+1,k,JL); put(round(88-vv)-2,k,JL); put(round(88+vv)+2,k,JL)
        for k in range(top-10,top): put(88,k,T); put(87,k,T if k<top-2 else TD); (put(89,k,TD) if top-9<k<top-3 else None)
        put(87,top-6,G); put(88,top-6,G); put(89,top-6,G); put(83,top-9,G); put(82,top-9,G); put(88,5,G)
        v.paste(Image.fromarray(a),(x0,y0)); n+=1
    d=ImageDraw.Draw(v)                                                       # asleep in his wings, the tie falls out past his ear
    for f in list(range(171,174))+list(range(221,232))+[232]: x0,y0=f%12*W,f//12*H; d.polygon([(x0+101,y0+20),(x0+104,y0+20),(x0+105,y0+36),(x0+102,y0+40),(x0+99,y0+36)],fill=(*T,255),outline=(*K,255)); d.rectangle([x0+100,y0+27,x0+104,y0+28],fill=(*G,255))
    v.save(A+'/vampy.png'); print('suit on',n,'frames')
suit()
# ------------------------------------------------------------- HALO
LT,MD,SD,DK,HOT=map(rgb,('ffffff','e4dff2','b9b1d4','8a80ac','ffd98a')); NV,NL,ND=map(rgb,('2c3f8f','5570d0','1c2860')); GO,GD=map(rgb,('ffcf3a','c48a14')); INK=rgb('1a1026')
def blade(bx,by,tx,ty,w,cur=.32):
    """one point of the star: wide at the body, pinched in, a needle at the end. Returns its light half and its dark half"""
    dx,dy=tx-bx,ty-by; L=math.hypot(dx,dy) or 1; nx,ny=-dy/L,dx/L; a=[];b=[]
    for i in range(13): t=i/12; q=w*((1-t)**2.1)*.82+w*.18*(1-t); a.append((bx+dx*t+nx*q,by+dy*t+ny*q)); b.append((bx+dx*t-nx*q,by+dy*t-ny*q))
    mid=[(bx,by),(tx,ty)]; return a,b,mid
def frame(**P):
    g=P.get; S=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(S); ox,oy=88+g('x',0),40+g('y',0); rot=math.radians(g('rot',0)); sq=g('sq',0)
    def R(x,y): return ox+x*math.cos(rot)-y*math.sin(rot),oy+x*math.sin(rot)+y*math.cos(rot)
    top=g('top',(0,-36)); lit=g('fill',1); w=g('w',(-18,0)); fl=g('fold',0); raw=g('point')
    # wings are three star points a side. w = (how high the top one is, how far the fan closes). fold = wrapped round him
    def fan(side):
        if fl: return [(side*(15+fl),38,9),(side*(10+fl*.5),43,8),(side*(17+fl),26,8)]
        a,b=w; return [(side*(63-b),a,11),(side*(56-b*1.1),a*.35+13,9),(side*(40-b),a*.1+31,8)]
    ll=g('ll',(-6,40)); rl=g('rl',(6,40))
    if g('thread'): d.line([(ox,0),R(top[0],top[1]+2)],fill=(*HOT,255))
    B=[(3,26,*rl,5),(-3,26,*ll,5)]; back=[]
    for side in(-1,1):
        f=fan(side)
        if side<0 and raw: f=[None,(-34,20,8),(-24,32,7)]
        for t in reversed(f): 
            if t: back.append((side*5,14,t[0],t[1],t[2]))
    m=Image.new('L',(W,H)); md=ImageDraw.Draw(m); light=[]
    def add(bx,by,tx,ty,wd,absol=None):
        q=R(bx,by); t=absol or R(tx,ty); a,b,_=blade(*q,*t,wd); one=Image.new('L',(W,H)); od=ImageDraw.Draw(one); od.polygon(a+b[::-1],fill=255); md.polygon(a+b[::-1],fill=255)
        up=[a,b] if (a[2][1]+a[2][0]*.2)<(b[2][1]+b[2][0]*.2) else [b,a]; light.append((up[0]+[t,q],up[1]+[t,q],q,t,np.array(one)>0))
    for b in back: add(*b)
    if raw: add(-5,14,0,0,11,absol=raw)
    for b in B: add(*b)
    add(0,-5,*top,12)
    HD=[(-17,-5),(-10,-9),(-4,-13),(4,-13),(10,-9),(17,-5),(14,2),(11,8),(5,12),(0,14),(-5,12),(-11,8),(-14,2)]; hd=[R(x,y+sq) for x,y in HD]; md.polygon(hd,fill=255); M=np.array(m)>0
    sh=lambda z,x,y:np.roll(np.roll(z,x,1),y,0)
    def grow(z): 
        o=z.copy()
        for x,y in((1,0),(-1,0),(0,1),(0,-1)): o|=sh(z,x,y)
        return o
    big=grow(M); glow=grow(big); a=np.array(S); a[glow&~big]=(*HOT,255); a[big]=(*K,255); a[M]=(*MD,255); S=Image.fromarray(a); d=ImageDraw.Draw(S)
    for hi,lo,q,t,one in light:                                               # every point keeps its own ink line, so the fan reads
        a=np.array(S); a[grow(one)&~one&M]=(*K,255); S=Image.fromarray(a); d=ImageDraw.Draw(S); d.polygon(hi,fill=(*LT,255)); d.polygon(lo,fill=(*SD,255))
    hm=Image.new('L',(W,H)); ImageDraw.Draw(hm).polygon(hd,fill=255); hm=np.array(hm)>0; a=np.array(S); a[grow(hm)&~hm&M]=(*K,255); S=Image.fromarray(a); d=ImageDraw.Draw(S)
    d.polygon(hd,fill=(*LT,255)); d.polygon([R(*p) for p in((17,-5),(14,2),(11,8),(5,12),(0,14),(6,6),(11,-2))],fill=(*SD,255)); d.polygon([R(*p) for p in((-3,-12),(0,-20),(3,-12),(0,-8))],fill=(*LT,255))
    a=np.array(S)
    if lit<1: yy=np.arange(H)[:,None]; cut=88-lit*86; k=M&(yy<cut+((np.arange(W)//3)%2)); a[k]=(a[k]*[.24,.2,.34,1]).astype(np.uint8)
    S=Image.fromarray(a); d=ImageDraw.Draw(S)
    def poly(pts,f,o=None): d.polygon([R(*p) for p in pts],fill=(*f,255),outline=(*o,255) if o else None)
    def box(x,y,w,h,f):
        for i in range(w):
            for j in range(h): X,Y=R(x+i,y+j); X,Y=round(X),round(Y); (0<=X<W and 0<=Y<H) and S.putpixel((X,Y),(*f,255))
    if not g('nohalo') and lit>.9:                                             # the halo: a flat gold ring through the top point
        q=R(0,-24+g('hb',0)); d.arc([q[0]-11,q[1]-4,q[0]+11,q[1]+4],-30,210,fill=(*K,255),width=3); d.arc([q[0]-10,q[1]-3,q[0]+10,q[1]+3],-40,220,fill=(*GO,255),width=1)
    if lit>.55 and not fl:                                                     # blazer, cut like Vampy's
        poly([(-9,13),(9,13),(8,22),(6,31),(-6,31),(-8,22)],NV,K); poly([(4,14),(8,14),(7,22),(5,30),(2,30)],ND); poly([(-4,13),(4,13),(0,22)],rgb('fff6ea')); d.line([R(-5,13),R(0,24)],fill=(*NL,255)); d.line([R(-6,13),R(-1,25)],fill=(*NL,255)); d.line([R(5,13),R(1,24)],fill=(*NL,255))
        box(-1,14,3,2,GO); box(0,16,1,3,GO); box(-1,19,3,3,GO); box(0,22,1,1,GD); box(3,20,3,1,GO); box(0,27,1,1,GO)
    fx,fy=g('look',(0,0)); e=g('eyes','calm'); mo=g('mouth','smile'); GI=rgb('e09a1c')
    for s_ in(-1,1):                                                           # his eyes: slanted like Vampy's, gold inside
        for i in range(8):
            x=s_*(3+i)-(1 if s_<0 else 0)+fx; t=-(i//3)                       # outer corner sits higher
            if e in('calm','side','open'):
                n=4 if e=='open' else 3
                if i<7:
                    box(x,-3+t+fy,1,1,INK)
                    for j in range(n-1): 
                        if 0<i<6: box(x,-2+t+j+fy,1,1,INK if (2<=i<=4) else rgb('f3eeff'))
                    if i==3: box(x,-1+t+fy,1,1,GI)
                    if e!='open' or 0<i<6: box(x,-2+t+n-1+fy,1,1,rgb('8a80ac'))
            elif e=='shut' and i<7: box(x,-1+fy+(1 if 1<i<6 else 0),1,1,INK)
            elif e=='joy' and i<7: box(x,1+fy-[0,1,2,2,2,1,0][i],1,1,INK)
        if e=='wide': box(s_*7-3+fx,-6,7,8,INK); box(s_*7-2+fx,-5,5,6,LT); box(s_*7+fx,-3,2,2,INK)
        if e=='gem': x=s_*7-2+fx; box(x,-3,5,2,GO); box(x+1,-5,3,6,GO); box(x+2,-3,1,1,LT)
    if e=='mask': poly([(-15,-6),(15,-6),(13,2),(-13,2)],NV,K); d.line([R(-13,-4),R(13,-4)],fill=(*NL,255)); [box(x,-1,4,1,rgb('fff6ea')) for x in(-9,5)]
    if mo=='smile': d.line([R(-3+fx,6+fy),R(1+fx,7+fy)],fill=(*INK,255)); d.line([R(1+fx,7+fy),R(5+fx,4+fy)],fill=(*INK,255))
    elif mo=='talk': box(-3+fx,5+fy,7,4,INK); box(-2+fx,5+fy,5,1,LT); box(-1+fx,8+fy,3,1,rgb('ff6a86'))
    elif mo=='o': box(-1+fx,5+fy,3,3,INK)
    elif mo=='flat': box(-3+fx,7+fy,6,1,INK)
    elif mo=='grin': box(-5+fx,4+fy,11,4,INK); box(-4+fx,5+fy,9,2,LT); box(fx,5+fy,1,2,INK)
    if e!='mask' and lit>.8: box(-17,-4,2,5,NV); box(-16,1,1,3,NV); box(-15,4,3,1,NV); box(-12,5,2,2,GO)   # headset
    if g('mug'): X,Y=g('mug'); d=ImageDraw.Draw(S); d.rectangle([ox+X-5,oy+Y-5,ox+X+4,oy+Y+5],fill=(*rgb('fff6ea'),255),outline=(*K,255)); d.rectangle([ox+X-7,oy+Y-2,ox+X-6,oy+Y+2],fill=(*K,255)); d.rectangle([ox+X-2,oy+Y-1,ox+X+1,oy+Y+1],fill=(*GO,255)); [d.point((ox+X-2+i*2,oy+Y-8-(g('st',0)+i)%4),fill=(*MD,255)) for i in range(3)]
    d=ImageDraw.Draw(S)
    for x,y,r,c in g('sp',[]): d.line([(x-r,y),(x+r,y)],fill=(*rgb(c),255)); d.line([(x,y-r),(x,y+r)],fill=(*rgb(c),255))
    if g('z') is not None:
        for i in range(1+g('z')%3): x,y,s=ox+22+i*7,oy-2-i*8,3+i; c=(*rgb('cfc6f0'),255); d.line([(x,y),(x+s,y),(x,y+s),(x+s,y+s)],fill=c)
    if g('rays'): 
        T=Image.new('RGBA',(W,H)); td=ImageDraw.Draw(T); [td.line([(ox+math.cos(i*.524+.2)*(44+g('rays')*6),oy+8+math.sin(i*.524+.2)*(38+g('rays')*5)),(ox+math.cos(i*.524+.2)*(54+g('rays')*9),oy+8+math.sin(i*.524+.2)*(46+g('rays')*8))],fill=(*HOT,255),width=2) for i in range(12)]; T.alpha_composite(S); S=T
    if g('flash'): a=np.array(S); a[a[...,3]>0]=(*LT,255); S=Image.fromarray(a)
    return S
F=[];FR={}
def move(name,l,ms):
    o=[]
    for i,p in enumerate(l): F.append(frame(**p)); o.append([len(F)-1,ms[i] if isinstance(ms,list) else ms])
    FR[name]=o
WV=[-34,-24,-8,8,14,4,-12,-28]; BY=[2,1,-1,-3,-4,-2,0,2]
def hov(k,**x): d=dict(y=BY[k%8],w=(WV[k%8],[0,2,6,10,12,8,4,1][k%8]),hb=[0,-1,-1,0,1,1,1,0][k%8]); d.update(x); return d
move('hover_a',[hov(k,eyes='shut' if k==5 else 'calm') for k in range(12)],105)
move('hover_b',[hov(k,eyes='side' if 3<k<9 else 'calm',look=(-2,0) if 3<k<9 else (0,0)) for k in range(12)],105)
move('hover_c',[hov(k,mug=(17,18-(9 if 3<k<8 else 0)),st=k,eyes='joy' if 3<k<8 else 'calm') for k in range(12)],115)
tk=['talk','smile','talk','o','talk','flat']
move('talk_a',[hov(k,mouth=tk[k%6] ) for k in range(12)],105)
move('talk_b',[hov(k,mouth=tk[(k+2)%6],eyes='joy' if k%6<3 else 'open') for k in range(12)],105)
move('talk_c',[hov(k,mouth=tk[(k+1)%6],eyes='side' if k>5 else 'calm',mug=(17,16),st=k) for k in range(12)],105)
for n,tip,rd,lk in(('side',(6,46),(-1,0),(-2,1)),('up',(19,3),(-.7,-.7),(-2,-2)),('down',(20,83),(-.7,.7),(-2,2))):
    P=lambda e,k,**x: hov(k,y=0,point=(tip[0]-rd[0]*e,tip[1]-rd[1]*e),look=lk,**x)
    move(n+'_in',[P(26,0,eyes='shut'),P(10,1,mouth='o'),P(-1,2,mouth='grin'),P(0,2)],[90,60,70,70])
    move(n+'_jab',[P([0,6,0,5,0,7,1,4][k],k,mouth=tk[k%6]) for k in range(8)],115)
    move(n+'_tap',[P([0,8,0,8,0,2,0,1][k],k,mouth='grin' if k<5 else 'talk',eyes='joy' if k>4 else 'calm') for k in range(8)],[90,70,90,70,170,130,130,130])
    move(n+'_sweep',[P([0,2,4,2][k%4],k,mouth=tk[(k+3)%6]) for k in range(8)],120)
    move(n+'_hold',[P([0,1,0,1][k],k,eyes='shut' if k==3 else 'calm') for k in range(4)],[260,260,260,340])
move('wave',[hov(k,w=(-40+[0,14,0,-6][k%4],0),eyes='joy',mouth='grin') for k in range(8)],110)
st=lambda k,c='ffcf3a':[((30+i*37+k*11)%170+3,(17*i+k*7)%88+4,1+(i+k)%3,c if i%2 else 'fff6ea') for i in range(6)]
move('hype',[hov(k,y=[2,-2,-4,-2][k%4],w=(-40+[0,16,30,14][k%4],0),eyes='joy',mouth='talk',sp=st(k)) for k in range(12)],100)
move('money',[hov(k,eyes='gem',mouth='grin',sp=st(k)) for k in range(8)],95)
move('cape',[hov(k,mug=(17,18-(9 if 2<k<9 else 0)),st=k,eyes='shut' if 3<k<9 else 'calm',mouth='o' if 3<k<9 else 'smile') for k in range(14)],190)
FR['bite']=FR['hype']
move('shock',[hov(k,eyes='wide',mouth='o',y=-1-(k%2)*2,w=(-38,0),nohalo=0,hb=-4) for k in range(6)],[70,70,70,70,200,200])
def hang(k,a,**x): d=dict(y=8,rot=a,top=(0,-34),fold=1,thread=1,ll=(-4,42),rl=(4,42)); d.update(x); return d
SW=[0,1.5,3,3.5,3,1.5,0,-1.5,-3,-3.5,-3,-1.5]
move('sleep',[hang(k,SW[k],eyes='mask',mouth='o' if k%6<3 else 'flat',z=k//2) for k in range(12)],190)
move('nod',[hang(0,0,eyes='mask',mouth='flat'),hang(0,2,eyes='mask',mouth='o'),hang(0,4,eyes='mask',mouth='o'),hang(0,1,eyes='mask',mouth='flat')],[260,320,140,260])
move('idle',[hang(k,SW[k%12]*.6,eyes='shut' if k==5 else 'calm') for k in range(12)],140)
move('wake',[hang(0,0,eyes='mask',mouth='flat'),hang(0,3,eyes='mask',mouth='o'),hang(0,-3,eyes='wide',mouth='o'),hang(0,2,eyes='shut',mouth='flat'),hang(0,0,eyes='wide',mouth='o',fold=0,w=(-10,20)),hang(0,0,eyes='joy',mouth='talk',fold=0,w=(-34,0),rays=1),hang(0,0,eyes='joy',mouth='talk',fold=0,w=(-38,-4),rays=3),hang(0,0,eyes='calm',fold=0,w=(-20,6))],[240,160,320,240,120,160,420,260])
move('drop',[hang(0,0,eyes='open'),hang(0,0,eyes='wide',mouth='o',thread=0,y=11),hov(0,y=9,eyes='wide',mouth='o',w=(-44,14)),hov(0,y=8,eyes='shut',w=(-10,8)),hov(1,y=2,eyes='joy',mouth='grin'),hov(2,eyes='calm')],[90,90,80,100,110,90])
move('perch',[hov(0,y=3,eyes='calm',w=(-40,10)),hang(0,5,eyes='open',y=6,fold=0,w=(-6,26)),hang(0,-4,eyes='calm',fold=3),hang(0,2,eyes='shut'),hang(0,0,eyes='mask',mouth='flat')],[80,80,80,110,220])
tr=lambda k:[(118+i*9+(k*5)%9,30+i*6+((i+k)%3)*3,2-(i>2),'ffd98a' if (i+k)%2 else 'ffffff') for i in range(5)]
move('go',[dict(y=2,rot=-14,w=(WV[k%8]*1.1+4,4),ll=(2,40),rl=(10,38),eyes='joy' if k%8==3 else 'open',mouth='grin',sp=tr(k)) for k in range(8)],60)
FR['fly']=[[i,75] for i,_ in FR['go']]
move('bar',[hang(0,0,fill=min(1,k/14),eyes='shut' if k<9 else 'open' if k<14 else 'joy',mouth='flat' if k<13 else 'grin',rays=2 if k>15 else 0,fold=0 if k>14 else 1,w=(-34,0)) for k in range(18)],[95]*14+[80,80,300,360])
move('burst',[hang(0,0,eyes='shut'),hang(0,0,eyes='wide',mouth='o',flash=1),hang(0,0,eyes='joy',mouth='talk',fold=0,w=(-36,0),rays=1),hang(0,0,eyes='joy',mouth='grin',fold=0,w=(-36,0),rays=3),hang(0,0,eyes='calm')],[240,80,120,420,500])
move('tap',[hov(0,y=5,eyes='shut',w=(10,10)),hov(0,y=-3,w=(-38,0),eyes='joy',mouth='grin')],[70,90])
C=16; rows=-(-len(F)//C); o=Image.new('RGBA',(W*C,H*rows))
for i,f in enumerate(F): o.paste(f,(i%C*W,i//C*H))
o.save(A+'/halo.png'); json.dump(dict(cols=C,fr=FR),open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'halo.json'),'w'),separators=(',',':')); print(len(F),'frames',o.size)
if __name__=='__main__':
    P=[FR[k][i][0] for k,i in(('hover_a',0),('hover_c',5),('talk_b',2),('side_hold',0),('up_hold',0),('down_hold',0),('sleep',3),('hype',2),('go',1),('bar',7),('wake',6),('shock',0))]
    b=Image.new('RGBA',(W*3*4,H*3*4),(50,40,70,255)); [b.alpha_composite(F[p].resize((W*3,H*3),0),(i%4*W*3,i//4*H*3)) for i,p in enumerate(P)]
    v=Image.open(A+'/vampy.png').convert('RGBA'); [b.alpha_composite(v.crop((n%12*W,n//12*H,n%12*W+W,n//12*H+H)).resize((W*3,H*3),0),(i*W*3,H*9)) for i,n in enumerate((19,64,181,221))]; b.convert('RGB').save('/home/claude/art2/leadlook.png')
