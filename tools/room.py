"""Your studio: furniture, walls, floors and the avatar parts. python3 room.py OUT_DIR -> room.png + room.json, me.png + me.json
Things are drawn front-on, a tile is 16 pixels wide. Avatar parts are greys that the site tints, so any color works."""
import sys,json,math,os,random
from PIL import Image,ImageDraw
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
O=sys.argv[1]; K=(13,8,18,255); rnd=random.Random(3)
def rgb(c,a=255): return tuple(int(c[i:i+2],16) for i in(0,2,4))+(a,)
class S:
    def __init__(s,w,h): s.i=Image.new('RGBA',(w,h)); s.d=ImageDraw.Draw(s.i); s.w,s.h=w,h
    def r(s,c,x0,y0,x1,y1): s.d.rectangle((x0,y0,x1,y1),fill=rgb(c)); return s
    def p(s,c,*q): s.d.polygon(q,fill=rgb(c)); return s
    def l(s,c,w,*q): s.d.line(q,fill=rgb(c),width=w); return s
    def e(s,c,x0,y0,x1,y1): s.d.ellipse((x0,y0,x1,y1),fill=rgb(c)); return s
    def b(s,c,x0,y0,x1,y1,hi=None,lo=None):
        s.r(c,x0,y0,x1,y1); hi and s.r(hi,x0,y0,x1,y0); lo and (s.r(lo,x0,y1-1,x1,y1),s.r(lo,x1,y0,x1,y1)); return s
    def out(s):                                              # one dark pixel all the way round
        a=s.i.split()[3]; o=Image.new('RGBA',(s.w+2,s.h+2)); m=Image.new('L',o.size)
        for dx,dy in((0,1),(2,1),(1,0),(1,2)): m.paste(255,(dx,dy),a.point(lambda v:255 if v>128 else 0))
        o.paste(K,(0,0),m); o.alpha_composite(s.i,(1,1)); return o
T={}
def thing(k,w,h): s=S(w,h); T[k]=s; return s
s=thing('desk',66,44); s.b('3a2550',0,22,65,27,'6a4a8a','24163a').r('2c1c40',3,28,7,43).r('2c1c40',58,28,62,43).r('24163a',8,30,57,32)
for x in(3,49): s.b('17111f',x,4,x+13,21,'3a3048').e('3a3048',x+2,11,x+11,20).e('6a5a80',x+5,14,x+8,17).e('3a3048',x+4,6,x+9,10)
s.b('0f0b16',20,6,45,19,'4a3f5c').r('1a2c4a',22,8,43,17); [s.r(('ff4fa0','37d6ff','ffcf3a')[i%3],23+i*2,16-rnd.randint(1,7),23+i*2,16) for i in range(10)]; s.r('17111f',31,20,34,21).r('4a3f5c',22,20,43,21)
s=thing('chair',24,38); s.b('7a1f35',4,2,19,17,'a83a52','541224').b('7a1f35',2,20,21,25,'a83a52','541224').r('3a3048',10,26,13,31).r('3a3048',3,32,20,33).r('17111f',2,34,5,37).r('17111f',18,34,21,37).r('3a3048',11,18,12,20).r('541224',7,6,7,14).r('541224',16,6,16,14)
s=thing('plant',22,40); [s.l(c,2,(11,28),(11+a,28-b)) for c,a,b in(('1f6650',-9,10),('2f8a66',-6,19),('3aa67a',0,25),('2f8a66',6,20),('1f6650',9,11),('3aa67a',-3,14),('3aa67a',4,13))]; s.p('8c4a3a',(4,28),(18,28),(16,39),(6,39)).r('b5664f',3,27,19,29)
s=thing('mic',20,62); s.r('6a5a80',9,16,10,56).r('3a3048',2,57,17,58).r('3a3048',4,55,15,56).b('17111f',4,3,15,17,'4a3f5c'); [s.r('4a3f5c',5,y,14,y) for y in(6,9)]; s.r('ffcf3a',4,12,15,12).l('3a3048',1,(2,2),(2,18)).l('3a3048',1,(17,2),(17,18)).l('3a3048',1,(2,2),(17,2))
s=thing('couch',62,34); s.b('5c1a46',4,2,57,20,'8a3570','3f1030').b('6f2354',8,17,30,25,'9a4580').b('6f2354',31,17,53,25,'9a4580').b('5c1a46',0,10,8,29,'8a3570','3f1030').b('5c1a46',53,10,61,29,'8a3570','3f1030').r('3f1030',8,26,53,29).r('24163a',3,30,6,33).r('24163a',55,30,58,33).p('ffcf3a',(36,8),(45,6),(47,15),(38,17)).l('b58a1a',1,(38,10),(44,14))
s=thing('lamp',20,56); s.p('ff2f55',(4,2),(15,2),(19,16),(0,16)).r('ff8fa6',5,4,7,14).r('6a5a80',9,17,10,50).r('3a3048',4,51,15,53)
s=thing('rug',62,14); s.e('4a1030',0,0,61,13).e('7a1f45',3,1,58,12).p('ffffff',(31,10),(20,5),(14,8),(18,3),(27,5),(29,3),(31,5),(33,3),(35,5),(44,3),(48,8),(42,5)); s.p('17111f',(31,9),(21,5),(17,6),(20,4),(28,6),(30,4),(31,6),(32,4),(34,6),(42,4),(45,6),(41,5))
s=thing('arcade',34,64); s.p('4a2478',(3,2),(30,2),(30,62),(3,62)).b('ffcf3a',4,3,29,10).r('ff2f55',7,5,26,8).b('0f0b16',6,13,27,31).r('12304a',8,15,25,29).p('ffffff',(16,18),(13,26),(20,26)).r('37d6ff',10,17,11,18).r('ff4fa0',22,20,23,21).p('6a3aa0',(2,34),(31,34),(33,42),(0,42)).e('ff2f55',7,32,12,37).r('3a3048',9,36,10,40).e('37d6ff',19,37,22,40).e('ffcf3a',24,37,27,40).r('2c1450',5,45,28,60).r('0f0b16',13,48,20,55).r('ffcf3a',15,51,18,52)
s=thing('shelf',36,24); s.b('6a4a3a',0,20,35,23,'9a6a50'); [s.r(c,2+i*3,5+(i*7)%4,3+i*3,19) for i,c in enumerate(('ff4fa0','8a55d6','37d6ff','d9d2e8','ff2f55','ffcf3a','5a2a80','3aa67a'))]; s.e('17111f',26,8,34,19).e('ff2f55',29,12,31,15)
s=thing('neon',56,20)
for q in(((3,3),(8,16),(13,3)),((17,16),(22,3),(27,16)),((19,12),(25,12)),((32,16),(32,3),(37,11),(42,3),(42,16)),((46,16),(46,3),(52,3),(54,6),(52,10),(46,10))): s.l('ff2448',3,*q); s.l('ffd6dc',1,*q)
s=thing('poster',20,28); s.b('f1e6c8',0,0,19,27); s.r('8a1f35',2,2,17,17).e('ffcf3a',5,4,14,13).p('17111f',(4,17),(9,9),(15,17)); [s.r('4a3a40',3,y,16-(y%3)*3,y) for y in(20,22,24)]
s=thing('fridge',32,62); s.b('d9d2e8',2,1,29,59,'ffffff','a89fc0').r('a89fc0',2,22,29,23).r('6a5a80',5,12,6,19).r('6a5a80',5,27,6,40).r('fff3a8',12,8,26,16); [s.r('17111f',14+x,10+y,14+x,10+y) for y,row in enumerate(['ww..www.w.w','w.w.w...w.w','ww..ww...w.','w.w.w...w.w','w.w.www.w.w']) for x,c in enumerate(row) if c=='w']; s.r('ff4fa0',20,30,24,34).r('3a3048',4,60,8,61).r('3a3048',23,60,27,61)
s=thing('console',82,36); s.p('2c1c40',(4,8),(77,8),(81,22),(0,22)).b('1c1230',0,22,81,27,'4a3f5c'); [ (s.r(('ff2f55','3aff9a','ffcf3a','37d6ff')[(i*3)%4],6+i*4,10,7+i*4,11),s.r('4a3f5c',6+i*4,13,6+i*4,20),s.r('d9d2e8',5+i*4,14+(i*5)%6,7+i*4,15+(i*5)%6)) for i in range(18)]; s.r('6a4a3a',4,28,9,35).r('6a4a3a',72,28,77,35).b('17111f',28,0,53,7,'4a3f5c'); [s.r('3aff9a',30+i*2,6-(i*3)%5,30+i*2,6) for i in range(11)]
s=thing('amp',32,36); s.b('17111f',0,0,31,35,'4a3f5c').r('ffb52e',2,2,29,7); [s.e('17111f',4+i*5,3,6+i*5,5) for i in range(5)]; s.r('3a2a30',2,10,29,33); [s.l('5a4048',1,(2,y),(29,y)) for y in range(11,33,3)]; [s.l('2a1c22',1,(x,10),(x,33)) for x in range(4,29,3)]; s.p('ffffff',(12,21),(16,17),(20,21),(16,25))
s=thing('clipboard',18,26); s.b('8c5a3a',0,2,17,25,'b5785a').r('ffffff',2,5,15,23).r('6a5a80',5,0,12,4); [s.r('8c7aa0',4,y,13-(y%4),y) for y in(8,11,14,17)]; s.r('ff2f55',4,20,10,20)
s=thing('throne',34,54); s.p('5a2a80',(6,10),(27,10),(27,34),(6,34)).b('ffcf3a',3,8,6,40).b('ffcf3a',27,8,30,40).p('ffcf3a',(3,8),(3,1),(9,6),(16,0),(24,6),(30,1),(30,8)).e('ff2f55',14,3,19,7).b('7a3aa6',4,33,29,40,'a060d0').b('ffcf3a',1,26,6,30).b('ffcf3a',27,26,32,30).r('ffcf3a',4,41,29,43).r('b58a1a',4,44,8,53).r('b58a1a',25,44,29,53).e('8a55d6',11,16,22,27)
s=thing('typewriter',32,38); s.b('6a4a3a',0,20,31,24,'9a6a50').r('4a3228',3,25,6,37).r('4a3228',25,25,28,37).b('1f4a55',5,9,26,19,'3a7a88').r('17111f',7,6,24,8).r('ffffff',10,0,21,7).r('8c7aa0',12,2,18,2).r('8c7aa0',12,4,16,4); [s.r('f1e6c8',8+i*3,14+j*3,9+i*3,15+j*3) for i in range(6) for j in(0,1)]
s=thing('pads',32,34); s.b('6a4a3a',0,20,31,23,'9a6a50').r('4a3228',3,24,6,33).r('4a3228',25,24,28,33).b('2a2738',4,8,27,19,'4a3f5c'); [s.r(('ff4fa0','37d6ff','ffcf3a','3aff9a')[(i+j)%4],6+i*4,10+j*4,8+i*4,12+j*4) for i in range(4) for j in(0,1)]; s.r('ff2f55',23,10,25,12).r('ffcf3a',22,15,26,16)
s=thing('record',22,22); s.b('3a2a1a',0,0,21,21,'8c6a3a').e('17111f',2,2,19,19).e('2a2036',5,5,16,16).e('f3eeff',8,8,13,13).r('17111f',10,10,11,11)
items={k:v.out() for k,v in T.items()}
W=256; x=y=rh=0; pos={}; 
for k,i in sorted(items.items(),key=lambda q:-q[1].height):
    if x+i.width>W: x=0; y+=rh+1; rh=0
    pos[k]=[x,y,i.width,i.height]; x+=i.width+1; rh=max(rh,i.height)
sh=Image.new('RGBA',(W,y+rh)); [sh.paste(items[k],pos[k][:2]) for k in items]; sh.save(O+'/room.png'); 
# walls 320x112 and floors 320x68, one under the other
def wall(k):
    s=S(320,112)
    if k=='wall-brick':
        s.r('5a2f3a',0,0,319,111)
        for y in range(0,112,8):
            s.r('3f1f2a',0,y,319,y)
            for x in range(-8+(y//8%2)*8,320,16): s.r('3f1f2a',x,y,x,y+7); (rnd.random()<.2) and s.r('6d3b46',x+1,y+1,x+15,y+7); (rnd.random()<.12) and s.r('4c2631',x+1,y+1,x+15,y+7)
    if k=='wall-foam':
        s.r('231c30',0,0,319,111)
        for y in range(0,112,16):
            for x in range(0,320,16):
                for i in range(4): (s.r(('2c2440','382e50','443862','382e50')[i],x+1,y+1+i*4,x+14,y+4+i*4) if (x//16+y//16)%2 else s.r(('2c2440','382e50','443862','382e50')[i],x+1+i*4,y+1,x+3+i*4,y+14))
    if k=='wall-graffiti':
        s.r('32184e',0,0,319,111)
        for y in range(0,112,8):
            s.r('2a1342',0,y,319,y)
            for x in range(-8+(y//8%2)*8,320,16): s.r('2a1342',x,y,x,y+7)
        def blob(c,h,*q):
            for dx,dy in((-3,0),(3,0),(0,-3),(0,3),(2,2),(-2,2),(2,-2),(-2,-2),(4,4)): s.p('140822',*[(a+dx,b+dy) for a,b in q])
            s.p(c,*q); s.l(h,1,*q[:3])
        for ox,c1,c2 in((14,'7a45c0','9a62e2'),(176,'5c2f9c','7a45c0')):
            blob(c1,'c9a8ff',(ox,20),(ox+17,15),(ox+27,62),(ox+38,14),(ox+54,18),(ox+34,90),(ox+18,90)); blob(c2,'e0ccff',(ox+44,92),(ox+58,22),(ox+76,22),(ox+90,94),(ox+76,94),(ox+72,74),(ox+62,74),(ox+59,92)); s.p('140822',(ox+64,62),(ox+70,62),(ox+67,42))
            blob(c1,'c9a8ff',(ox+90,94),(ox+88,18),(ox+101,18),(ox+110,46),(ox+119,16),(ox+133,16),(ox+135,94),(ox+121,94),(ox+120,54),(ox+112,76),(ox+107,76),(ox+101,54),(ox+102,94))
            [s.l(c2,2,(x,92),(x,92+rnd.randint(4,11))) for x in(ox+22,ox+50,ox+96,ox+128)]
        blob('ff4fa0','ffc2de',(150,30),(156,44),(171,44),(159,53),(164,68),(150,58),(136,68),(141,53),(129,44),(144,44)); s.l('c9a8ff',1,(144,86),(152,78),(158,90),(168,78)); s.l('c9a8ff',1,(4,102),(16,96),(24,103),(38,95))
    if k=='wall-night':
        s.r('1c1430',0,0,319,111).r('0a0714',30,10,289,92)
        for i,c in enumerate(('140d30','1d1244','2b1658','43205f','6a2a62','8c3a5a')): s.r(c,33,13+i*13,286,25+i*13)
        s.e('fff3d8',226,20,244,38)
        for x in range(34,284,13):
            h=rnd.randint(16,56); s.r('0d0820',x,91-h,min(286,x+11),90); [s.r(rnd.choice(('ffcf6b','ff5f9e','6fd8ff','ffcf6b')),x+2+a*3,93-h+b*5,x+3+a*3,94-h+b*5) for a in range(3) for b in range(h//6) if rnd.random()<.45]
        s.r('0a0714',116,10,118,92).r('0a0714',202,10,204,92).r('5a4080',26,93,293,97)
    s.r('170f22',0,104,319,111).r('4a3560',0,104,319,104); return s.i
def floor(k):
    s=S(320,68)
    if k=='floor-wood':
        s.r('6a4030',0,0,319,67)
        for i,y in enumerate(range(0,68,9)): s.r('4a2a20',0,y,319,y); [s.r('4a2a20',x,y,x,y+8) for x in range((i*37)%60,320,60)]; [s.r('7a4d3a',x,y+rnd.randint(2,7),x+rnd.randint(8,26),y+rnd.randint(2,7)) if 0 else s.l('7a4d3a',1,(x,y+4),(x+18,y+4)) for x in range((i*53)%70,320,70)]
    if k=='floor-check':
        for i in range(8):
            for j in range(22): s.p('8a1a30' if (i+j)%2 else '15101c',(j*16-8+i*0,i*9),(j*16+8,i*9),(j*16+8,i*9+8),(j*16-8,i*9+8))
    if k=='floor-stage':
        s.r('120c1a',0,0,319,67)
        for i in range(8):
            for j in range(20): s.r(rnd.choice(('2c1650','4a1a5c','6a1a48','1c1a4c','2a1240')),j*16+1,i*9+1,j*16+14,i*9+7)
        for x in(60,160,260): s.d.ellipse((x-34,14,x+34,50),outline=rgb('ff5f9e',90))
    s.r('0d0812',0,0,319,1); return s.i
B=['wall-brick','wall-foam','wall-graffiti','wall-night']; F=['floor-wood','floor-check','floor-stage']; bg=Image.new('RGB',(640,112*2+68*2))
for i,k in enumerate(B): bg.paste(wall(k).convert('RGB'),(i%2*320,i//2*112)); pos[k]=[i%2*320,i//2*112,320,112]
for i,k in enumerate(F): bg.paste(floor(k).convert('RGB'),(i%2*320,224+i//2*68)); pos[k]=[i%2*320,224+i//2*68,320,68]
bg.quantize(96).save(O+'/room-bg.png'); json.dump(pos,open(O+'/room.json','w'),separators=(',',':'))
# ------------------------------------------------------------------ you: grey parts on the crew's skeleton, tinted on the site
import crew as Q
def fig(): return Q.Fig()
def im(f): return Image.fromarray(f.a)
CX,GY=Q.CX,Q.GY; hy=GY-39; sy=hy-28; hx,hyy=CX,sy-20; P={}
def part(k,fn):
    f=fig(); fn(f); P[k]=im(f)
def skin(f):
    f.o=[hx,hyy]; f.put(f.P([(-5,12),(6,12),(7,27),(-7,27)]),'a0a0a0'); Q.face(f,'d0d0d0',2,ear=1)
    f.o=[CX,sy]
    for i,q in((-1,(-19,28)),(1,(20,29))): f.put(f.E(q[0]-4,q[1]-4,q[0]+4,q[1]+4),'d0d0d0')
part('skin',skin)
def eyes(f,shut=0):
    f.o=[hx,hyy]
    for x in(-10,4):
        if shut: f.ln((20,12,24),[(x,1),(x+7,1)],2)
        else: f.box('k',x,-3,x+7,-2); f.box((250,246,250),x+1,-1,x+6,3); f.box('k',x+3,-1,x+6,3); f.box((255,255,255),x+4,-1,x+4,0)
        f.ln((20,12,24),[(x,-7),(x+7,-8)],2)
    f.ln((70,20,36),[(-2,12),(1,13),(6,11)],1)
part('eyes',eyes); part('eyes2',lambda f:eyes(f,1))
def legs(f):
    f.o=[CX,hy]; [f.put(f.L([(i*5,-1),(i*7,19),(i*9,33)],[13,14,14]),'b0b0b0') for i in(1,-1)]; f.put(f.P([(-13,-4),(13,-4),(14,8),(1,10),(-14,8)]),'b0b0b0',0)
part('legs',legs)
def shoes(f):
    f.o=[CX,hy]; [Q.shoe(f,i*9,39,'d8d8d8',0,'ffffff') for i in(1,-1)]
part('shoes',shoes)
def top(f,kind):
    f.o=[CX,sy]; sw=17
    for i in(1,-1): f.put(f.L([(i*(sw-1),5),(i*(sw+4),15),(i*(sw+3),26)] if kind!='tee' else [(i*(sw-1),5),(i*(sw+3),13)],[13,12,10] if kind!='tee' else [13,13]),'c0c0c0')
    if kind=='tee': pass
    f.put(f.P([(-sw,4),(-7,-1),(7,-1),(sw,4),(sw,18),(15,33),(-15,33),(-sw,18)]),'c0c0c0')
    if kind=='hoodie': f.put(f.P([(-13,-3),(0,5),(13,-3),(15,6),(0,12),(-15,6)]),'d8d8d8'); f.put(f.P([(-10,19),(10,19),(12,28),(-12,28)]),'a8a8a8',1,0,1); f.ln('ffffff',[(-3,8),(-4,17)],1); f.ln('ffffff',[(4,8),(5,16)],1)
    if kind=='zip': f.put(f.P([(-9,-7),(9,-7),(11,3),(-11,3)]),'d0d0d0'); f.ln('ffffff',[(0,-5),(0,32)],1); f.map(["w...w","wwwww",".w.w."],dict(w='ffffff'),6,10)
    if kind=='tee': f.map(["w...w...w","ww.www.ww","wwwwwwwww",".w.www.w.","....w...."],dict(w='ffffff'),-4,12)
for k in('hoodie','zip','tee'): part('top-'+k,lambda f,k=k:top(f,k))
def bare(f):
    f.o=[CX,sy]; [f.put(f.L([(i*20,14),(i*20,26)],[8,7]),'d0d0d0') for i in(1,-1)]
part('arms',bare)
def hair(f,k):
    f.o=[hx,hyy]
    if k=='locs':
        [f.put(f.L([(s*13,-18),(s*(18+d),-4),(s*(18.5+d),14+q)],[6,6,5]),'c8c8c8') for s in(-1,1) for d,q in((4,8),(0,14),(-4,3))]
        f.put(f.P([(-17,-4),(-18,-14),(-9,-23),(3,-25),(13,-21),(18,-12),(17,-4),(10,-10),(0,-12),(-9,-10)]),'c8c8c8'); [f.put(f.L([(x*.6,-20),(x,-11+abs(x)*.25)],[6,5]),'c8c8c8') for x in(-10,-4,2,8)]
    if k=='fade': f.put(f.P([(-16,-6),(-16,-15),(-9,-22),(2,-24),(12,-21),(17,-14),(16,-6),(12,-11),(0,-13),(-11,-11)]),'b8b8b8')
    if k=='fro': f.put(f.P([(-20,2),(-25,-8),(-23,-20),(-13,-30),(1,-33),(15,-30),(24,-19),(25,-7),(20,2),(16,-6),(8,-11),(-6,-11),(-15,-5)]),'c0c0c0'); [f.box((150,150,150),x,y,x+1,y+1) for x,y in((-15,-20),(-6,-26),(6,-22),(14,-24),(18,-12),(-20,-10),(0,-17),(10,-15),(-10,-15))]
    if k=='long':
        f.grad(f.P([(-18,-10),(-15,-6),(-16,14),(-17,34),(-24,30),(-23,4)]),[(-99,'c8c8c8'),(14,'a8a8a8')]); f.grad(f.P([(18,-10),(15,-6),(16,14),(17,34),(24,30),(23,4)]),[(-99,'c8c8c8'),(14,'a8a8a8')]); f.put(f.P([(-18,0),(-20,-12),(-11,-22),(1,-25),(13,-21),(20,-10),(17,0),(13,-9),(4,-14),(-3,-14),(-13,-8)]),'c8c8c8')
    if k=='buns': [f.put(f.E(x-8,-34,x+8,-19),'c0c0c0') for x in(-13,14)]; f.put(f.P([(-17,-2),(-19,-12),(-11,-22),(1,-24),(13,-21),(19,-11),(17,-2),(12,-10),(6,-13),(2,-9),(-4,-14),(-12,-9)]),'c8c8c8')
    if k=='spikes': f.put(f.P([(-16,-4),(-22,-14),(-15,-15),(-17,-26),(-8,-21),(-4,-33),(2,-23),(10,-32),(12,-21),(22,-24),(17,-13),(21,-6),(16,-4),(10,-11),(0,-13),(-10,-10)]),'c8c8c8')
for k in('locs','fade','fro','long','buns','spikes'): part('hair-'+k,lambda f,k=k:hair(f,k))
def acc(f,k):
    f.o=[hx,hyy]
    if k=='cans': Q.cans(f,'d0d0d0',2,19,-27)
    if k=='shades': f.box('k',-12,-4,13,-3); [f.put(f.P([(x,-4),(x+10,-4),(x+9,4),(x+1,4)]),'404040') for x in(-12,3)]; [f.box((255,255,255),x+2,-2,x+3,-1) for x in(-12,3)]
    if k=='cap': f.put(f.P([(-18,-9),(-17,-19),(-8,-26),(8,-26),(17,-19),(18,-9)]),'c8c8c8'); f.put(f.P([(2,-12),(28,-9),(27,-5),(2,-7)]),'a8a8a8')
    if k=='beanie': f.put(f.P([(-18,-10),(-16,-22),(-6,-30),(7,-30),(17,-22),(18,-10)]),'c8c8c8'); f.put(f.P([(-19,-13),(19,-13),(19,-6),(-19,-6)]),'a8a8a8')
    if k=='crown': f.map(["w...w...w...w","ww.www.www.ww","wwwwwwwwwwwww","wwwwwwwwwwwww"],dict(w='e8e8e8'),-6,-29)
    if k=='mask': f.put(f.P([(-15,5),(15,5),(12,16),(3,20),(-4,20),(-11,16)]),'909090')
    if k=='fangs': f.box((255,255,255),-1,13,0,16); f.box((255,255,255),4,12,5,15)
for k in('cans','shades','cap','beanie','crown','mask','fangs'): part('acc-'+k,lambda f,k=k:acc(f,k))
names=list(P); sh=Image.new('RGBA',(76*8,144*math.ceil(len(names)/8))); idx={}
for i,k in enumerate(names): sh.paste(P[k].crop((20,0,96,144)),(i%8*76,i//8*144)); idx[k]=i
sh.save(O+'/me.png'); json.dump(idx,open(O+'/me.json','w'),separators=(',',':'))
print(sh.size,len(names),Image.open(O+'/room.png').size)
