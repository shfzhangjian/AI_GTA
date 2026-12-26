"""Package the same standalone page as the hosted game."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parent
with ZipFile(root/'BoxKit.zip','w',ZIP_DEFLATED,compresslevel=9) as z:
    z.write(root/'index.html','纸盒玩具屋.html')
    text=(root/'README.md').read_text(encoding='utf8').split('## 编辑与构建')[0]
    instructions='解压后双击「纸盒玩具屋.html」即可开始。打开「自由创作 → 造车 → 示范车」可以直接试跑。\n\n'
    z.writestr('玩法说明.txt',instructions+'\n'.join(line for line in text.splitlines() if not line.startswith(('![','[![','|','**['))))
    for name in ('Three-LICENSE.txt','LICENSE-clipper.txt','Clipper-notices.txt'):
        z.write(root/name,name)
with ZipFile(root/'BoxKit.zip') as z:
    assert z.testzip() is None
    assert z.read('纸盒玩具屋.html')==(root/'index.html').read_bytes()
