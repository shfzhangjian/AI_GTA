from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import shutil
root=Path(__file__).resolve().parent
runtime=Path(shutil.which('node')).parent
with ZipFile(root/'VectorRush-Windows.zip','w',compression=ZIP_DEFLATED,compresslevel=5) as z:
    def add(p):
        if p.is_file():z.write(p,'VectorRush/'+p.relative_to(root).as_posix())
    for folder in ['public','models','node_modules']:
        for p in (root/folder).rglob('*'):
            if folder=='node_modules':
                module=p.relative_to(root).parts[1]
                if module in ['.bin','@fontsource','esbuild','@esbuild','playwright-core','.package-lock.json']:continue
                if module=='three' and p.name not in ['LICENSE','package.json','three.module.js','three.core.js','three.cjs']:continue
            if p.suffix not in ['.log'] and p.name!='paths.json':add(p)
    for pat in ['index.html','*.mjs','*.txt','*.md','*.json','*.cmd']:
        for p in root.glob(pat):add(p)
    for p in (root/'previews').glob('*.jpg'):add(p)
    for name in ['node.exe','LICENSE']:z.write(runtime/name,'VectorRush/runtime/'+name)
