"""Rebuild the offline game map from two pinned Natural Earth shapefiles."""
from collections import defaultdict
from hashlib import sha256
from io import BytesIO
import json
from math import ceil
from pathlib import Path
from struct import unpack_from
import sys
from tempfile import gettempdir
from urllib.request import urlopen
from zipfile import ZipFile

from opencc import OpenCC
import shapely as geo


ROOT = Path(__file__).resolve().parents[2]
COUNTRIES = "ne_50m_admin_0_countries"
PLACES = "ne_10m_populated_places"
CHECKSUM = {
    COUNTRIES: "5fed433373581fa648920435f937d95f2d3c0200e067409c6478dcdf1b853139",
    PLACES: "cd149186f03d2603e0410da399b980a4357d0ac32d3a2305a49ed3dffcc41d7b",
}


def load(name, cache):
    """Read this release's UTF-8 DBF and Polygon/Point shapefiles in memory."""
    path = cache / (name + ".zip")
    url = f"https://naturalearth.s3.amazonaws.com/{name[3:6]}_cultural/{path.name}"
    if path.exists():
        data = path.read_bytes()
    else:
        with urlopen(url, timeout=90) as response:
            data = response.read()
    if sha256(data).hexdigest() != CHECKSUM[name]:
        raise ValueError(f"Unexpected source archive at {path} ({url})")
    if not path.exists():
        path.write_bytes(data)
    with ZipFile(BytesIO(data)) as archive:
        dbf, shp = (archive.read(name + suffix) for suffix in (".dbf", ".shp"))
    count, offset, width = unpack_from("<IHH", dbf, 4)
    fields = [(dbf[i:i+11].split(b"\0")[0].decode(), dbf[i+16])
              for i in range(32, offset - 1, 32)]
    pos = 100
    for i in range(count):
        record, words = unpack_from(">II", shp, pos)
        assert record == i + 1
        pos += 8
        kind, = unpack_from("<I", shp, pos)
        if kind == 1:
            geometry = unpack_from("<dd", shp, pos+4)
        elif kind == 5:
            rings, size = unpack_from("<II", shp, pos+36)
            breaks = (*unpack_from(f"<{rings}I", shp, pos+44), size)
            points = [unpack_from("<dd", shp, pos+44+rings*4+16*j) for j in range(size)]
            geometry = [points[a:b] for a, b in zip(breaks, breaks[1:])]
        else:
            raise ValueError(kind)
        pos += words * 2
        cursor = offset + i*width + 1
        row = {"geom": geometry}
        for key, length in fields:
            row[key] = dbf[cursor:cursor+length].rstrip(b"\0").decode("utf-8", "replace").strip()
            cursor += length
        yield row


REGIONS = {"Asia": "亚洲", "Africa": "非洲", "Europe": "欧洲",
           "North America": "北美洲", "South America": "南美洲", "Oceania": "大洋洲"}
ALIASES = {"PSX": "PSE", "SDS": "SSD"}
PARENTS = {"CH1": "CHN", "FR1": "FRA", "DN1": "DNK", "FI1": "FIN", "GB1": "GBR",
           "AU1": "AUS", "US1": "USA", "NL1": "NLD", "NZ1": "NZL"}
NAMES = {"CHN": "中国", "KOR": "韩国", "PRK": "朝鲜", "ARE": "阿联酋", "BIH": "波黑",
         "COD": "刚果（金）", "COG": "刚果（布）", "CAF": "中非", "MNG": "蒙古"}
CITY_LABELS = {
    "华盛顿哥伦比亚特区": "华盛顿", "努尔苏丹": "阿斯塔纳", "三兰港": "达累斯萨拉姆",
    "瓜地马拉": "危地马拉城", "班竹": "班珠尔", "吉佳利": "基加利", "马拿瓜": "马那瓜",
    "吉布地": "吉布提", "培亚": "普拉亚", "奈比多": "内比都", "加萨": "加沙",
    "斯里贾亚瓦德纳普拉科特": "科特", "休斯敦": "休斯顿", "墨巴本": "姆巴巴内",
    "美因河畔法兰克福": "法兰克福", "加地夫": "加的夫", "仁川广域": "仁川",
    "大田广域": "大田", "光州广域": "光州", "阿么达巴德": "艾哈迈达巴德",
    "圣荷西": "圣何塞", "海参崴": "符拉迪沃斯托克", "伯力": "哈巴罗夫斯克",
}
CAPITALS = {"TZA": "多多马", "BDI": "基特加", "BEN": "波多诺伏", "LKA": "科特",
            "CIV": "亚穆苏克罗", "ZAF": "比勒陀利亚", "BOL": "苏克雷",
            "PSE": "拉姆安拉", "SSD": "朱巴", "CHN": "北京", "GNQ": "拉帕斯",
            "NRU": "亚伦", "PLW": "恩吉鲁穆德"}
EXTRA = {"GNQ": ("拉帕斯", 1.5917, 10.8222), "NRU": ("亚伦", -0.5472, 166.916),
         "PLW": ("恩吉鲁穆德", 7.5006, 134.6242)}
ORDER = {
    "CHN": ("上海 广州 深圳 成都 西安 武汉 重庆 南京 杭州 天津 青岛 沈阳 香港 台北 澳门 "
            "苏州 哈尔滨 乌鲁木齐 拉萨 昆明 长沙 郑州 济南 太原 合肥 福州 大连 厦门 南昌 "
            "南宁 兰州 石家庄 长春 海口 呼和浩特 银川 西宁 贵阳"),
    "USA": ("纽约 洛杉矶 芝加哥 旧金山 休斯顿 波士顿 迈阿密 西雅图 费城 达拉斯 亚特兰大 "
            "底特律 丹佛 奥斯汀 拉斯维加斯 檀香山 安克雷奇 圣迭戈 新奥尔良 奥兰多"),
    "CAN": "多伦多 温哥华 蒙特利尔 卡尔加里", "AUS": "悉尼 墨尔本 布里斯班 珀斯 阿德莱德 霍巴特",
    "GBR": "曼彻斯特 伯明翰 利物浦 爱丁堡 格拉斯哥 贝尔法斯特 加的夫",
    "JPN": "大阪 横滨 名古屋 京都 札幌 福冈",
    "RUS": "圣彼得堡 新西伯利亚 叶卡捷琳堡 符拉迪沃斯托克 伏尔加格勒 摩尔曼斯克 伊尔库茨克 哈巴罗夫斯克",
    "DEU": "慕尼黑 汉堡 法兰克福 科隆", "FRA": "里昂 马赛 图卢兹 波尔多 尼斯",
    "ITA": "米兰 那不勒斯 都灵 威尼斯 佛罗伦萨", "BRA": "圣保罗 里约热内卢 萨尔瓦多",
    "ZAF": "开普敦 布隆方丹 约翰内斯堡 德班", "DNK": "努克", "BOL": "拉巴斯",
}


def places(rows, owners):
    normalize = OpenCC("t2s").convert
    buckets = defaultdict(dict)
    capitals = CAPITALS.copy()
    for row in rows:
        original = row["ADM0_A3"]
        code = owners.get(original, original)
        name = normalize(row["NAME_ZH"])
        if not name or name.endswith("省") or not all("\u3400" <= ch <= "\u9fff" or ch == "·" for ch in name):
            continue
        name = CITY_LABELS.get(name, name)
        if row["ADM0CAP"] == "1" and code == original and code not in CAPITALS:
            capitals[code] = name
        lon, lat = row["geom"]
        score = (int(row["POP_MAX"]), int(row["NATSCALE"]))
        if name not in buckets[code] or score > buckets[code][name][0]:
            buckets[code][name] = (score, round(lat, 4), round(lon, 4))
    for code, (name, lat, lon) in EXTRA.items():
        buckets[code][name] = ((0, 0), lat, lon)
    for code, names in buckets.items():
        if code not in capitals:
            continue
        capital = capitals[code]
        if capital not in names:
            raise ValueError((code, capital, list(names)))
        priorities = [capital, *ORDER.get(code, "").split()]
        priorities += sorted(names, key=lambda k: names[k][0], reverse=True)
        limit = {"CHN": 39, "USA": 24, "RUS": 18, "BRA": 16, "IND": 16, "CAN": 14,
                 "AUS": 12, "JPN": 12, "GBR": 12, "FRA": 12, "DEU": 12}.get(code, 8)
        unique = [n for n in dict.fromkeys(priorities) if n in names]
        yield code, [dict(name=n, lat=names[n][1], lon=names[n][2]) for n in unique[:limit]]


def terrain(rows):
    polygons = defaultdict(list)
    metadata = {}
    owners = {}
    for row in rows:
        key, mapped = row["ADM0_A3"], row["ADM0_A3_CN"]
        if key in {"ATA", "SAH", "KAS", "NIU", "COK"}:
            continue
        code = PARENTS.get(row["SOV_A3"], ALIASES.get(mapped, mapped))
        owners[key] = code
        if code == ALIASES.get(key, key):
            metadata[code] = dict(id=code, name=NAMES.get(code, row["NAME_ZH"]),
                                  region=REGIONS.get(row["CONTINENT"]) or REGIONS[row["REGION_UN"]])
        # ESRI shapefiles store exteriors clockwise and holes counterclockwise.
        rings = [geo.LinearRing(ring) for ring in row["geom"]]
        shells = [geo.Polygon(r) for r in rings if not r.is_ccw]
        holes = [geo.Polygon(r) for r in rings if r.is_ccw]
        parts = geo.union_all([p if p.is_valid else p.buffer(0) for p in shells])
        if holes:
            parts = parts.difference(geo.union_all(holes))
        polygons[code].append(parts)
    assert len(metadata) == 195, (len(metadata), set(polygons)-set(metadata))
    assert set(metadata) == set(polygons)
    codes = sorted(metadata)
    # Simplify the whole coverage together so adjacent countries share each vertex.
    merged = [geo.union_all(polygons[key]) for key in codes]
    simplified = geo.coverage_simplify(merged, tolerance=0.12)
    return metadata, owners, dict(zip(codes, simplified))


def outline(shape, cities):
    pieces = sorted(geo.get_parts(shape), key=lambda p: -p.area)
    keep = {i for i, p in enumerate(pieces) if i < 3 or p.area > 0.025}
    if len(keep) != len(pieces):
        # A capital can sit on a tiny island (e.g. Nassau on New Providence).
        for city in cities:
            point = geo.Point(city["lon"], city["lat"])
            keep.add(int(geo.distance(point, pieces).argmin()))
    return [sample(pieces[i].exterior.coords) for i in sorted(keep)]


def sample(coords):
    # Long straight borders should follow the globe rather than vanish under it.
    ring = []
    for (x, y), (u, v) in zip(coords, coords[1:]):
        if abs(x-u) >= 180:
            raise ValueError("Split input polygons at the antimeridian before sampling.")
        n = max(1, ceil(max(abs(u-x), abs(v-y)) / 1.1))
        for j in range(n):
            point = (round(x+(u-x)*j/n, 4), round(y+(v-y)*j/n, 4))
            if not ring or point != ring[-1]:
                ring.append(point)
    if ring[-1] != ring[0]:
        ring.append(ring[0])
    assert len(ring) >= 4
    return ring


def world_lines(countries):
    seen = set()
    for country in countries:
        for ring in country["outline"]:
            run = []
            for a, b in zip(ring, ring[1:]):
                segment = tuple(sorted((a, b)))
                # Don't draw a closing seam along the antimeridian.
                if segment in seen or abs(a[0]) == abs(b[0]) == 180:
                    if run:
                        yield run
                        run = []
                    continue
                seen.add(segment)
                if not run:
                    run.append(a)
                run.append(b)
            if run:
                yield run


def build(cache):
    cache.mkdir(parents=True, exist_ok=True)
    metadata, owners, shapes = terrain(load(COUNTRIES, cache))
    cities = dict(places(load(PLACES, cache), owners))
    assert not metadata.keys()-cities.keys(), metadata.keys()-cities.keys()
    countries = [dict(**metadata[code], cities=cities[code], outline=outline(shapes[code], cities[code]))
                 for code in sorted(metadata, key=lambda c: (c != "CHN", c))]
    lines = list(world_lines(countries))
    for country in countries:
        assert country["outline"] and country["cities"]
        for city in country["cities"]:
            assert abs(city["lat"]) <= 90 and abs(city["lon"]) <= 180
        for ring in country["outline"]:
            assert geo.Polygon(ring).is_valid
            assert all(abs(x) <= 180 and abs(y) <= 90 for x, y in ring)
            assert all(abs(a[0]-b[0]) < 180 for a, b in zip(ring, ring[1:]))
    data = json.dumps(dict(countries=countries, lines=lines), ensure_ascii=False,
                      separators=(",", ":"), allow_nan=False)
    dest = ROOT / "public" / "geo" / "world.json"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(data, encoding="utf-8")
    print(len(countries), "countries,", sum(len(c["cities"]) for c in countries), "cities,",
          len(lines), "lines,", sum(len(l) for l in lines), "points,", dest.stat().st_size, "bytes")


if __name__ == "__main__":
    build(Path(sys.argv[1] if len(sys.argv) > 1 else gettempdir()))
