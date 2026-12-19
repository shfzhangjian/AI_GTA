from fontTools import subset
from pathlib import Path
for name in ['ma-shan-zheng','zhi-mang-xing']:
    f=Path('node_modules/@fontsource')/name/'files'/f'{name}-chinese-simplified-400-normal.woff2'
    opt=subset.Options()
    font=subset.load_font(f,opt)
    sub=subset.Subsetter(options=opt)
    sub.populate(text="弈山河象棋中国楚汉界帅仕相马车炮兵将士象砲卒帥馬車將垓下之战长平赤壁项羽刘邦周瑜曹操白起赵括秦魏吴一二三四五六七八九十杀斩胜负红黑和局连营破阵火烧霜刃绝命霸王别姬新开对谱")
    sub.subset(font);opt.flavor='woff2'
    subset.save_font(font,'assets/'+name+'.woff2',opt)
