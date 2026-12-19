"""Verify the embedded models and create the offline and LAN download."""
from pathlib import Path
import json, gzip, base64, zipfile
root=Path(__file__).resolve().parents[1]
doc=(root/'index.html').read_text()
assets=json.JSONDecoder().raw_decode(doc.split('window.RES=',1)[1])[0]
files=sorted((root/'public/models').glob('*.glb'))
assert len(assets)==len(files)==46
assert 'window.lab=' not in doc
for f in files:
    assert gzip.decompress(base64.b64decode(assets[f.stem]))==f.read_bytes(),f
print('46 embedded models verified against GLB exports')
play=['index.html','lan.cjs','启动局域网.command','关闭局域网.command','联机说明.txt','NOTICES.txt']
with zipfile.ZipFile(root/'Starfall-II.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as bundle:
    for name in play+['THREE-LICENSE.txt','README.md']:
        entry=zipfile.ZipInfo.from_file(root/name,'Starfall-II/'+name)
        entry.date_time=(2026,1,1,0,0,0)
        entry.compress_type=zipfile.ZIP_DEFLATED
        bundle.writestr(entry,(root/name).read_bytes())
with zipfile.ZipFile(root/'Starfall-II.zip') as bundle:
    assert bundle.testzip() is None
