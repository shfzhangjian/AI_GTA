"""Pack rendered plates and linear height fields for the WebGL compositor."""
import OpenEXR, numpy as np, os, sys, subprocess
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
C=np.sqrt(1-.65**2)
for index in sys.argv[1:]:
    p='work/'+index
    stem='assets/map'+index[0]
    f=OpenEXR.File(p+'.exr')
    depth=f.parts[1].channels['ViewLayer.Depth.Z'].pixels
    h,w=depth.shape
    heights=np.clip(((50-depth)*.65-np.linspace(-14,14,h)[:,None]*C+.7)*32,0,255)
    layer=Image.fromarray(heights.astype('uint8'))
    if w>3000:layer=layer.resize((w//2,h//2),Image.Resampling.BILINEAR)
    layer.save(stem+'-z.png',optimize=True)
    del f,heights,layer
    subprocess.run(['cwebp','-quiet','-q','91','-m','5','-sharp_yuv',p+'.png','-o',stem+'.webp'],check=True)
