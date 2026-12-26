"""Build the two Forces ZIP files after npm run build. Python 3.10+, Node 22.12+."""
import gzip
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
WINDOWS = 'Meridian-Forces-Windows-x64.zip'
SOURCE = 'Meridian-Forces-Source.zip'
COMMON = {
    'README.md', '开始游戏.cmd', 'art/references/README.md', 'tools/serve.cjs',
    'docs/ground.md', 'docs/air.md', 'docs/naval.md', 'docs/geodata.md', 'docs/terrain.md',
    'docs/three-license.txt', 'docs/lucide-license.txt', 'docs/flags-license.txt', 'docs/iso-license.txt',
}
DEVELOPMENT = {
    'index.html', 'package.json', 'package-lock.json', 'vite.config.js',
    'tools/air.py', 'tools/arsenal.py', 'tools/city.py', 'tools/ground.py', 'tools/naval.py',
    'tools/package.py', 'tools/route.mjs', 'tools/shoot.mjs', 'tools/test.mjs',
    'tools/terrain-test.mjs', 'tools/geodata/build.py', 'tools/geodata/terrain.py',
    'art/air.blend', 'art/arsenal.blend', 'art/city-and-satellite.blend',
    'art/ground.blend', 'art/naval.blend', 'art/arsenal-preview.png',
    'art/clouds.jpg', 'art/day.jpg', 'art/night.jpg', 'art/stars.jpg', 'art/normal.tif', 'art/water.tif',
}
AUDIO = {f'audio/{n}.mp3' for n in ('strategy', 'war', 'effects', 'boom', 'pass', 'wake')}
MODELS = {'city.glb', 'satellite.glb'}
for country in ('chn', 'usa', 'rus'):
    for unit in ('tank', 'ifv', 'heli', 'jet', 'ship', 'sub'):
        stem = unit if country == 'usa' and unit in ('tank', 'ifv', 'heli') else f'{country}-{unit}'
        MODELS.add(stem + '.glb')


def required(path):
    """Only ordinary project files can enter a release, never linked external content."""
    file = ROOT / path
    if file.resolve() != file or not file.is_file() or not file.stat().st_size:
        raise ValueError(f'Missing, empty or linked release file: {path}')
    return file


def check_set(title, actual, expected):
    if actual != expected:
        raise ValueError(f'{title}: missing {sorted(expected - actual)}, unexpected {sorted(actual - expected)}')


def names(folder, pattern):
    return {p.name for p in (ROOT / folder).iterdir() if p.is_file() and re.fullmatch(pattern, p.name)}


def catalog_photos():
    """Use the in-game catalog to catch missing references and unrelated photos."""
    js = """
    import {equipment, countries, TYPES} from './src/catalog.js'
    const rows = countries.flatMap(c => TYPES.map(t => equipment(c, t)))
    console.log(JSON.stringify(rows.map(row => [row.model, row.photos.map(p => p[0])])))
    """
    node = ROOT / 'runtime/node.exe'
    rows = json.loads(subprocess.check_output(
        [str(node) if node.is_file() else 'node', '--input-type=module', '-e', js], cwd=ROOT))
    expected = MODELS - {'city.glb', 'satellite.glb'}
    check_set('18 equipment models', {model + '.glb' for model, _ in rows}, expected)
    if len(rows) != 18 or any(not photos for _, photos in rows):
        raise ValueError('Every equipment entry must have an offline photo')
    return {name for _, photos in rows for name in photos}


def public_assets():
    photos = catalog_photos()
    check_set('public photos', names('public/photos', r'(?i)[\w.-]+\.(?:jpe?g|png|webp)'), photos)
    check_set('public models', names('public/models', r'[\w.-]+\.glb'), MODELS)
    world = json.loads(required('public/geo/world.json').read_bytes())['countries']
    index = json.loads(required('public/geo/terrain/index.json').read_bytes())
    counts = {c['id']: len(c['cities']) for c in world}
    if len(world) != 195 or len(counts) != 195 or sum(counts.values()) != 1345:
        raise ValueError('Expected 195 distinct countries and 1,345 cities')
    check_set('terrain index', set(index), set(counts))
    tiles = {f'{code}.bin' for code in counts}
    check_set('terrain packets', names('public/geo/terrain', r'[\w.-]+\.bin'), tiles)
    for code, count in counts.items():
        path = required(f'public/geo/terrain/{code}.bin')
        if len(index[code]) != count or len(gzip.decompress(path.read_bytes())) != count * 97 * 65 * 3:
            raise ValueError(f'City count, terrain index or packet length mismatch: {code}')
    assets = AUDIO | {
        'leaders.png', 'sigil.svg', 'geo/world.json', 'geo/terrain/index.json',
        'geo/day.jpg', 'geo/night.jpg', 'geo/clouds.jpg', 'geo/water.png', 'geo/normal.jpg', 'geo/stars.jpg',
    }
    for directory, files in [('geo/terrain', tiles), ('models', MODELS), ('photos', photos),
                             ('flags', names('public/flags', r'[a-z]{2,5}(?:-[a-z]{2,3})?\.svg'))]:
        assets.update(f'{directory}/{name}' for name in files)
    for asset in sorted(assets):
        origin = required(f'public/{asset}').read_bytes()
        if asset.endswith('.glb') and (origin[:4] != b'glTF' or int.from_bytes(origin[8:12], 'little') != len(origin)):
            raise ValueError(f'Invalid GLB: {asset}')
        if required(f'dist/{asset}').read_bytes() != origin:
            raise ValueError(f'Outdated dist/{asset}. Run npm run build first.')
    print(f'Validated 18 units, city, satellite, {len(photos)} photos, {len(tiles)} terrain packets and {len(AUDIO)} audio tracks.')
    return assets


def manifests():
    # Explicit release roots only. Never recursively zip the workspace or raw cache.
    assets = public_assets()
    windows = COMMON | {'dist/index.html', 'runtime/node.exe', 'runtime/LICENSE'}
    compiled = names('dist/assets', r'[\w.-]+-[\w-]{8}\.(?:js|css)')
    if not all(any(name.endswith(s) for name in compiled) for s in ('.js', '.css')):
        raise ValueError('No production build. Run npm run build first.')
    windows.update('dist/assets/' + name for name in compiled)
    windows.update('dist/' + name for name in assets)
    source = COMMON | DEVELOPMENT
    source.update('src/' + name for name in names('src', r'[\w-]+\.(?:js|css)'))
    source.update('public/' + name for name in assets)
    source.update('art/references/' + name for name in names('art/references', r'(?:AH64E|M1A2|M2A3)_\d+\.jpg'))
    source.update(p for p in ('tools/record.mjs', 'tools/mix.py') if (ROOT / p).is_file())
    return {WINDOWS: windows, SOURCE: source}


def pack(path, files):
    with ZipFile(path, 'w', compression=ZIP_DEFLATED, compresslevel=6) as archive:
        for entry in sorted(files):
            archive.write(required(entry), 'Meridian/' + entry)
    with ZipFile(path) as archive:
        check_set(path.name, set(archive.namelist()), {'Meridian/' + p for p in files})
        bad = archive.testzip()
        if bad:
            raise ValueError('Archive integrity check failed: ' + bad)
    print(path.name, len(files), path.stat().st_size, 'bytes, CRC verified')


def main():
    packages = manifests()
    with TemporaryDirectory(dir=ROOT, prefix='.forces-build-') as temp:
        for name, files in packages.items():
            pack(Path(temp) / name, files)
        for name in packages:
            (Path(temp) / name).replace(ROOT / name)


if __name__ == '__main__':
    main()
