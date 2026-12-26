"""Collect only the offline game, built server, runtime, licenses and rebuildable game source."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from os import chdir
chdir(Path(__file__).parent)
items=['game','src','runtime','node_modules/ws','README.md','ART.md','THREE-LICENSE.txt','server.cjs','build.cjs','test.cjs','test-armor.cjs','package.json','package-lock.json','开始游戏.cmd','SkyRaid3D.html','坦克大战3D.html','pack.py','screenshots']
with ZipFile('SkyRaid3D-Windows.zip','w',compression=ZIP_DEFLATED,compresslevel=6) as package:
    for part in items:
        root=Path(part)
        assert root.exists(), root
        for path in sorted(root.rglob('*')) if root.is_dir() else [root]:
            if path.is_file() and path.name not in ('horizon.png','gun.wav'):
                package.write(path,path.as_posix())
with ZipFile('SkyRaid3D-Windows.zip') as package:
    assert package.testzip() is None
    print(len(package.filelist),'files,',Path(package.filename).stat().st_size,'bytes')
