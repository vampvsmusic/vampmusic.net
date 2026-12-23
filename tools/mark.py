#!/usr/bin/env python3
"""The VAMP mark, redrawn from Javi's logo: a white star on the left drives its long point into a red bat wing on the right, inside a black disc.
python3 mark.py OUT -> mark-disc.png mark-star.png mark-wing.png mark.png icon.png starmini.png wingmini.png. Coordinates are from his 1100px picture."""
import sys,math,numpy as np,cairocffi as C
from PIL import Image,ImageFilter
out=sys.argv[1]; S=1100; CX,CY,R=555,585,543
def smooth(c,pts,close=True):                                   # a curve through every point. A point given as (x,y,1) is a hard corner
    n=len(pts); P=[p[:2] for p in pts]; K=[len(p)>2 for p in pts]; c.move_to(*P[0])
    for i in range(n if close else n-1):
        a,b=P[i],P[(i+1)%n]; p=P[i-1] if (i or close) else a; q=P[(i+2)%n] if close or i+2<n else b
        t1=(0,0) if K[i] else ((b[0]-p[0])/6,(b[1]-p[1])/6); t2=(0,0) if K[(i+1)%n] else ((q[0]-a[0])/6,(q[1]-a[1])/6)
        if K[i]: t1=((b[0]-a[0])/4,(b[1]-a[1])/4)
        if K[(i+1)%n]: t2=((b[0]-a[0])/4,(b[1]-a[1])/4)
        c.curve_to(a[0]+t1[0],a[1]+t1[1],b[0]-t2[0],b[1]-t2[1],*b)
    if close: c.close_path()
def surf(): s=C.ImageSurface(C.FORMAT_ARGB32,S,S+60); return s,C.Context(s)
def arr(s): a=np.frombuffer(bytes(s.get_data()),np.uint8).reshape(S+60,S,4).astype(float); al=a[...,3:]/255; rgb=np.where(al>0,a[...,:3]/np.maximum(al,1e-6),0); return np.dstack([rgb[...,::-1],a[...,3]]).clip(0,255).astype(np.uint8)
def mask(pts):
    s,c=surf(); c.set_source_rgb(1,1,1); smooth(c,pts); c.fill(); return arr(s)[...,3]/255
rng=np.random.default_rng(7)
def noise(scale,stretch=1):
    a=rng.random((int((S+60)/scale)+2,int(S/scale/stretch)+2)); return np.array(Image.fromarray((a*255).astype(np.uint8)).resize((S,S+60),Image.BICUBIC))/255
yy,xx=np.mgrid[0:S+60,0:S]; disc=np.clip(R-np.hypot(xx-CX,yy-CY)+.5,0,1)
# ---- star
main=[(-40,250,1),(105,288,1),(150,380),(210,452),(295,492),(480,508),(650,503),(780,490),(893,468,1),(780,500),(650,530),(480,575),(322,650,1),(255,705),(222,785),(206,880),(198,1010,1),(-40,1010,1)]
upper=[(146,372,1),(250,312),(345,225),(430,135),(520,28,1),(470,120),(385,270),(330,385),(296,494,1),(215,470)]
lower=[(322,650,1),(400,760),(500,872),(620,985),(765,1102,1),(632,1008),(480,900),(350,832),(220,786,1),(252,706)]
def blur(a,r): return np.array(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)))/255
def tone(m,a,b,x0,y0,x1,y1): t=np.clip(((xx-x0)*(x1-x0)+(yy-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2),0,1); return m,a+(b-a)*t**.8
star=np.zeros((S+60,S,4)); mm=mask(main)
for k,(m,v) in enumerate((tone(mask(upper),205,255,205,455,400,190),tone(mask(lower),203,255,262,712,520,900),(mm,np.full((S+60,S),255.)))):
    if k<2: v=v-46*blur(mm,20)*(1-mm)                                            # the body of the star throws a soft shadow on the two arms behind it
    else: v=v-26*np.clip((yy-560)/420,0,1)*np.clip(1-xx/330,0,1)                 # a little weight at the bottom left so it reads round
    v=v-(noise(3)-.5)*5*(v<250); star[...,:3]=star[...,:3]*(1-m[...,None])+v[...,None]*m[...,None]; star[...,3]=np.maximum(star[...,3],m*255)
star[...,2]=np.minimum(255,star[...,2]+(255-star[...,0])*.18)                     # shadows go cool, the light stays white
star[...,3]*=disc
# ---- the light the star throws on the disc: tight against the edge, then a long soft fall, with the fine grain from his picture
sa=star[...,3]/255; g=.10*blur(sa,10)+.22*blur(sa,45)+.34*blur(sa,110)+.42*blur(sa,210)
base=np.zeros((S+60,S,4)); v=9+172*np.clip(g,0,1)**.95+(noise(2)-.5)*26*np.clip(g,0,.6); base[...,0]=v+4; base[...,1]=v; base[...,2]=v+3; base[...,3]=disc*255
rim=np.clip(1.6-np.abs(R-1.5-np.hypot(xx-CX,yy-CY)),0,1); base[...,:3]+=rim[...,None]*60
# ---- wing
W=[(568,100,1),(622,30,1),(700,62),(850,172),(1000,320),(1160,520,1),(1160,900,1),(1020,912),(960,935),(905,966,1),(914,880),(897,790),(840,700),(760,635),(675,612),(598,634,1),(650,560),(680,470),(690,370),(650,235)]
red=[[(676,138,1),(765,225),(860,318),(950,420),(1018,503,1),(925,511),(815,524),(708,543,1),(738,450),(743,340),(722,235)],
     [(570,106,1),(596,102,1),(655,200),(698,310),(708,372),(692,470),(655,556,1),(642,554,1),(675,470),(688,372),(658,250)],
     [(766,583,1),(900,574),(1028,569,1),(1010,665),(978,740),(949,797,1),(918,722),(868,652)],
     [(782,655,1),(838,684),(880,742),(892,790,1),(868,772),(822,712)],
     [(1068,690,1),(1100,740,1),(1100,860,1),(988,873,1),(1035,780)]]
wm=mask(W); rm=np.zeros_like(wm)
for r in red: rm=np.maximum(rm,mask(r))
n1,n2,n3=noise(5),noise(16),noise(4,5)
dry=np.clip((n1*.5+n2*.9+n3*.5-.98)*6,0,1)*np.clip(((xx-690)+(yy-150)*-.1)/200,.04,1)*np.clip(1.25-np.abs((xx-780)*.75-(yy-250))/260,0,1)      # paint rubbed thin toward the arm of the wing
wing=np.zeros((S+60,S,4)); bone=np.dstack([26+n3*12,35+n3*12,31+n3*12]); rc=np.dstack([214-26*n2,58-14*n2,38-8*n2]); k=rm*(1-dry*.92); wing[...,:3]=bone*(1-k[...,None])+rc*k[...,None]
er=np.array(Image.fromarray((wm*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)))/255; edge=np.clip(1-np.abs(er-.6)*3.2,0,1)*wm*np.clip(n1*2.2-.2,0,1); wing[...,:3]+=(np.array([150,160,152])-wing[...,:3])*edge[...,None]*.95   # chalk line round it
fleck=np.clip((noise(6)*.6+noise(3)*.6-1.0)*9,0,1)*rm; wing[...,:3]+=(np.array([236,150,130])-wing[...,:3])*fleck[...,None]*.4; wing[...,3]=wm*disc*255
# the point goes in under a thin layer of the wing and fades out
tip=np.clip((xx-700)/200,0,1); star[...,3]*=1-tip*.45
def img(a): return Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA').crop((CX-R-2,CY-R-2,CX+R+2,CY+R+2))
bl=np.zeros((S+60,S,4)); bl[...,:3]=255; bl[...,3]=np.clip(blur(sa,5)*.55+blur(sa,16)*.34,0,1)*disc*255*np.clip(1-sa*.9,0,1)
B,ST,WI,BL=img(base),img(star),img(wing),img(bl); full=B.copy(); full.alpha_composite(WI); full.alpha_composite(BL); full.alpha_composite(ST); hot=BL.copy(); hot.alpha_composite(ST)
for n,i in(('mark-disc',B),('mark-star',hot),('mark-wing',WI),('mark',full)): i.resize((520,520),Image.LANCZOS).save(f'{out}/{n}.png')
full.resize((176,176),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,70,2)).save(out+'/icon.png')
fl=np.zeros((S+60,S,4)); fl[...,:3]=(255,250,244); fl[...,3]=np.clip(.5*blur(sa,14)+.55*blur(sa,46)+.5*blur(sa,120),0,1)*disc*255; img(fl).resize((200,200),Image.LANCZOS).save(out+'/mark-shine.png')   # the light swelling, faded in and out on the site
# little ones for the light and vamp switch, same shapes
def crop(a,box,size): i=Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA').crop(box); m=max(i.size); o=Image.new('RGBA',(m,m)); o.paste(i,((m-i.width)//2,(m-i.height)//2)); return o.resize((size,size),Image.LANCZOS)
w2=wing.copy(); w2[...,3]=wm*np.clip(disc,0,1)*255; crop(w2,(590,60,1100,980),104).save(out+'/wingmini.png')
def pt(i,q): a=-math.pi/2+i*math.pi/5+.0; return (550+q*math.cos(a),590+q*math.sin(a))
P=[pt(i,535 if i%2==0 else 172)+((1,) if i%2==0 else ()) for i in range(10)]; sm=mask(P); ang=np.degrees(np.arctan2(yy-590,xx-550)); far=np.clip((np.hypot(xx-550,yy-590)-60)/420,0,1); back=((ang>18)&(ang<90))|((ang<-126)|(ang>162))
v=np.where(blur(back.astype(float),3)>.5,176+79*far,255.); so=np.zeros((S+60,S,4)); so[...,0]=v; so[...,1]=v; so[...,2]=np.minimum(255,v+(255-v)*.2); so[...,3]=sm*255
crop(so,(10,30,1090,1110),104).save(out+'/starmini.png')
if __name__=='__main__' and len(sys.argv)>2:
    o=Image.new('RGB',(1640,560),(12,8,14)); t=full.resize((520,520),Image.LANCZOS); o.paste(t,(20,20),t); o.paste(Image.open(sys.argv[2]).convert('RGB').resize((494,520)),(560,20))
    for i,(n,z) in enumerate((('icon',176),('icon',88),('icon',44),('starmini',104),('starmini',26),('wingmini',26))): t=Image.open(f'{out}/{n}.png').resize((z,z),Image.LANCZOS); o.paste(t,(1080+[0,190,290,0,120,160][i],[30,30,30,240,240,240][i]),t)
    o.save('/tmp/marklook.png')
