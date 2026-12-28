#!/usr/bin/env python3
"""Demonstration from shipping Mini sprites with a synthetic pointer (no screenshot)."""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
src = root / 'desklet/digital-eye-mini@digitaleye/frames-clean'
target = root / 'docs'
target.mkdir(exist_ok=True)
frames = []
font_path = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
font = ImageFont.truetype(font_path, 14)
small = ImageFont.truetype(font_path, 11)
directions = [(1,0),(1,-1),(0,-1),(-1,-1),(-1,0),(-1,1),(0,1),(1,1)]
index = [(0,0),(-1,0),(1,0),(0,-1),(0,1),(-1,-1),(1,-1),(-1,1),(1,1)]
for i in range(108):
    canvas = Image.new('RGB', (500,320), '#090f13')
    d=ImageDraw.Draw(canvas)
    d.rounded_rectangle((28,42,472,272), radius=15, fill='#0e171d', outline='#26343b', width=1)
    idle = i >= 84
    angle = -i*math.tau/80
    px = 250 + 166*math.cos(angle)
    py = 153 + 84*math.sin(angle)
    if idle:
        px, py = 412, 150
        direction = 0 if i<96 else 7
    else:
        dx,dy = math.cos(angle),math.sin(angle)
        x = 0 if abs(dx)<.18 else round(dx/abs(dx))
        y = 0 if abs(dy)<.18 else round(dy/abs(dy))
        if abs(dx)>abs(dy)*2.2:y=0
        if abs(dy)>abs(dx)*2.2:x=0
        direction=index.index((x,y))
    blinking = i in (37,38,76,77,99,100)
    img=Image.open(src/f'{9 if blinking else direction}-{i%9}.png').convert('RGBA').resize((244,244),Image.Resampling.LANCZOS)
    canvas.paste(img,(128,43),img)
    d=ImageDraw.Draw(canvas)
    d.text((25,14),'DIGITAL EYE / MINI',font=font,fill='#e6f7f5')
    d.text((25,286),'AUTONOMOUS GAZE' if idle else 'CURSOR TRACKING',font=font,fill='#48f0ac')
    d.text((25,306),'CINNAMON DESKLET  /  SYNTHETIC POINTER',font=small,fill='#8ba7ad')
    d.polygon([(px,py),(px,py+16),(px+4,py+11),(px+9,py+17),(px+12,py+15),(px+7,py+9),(px+13,py+8)],fill='#f8fbfb',outline='#071014')
    frames.append(canvas)
frames[0].save(target/'preview.png', optimize=True)
frames[0].save(target/'demo.gif',save_all=True,append_images=frames[1:],duration=83,loop=0,optimize=True,disposal=2)
