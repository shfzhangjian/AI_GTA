"""城市车辆标贴图集。需要 Pillow，默认使用 Windows 微软雅黑字体。"""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import os
font=os.getenv("JIEJIAO_FONT","C:/Windows/Fonts/msyhbd.ttc")
data=[
('wh','鄂A·07527','汉口热干面','加蛋加速','b1211c','fff6cc'),
('bj','京A·02008','胡同快线','京城遛弯','253932','f9da87'),
('sh','沪A·01932','海 上 风 华','上海 · 1932','541527','f7db94'),
('cq','渝A·08023','山城出租','TAXI','073950','eaf9ff'),
('cd','川A·05188','熊猫专线','巴适得板','166350','fff5b4'),
('gz','粤A·00820','广式早茶','饮茶先啦','b12219','fff2af'),
('hrb','黑A·04518','冰城雪地队','雪 地 救 援','123668','d0f7ff'),
('xa','陕A·06018','长安鼓乐','一鼓作气','832026','ffde85'),
('hz','浙A·04388','西湖龙井','一壶春天','005b4d','fff6cd'),
('sy','琼B·08988','SANYA','三亚冲浪队','133c78','fff5b1'),
]
for key,reg,slogan,note,bg,fg in data:
    sheet=Image.new("RGB",(512,512),"#"+bg)
    for row,txt in enumerate((reg,slogan,note)):
        base,ink=("#"+bg,"#"+fg) if row else ("#1258bf","#ffffff")
        patch=Image.new("RGB",(512,128),base)
        d=ImageDraw.Draw(patch)
        d.rounded_rectangle((8,7,503,120),14,outline=ink,width=3)
        if not row:
            for x in (21,491):
                for y in (21,106):d.ellipse((x-3,y-3,x+3,y+3),fill=ink)
        f=ImageFont.truetype(font,100)
        a,b,c,h=d.textbbox((0,0),txt,font=f)
        mask=Image.new("L",(c-a+4,h-b+4),0)
        ImageDraw.Draw(mask).text((2-a,2-b),txt,font=f,fill=255,stroke_width=1)
        mask=mask.resize((436,82),Image.Resampling.LANCZOS)
        patch.paste(ink,(38,23,474,105),mask)
        sheet.paste(patch,(0,row*128))
    sheet.save(Path(__file__).with_name(key+".png"))
