"""8-bit VAMP MUSIC logo: the same arch as the original (name on the wings, bat in the middle), rebuilt on a pixel grid. Plus three intro scenes."""
import vampy2 as V, cast, numpy as np, math, json, random
from PIL import Image, ImageDraw
from scipy.ndimage import binary_erosion as er, binary_dilation as di
W,H=300,176; CX=150
V.W,V.H=W,H
RED,DRK,BLK,WHT,PNK,ORG=V.RED,V.DRK,V.BLK,V.WHT,V.PNK,V.ORG
X8=np.ones((3,3),bool); X4=np.array([[0,1,0],[1,1,1],[0,1,0]],bool)
def poly(p):
    im=Image.new('1',(W,H));ImageDraw.Draw(im).polygon([(round(x),round(y)) for x,y in p],fill=1,outline=1);return np.array(im)
def line(p,w):
    im=Image.new('1',(W,H));ImageDraw.Draw(im).line([(round(x),round(y)) for x,y in p],fill=1,width=w);return np.array(im)
O=dict(P1=(-56,30),P2=(-96,58),T=(-124,104),c0=(-26,40),c1=(-72,64),c2=(-88,80),b1=(-66,92),b2=(-30,58),e=(-8,48))
F0=dict(P1=(-16,12),P2=(-22,28),T=(-12,58),c0=(-6,9),c1=(-20,20),c2=(-26,44),b1=(-5,54),b2=(0,46),e=(0,34))
def wing(a,side,u,flap,oy):
    p={k:[F0[k][i]+(O[k][i]-F0[k][i])*u for i in(0,1)] for k in O}
    for v in p.values(): v[1]-=flap*(abs(v[0])/124)**1.25*50
    f=lambda v:(CX-side*v[0],v[1]+oy); p={k:f(v) for k,v in p.items()}; A=(CX,oy); q=V.q
    top=q(A,p['c0'],p['P1'])+q(p['P1'],p['c1'],p['P2'])+q(p['P2'],p['c2'],p['T']); bot=q(p['T'],p['b1'],p['b2'])+[p['e']]
    m=poly(top+bot)|line(bot,3); sh=f((-10-4*u,18+16*u)); big=u>.5
    blk=~er(m,X8,iterations=4 if big else 1)|line(bot,8 if big else 2)|line([sh,p['P1']],4 if big else 2)|line([sh,p['P2']],5 if big else 2)
    if big: blk|=poly([(CX,oy),f((-12,20)),f((-22,46)),f((-16,58)),(CX,oy+58)])
    red=m&~blk; a[m]=BLK+(255,); a[red]=RED+(255,); a[red&(np.roll(~red,2,0)|np.roll(~red,3,0)|np.roll(~red,1,0))]=DRK+(255,)
GL=dict(V=[[(0,0),(6,0),(8.5,13),(11,0),(17,-2),(10,24),(6,22)]],A=[[(6,0),(11,-2),(17,22),(11,22),(10,16),(7,16),(5,24),(0,22)],[(8.3,6),(9.6,11.5),(7.3,11.5)]],
 M=[[(0,24),(0,0),(5,0),(9,9),(13,0),(18,-2),(18,22),(13,22),(13,10),(9,17),(5,10),(5,22)]],P=[[(0,0),(12,0),(17,4),(17,10),(12,15),(6,15),(6,26),(0,22)],[(6,4),(11.5,4),(11.5,10.5),(6,10.5)]],
 U=[[(0,-2),(5.5,0),(5.5,17),(11,17),(11,0),(16.5,0),(16.5,22),(0,22)]],S=[[(0,0),(17,-2),(14,5),(5.5,5),(5.5,9),(16,9),(16,22),(-1,24),(2,17),(10.5,17),(10.5,13.5),(0,13.5)]],
 I=[[(0,-2),(6,0),(6,22),(0,25)]],C=[[(0,0),(17,-3),(14,5),(5.5,5),(5.5,17),(14,17),(18,25),(0,22)]])
# letter, left edge, top. They climb the left wing and come down the right one, like the original.
WORD=[('V',46,76),('A',64,65),('M',83,53),('P',105,39),('M',165,23),('U',187,36),('S',207,48),('I',227,59),('C',236,64)]
TOP=6
def letter(a,k,dy=0,fill=WHT,part=1.0,edge=True,shine=None):
    ch,x,y=WORD[k]; sl=-.6 if x<CX else .6
    T=lambda pts:[(x+px,y+py+sl*px+dy+TOP) for px,py in pts]
    m=poly(T(GL[ch][0]))
    if len(GL[ch])>1: m&=~er(poly(T(GL[ch][1])),X4,border_value=1) if 0 else ~poly(T(GL[ch][1]))
    if edge: a[di(m,X8,iterations=2)&~m]=BLK+(255,)
    if part>=1: a[m]=fill+(255,)
    else:
        ys=np.where(m.any(1))[0]; cut=ys[-1]-(ys[-1]-ys[0]+1)*part if len(ys) else 0
        yy=np.arange(H)[:,None]; a[m]=(60,8,16,255); a[m&(yy>=cut)]=fill+(255,)
    lo=m&~np.roll(m,-2,0); 
    if fill==WHT and part>=1: a[lo]=(190,182,186,255)
    if shine is not None:
        X=np.arange(W)[None,:]+np.arange(H)[:,None]; a[m&(abs(X-shine)<9)]=ORG+(255,)
def rim(a):
    s=a[...,3]>0;a[di(s,X4)&~s]=RED+(255,)
def bat(u=1,flap=0,eyes='half',mouth='smile',hy=0,oy=TOP):
    a=np.zeros((H,W,4),np.uint8); a[poly([(CX-3,oy),(CX+3,oy),(CX+12,oy+24),(CX+12,oy+56),(CX-12,oy+56),(CX-12,oy+24)])]=BLK+(255,)
    wing(a,1,u,flap,oy);wing(a,-1,u,flap,oy)
    for e in(-4,2): a[max(0,oy-3):oy+2,CX+e:CX+e+3]=V.GRY+(255,)
    V.CX=CX; V.head(a,CX,oy+(56 if u>.5 else 54)+hy,eyes,mouth,False); return a
def scene(u=1,flap=0,eyes='half',mouth='smile',hy=0,L=None,sh=(0,0),flash=0,shine=None,crew=None,drip=None):
    a=bat(u,flap,eyes,mouth,hy)
    for k,kw in (L or {}).items(): letter(a,k,shine=shine,**kw)
    rim(a)
    if drip is not None:
        for x,s in((56,0),(92,.5),(112,.25),(176,.7),(216,.1),(246,.45)):
            y=int(84+((drip+s)%1)*70) if x not in(112,176) else int(70+((drip+s)%1)*80); a[y:y+5,x:x+2]=RED+(255,); a[y+2:y+5,x-1:x+3]=RED+(255,)
    if crew:
        im=Image.fromarray(a)
        for n,i,y in crew: im.alpha_composite(cast.CAST[n](**cast.FR[i]).im,([4,78,152,226][list(cast.CAST).index(n)],y)) if y<H else None
        a=np.array(im)
    if flash: a[a[...,3]>0]=WHT+(255,)
    if sh!=(0,0): a=np.roll(a,sh,(1,0))
    return a
ALL=lambda **k:{i:dict(k) for i in range(9)}
order=[3,4,2,5,1,6,0,7,8]
def intro(F):
    F+=[(scene(0,eyes='shut',mouth='none'),200)]+[(scene(0,eyes='wide',mouth='o',sh=(d,0)),70) for d in(-2,2,-2,2)]+[(scene(1,.3,'wide','laugh',flash=1),70),(scene(1,.34,'wide','laugh'),110),(scene(1,-.08,'happy','laugh'),90),(scene(1,.1,'happy','laugh'),90)]
def out(F,crew=None):
    F+=[(scene(1,0,'happy','laugh',2,ALL(),crew=crew),140)]+[(scene(1,0,'half','smile',L=ALL(),shine=s,crew=crew),70) for s in range(90,420,40)]+[(scene(1,0,'half','smile',L=ALL(),crew=crew),1100)]
def slam():
    F=[];intro(F);done={}
    for i,k in enumerate(order):
        F.append((scene(1,.04,'wide','o',L={**done,k:dict(dy=-26,fill=RED)}),45)); done[k]={}
        F.append((scene(1,-.04,'happy' if i%2 else 'wide','laugh',2,L=done,sh=((-2,2),(2,1))[i%2]),65))
    F.append((scene(1,0,'wide','laugh',L=ALL(),flash=1),70)); out(F); return F
def blood():
    F=[];intro(F)
    F.append((scene(1,0,'left','flat',L=ALL(part=0)),200))
    for i in range(1,13): F.append((scene(1,.03*(i%2),['left','mid','right','mid'][i//3%4],'fang' if i>6 else 'flat',L=ALL(part=i/12.01,fill=RED),drip=i/7),90))
    F+=[(scene(1,.1,'wide','laugh',L=ALL(fill=RED),drip=.8),160),(scene(1,0,'wide','laugh',L=ALL(),flash=1),70)]; out(F); return F
def squad():
    F=[];ns=list(cast.CAST)[:4];R=104;done=[]
    for n in ns:
        for y in(H-20,R-8,R): F.append((scene(0,eyes='shut' if n=='girl' else 'half',mouth='none',crew=done+[(n,6 if y<R else 0,y)]),60))
        done.append((n,0,R))
    F+=[(scene(0,eyes='wide',mouth='o',sh=(0,0),crew=[(n,5,R+(i+j)%2) for j,n in enumerate(ns)]),110) for i in range(3)]
    F.append((scene(1,.3,'wide','laugh',flash=1,crew=None),70))
    hop=lambda i:[(n,3 if (i+j)%2 else 6,R-((i+j)%2)*4) for j,n in enumerate(ns)]
    lit={}
    for i in range(0,9,2):
        for k in order[i:i+2]: lit[k]={}
        F.append((scene(1,.16*(i//2%2),'happy' if i%4 else 'wide','laugh',L=dict(lit),crew=hop(i//2)),110))
    out(F,[(n,5,R) for n in ns]); return F
if __name__=='__main__':
    S={'slam':slam(),'blood':blood(),'squad':squad()};COL=8;seen={};fr=[];an={}
    for k,F in S.items():
        an[k]=[]
        for a,d in F:
            a=a.copy();a[a[...,3]==0]=0;b=a.tobytes()
            if b not in seen: seen[b]=len(fr);fr.append(a)
            an[k].append([seen[b],d])
    sh=Image.new('RGBA',(W*COL,H*-(-len(fr)//COL)))
    for i,a in enumerate(fr): sh.paste(Image.fromarray(a),(i%COL*W,i//COL*H))
    sh.quantize(64).save('sting.png',optimize=True);json.dump(an,open('sting.json','w'),separators=(',',':'));print(len(fr),sh.size,{k:sum(d for _,d in F) for k,F in S.items()})
    lg=Image.fromarray(scene(1,0,'half','smile',L=ALL()));lg=lg.crop(lg.getbbox());lg.save('logo.png',optimize=True);print('logo',lg.size)
    V.CX=20;V.W=V.H=40;a=np.zeros((40,40,4),np.uint8);V.head(a,20,30,'mid','smile',True)
    s=a[...,3]>0;a[di(s,X4)&~s]=RED+(255,);ic=Image.fromarray(a);ic=ic.crop(ic.getbbox());ic.save('icon.png');print('icon',ic.size)
    bg=Image.new('RGBA',(lg.width+40,lg.height+40),(10,10,12,255));bg.alpha_composite(lg,(20,20));bg.resize((bg.width*5,bg.height*5),0).convert('RGB').save('logo_big.png')
    pick=[('slam',i) for i in(0,2,6,10,16,24,29)]+[('blood',i) for i in(9,11,14,18,21,23,28)]+[('squad',i) for i in(2,7,13,16,18,20,-1)]
    o=Image.new('RGBA',(7*304,3*180),(20,16,24,255))
    for n,(k,i) in enumerate(pick):
        im=Image.fromarray(S[k][i][0]);o.alpha_composite(im,(n%7*304,n//7*180))
    o.convert('RGB').save('sting_sheet.png')
