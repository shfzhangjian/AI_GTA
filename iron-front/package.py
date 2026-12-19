"""After building source/, refresh the static game and the portable LAN package."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
source = root / 'source'
files = ['README.md', 'NOTICES.txt', '启动局域网.command', '关闭局域网.command',
         'dist/index.html', 'lan/ironfront.cjs']
for name in files:
    if not (source / name).is_file():
        raise SystemExit(f'缺少 {name}，请先在 source 中执行 npm ci 和 npm run build')

page = (source / 'dist/index.html').read_text(encoding='utf-8')
# Static hosts cannot run the WebSocket service. Leave the offline build unmarked.
metadata = """<meta name="ironfront-static" content="true">
<meta name="description" content="在同一场战斗中指挥部队、接管步兵、驾驶坦克与战机。六张战区地图支持自定义，下载版可双人合作或对抗。">
<meta property="og:image" content="https://shfzhangjian.github.io/AI_GTA/iron-front/media/command.jpg">"""
(root / 'index.html').write_text(page.replace('<head>', '<head>\n' + metadata, 1), encoding='utf-8')
with ZipFile(root / 'IronFront-LAN.zip', 'w', ZIP_DEFLATED, compresslevel=9) as package:
    for name in files:
        package.write(source / name, 'IronFront/' + name)
