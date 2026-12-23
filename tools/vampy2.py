"""Vampy, new poses. Same engine, palette and pixel size as the first pack (176x96, flat red, one dark red)."""
from PIL import Image, ImageDraw
import numpy as np, math, json
from scipy.ndimage import binary_erosion as er, binary_dilation as di
W,H=176,96; CX=88
BLK=(12,10,14);RED=(222,28,32);DRK=(128,12,22);WHT=(244,240,232);GRY=(150,146,150);PNK=(255,92,138);ORG=(255,140,50)
OPEN=dict(P1=(-27,15),P2=(-45,29),T=(-56,58),c0=(-12,17),c1=(-32,32),c2=(-38,42),b1=(-30,49),b2=(-15,36),e=(-4,34))
WRAP=dict(P1=(-8,7),P2=(-13,19),T=(-7,39),c0=(-3,5),c1=(-12,12),c2=(-16,30),b1=(-3,36),b2=(0,30),e=(0,22))
OPEN={k:(x*1.2,y*1.1) for k,(x,y) in OPEN.items()}; OPEN.update(c0=(-16,26),c1=(-35,38),c2=(-40,47))
WRAP={k:(x*1.1,y) for k,(x,y) in WRAP.items()}
X8=np.ones((3,3),bool)
def q(a,c,b,n=14): return [((1-t)**2*a[0]+2*t*(1-t)*c[0]+t*t*b[0],(1-t)**2*a[1]+2*t*(1-t)*c[1]+t*t*b[1]) for t in [i/n for i in range(n+1)]]
def poly(p):
    im=Image.new('1',(W,H));ImageDraw.Draw(im).polygon([(round(x),round(y)) for x,y in p],fill=1,outline=1);return np.array(im)
def line(p,w):
    im=Image.new('1',(W,H));ImageDraw.Draw(im).line([(round(x),round(y)) for x,y in p],fill=1,width=w);return np.array(im)
def wing(a,side,u,flap,oy):
    p={k:[WRAP[k][i]+(OPEN[k][i]-WRAP[k][i])*u for i in(0,1)] for k in OPEN}
    for v in p.values(): v[1]-=flap*(abs(v[0])/67)**1.25*44; v[0]*=1-.1*flap
    f=lambda v:(CX-v[0] if side>0 else CX+v[0], v[1]+oy)
    p={k:f(v) for k,v in p.items()};A=(CX,oy)
    top=q(A,p['c0'],p['P1'])+q(p['P1'],p['c1'],p['P2'])+q(p['P2'],p['c2'],p['T']); bot=q(p['T'],p['b1'],p['b2'])+[p['e']]
    m=poly(top+bot)|line(bot,2); sh=f((-5-3*u,12+12*u))
    blk=~er(m,X8,iterations=2 if u>.4 else 1)|line(bot,4 if u>.4 else 2)|line([sh,p['P1']],2)|line([sh,p['P2']],3 if u>.4 else 2)
    if u>.4: blk|=poly([(CX,oy),f((-8,14)),f((-15,30)),f((-13,40)),(CX,oy+40)])
    red=m&~blk; a[m]=BLK+(255,); a[red]=RED+(255,)
    a[red&(np.roll(~red,1,0)|np.roll(~red,2,0))]=DRK+(255,)
    if u<=.4: a[m&~er(m,X8)]=DRK+(255,)
def put(a,x,y,rows,c):
    for j,r in enumerate(rows):
        for i,ch in enumerate(r):
            if ch in c and 0<=y+j<H and 0<=x+i<W:a[y+j,x+i]=c[ch]+(255,)
C={'w':WHT,'k':BLK,'g':GRY,'p':PNK,'r':RED,'o':ORG,'d':DRK}
MOUTH={'smile':["w.....w",".wwwww."],'open':["rrrrrrr","rwrrrwr","rrppprr",".rrrrr."],'o':[".rr.","rrrr","rrrr",".rr."],'none':[],'fang':["wwwwwww",".w...w.",".w...w."],'laugh':['wwwwwwwww','rwwrrrwwr','rrrpppprr','.rrppprr.','..rrrrr..'],'flat':["wwwww"]}
def head(a,x,y,eyes,mouth,up):
    s=-1 if up else 1
    o=[(-8,-12),(-12,-7),(-13,4),(-12,11),(-14,22),(-5,14),(0,15),(5,14),(14,22),(12,11),(13,4),(12,-7),(8,-12)]
    m=poly([(x+px,y+s*py) for px,py in o]); a[di(m,X8)]=DRK+(255,);a[m]=BLK+(255,)
    for e in(-1,1): a[poly([(x+e*11,y+s*13),(x+e*12,y+s*18),(x+e*8,y+s*14)])]=DRK+(255,)
    ey=y+3 if not up else y-9
    def two(r,dy=0): put(a,x-11,ey+dy,r,C);put(a,x+3,ey+dy,r,C)
    if eyes=='shut': two(["w......w",".ww..ww.","...ww..."],2)
    elif eyes=='happy': two(["...ww...",".ww..ww.","w......w"],2)
    elif eyes=='half': two([".wwwwww.","wwwwwwww","wwwkkwww","wwwkkwww"][::-1 if up else 1],2 if up else 0)
    elif eyes=='star': two(["...oo...","..oooo..","oooooooo",".oooooo.","..oooo..",".oo..oo."])
    else:
        d={'mid':(3,3),'left':(1,3),'right':(5,3),'down':(3,4),'upl':(1,1),'wide':(3,2),'dl':(1,4)}[eyes]
        g=[list(".wwwwww."),*[list("w"*8) for _ in range(4)],list(".wwwwww.")]
        if eyes=='wide': g.insert(1,list("w"*8))
        for j in(0,1):
            for i in(0,1): g[d[1]+j][d[0]+i]='k'
        two([''.join(r) for r in g])
    n=lambda p:[(x+px,y+s*py) for px,py in p]
    a[line(n([(-5,4),(-10,-6)]),2)|line(n([(-10,-6),(-3,-4),(0,-2)]),1)|line(n([(-9,-5),(-3,-3),(0,-1),(-2,0)]),1)|line(n([(-11,-7),(-10,-6)]),1)]=WHT+(255,)
    M=MOUTH[mouth]; my=y-5 if not up else y+4
    if not up: M=M[::-1]
    if M: put(a,x-len(M[0])//2+6,my-(len(M)-1 if not up else 0)+1,M,C)
def rim(a):
    s=a[...,3]>0;a[di(s,np.array([[0,1,0],[1,1,1],[0,1,0]],bool))&~s]=RED+(255,)
HAND={'side':["..........ww....",".........www....","........wwwwww..","wwwwwwwwwwwwwww.","wwwwwwwwwwwwwwww","........wwwwwwww","........wkwwwwww","........wwwwwww.",".........wkwww..","..........www..."],
 'up':["ww.............","www............",".www...........","..www..........","...www....ww...","....www..www...",".....wwwwwww...","....wwwwwwwww..","...wwwwwwwwwww.","...wkwwwwwwwww.","....wwkwwwwwww.",".....wwwwwwww..",".......wwww...."],
 'open':["...ww.ww....",".w.ww.ww.ww.","wwwwwwwwwww.","wwwwwwwwwww.",".wwwwwwwwwww",".wwwwwwwwwww","..wwwwwwwww.","...wwwwwww.."]}
HAND['down']=HAND['up'][::-1]
HOLD={'side':(13,5),'up':(11,10),'down':(11,2),'open':(6,6)}; TIP={'side':(0,4),'up':(0,0),'down':(0,12),'open':(6,0)}
# ---------- hovering right side up: one wing talks, the other keeps him in the air ----------
def arm(a,ang,ext,fist=False,side=-1,sy=52):
    """The talking wing. ang in degrees, 0 = straight out, + = up. A real pointing finger on the end."""
    r=math.radians(ang); dx,dy=side*math.cos(r),-math.sin(r)
    S=(CX+side*8,sy); L=60*ext; Wr=(S[0]+dx*L*.66,S[1]+dy*L*.66); T=(S[0]+dx*L,S[1]+dy*L)
    El=(S[0]+dx*L*.3-dy*3*side,S[1]+dy*L*.3-4)
    nx,ny=(-dy*side,dx*side)                       # below the arm
    drop=lambda t,d:(S[0]+dx*L*t+nx*d,S[1]+dy*L*t+ny*d)
    B0=(CX+side*6,sy+23); B1=drop(.27,21); B2=drop(.5,15)
    top=[S,El,Wr]; bot=q(Wr,drop(.56,8),B2)+q(B2,drop(.36,13),B1)+q(B1,(CX+side*13,sy+19),B0)
    m=poly(top+bot); blk=~er(m,X8,iterations=1)|line([S,El,Wr],4)|line([El,B1],2)|line([Wr,B2],2)
    red=m&~blk; a[m]=BLK+(255,); a[red]=RED+(255,); a[red&(np.roll(~red,1,0)|np.roll(~red,2,0))]=DRK+(255,)
    a[line([S,El,Wr],4)]=BLK+(255,)
    # a chunky white hand: palm, thumb and one finger, turned to the nearest of three angles
    kind='open' if fist else 'side' if -20<ang<28 else 'up' if ang>=28 else 'down'
    r=HAND[kind]; ax,ay=HOLD[kind]
    if side>0: r=[x[::-1] for x in r]; ax=len(r[0])-1-ax
    m=np.zeros((H,W),bool)
    for j2,row in enumerate(r):
        for i2,ch in enumerate(row):
            y,x=round(Wr[1])-ay+j2,round(Wr[0])-ax+i2
            if ch!='.' and 0<=y<H and 0<=x<W: m[y,x]=1
    a[di(m,X8)]=BLK+(255,); put(a,round(Wr[0])-ax,round(Wr[1])-ay,r,C)
    tx,ty=TIP[kind]; T=(round(Wr[0])-ax+tx,round(Wr[1])-ay+ty)
    return T
def hover(flap=.3,ang=None,ext=1,eyes='mid',mouth='smile',dy=0,ang2=None,ext2=1,fist=False,tilt=0,u=.8):
    a=np.zeros((H,W,4),np.uint8); oy=14
    b=poly([(CX-2,oy),(CX+2,oy),(CX+10,oy+18),(CX+9,oy+36),(CX-9,oy+36),(CX-10,oy+18)]);a[b]=BLK+(255,)
    if ang is None: wing(a,-1,u,flap,oy)
    if ang2 is None: wing(a,1,u,flap,oy)
    for e in(-3,2): a[oy-2:oy+2,CX+e:CX+e+2]=GRY+(255,)
    a=a[::-1].copy(); tip=None
    if ang is not None: tip=arm(a,ang,ext,fist)
    if ang2 is not None: arm(a,ang2,ext2,fist,1)
    head(a,CX,H-1-(oy+32),eyes,mouth,True); rim(a)
    if tilt:
        for y in range(H): a[y]=np.roll(a[y],round(tilt*(y-50)/22),0)
    if dy: a=np.roll(a,dy,0)
    return a,((round(tip[0]),round(tip[1]+dy)) if tip else None)
FL=[.12,.42,.72,.42]; BOB=[0,-1,-2,-1]
N1=["..wwww","..w..w","..w..w","..w..w","www.ww","ww..ww"];N2=["..w.","..ww","..w.","www.","ww.."];Z=["wwwww","...w.","..w..",".w...","wwwww"]
CASH=["wwwwwwww","wgwkkwgw","wgwkkwgw","wwwwwwww"]
def g(a,x,y,r,c=WHT): put(a,round(x),round(y),r,{'w':c})
A={}
def pt(ang,look,kind):
    F=[]; sc=.86 if look=='upl' else 1
    if kind=='jab': S=[(.5,'mid','flat',90),(.42,look,'flat',110),(1.14,look,'open',90),(1,look,'open',110),(1,look,'smile',150),(1,'mid','smile',150),(1,look,'o',150),(1.05,look,'smile',150)]
    elif kind=='tap': S=[(.92,look,'open',90),(1.1,look,'o',90),(.92,look,'open',90),(1.1,look,'o',90),(.96,'mid','smile',200),(.96,'happy','smile',220),(.96,'mid','smile',160),(.92,look,'smile',120)]
    else: S=[(1,look,'laugh',110)]*8
    for i,(e,ey,m,d) in enumerate(S):
        an=ang+([30,24,12,-5,3,0,0,0][i] if kind=='sweep' else 0); mm=m; yy=ey
        if kind=='sweep' and i>4: mm,yy=[('smile','half'),('smile','mid'),('smile',look)][i-5]
        F.append((hover(FL[i%4],an,e*sc,yy,mm,BOB[i%4]),d))
    return F
for nm,ang,look in(('side',4,'left'),('up',46,'upl'),('down',-38,'dl')):
    for k in('jab','tap','sweep'): A[f'{nm}_{k}']=pt(ang,look,k)
A['hover_a']=[(hover(FL[i%4],eyes='shut' if i==9 else 'mid',mouth='smile',dy=BOB[i%4]),100) for i in range(12)]
A['hover_b']=[(hover(FL[i%4],eyes=['left','left','left','left','mid','mid','right','right','right','right','happy','happy'][i],mouth='smile',dy=BOB[i%4]),110) for i in range(12)]
A['hover_c']=[(hover(FL[i%4],eyes='half',mouth='smile' if i<8 else 'flat',dy=BOB[i%4],tilt=[0,1,2,1,0,-1,-2,-1,0,0,0,0][i]),110) for i in range(12)]
T=['open','smile','o','open','fang','open','smile','o']
A['talk_a']=[(hover(FL[i%4],eyes='shut' if i==6 else 'mid',mouth=T[i],dy=BOB[i%4]),100) for i in range(8)]
A['talk_b']=[(hover(.3,ang=[14,26,34,26][i%4],ext=.72,ang2=[14,26,34,26][i%4],ext2=.72,eyes='mid' if i<5 else 'half',mouth=T[i],dy=BOB[i%4],fist=True),110) for i in range(8)]
A['talk_c']=[(hover(FL[i%4],ang=[50,56,50,44][i%4],ext=.78,eyes='happy' if i in(3,4) else 'mid',mouth=T[7-i],dy=BOB[i%4]),110) for i in range(8)]
def hype():
    F=[]
    for i in range(12):
        a,_=hover(eyes='happy' if i%4<2 else 'wide',mouth='laugh',ang=[62,74,62,48][i%4],ang2=[62,74,62,48][i%4],ext=.82,ext2=.82,dy=[0,-3,-5,-2][i%4],fist=True)
        for k,(x,r,c) in enumerate(((18,N1,RED),(150,N2,PNK),(36,N2,WHT),(134,N1,ORG))): g(a,x,84-((i/12+k/4)%1)*80,r,c)
        F.append(((a,None),80))
    return F
def money():
    F=[]
    for i in range(12):
        a,_=hover(eyes='star' if i%6<4 else 'happy',mouth='laugh',ang=[30,52,66,46][i%4],ext=.8,dy=BOB[i%4],fist=True)
        for k,x in enumerate((8,34,58,120,146)): put(a,x+round(3*math.sin(i/2+k)),round(((i/12+k*.21)%1)*104)-6,CASH,{'w':ORG,'g':WHT,'k':DRK})
        F.append(((a,None),90))
    return F
A['hype']=hype();A['money']=money()
A['shock']=[(hover(.7,eyes='wide',mouth='o',dy=d,tilt=t),70) for d,t in((-4,0),(-4,2),(-4,-2),(-3,2),(-3,-2),(-2,0))]+[(hover(FL[i%4],eyes='mid',mouth='flat',dy=BOB[i%4]),110) for i in range(4)]
A['wave']=[(hover(FL[i%4],ang=[38,58,74,58][i%4],ext=.82,eyes='happy' if i>3 else 'mid',mouth='smile' if i%2 else 'open',dy=BOB[i%4],fist=True),100) for i in range(8)]
if __name__=='__main__':
    COL=12;seen={};fr=[];out={};tips={}
    for k,F in A.items():
        L=[]
        for (a,tp),d in F:
            a=a.copy();a[a[...,3]==0]=0;b=a.tobytes()
            if b not in seen: seen[b]=len(fr);fr.append(a)
            L.append([seen[b],d])
        out[k]=L
        if k.split('_')[0] in('side','up','down'): tips[k]=F[4][0][1]
    S=Image.new('RGBA',(W*COL,H*-(-len(fr)//COL)))
    for i,a in enumerate(fr): S.paste(Image.fromarray(a),(i%COL*W,i//COL*H))
    S.quantize(16).save('vampy2.png',optimize=True); json.dump(dict(anim=out,tips=tips),open('vampy2.json','w'),separators=(',',':'))
    print(len(fr),S.size,tips)
    names=list(A); o=Image.new('RGB',(W*2*6,H*2*len(names)//1),(24,20,28))
    for r,k in enumerate(names):
        for c in range(6):
            im=Image.fromarray(A[k][c*len(A[k])//6][0][0]).resize((W*2,H*2),0);o.paste(im,(c*W*2,r*H*2),im)
    o.crop((0,0,o.width,H*2*9)).save('s1.png');o.crop((0,H*2*9,o.width,o.height)).save('s2.png')
