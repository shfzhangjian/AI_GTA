"""Assemble the two-player host. Only the packager needs Python."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parent
files = [
    '联机说明.txt', '启动余烬之海.command', 'server.cjs', 'index.html', 'style.css',
    'logo.js', 'world.js', 'sprites.js', 'qr.js', 'net.js', 'sim.js', 'audio.js',
    'view.js', 'game.js',
]
for folder in ('assets', 'vendor'):
    files.extend(p.relative_to(root).as_posix() for p in sorted((root / folder).rglob('*'))
                 if p.is_file() and not any(part.startswith('.') for part in p.relative_to(root).parts))

archive = root / 'ember-tide-lan.zip'
with ZipFile(archive, 'w') as bundle:
    for name in files:
        # Stable metadata keeps rebuilt archives identical for unchanged inputs.
        entry = ZipInfo('EmberTide/' + name)
        entry.create_system = 3
        entry.external_attr = (0o100755 if name.endswith('.command') else 0o100644) << 16
        bundle.writestr(entry, (root / name).read_bytes(), compress_type=ZIP_DEFLATED)
print(f'{archive.name} · {len(files)} files · {archive.stat().st_size} bytes')
