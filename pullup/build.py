from pathlib import Path
from base64 import b64encode
src=Path('src')
def read(name): return (src/name).read_text(encoding='utf-8-sig')
def data(name): return b64encode((src/name).read_bytes()).decode()
html="""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f2f6ff"><meta name="apple-mobile-web-app-capable" content="yes">
<title>引力少年 · 引体向上破零计划</title>
<style>""" + read('style.css').replace('@fontdata',data('display.woff2')).replace('@hero',data('hero.webp'))+"""</style></head>
<body><div id="app"></div><dialog id="popup"></dialog><div id="toast" role="status"></div>
<script>""" + '\n'.join(read(n+'.js') for n in ('viewer','art','audio','server','app','sense','training','game')) + """</script>
<!-- Smiley Sans Oblique 2.0.1
""" + read('LICENSE.txt')+'\nThree.js\n'+read('THREE.txt') + """--></body></html>"""
Path('index.html').write_text(html,encoding='utf8')
