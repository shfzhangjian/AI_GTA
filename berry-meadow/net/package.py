"""Bundle the room host without any private game data or npm cache."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent.parent
files = ['README.md', 'net/run.cjs', 'net/launch.mjs', 'release/莓莓小农场.html',
         '启动联机.command', '外网联机.command', '停止联机.command']
dest = root / 'release' / 'berry-meadow-party.zip'
with ZipFile(dest, 'w', ZIP_DEFLATED) as archive:
    for path in files:
        archive.write(root / path, 'berry-meadow/' + path)
with ZipFile(dest) as archive:
    assert archive.testzip() is None
