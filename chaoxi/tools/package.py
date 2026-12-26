"""Package a tested playable HTML and its editable source without local dependencies."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import re
from urllib.parse import unquote

root = Path(__file__).resolve().parents[1]
target = root / '潮汐-山河纪事.zip'
items = [root / f for f in ['index.html', 'gameplay.mp4', 'README.md', 'package.json', 'build.cjs',
                            'server.cjs', '联机启动.cmd', 'LICENSES.txt']]
for folder in ['src','data','docs','tools','blender','vendor','assets','test']:
    items.extend(f for f in (root / folder).iterdir()
                 if f.is_file() and f.name != 'terrain-baseline.js'
                 and not (f.suffix == '.jpg' and f.name.startswith(('weapon-', 'terrain-')) and f.name != 'weapon-collection.jpg')
                 and (f.suffix not in ['.log','.blend1'] or f.name=='verification.log'))
assert 'All suites passed.' in (root/'test/verification.log').read_text(encoding='utf-8')
for path in items:
    if path.suffix == '.md':
        for ref in re.findall(r'\]\(([^)]+)\)',path.read_text(encoding='utf-8')):
            if not ref.startswith(('http:', 'https:', '#')):
                assert (path.parent / unquote(ref)).resolve() in items, (path, ref)
with ZipFile(target, 'w', ZIP_DEFLATED, compresslevel=6) as archive:
    for path in items:
        archive.write(path, 'chaoxi/'+path.relative_to(root).as_posix())
with ZipFile(target) as archive:
    assert archive.testzip() is None
    assert archive.read('chaoxi/index.html') == (root/'index.html').read_bytes()
    print('Archive validated:', len(archive.namelist()), 'files,',target.stat().st_size, 'bytes.')
