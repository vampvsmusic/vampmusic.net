"""The front desk: a studio lobby behind her and the counter in front. desk-day.png, desk-night.png (368x160), desk-top.png (counter), neon.png (glow layer that breathes)"""
import math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H=368,160; rnd=random.Random(7)
def rgb(c): return tuple(int(c[i:i+2],16) for i in(0,2,4))
class Shift:                                                 # draws everything 'by' pixels to the right, so the same wall can be wider
    def __init__(s,d,by): s.d,s.by=d,by
    def __getattr__(s,k):
        f=getattr(s.d,k); by=s.by
        def g(xy,*a,**q): xy=[(x+by,y) for x,y in xy] if isinstance(xy[0],tuple) else [v+(0 if i%2 else by) for i,v in enumerate(xy)]; return f(xy,*a,**q)
        return g
def scene(day,pad=0,lit=True):
    im=Image.new('RGB',(W+pad*2,H),rgb('241430')); d=Shift(ImageDraw.Draw(im),pad); R=lambda c,x0,y0,x1,y1:d.rectangle((x0,y0,x1,y1),fill=rgb(c)); P=lambda c,*p:d.polygon(p,fill=rgb(c)); L=lambda c,w,*p:d.line(p,fill=rgb(c),width=w)
    # brick, two rows of tone
    base,mort,hi=('3b2046','2c1636','472a54') if day else ('2b1638','1f0f2a','341d44')
    R(base,-pad,0,W+pad,H)
    for y in range(0,H,7):
        R(mort,-pad,y,W+pad,y)
        for x in range(-8-(pad+15)//16*16+(y//7%2)*8,W+pad,16): R(mort,x,y,x,y+6); (rnd.random()<.16) and R(hi,x+1,y+1,x+15,y+6); (rnd.random()<.1) and R(mort,x+1,y+1,x+15,y+6)
    # graffiti: fat purple letters, dark outline, one light edge
    def blob(pts,c,o='1b0d2c',h=None):
        for dx,dy in((-2,0),(2,0),(0,-2),(0,2),(-1,-1),(1,1),(1,-1),(-1,1),(3,3)): d.polygon([(x+dx,y+dy) for x,y in pts],fill=rgb(o))
        d.polygon(pts,fill=rgb(c)); 
        if h: d.line(pts[:3],fill=rgb(h),width=1)
    g1,g2,g3=('6d3bb0','8a55d6','b48cf0') if day else ('4e2896','6b3cc0','9a74ea')
    blob([(96,18),(112,14),(122,58),(134,12),(150,16),(131,84),(114,84)],g1,h=g3); blob([(146,84),(160,20),(178,20),(192,86),(177,86),(173,68),(163,68),(160,86)],g2,h=g3); d.polygon([(166,56),(172,56),(169,36)],fill=rgb('1b0d2c'))
    blob([(196,86),(194,18),(208,18),(217,46),(226,16),(240,16),(242,86),(228,86),(227,50),(219,70),(214,70),(208,50),(209,86)],g1,h=g3); blob([(248,88),(246,16),(272,16),(284,28),(282,46),(268,56),(262,56),(264,88)],g2,h=g3); d.ellipse((260,26,270,42),fill=rgb('1b0d2c'))
    for x,y in((104,86),(170,88),(222,88),(256,90)): L(g1,2,(x,y),(x,y+rnd.randint(8,22)))
    for x in(88,140,206,288): L(g2,1,(x,96),(x+9,88),(x+14,99),(x+24,86)); d.ellipse((x+26,90,x+30,94),outline=rgb(g3))
    # left: window
    R('120a1a',4,14,66,92); 
    if day:
        for i,c in enumerate(('ff9f5a','ffb56b','ffcc85','ffe0a6','fff0c8')): R(c,7,17+i*15,63,31+i*15)
        for x,h,w in((8,30,9),(18,44,8),(27,26,11),(39,52,7),(47,36,9),(57,28,6)): R('c65f7a',x,89-h,x+w,89); [R('ffd9a0',x+2+k%2*3,89-h+4+k*5,x+3+k%2*3,89-h+5+k*5) for k in range(h//6)]
        for x,y in((14,60),(50,52)): L('3c2050',2,(x,89),(x+2,y)); [L('3c2050',2,(x+2,y),(x+2+a,y+b)) for a,b in((-9,3),(-6,-5),(8,3),(6,-5),(0,-7))]
    else:
        for i,c in enumerate(('150d33','1c1244','281752','3a1d5e','5a2464')): R(c,7,17+i*15,63,31+i*15)
        for _ in range(16): x,y=rnd.randint(8,62),rnd.randint(18,50); R('cfc4ff',x,y,x,y)
        d.ellipse((44,22,56,34),fill=rgb('f3ecff')); d.ellipse((49,20,60,31),fill=rgb('1c1244'))
        for x,h,w in((8,30,9),(18,44,8),(27,26,11),(39,52,7),(47,36,9),(57,28,6)): R('120a24',x,89-h,x+w,89); [R(rnd.choice(('ffcf6b','ff5f9e','6fd8ff')),x+2+k%2*3,89-h+4+k*5,x+3+k%2*3,89-h+5+k*5) for k in range(h//6) if rnd.random()<.75]
    R('120a1a',34,14,36,92); R('120a1a',4,52,66,54); R('57306a',2,92,68,95); R('6f4386',2,92,68,92)
    # plant on the sill
    R('8c2a4a',12,82,22,91); [L('2f8a66' if i%2 else '1f6650',2,(17,82),(17+a,82-b)) for i,(a,b) in enumerate(((-9,7),(-5,14),(0,17),(6,13),(10,6)))]
    # right: control room window
    R('0d0714',292,20,364,86); R('160d26' if not day else '20132f',295,23,361,83)
    for x in(300,338): R('07040c',x,30,x+18,54); d.ellipse((x+3,33,x+15,45),fill=rgb('2a2036')); d.ellipse((x+6,36,x+12,42),fill=rgb('07040c')); d.ellipse((x+6,47,x+12,53),fill=rgb('2a2036'))
    R('0a1a2c',320,34,336,46); [R(rnd.choice(('37d6ff','ff4fa0','ffcf3a')),321+i*2,45-rnd.randint(1,9),321+i*2,45) for i in range(8)]
    P('1b1030',(298,83),(302,66),(358,66),(361,83)); [R(rnd.choice(('ff3b4d','3affa0','ffcf3a','37d6ff')),303+i*3,69+i%3*4,303+i*3,69+i%3*4) for i in range(18)]
    d.ellipse((321,50,335,64),fill=rgb('050308')); P('050308',(314,83),(318,66),(338,66),(343,83)); d.arc((319,48,337,66),180,360,fill=rgb('5a2a80'),width=2)
    L('ffffff' if day else '6d5a88',1,(298,40),(310,26)); L('ffffff' if day else '6d5a88',1,(302,42),(316,25)); R('57306a',290,18,366,20); R('57306a',290,86,366,89)
    # key rack: five hooks, one empty, the tape says B
    R('15091f',74,66,92,89) if 0 else None
    R('4a2036',72,58,92,60); [ (L('d9d2e8',1,(74+i*4,61),(74+i*4,64)), i!=3 and (d.ellipse((73+i*4,65,75+i*4,67),outline=rgb('d9d2e8')),L('d9d2e8',1,(74+i*4,67),(74+i*4,72)))) for i in range(5)]; R('f1e6c8',84,54,88,57)
    # clock
    d.ellipse((74,26,90,42),fill=rgb('0d0714')); d.ellipse((76,28,88,40),fill=rgb('f3ecff')); L('0d0714',1,(82,34),(82,30)); L('0d0714',1,(82,34),(86,36) if day else (79,37))
    # shelf: records and a monitor speaker
    R('57306a',290,108,366,110); [R(c,294+i*3,95+i%2,295+i*3,107) for i,c in enumerate(('ff4fa0','8a55d6','37d6ff','d9d2e8','ff3b4d','5a2a80','8a55d6','ff9a3d','d9d2e8','ff4fa0'))]; R('0d0714',332,92,346,107); d.ellipse((335,97,343,105),fill=rgb('3a2a4c')); R('8c2a4a',352,98,360,107); [L('2f8a66',1,(356,98),(356+a,98-b)) for a,b in((-5,5),(0,9),(5,5),(-2,8),(3,8))]
    if not lit: return im
    # floor dark
    for y in range(116,H): R('170c20' if (y//2)%2 else '1b0f26',0,y,W,y)
    # red light from the neon, in dithered steps so it stays pixel
    a=np.array(im).astype(float); yy,xx=np.mgrid[0:H,0:W]; dist=np.hypot((xx-184)/1.7,(yy-6)); k=np.clip(1-dist/ (92 if day else 118),0,1); bay=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16; st=np.floor(k*5+bay[yy%4,xx%4]*.9)/5
    t=np.array(rgb('ff2448')); s=(.20 if day else .42)*st[...,None]; a=a*(1-s)+(a*.45+t*.55)*s*1.25+a*0
    if day: w=np.clip(1-np.hypot(xx-36,(yy-60)*1.2)/150,0,1); sw=np.floor(w*4+bay[yy%4,xx%4]*.9)/4; a=a+np.array([38,22,6])*sw[...,None]
    ed=np.clip((np.abs(xx-184)-120)/90,0,1)[...,None]*(.25 if day else .45); a*=1-ed
    return Image.fromarray(a.clip(0,255).astype(np.uint8))
def neon():
    im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); f=[[(128,4),(134,18),(140,4)],[(146,18),(151,4),(156,18)],[(148,13),(154,13)],[(163,18),(163,4),(170,13),(177,4),(177,18)],[(184,18),(184,4),(192,4),(194,8),(192,11),(184,11)],[(204,4),(204,18)],[(204,4),(210,18)],[(210,4),(210,18)],[(217,11),(222,11)],[(217,4),(224,4)],[(217,4),(217,18)],[(217,18),(224,18)],[(230,4),(238,4)],[(234,4),(234,18)]]
    g=Image.new('L',(W,H)); gd=ImageDraw.Draw(g); [gd.line(p,fill=255,width=5) for p in f]; g=np.array(g.filter(ImageFilter.GaussianBlur(4))); lv=np.floor(g/255*5)/5; o=np.zeros((H,W,4),np.uint8); o[...,:3]=(255,30,70); o[...,3]=(lv*150).astype(np.uint8); im=Image.fromarray(o); d=ImageDraw.Draw(im)
    for p in f: d.line(p,fill=(255,40,80,255),width=3)
    for p in f: d.line(p,fill=(255,214,220,255),width=1)
    return im
def top():
    im=Image.new('RGBA',(W,52)); d=ImageDraw.Draw(im); R=lambda c,x0,y0,x1,y1:d.rectangle((x0,y0,x1,y1),fill=(*rgb(c),255))
    R('0b0612',0,14,W,52); R('3a1b38',0,14,W,17); R('ff6f91',0,14,W,14); R('1c0f24',0,18,W,51); R('ff2448',0,21,W,22); R('5e1230',0,23,W,24)
    for x in range(6,W,46): R('24132e',x,29,x+38,48); R('150a1c',x+1,30,x+37,47); R('34203f',x+1,30,x+37,30)
    # laptop with stickers, bell, guest list, pen cup, headphones
    R('0d0912',34,0,68,14); R('2c2140',35,1,67,13); d.polygon([(47,8),(51,4),(55,8),(51,6)],fill=(*rgb('ff4fa0'),255)); R('d9d2e8',58,8,62,10); R('57406c',30,13,72,15)
    R('f3ecff',92,10,116,14); [R('8c7aa0',94,11+i*2,94+18-i*5,11+i*2) for i in range(2)]; R('ff2448',113,8,117,9); R('6a5480',92,14,116,14)
    d.ellipse((262,5,278,18),fill=(*rgb('c9c2da'),255)); R('0b0612',258,14,282,17) ; R('8a82a0',260,12,280,14); R('f3ecff',269,3,271,5); d.line((265,9,268,7),fill=(255,255,255,255))
    R('2c2140',300,3,310,14); [d.line((302+i*3,3,301+i*4,-3+i),fill=(*rgb(c),255)) for i,c in enumerate(('ff4fa0','37d6ff','ffcf3a'))]
    return im
def cup(day):
    im=Image.new('RGBA',(20*3,22))
    for k in range(3):
        d=ImageDraw.Draw(im); X=k*20; c='f3ecff' if day else '8fe0c0'; s='c9bfdc' if day else '5cae92'
        if day: d.rectangle((X+4,9,X+13,20),fill=(*rgb(c),255)); d.rectangle((X+4,9,X+5,20),fill=(*rgb(s),255)); d.rectangle((X+3,8,X+14,9),fill=(*rgb('5a2a3a'),255)); d.rectangle((X+4,13,X+13,17),fill=(*rgb('8c3a2a'),255)); d.arc((X+11,11,X+17,17),270,90,fill=(*rgb(c),255))
        else: d.pieslice((X+2,4,X+15,20),0,180,fill=(*rgb(c),255)); d.rectangle((X+2,11,X+15,12),fill=(*rgb('b5452a'),255)); d.rectangle((X+0,20,X+17,21),fill=(*rgb(s),255)); d.arc((X+12,12,X+18,17),270,90,fill=(*rgb(c),255)); d.line((X+10,12,X+12,17),fill=(*rgb('ffffff'),255)); d.rectangle((X+11,16,X+13,18),fill=(*rgb('ff4fa0'),255))
        for x,o in((7,0),(10,1)):
            for y in range(1,8 if day else 10): 
                if (y+k*2+o*2)%4<3: d.point((X+x+int(round(math.sin((y+k*2+o)*.9))),y-(0 if day else -0)),fill=(255,255,255,150-y*0))
    return im
if __name__=='__main__':
    D,N=scene(1),scene(0); D.quantize(64).convert('RGB').save('desk-day.png'); N.quantize(64).convert('RGB').save('desk-night.png'); neon().save('neon.png'); top().save('desk-top.png')
    c=Image.new('RGBA',(60,44)); c.paste(cup(1),(0,0)); c.paste(cup(0),(0,22)); c.save('cups.png')
    from girl import FACES,pix
    big={}; pal=None
    for k,im in FACES.items(): big[k],pal=pix(im,(180,20,980,1000),128,157,44,pal)
    s=Image.new('RGBA',(128*len(big),157)); [s.paste(v,(i*128,0)) for i,v in enumerate(big.values())]; s.save('girl-desk.png'); print(s.size)
    look=Image.new('RGB',(W*2*2,H*2+20),(0,0,0))
    for i,(b,f,dy) in enumerate(((D,'smirk',0),(N,'calm',1))):
        z=b.convert('RGBA'); z.alpha_composite(neon()); z.alpha_composite(big[f],(118,18)); z.alpha_composite(top(),(0,108)); z.alpha_composite(c.crop((0,0 if i==0 else 22,20,22 if i==0 else 44)),(236,102)); look.paste(z.resize((W*2,H*2),0).convert('RGB'),(i*W*2,0))
    look.save('desklook.png')
