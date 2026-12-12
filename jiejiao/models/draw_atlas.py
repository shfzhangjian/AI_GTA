"""Draw the editable vehicle sign atlas. Run with ordinary Python and Pillow."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import os
font = os.getenv("JIEJIAO_FONT","C:/Windows/Fonts/msyhbd.ttc")
atlas=Image.new("RGB",(512,2048))
lines=[
    ("瓜·68888","#ffcb32","#1e2833"),
    ("乐·52015","#9ce5b9","#131f2a"),
    ("驰·00086","#1b55b9","#ffffff"),
    ("急·12012","#1b55b9","#ffffff"),
    ("拖·88866","#ffc52c","#222333"),
    ("面·19860","#2157b3","#ffffff"),
    ("西 瓜 速 递","#00646a","#fff7cb"),
    ("包 甜","#d92b2c","#fff5cb"),
    ("买菜专线","#faf7de","#253348"),
    ("RACING  86","#2b3040","#ffffef"),
    ("急救中心  120","#0659ca","white"),
    ("AMBULANCE","#f2f6f5","#1952b3"),
    ("道 路 救 援","#273447","#ffbf2f"),
    ("拖 走 了","#273447","#ffbf2f"),
    ("海 风 旅 社","#097b73","#fff4d6"),
    ("120","#1557bd","#ffffff"),
]
for i,(text,bg,fg) in enumerate(lines):
    patch=Image.new("RGB",(512,128),bg)
    d=ImageDraw.Draw(patch)
    if i<6:
        d.rounded_rectangle((8,7,503,120),13,outline=fg,width=4)
        for xx in (21,491):
            for yy in (21,106):d.ellipse((xx-3,yy-3,xx+3,yy+3),fill=fg)
    f=ImageFont.truetype(font,100)
    a,b,c,h=d.textbbox((0,0),text,font=f)
    mask=Image.new("L",(c-a+4,h-b+4),0)
    ImageDraw.Draw(mask).text((2-a,2-b),text,font=f,fill=255,stroke_width=1)
    mask=mask.resize((438 if i<6 else 468,82 if i<6 else 92),Image.Resampling.LANCZOS)
    patch.paste(fg,((512-mask.width)//2,(128-mask.height)//2,(512+mask.width)//2,(128+mask.height)//2),mask)
    atlas.paste(patch,(0,i*128))
for k, ids in enumerate([[0,6,7],[1,8],[2,9],[3,10,11,15],[4,12,13],[5,14]]):
    sheet=Image.new("RGB",(512,512),lines[k][1])
    for j,i in enumerate(ids):
        sheet.paste(atlas.crop((0,128*i,512,128*(i+1))), (0,j*128))
    sheet.save(Path(__file__).with_name(f"marks{k}.png"))
