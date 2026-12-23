"""The VAMP cast as 8-bit busts, 72x72, drawn from the art in VAMP ASSETS. Flat colour, one shadow, thick black line, like Vampy."""
from PIL import Image, ImageDraw
import json
N=72; K=(12,10,14,255)
def rgb(h): return tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
class Pic:
    def __init__(s): s.im=Image.new('RGBA',(N,N)); s.d=ImageDraw.Draw(s.im)
    def shape(s,c,pts,line=1,dy=0):
        m=Image.new('1',(N,N)); ImageDraw.Draw(m).polygon([(x,y+dy) for x,y in pts],fill=1,outline=1); s.mask(c,m,line)
    def oval(s,c,b,line=1,dy=0):
        m=Image.new('1',(N,N)); ImageDraw.Draw(m).ellipse((b[0],b[1]+dy,b[2],b[3]+dy),fill=1); s.mask(c,m,line)
    def mask(s,c,m,line):
        if line:
            for x in(-line,0,line):
                for y in(-line,0,line): s.im.paste(K,(x,y),m)
        s.im.paste(rgb(c),(0,0),m)
    def flat(s,c,pts,dy=0): s.d.polygon([(x,y+dy) for x,y in pts],fill=rgb(c) if c!='k' else K)
    def box(s,c,x0,y0,x1,y1,dy=0): s.d.rectangle((x0,y0+dy,x1,y1+dy),fill=rgb(c) if c!='k' else K)
    def line(s,c,p,w=1,dy=0): s.d.line([(x,y+dy) for x,y in p],fill=rgb(c) if c!='k' else K,width=w)
def batpull(p,x,y):
    for j,r in enumerate(['w....w.w....w','ww...www...ww','wwwwwwwwwwwww','.wwwwwwwwwww.','.w..wwwww..w.','......w......']):
        for i,c in enumerate(r):
            if c=='w': p.box('e4e4f0',x-6+i,y+j,x-6+i,y+j)
def girl(blink=0,talk=0,dy=0,fx=0,look=0,lag=None):
    """Bigger head, big low-lidded eyes, tiny nose and lips. Hair trails one step behind the head."""
    p=Pic(); h=dy if lag is None else lag
    H0,H1,H2,H3='2e1a6e','4b2ca0','e0218a','ff6f91'; S,S1,S2='c98062','b06a50','8c4a42'; G,G1,G2='ffc93d','fff0a8','b9741a'
    p.shape(H1,[(14,24),(22,10),(36,5),(50,10),(58,24),(61,44),(62,66),(53,69),(50,48),(22,48),(19,69),(10,66),(11,44)],1,h)
    for x in((10,19),(53,62)): p.flat(H2,[(x[0]+1,42),(x[1]-1,42),(x[1],68),(x[0],66)],h); p.flat(H3,[(x[0],58),(x[1],58),(x[1],68),(x[0],65)],h)
    p.shape('1c1a22',[(13,71),(16,64),(27,60),(45,60),(56,64),(59,71)]); p.shape('2b2836',[(27,54),(45,54),(47,63),(25,63)]); p.box('e0218a',28,55,44,55)
    p.line('5a5666',[(36,60),(36,71)]); batpull(p,36,62)
    p.shape(S,[(18,24),(26,14),(46,14),(54,24),(55,37),(50,47),(41,54),(31,54),(22,47),(17,37)],1,dy)
    p.flat(S1,[(51,22),(54,25),(55,37),(50,47),(41,54),(38,53),(47,45),(51,36)],dy); p.box(S2,31,53,41,53,dy)
    p.box('e8836f',20,43,24,44,dy); p.box('d9735f',48,43,52,44,dy)
    for n,x in enumerate((21,40)):
        shut=blink==1 or (blink==2 and n==1)
        if shut:
            for a in range(11): p.box('k',x+a,37+[0,1,2,2,3,3,3,2,2,1,0][a],x+a,38+[0,1,2,2,3,3,3,2,2,1,0][a],dy)
        else:
            rows=[(1,9),(0,10),(0,10),(0,10),(0,10),(1,9),(2,8)]                                  # rounded, low lid
            for r,(a,b) in enumerate(rows): p.box('fffaf2',x+a,35+r,x+b,35+r,dy)
            p.box(S2,x,32,x+10,33,dy); p.box('a35a8a',x+1,33,x+9,33,dy); p.box('k',x-1,34,x+11,35,dy)      # shadowed lid, thick lash line
            ix=x+(3 if n==0 else 2)+look; p.box('4c1a9e',ix,35,ix+5,40,dy); p.box('9a4bf0',ix,38,ix+5,40,dy); p.box('d9a6ff',ix+1,40,ix+4,41,dy)
            p.box('k',ix+2,36,ix+3,38,dy); p.box('ffffff',ix,36,ix+1,37,dy); p.box('ffffff',ix+4,39,ix+4,39,dy)
            p.line(S2,[(x+2,42),(x+8,42)],1,dy)
        if not shut:                                                                              # wing lashes flick up and out
            e=-1 if n==0 else 1; c=x-1 if n==0 else x+11
            for q in((0,34),(1,33),(2,32),(3,31),(1,34),(2,33)): p.box('k',c+e*q[0],q[1],c+e*q[0],q[1],dy)
    p.line('k',[(22,28),(30,28)],2,dy); p.line('k',[(42,28),(50,28)],2,dy)
    p.box(S2,35,44,36,44,dy); p.box(S2,46,47,46,47,dy)
    if talk==1: p.box('7a1238',33,47,39,51,dy); p.box('ff5c9a',33,47,39,47,dy); p.box('fffaf2',34,48,37,48,dy); p.box('ff8ab8',34,51,38,51,dy)
    elif talk==2: p.box('7a1238',34,46,38,51,dy); p.box('ff5c9a',35,46,37,46,dy); p.box('ff5c9a',34,51,38,51,dy)
    elif talk==3: p.line('b32b63',[(32,47),(34,49),(39,49),(42,46)],1,dy); p.box('ff5c9a',34,50,38,50,dy)
    else: p.box('d93a78',33,47,35,47,dy); p.box('d93a78',37,47,39,47,dy); p.box('b32b63',33,48,39,48,dy); p.box('ff6fa3',34,49,38,50,dy); p.box('ffd0e2',35,49,36,49,dy)
    p.shape(H1,[(16,31),(15,20),(23,9),(36,5),(49,9),(57,20),(56,31),(52,24),(49,28),(45,19),(41,27),(37,18),(33,27),(29,18),(25,27),(21,22)],1,dy)
    p.flat(H0,[(36,6),(49,10),(57,20),(56,30),(52,23),(46,16)],dy); p.line('8a63e0',[(24,14),(30,9),(37,8)],2,dy)
    p.shape(H2,[(14,30),(18,28),(20,46),(19,62),(15,60),(13,44)],1,h); p.shape(H2,[(54,28),(58,30),(59,44),(57,60),(53,62),(52,46)],1,h)
    p.flat(H1,[(14,30),(18,28),(19,38),(14,40)],h); p.flat(H1,[(54,28),(58,30),(58,40),(53,38)],h); p.flat(H3,[(14,53),(19,53),(19,61),(15,59)],h); p.flat(H3,[(53,53),(58,53),(57,59),(53,61)],h)
    p.d.arc((10,1+dy,62,53+dy),192,348,fill=K,width=6); p.d.arc((11,2+dy,61,52+dy),192,348,fill=rgb(G),width=4); p.d.arc((12,2+dy,60,50+dy),225,262,fill=rgb(G1),width=2)
    for x in(6,57): p.shape(G,[(x+1,24),(x+8,24),(x+9,27),(x+9,40),(x+8,43),(x+1,43),(x,40),(x,27)],1,dy); p.box(G2,x+2,27,x+7,40,dy); p.box(G,x+3,29,x+6,38,dy); p.box(G1,x+3,29,x+4,31,dy)
    if fx: p.box('ffffff',14,8,15,13,dy); p.box('ffffff',12,10,17,11,dy)
    return p
def humpy(blink=0,talk=0,dy=0,fx=0):
    p=Pic(); B,B2='3f3d86','2a2860'; G,G2='f2b630','b9741a'
    p.shape('1a1c34',[(2,71),(6,54),(18,46),(54,46),(66,54),(70,71)]); p.shape('8b3a9e',[(20,71),(18,54),(30,49),(42,49),(54,54),(52,71)])
    p.shape('23264a',[(4,58),(8,42),(22,52),(16,62)]); p.shape('23264a',[(68,58),(64,42),(50,52),(56,62)])
    p.shape(B,[(13,34),(17,22),(27,16),(45,16),(55,22),(59,34),(57,46),(48,54),(24,54),(15,46)],1,dy)
    p.flat(B2,[(52,21),(55,22),(59,34),(57,46),(48,54),(30,54),(46,49),(53,41),(54,32)],dy)
    p.shape(G,[(21,19),(18,3),(27,11),(36,0),(45,11),(54,3),(51,19)],1,dy); p.flat(G2,[(45,12),(53,5),(50,18),(44,18)],dy); p.box(G2,22,17,50,18,dy)
    for x,c in((26,'e02a2a'),(36,'f4f0e8'),(46,'e02a2a')): p.box(c,x-1,14,x+1,15,dy)
    for x in(7,57): p.shape('16141c',[(x+1,24),(x+7,24),(x+8,27),(x+8,41),(x+7,44),(x+1,44),(x,41),(x,27)],1,dy); p.box('5a5a78',x+3,29,x+4,39,dy)
    for x in(19,38):
        p.box('ff8a3d',x,27,x+14,37,dy); p.box('b3140f' if blink else 'ff3b1f',x+2,29,x+12,35,dy)
        if not blink: p.box('ffd23d',x+(3 if not fx else 8),30,x+(6 if not fx else 11),31,dy)
    p.box('ff8a3d',33,30,38,31,dy)
    if talk: p.box('k',25,43,47,49,dy); p.box('b3140f',29,46,43,48,dy)
    else: p.line('k',[(23,42),(27,45),(45,45),(49,42)],2,dy)
    for x in(27,34,41): p.flat('f4f0e8',[(x,44 if talk else 46),(x+3,44 if talk else 46),(x+1,47 if talk else 49)],dy)
    for i in range(9): x=21+i*4-(i>4)*0; y=56+[0,3,6,8,9,8,6,3,0][i]; p.box('k',x-2,y-1,x+3,y+3); p.box(G if i%2 else 'ffd878',x-1,y,x+2,y+2)
    return p
def rex(blink=0,talk=0,dy=0,fx=0):
    p=Pic(); V,V2='8a3ab0','5a2080'
    p.shape('16141c',[(4,71),(8,58),(20,50),(46,50),(58,58),(64,71)])
    for x in(6,12,54,60): p.shape('e8e8f0',[(x-2,60),(x+2,60),(x,53)])
    p.shape('24222c',[(18,71),(20,54),(44,54),(46,71)]); p.shape('0f0e14',[(8,56),(18,44),(26,56),(18,66)]); p.shape('0f0e14',[(58,56),(48,46),(40,56),(48,66)])
    p.box('d8d8e4',32,56,33,70); batpull(p,33,58)
    j=4 if talk else 0
    p.shape(V2,[(22,40+j//2),(58,41+j),(62,44+j),(58,50+j),(30,53+j),(20,48)],1,dy)                               # jaw
    if talk: p.flat('6b0f2a',[(30,41),(58,41),(58,45),(30,46)],dy)
    p.shape(V,[(13,34),(15,20),(25,14),(41,15),(49,22),(62,25),(67,31),(66,40),(56,42),(34,42),(24,48),(16,45)],1,dy)
    p.flat(V2,[(34,42),(24,48),(16,45),(14,36),(22,41),(30,38),(66,37),(66,40),(56,42)],dy)
    for x in range(33,65,5): p.flat('fff4dc',[(x,41),(x+3,41),(x+1,45)],dy)
    p.box('k',58,27,61,28,dy); p.box('b56ad8',48,24,55,25,dy)
    p.shape('f4f0e8',[(24,22),(44,23),(53,25),(52,32),(43,32),(41,29),(38,33),(26,32)],1,dy)                      # shades
    p.flat('k',[(27,24),(39,25),(37,31),(28,30)],dy); p.flat('k',[(44,26),(51,27),(50,30),(45,30)],dy)
    if not blink: x=29+(5 if fx else 0); p.flat('f4f0e8',[(x,25),(x+3,25),(x+1,29),(x-1,29)],dy); p.box('f4f0e8',46,27,47,28,dy)
    p.shape('f2b630',[(17,19),(20,11),(30,7),(42,9),(48,16),(47,21),(39,16),(28,15)],1,dy)
    for x,y,c in((22,13,'e02a2a'),(29,10,'f4f0e8'),(36,11,'e02a2a'),(43,15,'f4f0e8')): p.flat(c,[(x,y-2),(x+2,y),(x,y+2),(x-2,y)],dy)
    p.shape('16141c',[(11,24),(18,22),(22,26),(22,38),(18,42),(11,40),(9,32)],1,dy); p.shape('f4f0e8',[(15,28),(18,32),(15,36),(12,32)],0,dy); p.flat('k',[(15,30),(17,32),(15,34),(13,32)],dy)
    return p
def fang(blink=0,talk=0,dy=0,fx=0):
    p=Pic(); S,S2='8f4a58','642f4a'; G='f2b630'
    p.shape('252a5c',[(4,71),(8,57),(22,50),(50,50),(64,57),(68,71)]); p.shape('d9d0ee',[(28,71),(26,54),(46,54),(44,71)]); p.shape(S2,[(29,44),(43,44),(44,57),(36,60),(28,57)])
    p.line('2a1438',[(31,52),(34,56)]); p.line('2a1438',[(34,52),(31,56)]); p.line('2a1438',[(38,52),(41,56)]); p.line('2a1438',[(41,52),(38,56)])
    p.shape('343a78',[(18,71),(16,54),(26,48),(30,62),(28,71)]); p.shape('343a78',[(54,71),(56,54),(46,48),(42,62),(44,71)])
    for x in(19,45): p.shape('e0218a',[(x+1,50),(x+7,50),(x+8,53),(x+7,60),(x+1,60),(x,57)]); p.box(G,x+3,53,x+5,57)
    p.shape(S,[(22,20),(50,20),(51,36),(47,44),(40,50),(32,50),(25,44),(21,36)],1,dy)
    p.flat(S2,[(47,21),(50,20),(51,36),(47,44),(40,50),(36,50),(43,42),(47,35)],dy)
    p.shape(S,[(18,29),(22,29),(22,38),(18,36)],1,dy); p.shape(S,[(50,29),(54,29),(54,36),(50,38)],1,dy); p.d.arc((52,35+dy,57,42+dy),0,360,fill=rgb(G),width=1)
    p.shape('efe6ff',[(20,22),(19,15),(23,17),(24,10),(29,14),(33,7),(37,13),(43,7),(45,13),(51,10),(50,16),(54,16),(52,23),(46,19),(26,19)],1,dy); p.flat('b9a4e8',[(44,14),(51,11),(50,16),(53,17),(51,22),(46,18)],dy)
    p.line('k',[(24,25),(33,28)],2,dy); p.line('k',[(39,28),(48,25)],2,dy)
    p.shape('17131f',[(20,29),(34,30),(38,30),(52,29),(50,37),(40,37),(37,33),(35,33),(32,37),(22,37)],1,dy)
    if not blink:
        o=6 if fx else 0
        for x in(24,42): p.flat(G,[(x+o,31),(x+3+o,31),(x+1+o,35),(x-1+o,35)],dy)
    p.box(S2,34,40,38,40,dy)
    if talk: p.box('k',30,43,42,47,dy); p.box('b32b63',33,46,39,47,dy); p.flat('f4f0e8',[(31,43),(34,43),(32,47)],dy); p.flat('f4f0e8',[(39,43),(42,43),(41,47)],dy)
    else: p.line('k',[(30,46),(33,44),(40,44),(43,46)],2,dy); p.flat('f4f0e8',[(38,45),(41,45),(39,49)],dy)
    for i,(x,y) in enumerate([(29,58),(30,61),(32,64),(35,66),(38,65),(41,63),(42,60),(43,57)]): p.box('k',x-1,y-1,x+3,y+3); p.box(G if i%2 else 'ffd878',x,y,x+2,y+2)
    return p
def silver(blink=0,talk=0,dy=0,fx=0,look=0):
    p=Pic(); S,S1='a85a48','7c3b42'; O,O1='ff8a3d','ffc48a'
    p.shape('241f4a',[(5,71),(9,60),(22,53),(50,53),(63,60),(67,71)]); p.shape('352d68',[(18,60),(26,50),(46,50),(54,60),(46,66),(26,66)]); p.shape(S1,[(30,46),(42,46),(43,58),(29,58)])
    for i,(x,y) in enumerate([(28,59),(29,62),(32,65),(35,67),(38,65),(41,62),(42,59)]): p.box('k',x-1,y-1,x+3,y+3); p.box('f2b630' if i%2 else 'ffd878',x,y,x+2,y+2)
    p.shape(S,[(20,22),(28,14),(46,14),(53,22),(54,36),(49,46),(41,52),(33,52),(24,46),(19,36)],1,dy); p.flat(S1,[(50,20),(53,23),(54,36),(49,46),(41,52),(37,52),(46,43),(50,35)],dy)
    p.line('5a2838',[(47,38),(50,41)],1,dy); p.line('5a2838',[(50,38),(47,41)],1,dy); p.line('5a2838',[(47,44),(49,43)],1,dy)
    for n,x in enumerate((23,40)):
        if blink: p.box('k',x,35,x+9,36,dy)
        else: p.box('k',x,31,x+9,38,dy); p.box('ffd23d',x+1,34,x+8,37,dy); p.box('fff6c0',x+3+look,34,x+5+look,36,dy); p.box('k',x+4+look,35,x+4+look,36,dy)
    p.line('k',[(22,29),(32,31)],3,dy); p.line('k',[(40,31),(51,28)],3,dy); p.box(S1,35,41,37,41,dy)
    if talk: p.box('4a1626',32,45,40,48,dy); p.box('f4f0e8',33,45,38,45,dy)
    else: p.line('4a1626',[(32,47),(35,46),(41,46)],2,dy)
    p.shape('dcd6ff',[(18,30),(16,18),(25,8),(38,5),(50,9),(54,18),(46,16),(40,14),(35,22),(29,27),(27,40),(22,36),(20,44),(16,40)],1,dy); p.flat('a79be8',[(38,6),(50,10),(53,17),(44,14),(37,13)],dy); p.flat('ffffff',[(20,20),(27,11),(34,8),(28,17),(22,30)],dy)
    p.d.arc((12,2+dy,60,50+dy),196,344,fill=K,width=6); p.d.arc((13,3+dy,59,49+dy),196,344,fill=rgb(O),width=4)
    for x in(8,55): p.shape(O,[(x+1,25),(x+8,25),(x+9,28),(x+9,40),(x+8,43),(x+1,43),(x,40),(x,28)],1,dy); p.box('241f4a',x+2,28,x+7,40,dy); p.box(O,x+3,31,x+6,37,dy); p.box(O1 if fx else '241f4a',x+4,33,x+5,35,dy)
    return p
def dreads(blink=0,talk=0,dy=0,fx=0,look=0,lag=None):
    p=Pic(); h=dy if lag is None else lag; S,S1='7a4436','56302c'; B,B1='2f4a9e','1f2f6b'
    for q in([(36,14),(20,10),(12,15)],[(36,13),(26,4),(17,3)],[(36,13),(37,2),(41,0)],[(37,13),(48,3),(57,4)],[(37,14),(53,10),(61,16)]):
        p.d.line([(x,y+h) for x,y in q],fill=K,width=7); 
    for q in([(36,14),(20,10),(12,15)],[(36,13),(26,4),(17,3)],[(36,13),(37,2),(41,0)],[(37,13),(48,3),(57,4)],[(37,14),(53,10),(61,16)]): p.d.line([(x,y+h) for x,y in q],fill=rgb(B),width=4)
    p.shape('1a1c3a',[(5,71),(9,60),(22,53),(50,53),(63,60),(67,71)]); p.shape('4a2466',[(26,71),(25,55),(47,55),(46,71)]); p.shape('23264f',[(17,71),(16,57),(26,50),(31,63),(29,71)]); p.shape('23264f',[(55,71),(56,57),(46,50),(41,63),(43,71)]); p.shape(S1,[(30,46),(42,46),(42,56),(36,60),(30,56)])
    p.line('d8d8e4',[(30,57),(36,64),(42,57)]); p.oval('ffb02e' if fx else 'c9762a',(33,63,39,69)); p.box('fff0a8' if fx else 'ffb02e',35,65,37,67)
    p.shape(S,[(21,24),(26,17),(46,17),(51,24),(52,37),(47,47),(40,52),(32,52),(25,47),(20,37)],1,dy); p.flat(S1,[(48,20),(51,24),(52,37),(47,47),(40,52),(36,52),(44,43),(48,35)],dy)
    p.shape(B,[(19,28),(20,18),(28,11),(44,11),(52,18),(53,28),(49,23),(36,20),(23,23)],1,dy); p.line(B1,[(28,12),(30,20)],2,dy); p.line(B1,[(36,11),(36,19)],2,dy); p.line(B1,[(44,12),(42,20)],2,dy)
    p.shape(B,[(31,13),(33,8),(40,8),(42,13),(36,16)],1,h)
    for x in(24,40):
        if blink: p.box('k',x,34,x+8,35,dy)
        else: p.box('k',x,31,x+8,36,dy); p.box('ffb02e',x+1,33,x+7,35,dy); p.box('fff0a8',x+3+look,33,x+5+look,34,dy)
    p.line('k',[(23,29),(32,31)],3,dy); p.line('k',[(40,31),(49,29)],3,dy); p.box(S1,35,40,37,40,dy)
    if talk: p.box('3a1420',32,43,40,46,dy); p.box('f4f0e8',33,43,38,43,dy)
    else: p.line('3a1420',[(32,45),(35,44),(40,44)],2,dy)
    p.box('k',34,49,38,51,dy)
    for x in(11,52): p.shape('ffc93d',[(x+1,25),(x+8,25),(x+9,28),(x+9,39),(x+8,42),(x+1,42),(x,39),(x,28)],1,dy); p.box('1a1c3a',x+2,28,x+7,39,dy); p.box('ffc93d' if fx else '3a3f7a',x+4,31,x+5,36,dy)
    return p
def axe(p,body,neck,strum=0,dy=0,skin=None,ring=0):
    """the guitar both players carry: body low left, neck up to the right"""
    p.shape(neck,[(34,62),(37,65),(66,44),(63,41)],1,dy); p.shape(body,[(62,38),(70,36),(71,42),(66,46)],1,dy)
    p.shape(body,[(10,64),(16,55),(24,57),(31,53),(37,58),(35,66),(37,71),(9,71)],1,dy); p.shape('f4f0e8',[(20,62),(29,58),(32,63),(28,69),(19,69)],0,dy); p.box('k',22,64,26,65,dy)
    c='ffffff' if ring else 'd8d8e4'
    for o in(0,2): p.line(c,[(23,64+o),(44,51+o+(ring==1)-(ring==2)),(65,40+o)],1,dy)
    if skin: p.shape(skin,[(20,57+strum),(28,57+strum),(29,63+strum),(24,66+strum),(19,63+strum)],1,dy); p.shape(skin,[(47,48),(54,45),(56,50),(51,54)],1,dy)
def spirit(blink=0,talk=0,dy=0,fx=0,look=0,strum=0,ring=0):
    p=Pic(); W1,W2='efe9ff','b8a6e8'; G='ffb52e'
    p.shape('2b2560',[(9,71),(13,54),(24,46),(50,46),(61,54),(65,71)]); p.shape('efe9ff',[(27,71),(26,50),(46,50),(45,71)]); p.flat('ff4d6d',[(32,60),(41,55),(37,64)])
    p.shape(W1,[(20,34),(20,22),(27,13),(37,10),(47,13),(54,22),(54,36),(48,46),(26,46)],1,dy); p.flat(W2,[(50,17),(54,23),(54,36),(48,46),(38,46),(47,40),(50,32)],dy)
    p.shape('ffffff',[(20,24),(14,21),(20,19),(16,12),(24,13),(24,4),(32,9),(38,1),(43,8),(52,5),(51,12),(57,15),(51,17),(36,14),(26,17)],1,dy); p.flat('cfc2f5',[(44,9),(51,6),(50,12),(55,15),(49,16)],dy)
    p.shape('b01e6e',[(18,42),(56,42),(58,50),(48,54),(26,54),(16,50)],1,dy); p.flat('7a124e',[(44,46),(57,46),(57,50),(48,53),(40,53)],dy)
    p.box(G,34,28,40,30,dy)
    for x in(18,38):
        p.oval(G,(x,20,x+18,38),1,dy); p.oval('5a1a6e',(x+3,23,x+15,35),0,dy)
        if fx: 
            for a,hh in enumerate((2,5,3,6,2)): p.box('ff6fd0',x+5+a*2,29-hh//2,x+5+a*2,29+hh//2,dy)
        elif not blink: p.line('ff9ae0',[(x+6,31),(x+10,26)],2,dy); p.box('ffffff',x+11,26,x+11,27,dy)
        else: p.box('8a3a9e',x+5,29,x+13,30,dy)
    if talk: p.oval('3a1a5a',(34,38,40,42),0,dy)
    axe(p,'e0522a','6b2a3a',strum,0,'efe9ff',ring); return p
def dino(blink=0,talk=0,dy=0,fx=0,look=0,strum=0,ring=0):
    p=Pic(); O,O1,O2='f2a33a','c9742a','ffcf6b'
    p.shape('d9d3e8',[(7,71),(11,55),(23,48),(49,48),(61,55),(65,71)]); p.shape('5a1f6e',[(27,71),(26,50),(46,50),(45,71)]); p.shape('ece8f6',[(19,58),(23,46),(32,54),(28,66)]); p.shape('ece8f6',[(53,58),(49,46),(40,54),(44,66)])
    for x,y in((25,12),(32,7),(40,5),(48,9)): p.shape(O2,[(x-3,y+7),(x,y-2),(x+4,y+7)],1,dy)
    j=3 if talk else 0
    p.shape(O1,[(22,40+j),(52,40+j),(56,44+j),(50,50+j),(28,50+j),(20,45+j)],1,dy)
    if talk: p.flat('6b1f1f',[(24,40),(54,40),(54,43),(24,43)],dy)
    p.shape(O,[(18,34),(19,20),(27,13),(46,13),(54,20),(55,28),(61,33),(62,39),(56,43),(26,43),(19,41)],1,dy); p.flat(O1,[(40,43),(56,43),(62,39),(61,36),(50,39),(30,39),(24,43)],dy); p.flat(O2,[(24,17),(30,14),(40,14),(30,18),(23,24)],dy)
    p.box('k',55,33,56,34,dy); p.line('8a4a1a',[(24,41),(30,40),(56,41)],1,dy)
    p.shape('6a2a8a',[(17,24),(18,16),(27,12),(46,12),(55,17),(56,23),(46,20),(28,20)],1,dy); p.box('ff9ae0',32,15,40,16,dy); p.box('ff9ae0',35,14,36,18,dy)
    p.shape('1c1a3a',[(19,23),(36,23),(38,26),(41,23),(57,24),(56,34),(43,34),(39,29),(35,34),(21,34)],1,dy)
    for x in(22,43): p.box('b03ab0',x,26,x+11,32,dy); 
    if not blink:
        o=4 if fx else 0
        for x in(23,44): p.flat('ffb0f0',[(x+o,26),(x+3+o,26),(x+1+o,32),(x-1+o,32)],dy)
    axe(p,'b02a8a','5a2030',strum,0,O,ring); return p
# ---------- props for the music emotes ----------
def note(p,x,y,c='ffffff',big=1):
    for j,r in enumerate(['..www','..w.w','..w..','www..','ww...'] if not big else ['..wwww','..w..w','..w..w','www.ww','ww.ww.']):
        for i,ch in enumerate(r):
            if ch=='w': p.box(c,x+i,y+j,x+i,y+j)
def notes(p,k,a,b,c1='ffffff',c2='ff6fd0'): note(p,a[0]+(k%2),a[1]-k*3,c1); note(p,b[0]-(k%2),b[1]-((k+2)%4)*3,c2,0)
def mic(p,x,y): p.line('k',[(x,y+6),(x+3,72)],5); p.line('5a5a78',[(x,y+6),(x+3,72)],3); p.oval('3a3a52',(x-6,y-7,x+6,y+7)); [p.box('8a8aa8',x-4,y+q,x+4,y+q) for q in(-4,-1,2)]; p.box('e4e4f0',x-3,y-5,x-2,y-4)
def fist(p,x,y,c): p.shape(c,[(x,y),(x+7,y),(x+8,y+3),(x+7,y+8),(x+1,y+8),(x-1,y+4)]); p.line('k',[(x+3,y+1),(x+3,y+4)]); p.line('k',[(x+5,y+1),(x+5,y+4)])
def deck(p,k):
    p.shape('2a2836',[(12,60),(60,60),(64,71),(8,71)]); p.oval('0f0e14',(20,59,52,71)); p.oval('e02a2a',(32,63,40,67),0)
    x,y=[(25,62),(44,61),(47,67),(28,68)][k]; p.box('8a8aa8',x,y,x+3,y)
def pads(p,k,cols=('ff3d8b','ffc93d','3df0ff','8a5cff')):
    p.shape('2a2836',[(14,56),(58,56),(62,71),(10,71)])
    for r in(0,1):
        for c in range(4): on=(c+r*2+k)%4==0; p.box(cols[c] if on else '4a4862',18+c*10-r,59+r*6,24+c*10+r,62+r*6)
def book(p,k):
    p.shape('f4f0e8',[(18,58),(36,61),(54,58),(56,71),(36,71),(16,71)]); p.line('k',[(36,61),(36,71)])
    for i in range(3): p.line('8a86a0',[(21,62+i*3),(21+(12 if i<k else 5 if i==k else 0),63+i*3)])
    x,y=24+k*3,61+k*2; p.line('k',[(x,y),(x+9,y-11)],4); p.line('ffc93d',[(x,y),(x+9,y-11)],2)
def box(p,k):
    p.shape('2a2836',[(12,56),(60,56),(60,71),(12,71)]); r=(0,1)[k%2]
    for x in(15,45): p.oval('8a8aa8',(x-r,58-r,x+12+r,70+r)); p.oval('0f0e14',(x+3-r,61-r,x+9+r,67+r),0)
    for i in range(4): p.box('ff8a3d',31+i*3,66-[2,5,3,6][(i+k)%4],32+i*3,67)
def eq(p,k,c='ffd23d'):
    for i in range(5): hh=[3,8,5,10,4][(i+k)%5]; p.box('k',25+i*5-1,6-hh//2-1,28+i*5+1,6+hh//2+1) if 0 else p.box(c,26+i*4,max(0,5-hh//2),27+i*4,5+hh//2)
def heart(p,x,y,c='ff5c9a'):
    for j,r in enumerate(['.ww.ww.','wwwwwww','wwwwwww','.wwwww.','..www..','...w...']):
        for i,ch in enumerate(r):
            if ch=='w': p.box(c,x+i,y+j,x+i,y+j)
def hop(f,seq):
    """seq: 4 dicts of base args, with 'on' = what to draw on top"""
    out=[]
    for k,d in enumerate(seq): d=dict(d); on=d.pop('on',None); p=f(**d); on and on(p,k); out.append(p.im)
    return out
SK=dict(girl='c98062',humpy='3f3d86',rex='8a3ab0',fang='8f4a58',silver='a85a48',dreads='7a4436')
def each(fn): return [fn]*4
def build(n):
    f=globals()[n]; Y=[0,1,2,1]
    def seq(base,on,dys=Y,**kw): return hop(f,[dict(base[k] if isinstance(base,list) else base,dy=dys[k],on=on,**kw) for k in range(4)])
    E=dict(
     girl=[('sing',lambda:hop(f,[dict(blink=1,talk=[2,1,2,1][k],dy=Y[k],lag=Y[k-1],on=lambda p,k:(mic(p,14,54),notes(p,k,(58,16),(64,24)))) for k in range(4)])),
           ('listen',lambda:hop(f,[dict(blink=1,talk=3,dy=Y[k],lag=Y[k-1],on=lambda p,k:(fist(p,57,34+Y[k],SK[n]),notes(p,k,(2,20),(62,14),'ff6fd0','ffc93d'))) for k in range(4)])),
           ('wink',lambda:hop(f,[dict(blink=2,talk=3,dy=[1,0,0,1][k],lag=[0,1,0,0][k],look=0,on=lambda p,k:heart(p,60,20-k*4)) for k in range(4)]))],
     humpy=[('boombox',lambda:seq(dict(),box)),('decree',lambda:hop(f,[dict(talk=[0,1,1,0][k],dy=[0,-1,-1,0][k],fx=k%2,on=lambda p,k:fist(p,[54,58,58,54][k],[52,40,38,52][k],SK[n])) for k in range(4)])),('hum',lambda:seq(dict(blink=1),lambda p,k:notes(p,k,(2,18),(62,16),'ffb52e','ff6fd0')))],
     rex=[('scratch',lambda:seq([dict(fx=1),dict(),dict(fx=1),dict(blink=1)],lambda p,k:(deck(p,k),fist(p,[18,24,30,24][k],58,SK[n]))),),('lowend',lambda:seq([dict(),dict(talk=1),dict(talk=1),dict()],lambda p,k:[p.d.arc((36-q,64-q//3,36+q,72+q//3),180,360,fill=rgb('b56ad8'),width=1) for q in(10+k*5,20+k*5)],[0,2,3,1])),('oneear',lambda:seq(dict(blink=1),lambda p,k:(fist(p,8,30+Y[k],SK[n]),notes(p,k,(56,10),(64,16),'fff4dc','b56ad8'))))],
     fang=[('write',lambda:seq([dict(),dict(blink=1),dict(),dict()],book,[1,1,2,1])),('count',lambda:seq([dict(talk=1),dict(),dict(talk=1),dict()],lambda p,k:(fist(p,56,[46,42,46,42][k],SK[n]),[p.box('ffc93d',8+i*5,8,10+i*5,14) for i in range(k+1)]))),('nod',lambda:seq([dict(fx=1),dict(),dict(),dict(fx=1)],lambda p,k:notes(p,k,(4,20),(62,14),'ffffff','ff3d8b'),[0,2,3,1]))],
     silver=[('zone',lambda:seq(dict(blink=1),eq,[2,3,3,2])),('cup',lambda:seq([dict(),dict(look=1),dict(look=1),dict(blink=1)],lambda p,k:(fist(p,56,32+Y[k],SK[n]),notes(p,k,(2,16),(4,28),'ffd23d','dcd6ff')))),('fader',lambda:seq([dict(look=-1),dict(look=-1),dict(look=1),dict(look=1)],lambda p,k:(p.shape('2a2836',[(14,58),(58,58),(60,71),(12,71)]),[(p.line('8a8aa8',[(20+i*8,60),(20+i*8,70)]),p.box('ff8a3d',18+i*8,61+[(3,6,1,5,2),(5,4,3,2,4),(2,1,5,6,3),(4,3,2,4,6)][k][i],22+i*8,63+[(3,6,1,5,2),(5,4,3,2,4),(2,1,5,6,3),(4,3,2,4,6)][k][i])) for i in range(5)]),[1,1,1,1]))],
     spirit=[('strum',lambda:hop(f,[dict(dy=[0,1,0,-1][k],strum=[-2,2,3,0][k],ring=[0,1,2,1][k],blink=1,on=lambda p,k:notes(p,k,(4,28),(60,20),'efe9ff','ff9ae0')) for k in range(4)])),('tune',lambda:hop(f,[dict(dy=[0,-1,0,1][k],fx=1,ring=k%3) for k in range(4)])),('drift',lambda:hop(f,[dict(dy=[0,-1,-2,-1][k],blink=1,on=lambda p,k:p.im.putalpha(p.im.getchannel('A').point(lambda v,k=k:int(v*[1,.8,.55,.8][k])))) for k in range(4)]))],
     dino=[('riff',lambda:hop(f,[dict(dy=[0,-1,-2,-1][k],talk=[0,1,1,0][k],strum=[-3,2,-3,2][k],ring=[1,2,1,2][k],fx=k%2,on=lambda p,k:notes(p,k,(2,24),(62,26),'ffcf6b','ff9ae0')) for k in range(4)])),('tuning',lambda:hop(f,[dict(dy=1,blink=k==2,ring=[1,0,0,0][k],strum=[2,0,0,0][k],on=lambda p,k:(p.line('ffcf6b',[(58,8),(58+[-5,-2,3,0][k],1)],2),p.box('ffcf6b',50,9,66,10))) for k in range(4)])),('groove',lambda:seq([dict(fx=1),dict(),dict(),dict(fx=1)],lambda p,k:None,[0,1,2,1]))],
     dreads=[('pads',lambda:hop(f,[dict(dy=Y[k],lag=Y[k-1],look=0,on=lambda p,k:(pads(p,k),fist(p,[16,26,36,46][k],[60,55,60,55][k],SK[n]))) for k in range(4)])),('bounce',lambda:hop(f,[dict(blink=1,dy=[0,2,3,1][k],lag=[2,-1,1,3][k],on=lambda p,k:notes(p,k,(2,34),(64,32),'ffc93d','8aa2ff')) for k in range(4)])),('glow',lambda:hop(f,[dict(fx=[0,1,1,0][k],blink=k==3,dy=[0,0,1,1][k],lag=[0,0,0,1][k]) for k in range(4)]))])
    return [(nm,fn()) for nm,fn in E[n]]
CAST=dict(girl=girl,humpy=humpy,rex=rex,fang=fang,silver=silver,spirit=spirit,dino=dino,dreads=dreads)
# 0 rest, 1 bob, 2 blink, 3 talk, 4 talk+bob, 5 shine, 6 hop, then three music emotes of 4 frames: 7-10, 11-14, 15-18
FR=[dict(),dict(dy=1),dict(blink=1),dict(talk=1),dict(talk=1,dy=1),dict(fx=1),dict(talk=1,dy=-1,fx=1)]
if __name__=='__main__':
    COLS=7+12; o=Image.new('RGBA',(N*COLS,N*len(CAST))); names={}
    for r,(n,f) in enumerate(CAST.items()):
        for c,k in enumerate(FR): o.paste(f(**k).im,(c*N,r*N))
        em=build(n); names[n]=[e[0] for e in em]
        for e,(_,ims) in enumerate(em):
            for k,im in enumerate(ims): o.paste(im,((7+e*4+k)*N,r*N))
    o.save('cast.png',optimize=True); json.dump(names,open('cast.json','w')); print(o.size,names)
    b=Image.new('RGBA',o.size,(58,20,46,255)); b.alpha_composite(o)
    t=Image.new('RGB',(N*10,N*len(CAST)))
    for r in range(len(CAST)):
        for i,c in enumerate((0,3,2,5,7,9,11,13,15,17)): t.paste(b.crop((c*N,r*N,c*N+N,r*N+N)).convert('RGB'),(i*N,r*N))
    t.resize((t.width*3,t.height*3),0).save('cast_big.png')
