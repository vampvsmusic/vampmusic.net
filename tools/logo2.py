"""Wings and letters only, no bat. The two wings now meet at a clash point over the star."""
from PIL import Image,ImageDraw
import numpy as np
R='/home/claude/vampmusic.net/art/'; K=(13,8,18,255)
import subprocess,io
src=Image.open(io.BytesIO(subprocess.check_output(['git','-C','/home/claude/vampmusic.net','show','ee874a0:art/logo.png']))).convert('RGBA'); W,H=src.size; a=np.array(src); cx=W//2
im=Image.fromarray(a); 
# cut the bat out: everything in the middle column that isn't a wing or a letter
m=Image.new('L',(W,H)); ImageDraw.Draw(m).polygon([(cx-9,0),(cx+9,0),(cx+12,14),(cx+10,24),(cx+22,30),(cx+22,46),(cx+24,58),(cx+18,72),(cx-18,72),(cx-22,58),(cx-22,46),(cx-20,30),(cx-10,24),(cx-12,14)],fill=255)
M=np.array(m)>0; a[M]=0; im=Image.fromarray(a); d=ImageDraw.Draw(im)
RED=(227,27,35,255); DK=(143,13,26,255); HOT=(255,90,74,255)
def blade(s): # inner edge of each wing, ending in a point that reaches for the other one
    p=[(cx+s*26,20),(cx+s*13,9),(cx+s*3,3),(cx+s*7,17),(cx+s*4,33),(cx+s*13,29),(cx+s*13,47),(cx+s*22,38),(cx+s*27,44)]
    q=Image.new('L',(W,H)); ImageDraw.Draw(q).polygon(p,fill=255); Q=np.array(q)>0; b=Q.copy()
    for _ in range(2): b=b|np.roll(b,1,0)|np.roll(b,-1,0)|np.roll(b,1,1)|np.roll(b,-1,1)
    A=np.array(im); keep=A[...,3]>0; A[b&~Q&~keep]=K; inn=Q.copy()
    for ax,dv in((0,1),(0,-1),(1,1),(1,-1)): inn&=np.roll(Q,dv,ax)
    white=(A[...,0]>200)&(A[...,1]>200); A[Q&~white]=RED; A[inn&~white]=(74,8,18,255); o=Image.fromarray(A); e=ImageDraw.Draw(o)
    e.line([(cx+s*12,11),(cx+s*13,28)],fill=RED); e.line([(cx+s*20,17),(cx+s*22,36)],fill=RED); e.line(p[0:3],fill=HOT); return o
im=blade(-1); im=blade(1); 
d=ImageDraw.Draw(im); W1=(255,255,255,255); Y=(255,207,58,255)
for r,c in((9,HOT),(6,Y),(4,W1)): d.polygon([(cx,16-r*1.6),(cx+r*.35,16-r*.35),(cx+r*1.3,16),(cx+r*.35,16+r*.35),(cx,16+r*1.6),(cx-r*.35,16+r*.35),(cx-r*1.3,16),(cx-r*.35,16-r*.35)],fill=c)
im.save(R+'logo.png')
st=Image.open(R+'star.png').convert('RGBA'); S=st.size; o=Image.new('RGBA',S,(12,8,14,255)); o.alpha_composite(st); o.alpha_composite(im,(0,int(S[1]*.06))); o.resize((S[0]*4,S[1]*4),0).convert('RGB').save('l2.png')
