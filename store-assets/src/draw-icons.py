"""Draws the three RepoLines icon variants (A, B, C) in 16/32/48/128/300 px plus preview.png.
Usage: draw-icons.py <out-dir>   (needs Pillow)
"""
from PIL import Image, ImageDraw
import sys
S=1024
def rr(d,box,r,fill): d.rounded_rectangle(box,radius=r,fill=fill)
def grad(size,c1,c2):
    im=Image.new('RGBA',(size,size))
    px=im.load()
    for y in range(size):
        t=y/(size-1)
        c=tuple(int(c1[i]+(c2[i]-c1[i])*t) for i in range(3))+(255,)
        for x in range(size): px[x,y]=c
    return im
def base(c1,c2):
    g=grad(S,c1,c2)
    m=Image.new('L',(S,S),0); ImageDraw.Draw(m).rounded_rectangle((32,32,S-32,S-32),radius=220,fill=255)
    out=Image.new('RGBA',(S,S),(0,0,0,0)); out.paste(g,(0,0),m); return out
# Variant A: three "code lines" bars, language colors, on deep indigo
def A(small=False):
    im=base((49,46,129),(30,27,75)); d=ImageDraw.Draw(im)
    bars=[(0.62,(96,165,250)),(0.82,(250,204,21)),(0.46,(52,211,153))] if not small else [(0.6,(96,165,250)),(0.85,(250,204,21)),(0.45,(52,211,153))]
    h=150 if not small else 180; gap=(S-2*190-3*h)//2 if not small else (S-2*150-3*h)//2
    top=190 if not small else 150; left=190 if not small else 170
    for i,(w,c) in enumerate(bars):
        y=top+i*(h+gap); rr(d,(left,y,left+int((S-2*left)*w/0.85),y+h),h//2,c+(255,))
    return im
# Variant B: code lines with gutter numbers (dots) + segmented language bar at bottom
def B(small=False):
    im=base((15,118,110),(19,78,74)); d=ImageDraw.Draw(im)
    if small:
        for i,w in enumerate([0.55,0.8,0.4]):
            y=170+i*190; rr(d,(170,y,170+int(684*w),y+120),60,(255,255,255,255))
        y=760; segs=[(0.5,(96,165,250)),(0.3,(250,204,21)),(0.2,(244,114,182))]
        x=170
        for f,c in segs:
            w=int(684*f); d.rectangle((x,y,x+w,y+110),fill=c+(255,)); x+=w
        return im
    for i,w in enumerate([0.5,0.75,0.6,0.35]):
        y=200+i*130
        d.ellipse((190,y+15,250,y+75),fill=(153,246,228,255))
        rr(d,(290,y,290+int(540*w),y+90),45,(255,255,255,255))
    y=760; x=190; segs=[(0.5,(96,165,250)),(0.3,(250,204,21)),(0.2,(244,114,182))]
    m=Image.new('L',(S,S),0); ImageDraw.Draw(m).rounded_rectangle((190,y,834,y+80),radius=40,fill=255)
    bar=Image.new('RGBA',(S,S),(0,0,0,0)); bd=ImageDraw.Draw(bar)
    for f,c in segs:
        w=int(644*f); bd.rectangle((x,y,x+w,y+80),fill=c+(255,)); x+=w
    im.paste(bar,(0,0),m); return im
# Variant C: </> brackets above a stacked language bar
def C(small=False):
    im=base((30,41,59),(15,23,42)); d=ImageDraw.Draw(im)
    lw=110 if not small else 150; col=(226,232,240,255)
    cy=400; 
    d.line([(400,cy-170),(230,cy),(400,cy+170)],fill=col,width=lw,joint='curve')
    d.line([(624,cy-170),(794,cy),(624,cy+170)],fill=col,width=lw,joint='curve')
    for p in [(400,cy-170),(230,cy),(400,cy+170),(624,cy-170),(794,cy),(624,cy+170)]:
        r=lw//2; d.ellipse((p[0]-r,p[1]-r,p[0]+r,p[1]+r),fill=col)
    if not small: d.line([(560,cy-200),(464,cy+200)],fill=(148,163,184,255),width=90)
    y=700; x=200; segs=[(0.45,(96,165,250)),(0.3,(250,204,21)),(0.25,(52,211,153))]
    hh=110 if not small else 150
    m=Image.new('L',(S,S),0); ImageDraw.Draw(m).rounded_rectangle((200,y,824,y+hh),radius=hh//2,fill=255)
    bar=Image.new('RGBA',(S,S),(0,0,0,0)); bd=ImageDraw.Draw(bar)
    for f,c in segs:
        w=int(624*f); bd.rectangle((x,y,x+w,y+hh),fill=c+(255,)); x+=w
    im.paste(bar,(0,0),m); return im
import os
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
for name,fn in [('A',A),('B',B),('C',C)]:
    big=fn(False); sm=fn(True)
    for s in [300,128,48,32,16]:
        src=sm if s<=32 else big
        src.resize((s,s),Image.LANCZOS).save(f'{out}/{name}-{s}.png')
# preview sheet
sheet=Image.new('RGBA',(3*560,420),(255,255,255,255))
dk=Image.new('RGBA',(3*560,420),(13,17,23,255))
for bg,yoff in [(sheet,0)]:
    pass
prev=Image.new('RGBA',(3*560,840),(255,255,255,255))
pd=ImageDraw.Draw(prev); pd.rectangle((0,420,3*560,840),fill=(13,17,23,255))
for i,n in enumerate('ABC'):
    for row in (0,420):
        x=i*560+30; y=row+40
        prev.alpha_composite(Image.open(f'{out}/{n}-128.png').resize((256,256),Image.NEAREST) if False else Image.open(f'{out}/{n}-300.png').resize((256,256),Image.LANCZOS),(x,y))
        prev.alpha_composite(Image.open(f'{out}/{n}-128.png'),(x+290,y))
        prev.alpha_composite(Image.open(f'{out}/{n}-48.png'),(x+290,y+150))
        prev.alpha_composite(Image.open(f'{out}/{n}-32.png'),(x+360,y+158))
        prev.alpha_composite(Image.open(f'{out}/{n}-16.png'),(x+415,y+166))
        prev.alpha_composite(Image.open(f'{out}/{n}-16.png').resize((64,64),Image.NEAREST),(x+290,y+230))
    pd.text((i*560+30,330),f'Variant {n}',fill=(0,0,0,255))
prev.save(f'{out}/preview.png')
