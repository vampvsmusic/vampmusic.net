"""Vamp Girl, straight from Javi's picture. Makes the clean cutout, her faces (blink, talk, smirk), the big front desk bust and the small walking head."""
import cv2,numpy as np,json
from PIL import Image,ImageDraw,ImageFilter
S4=2
src=Image.open('girl_cut.png').convert('RGBA'); W=1000
a=np.array(src); rgb0=a[...,:3].copy()
def layer(fn):
    l=Image.new('RGBA',(W*S4,W*S4)); fn(ImageDraw.Draw(l),lambda p:[(x*S4,y*S4) for x,y in p]); return l.resize((W,W),Image.LANCZOS)
def grad(poly,stops):  # vertical colour ramp inside a shape
    m=layer(lambda d,q:d.polygon(q(poly),fill=(255,)*4)).split()[3]; ys=np.arange(W); g=np.stack([np.interp(ys,[s[0] for s in stops],[s[1][i] for s in stops]) for i in range(3)],-1)
    im=np.zeros((W,W,4),np.uint8); im[...,:3]=np.repeat(g[:,None,:],W,1); im[...,3]=np.array(m); return Image.fromarray(im)
def smooth(p,n=14):
    p=np.array(p,float); N=len(p); o=[]
    for i in range(N):
        p0,p1,p2,p3=p[i-1],p[i],p[(i+1)%N],p[(i+2)%N]
        for t in np.linspace(0,1,n,endpoint=False): o.append(tuple(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3)))
    return o
base=src.copy()
# wipe the wires and the ragged bits on the left, then paint the cup and both strands back in
e=np.array(base); wipe=Image.new('L',(W,W)); ImageDraw.Draw(wipe).polygon([(255,345),(318,345),(338,400),(345,560),(352,560),(400,705),(372,712),(300,745),(255,700)],fill=255); e[...,3][np.array(wipe)>0]=0; base=Image.fromarray(e)
P1,P2,P3=(74,40,170),(150,40,190),(236,42,150)
base.alpha_composite(layer(lambda d,q:d.polygon(q(smooth([(296,372),(322,352),(342,380),(350,470),(352,548),(330,545),(306,500)])),fill=(22,20,58,255))))
base.alpha_composite(layer(lambda d,q:(d.polygon(q(smooth([(276,350),(290,345),(306,372),(318,440),(330,505),(332,540),(318,540),(294,500),(278,430)])),fill=(214,140,18,255)),d.polygon(q(smooth([(279,352),(288,350),(298,376),(306,440),(312,490),(300,488),(286,430)])),fill=(255,205,52,255)),d.line(q([(284,360),(291,430),(303,488)]),fill=(255,240,140,255),width=7))))
base.alpha_composite(grad(smooth([(318,330),(336,300),(350,380),(352,470),(362,560),(380,640),(424,768),(384,735),(350,660),(332,575),(326,470)]),[(330,(50,30,120)),(470,P1),(560,P2),(660,P3),(760,(255,96,170))]))
base.alpha_composite(grad(smooth([(304,470),(313,470),(318,600),(322,720),(328,884),(312,760),(305,620)]),[(470,(255,120,70)),(700,(255,140,90)),(880,(255,150,150))]))
base.alpha_composite(grad(smooth([(330,540),(340,560),(352,660),(372,745),(346,700),(334,620)]),[(540,(190,40,170)),(640,(255,70,140)),(740,(255,130,130))]))
# faces
SK=(226,126,92,255); LID=(184,98,92,255); LASH=(24,12,34,255)
L=[(348,352),(372,326),(410,318),(436,330),(442,346),(424,362),(392,374),(364,374)]; R=[(496,316),(506,292),(530,274),(560,266),(574,276),(574,300),(548,316),(516,326)]
def shut(d,q):
    for p in(L,R): d.polygon(q(smooth(p)),fill=LID)
    d.line(q(smooth([(346,356),(366,372),(396,372),(424,360),(442,342),(424,360),(396,372),(366,372)])),fill=LASH,width=26); d.line(q(smooth([(494,320),(516,326),(546,316),(574,298),(546,316),(516,326)])),fill=LASH,width=24)
    for x,y,u,v in((350,360,326,372),(366,370,350,392),(566,304,590,312),(552,312,570,328)): d.line(q([(x,y),(u,v)]),fill=LASH,width=10)
def mouth(n):
    def f(d,q):
        d.polygon(q(smooth([(420,470),(428,430),(462,394),(490,400),(528,430),(520,452),(486,474),(450,476)])),fill=(222,112,84,255))
        o=[None,16,30][n]; cy=438
        d.polygon(q(smooth([(430,cy+4),(446,cy-26),(466,cy-36),(482,cy-30),(500,cy-32),(524,cy-6),(512,cy+o),(480,cy+o+20),(450,cy+o+14)])),fill=(206,62,96,255))
        d.polygon(q(smooth([(446,cy+2),(466,cy-12),(490,cy-12),(510,cy-4),(500,cy+o-6),(478,cy+o+2),(456,cy+o-4)])),fill=(74,16,40,255))
        d.polygon(q([(458,cy-8),(498,cy-10),(496,cy),(460,cy+2)]),fill=(255,246,240,255)); d.line(q([(462,cy+o+9),(484,cy+o+10)]),fill=(255,170,190,255),width=10)
    return f
def smirk(d,q):
    d.line(q([(512,432),(530,420),(540,408)]),fill=(120,30,60,255),width=11)
def face(*fs):
    im=base.copy()
    for f in fs: im.alpha_composite(layer(f))
    return im
FACES=dict(calm=face(),blink=face(shut),talk1=face(mouth(1)),talk2=face(mouth(2)),smirk=face(smirk),wink=face(lambda d,q:(d.polygon(q(smooth(R)),fill=LID),d.line(q(smooth([(494,320),(516,326),(546,316),(574,298),(546,316),(516,326)])),fill=LASH,width=24)),smirk),joy=face(shut,smirk))
K=(13,8,18)
def pix(im,box,w,h,n,pal=None,line=K,edge=.5):
    c=im.crop(box); al=np.array(c.split()[3].resize((w,h),Image.BOX)); p=np.array(c)
    pm=p[...,:3].astype(float)*(p[...,3:]/255.); f=lambda z:np.array(Image.fromarray(z.astype(np.float32)).resize((w,h),Image.BOX))
    den=np.maximum(f(p[...,3]/255.),.001); col=np.stack([f(pm[...,i])/den for i in range(3)],-1).clip(0,255).astype(np.uint8)
    q=Image.fromarray(col).filter(ImageFilter.UnsharpMask(.8,110,0)); m=al>255*edge
    if pal is None:
        flat=np.array(q)[m][None]; pal=Image.fromarray(flat).quantize(n,Image.MEDIANCUT,kmeans=4)
    col=np.array(q.quantize(palette=pal,dither=0).convert('RGB')); o=np.zeros((h,w,4),np.uint8); o[m]=np.dstack([col,np.full((h,w),255)])[m]
    return Image.fromarray(o),pal
if __name__=='__main__':
    base.save('girl_clean.png'); big={}; pal=None
    for k,im in FACES.items(): big[k],pal=pix(im,(180,20,980,1000),160,196,44,pal)
    sheet=Image.new('RGBA',(160*len(big),196)); [sheet.paste(v,(i*160,0)) for i,v in enumerate(big.values())]; sheet.save('girl-big.png')
    H=(262,30,782,900); hw,hh=54,90; small={}; pal=None
    hm=np.array(FACES['calm']); jm=Image.new('L',(W,W)); d=ImageDraw.Draw(jm); d.rectangle((0,0,1000,520),fill=255); d.polygon([(340,500),(430,500),(430,556),(345,556)],fill=255); d.polygon([(672,456),(1000,456),(1000,1000),(672,1000)],fill=0); d.polygon([(566,500),(672,500),(672,700),(660,800),(556,832),(552,760)],fill=255); d.polygon([(296,500),(352,500),(430,775),(330,890),(300,880)],fill=255); d.polygon([(420,515),(566,500),(566,590),(480,590),(470,545)],fill=255); jm=np.array(jm)
    for k,im in FACES.items():
        z=np.array(im); z[...,3]=np.minimum(z[...,3],jm); z[(z[...,0]<45)&(z[...,1]<40)&(z[...,2]<45)&(np.arange(W)[:,None]>560)]=0
        small[k],pal=pix(Image.fromarray(z),H,hw,hh,30,pal,edge=.42)
    sheet=Image.new('RGBA',(hw*len(small),hh)); [sheet.paste(v,(i*hw,0)) for i,v in enumerate(small.values())]; sheet.save('girl-head.png'); json.dump(list(small),open('girl-head.json','w'))
    look=Image.new('RGB',(1600,1180),(60,30,90)); 
    for i,k in enumerate(('calm','talk2','blink','smirk')): v=big[k].resize((400,490),0); look.paste(v,(i*400,0),v)
    for i,(k,v) in enumerate(small.items()): v=v.resize((hw*4,hh*4),0); look.paste(v,(i*222,510),v); v=small[k].resize((hw*2,hh*2),0); look.paste(v,(i*222+40,900),v)
    look.save('look.png')
