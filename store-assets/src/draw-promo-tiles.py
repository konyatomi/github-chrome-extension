"""Draws the Edge promo tiles. Usage: draw-promo-tiles.py <icon-300.png> <out-dir> <name> <tagline>
Fonts: Inter Bold/Medium; set INTER_DIR to the folder that holds Inter-Bold.otf and Inter-Medium.otf."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
icon_path, out, name, tag = sys.argv[1:5]
FONT_DIR=os.environ.get('INTER_DIR','/usr/share/fonts/opentype/inter')
B=os.path.join(FONT_DIR,'Inter-Bold.otf'); R=os.path.join(FONT_DIR,'Inter-Medium.otf')
def tile(W,H,isz,fs1,fs2,fn):
    im=Image.new('RGBA',(W,H))
    d=ImageDraw.Draw(im)
    for y in range(H):
        t=y/(H-1); c=(int(37+(18-37)*t),int(34+(16-34)*t),int(98+(48-98)*t),255); d.line([(0,y),(W,y)],fill=c)
    ic=Image.open(icon_path).convert('RGBA').resize((isz,isz),Image.LANCZOS)
    x0=int(W*0.08); im.alpha_composite(ic,(x0,(H-isz)//2))
    f1=ImageFont.truetype(B,fs1); f2=ImageFont.truetype(R,fs2)
    tx=x0+isz+int(W*0.05)
    h1=fs1; h2=fs2; gap=int(fs2*0.6); top=(H-(h1+gap+h2))//2-int(fs1*0.1)
    d.text((tx,top),name,font=f1,fill=(255,255,255,255))
    d.text((tx,top+h1+gap),tag,font=f2,fill=(199,210,254,255))
    # mini language bar
    by=top+h1+gap+h2+int(fs2*0.9); bw=int(W-tx-W*0.08); bh=max(6,fs2//3)
    if fn!='small':
        x=tx
        for f,c in [(0.45,(96,165,250)),(0.3,(250,204,21)),(0.25,(52,211,153))]:
            w=int(bw*f); d.rectangle((x,by,x+w,by+bh),fill=c+(255,)); x+=w
    im.convert('RGB').save(f'{out}/promo-{fn}-{W}x{H}.png')
tile(440,280,104,40,15,'small')
tile(1400,560,300,120,46,'large')
