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
def girl(blink=0,talk=0,dy=0,fx=0):
    p=Pic(); H1,H2,H3='4b2394','e0218a','7a1fa8'; S,S2='b8694f','8c4540'; G,G2='f2b630','b9741a'
    p.shape(H1,[(17,20),(26,9),(46,9),(55,20),(58,42),(59,62),(50,66),(48,44),(24,44),(22,66),(13,62),(14,42)],1,dy)      # hair behind
    p.flat(H2,[(14,40),(23,40),(22,66),(13,62)],dy); p.flat(H2,[(49,40),(58,40),(59,62),(50,66)],dy)
    p.shape('1c1a22',[(8,71),(12,62),(24,57),(48,57),(60,62),(64,71)]); p.shape('26232e',[(26,50),(46,50),(48,61),(24,61)])  # turtleneck
    p.line('5a5666',[(36,52),(36,71)]); batpull(p,36,59)
    p.shape(S,[(24,22),(48,22),(50,36),(46,45),(38,51),(34,51),(26,45),(22,36)],1,dy)
    p.flat(S2,[(46,24),(48,22),(50,36),(46,45),(38,51),(37,49),(43,43),(46,36)],dy)
    for x in(25,39):                                                                                        # lashes, eyes
        p.box('k',x-1,30,x+8,31,dy); p.box('k',x-2,28,x-1,30,dy) if x<30 else p.box('k',x+8,28,x+9,30,dy)
        if blink: p.box('k',x,33,x+7,33,dy)
        else: p.box('f4f0e8',x,32,x+7,35,dy); p.box('8a2be2',x+3,32,x+6,35,dy); p.box('k',x+4,33,x+5,34,dy); p.box('ffffff',x+3,32,x+3,32,dy)
    p.line('k',[(24,27),(31,25)],2,dy); p.line('k',[(41,25),(48,27)],2,dy)
    p.box(S2,35,39,37,39,dy)
    if talk: p.box('6b0f2a',33,43,39,46,dy); p.box('ff5c9a',33,42,39,43,dy); p.box('f4f0e8',34,44,35,44,dy); p.box('ff5c9a',34,47,38,47,dy)
    else: p.box('ff5c9a',33,43,39,45,dy); p.box('b32b63',33,44,39,44,dy)
    p.shape(H1,[(21,29),(19,19),(27,10),(45,10),(53,19),(51,29),(47,20),(44,26),(40,19),(36,27),(32,19),(28,26),(25,20)],1,dy)  # fringe
    p.flat(H3,[(37,11),(45,10),(53,19),(51,28),(47,19),(43,17)],dy)
    p.d.arc((14,3+dy,58,47+dy),188,352,fill=K,width=6); p.d.arc((15,4+dy,57,46+dy),188,352,fill=rgb(G),width=3)
    for x in(11,52): p.shape(G,[(x+1,24),(x+7,24),(x+8,27),(x+8,38),(x+7,41),(x+1,41),(x,38),(x,27)],1,dy); p.box(G2,x+(5 if x>30 else 1),27,x+(7 if x>30 else 3),38,dy)
    if fx: p.box('ffffff',18,8,19,12,dy); p.box('ffffff',16,10,21,10,dy)
    return p.im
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
    return p.im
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
    return p.im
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
    return p.im
CAST=dict(girl=girl,humpy=humpy,rex=rex,fang=fang)
# per character: 0 rest, 1 bob, 2 blink, 3 talk, 4 talk+bob, 5 shine, 6 hop
FR=[dict(),dict(dy=1),dict(blink=1),dict(talk=1),dict(talk=1,dy=1),dict(fx=1),dict(talk=1,dy=-1,fx=1)]
if __name__=='__main__':
    o=Image.new('RGBA',(N*len(FR),N*4))
    for r,f in enumerate(CAST.values()):
        for c,k in enumerate(FR): o.paste(f(**k),(c*N,r*N))
    o.save('cast.png',optimize=True); b=Image.new('RGBA',o.size,(70,20,50,255)); b.alpha_composite(o); b.resize((o.width*4,o.height*4),0).convert('RGB').save('cast_big.png')
