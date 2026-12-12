"""Fetch only the CC0 geometry and vertex color sources needed by make.py."""
import concurrent.futures
import hashlib
import urllib.request
import zlib
from pathlib import Path

CACHE = Path(__file__).parent / 'cache'
MH = 'https://raw.githubusercontent.com/makehumancommunity/makehuman/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/'
PACK = 'https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip'
# The MakeHuman CC0 system assets pack dated 14 April 2024. Read the two
# relevant ranges without requiring a quarter-gigabyte working download.
FILES = {
    'base.obj': ('8E761E6624B8F54536409135D1636DA63B32486A90D4897F84E121D144F6FB4C',),
    'asian-male-young.target': ('ED2E8C191CB6B87B4A2D97C80486ACB2604FA549316C7AA2A738A5D5A14334DC',),
    'caucasian-male-young.target': ('70E228BA7164737DAE664454394536FC5935FA48D333C1A97D77E2DC6EACC5F5',),
    'universal-male-young-maxmuscle-averageweight.target': ('C171FF9CC95E96273BEB3E3B1969A01988C2D4982EBC6FE04BF81CF72EE3B295',),
    'young_lightskinned_male_diffuse3.png': ('F50016A5507FC687DC8DF06599C8EA48DE950CD185DE33A71CAFC1319DDAB4D5', 55094118, 3589718),
    'short01.mhclo': ('AE1FFAA98DA5753B803B3A173BEDE4895D2215E6BB94763F3765A71F0E984F35', 236127380, 68368),
    'short01.obj': ('D998D8416F9B5D5591F1D756F4D292288D000A6951BC0F4D2E8E72727BBC44FA', 236196558, 67065),
    'short01_diffuse.png': ('F34A0957184E3D1E911ED59245F874F8D4843F61EE44FF49F43EDB4BE0196949', 236263705, 2338834),
}

def download(name):
    dst = CACHE / name
    checksum, *rng = FILES[name]
    if dst.is_file():
        raw = dst.read_bytes()
    elif rng:
        first, size = rng
        req = urllib.request.Request(PACK, headers={'Range':f'bytes={first}-{first+size+255}'})
        with urllib.request.urlopen(req, timeout=50) as stream:
            if stream.status != 206:
                raise RuntimeError('MakeHuman system archive no longer supports HTTP ranges')
            data = stream.read()
        offset = 30 + int.from_bytes(data[26:28], 'little') + int.from_bytes(data[28:30], 'little')
        raw = zlib.decompress(data[offset:offset+size], -15)
    else:
        url = MH + ('3dobjs/' if name.endswith('.obj') else 'targets/macrodetails/') + name
        with urllib.request.urlopen(url, timeout=50) as stream:
            raw = stream.read()
    if hashlib.sha256(raw).hexdigest().upper() != checksum:
        raise ValueError('Source checksum failed for ' + name)
    if not dst.exists():
        dst.write_bytes(raw)
    print(name)

if __name__ == '__main__':
    CACHE.mkdir(exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        list(pool.map(download, FILES))
