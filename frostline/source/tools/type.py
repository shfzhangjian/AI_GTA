"""Use fonttools with brotli to subset the display weights from the npm Fontsource files."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger
import tempfile
def build(chars,weight):
    codes=set(map(ord,chars))
    pieces=[]
    with tempfile.TemporaryDirectory() as d:
        for path in sorted(Path('node_modules/@fontsource/noto-sans-sc/files').glob('*-%s-normal.woff2'%weight)):
            if not path.name.split('-')[3].isdigit(): continue
            f=TTFont(path)
            found=codes.intersection(f.getBestCmap())
            if not found: continue
            codes-=found
            opts=subset.Options()
            opts.layout_features=[]
            sub=subset.Subsetter(opts)
            sub.populate(unicodes=found)
            sub.subset(f)
            f.flavor=None
            for tag in ['GDEF','GPOS','GSUB','vhea','vmtx','BASE','VORG']:
                if tag in f: del f[tag]
            piece=d+'/'+path.stem+'.ttf'
            f.save(piece)
            pieces.append(piece)
        print(weight,'missing',codes)
        out=Merger().merge(pieces)
        out.flavor='woff2'
        out.save('assets/frost'+str(weight)+'.woff2')
build('巅峰速降高山竞雪崩逃生自由滑行开始比赛再来一次继续挑战暂时离开记录个人操作指南游戏设置已完成被追上成功穿越终点新纪录冠军第一二三四名返回主菜单重试最佳成绩准备出发',900)
