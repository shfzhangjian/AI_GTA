"""Prepare the bundled atlas from the public datasets listed in README.md."""
import csv
import json
import sys
from collections import Counter
from pathlib import Path

from PIL import Image, ImageOps
import searoute

source = Path(sys.argv[1])
output = Path(__file__).resolve().parents[1] / 'assets'


def save(name, obj):
    (output / name).write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':')), 'utf-8')


def features(name):
    return json.loads((source / (name + '.geojson')).read_text())['features']


def compact_line(points, spacing):
    result = []
    for x, y in points:
        if not result or abs(x - result[-1][0]) + abs(y - result[-1][1]) >= spacing:
            result.append([round(x, 3), round(y, 3)])
    last = [round(v, 3) for v in points[-1]]
    if last != result[-1]:
        result.append(last)
    return result


countries = []
for feature in features('ne_50m_admin_0_countries'):
    p, g = feature['properties'], feature['geometry']
    raw = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    outline = [[line for ring in poly if len(line := compact_line(ring, .12)) > 3] for poly in raw]
    outline = [poly for poly in outline if poly]
    countries.append([p['ADM0_A3'], p['NAME_ZH'] or p['NAME'], p['NAME_EN'] or p['NAME'],
                      p['LABEL_Y'], p['LABEL_X'], p['CONTINENT'], outline])
save('countries.json', countries)

cities = []
for feature in features('ne_50m_populated_places'):
    p = feature['properties']
    lon, lat = feature['geometry']['coordinates']
    cities.append([p['NE_ID'], p['NAME_ZH'] or p['NAME'], p['NAME_EN'] or p['NAME'],
                   round(lat, 4), round(lon, 4), p['ADM0_A3'], p['SCALERANK']])
save('cities.json', sorted(cities, key=lambda city: city[-1]))

roads = []
for feature in features('ne_10m_roads'):
    p, g = feature['properties'], feature['geometry']
    if p['type'] not in ('Major Highway', 'Beltway') and p['scalerank'] > 5:
        continue
    lines = g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
    roads.extend(line for points in lines if len(line := compact_line(points, .095)) > 1)
save('roads.json', roads)

with (source / 'routes.dat').open() as stream:
    links = Counter((p[2], p[4]) for p in csv.reader(stream) if p[7] == '0')
with (source / 'airports.dat').open() as stream:
    airport_rows = {p[4]: p for p in csv.reader(stream) if len(p[4]) == 3 and p[12] == 'airport'}
with (source / 'ourairports.csv').open() as stream:
    scheduled = {p['iata_code']: p for p in csv.DictReader(stream)
                 if p['scheduled_service'] == 'yes' and p['iata_code']}
with (source / 'runways.csv').open() as stream:
    runways = {}
    for runway in csv.DictReader(stream):
        if runway['closed'] == '1' or not runway['le_heading_degT']:
            continue
        ident = runway['airport_ident']
        if int(runway['length_ft'] or 0) > int(runways.get(ident, {}).get('length_ft') or 0):
            runways[ident] = runway
airport_ids = sorted({code for pair in links for code in pair if code in airport_rows and code in scheduled})
index = {code: i for i, code in enumerate(airport_ids)}
airports = []
for code in airport_ids:
    row, current = airport_rows[code], scheduled[code]
    runway = runways.get(current['ident'], {})
    airports.append([code, row[5], current['name'], current['municipality'] or row[2], current['iso_country'],
                     round(float(current['latitude_deg']), 5), round(float(current['longitude_deg']), 5),
                     float(runway['le_heading_degT']) if runway else None])
save('aviation.json', {
    'airports': airports,
    'links': [[index[a], index[b], count] for (a, b), count in links.most_common() if a in index and b in index and a != b],
})

# Endpoints are navigable port approaches. SeaRoute follows the public network.
ports = [
    ['SHA', '上海港', 'Shanghai', 121.89, 30.63], ['SIN', '新加坡港', 'Singapore', 103.80, 1.23],
    ['YOK', '横滨港', 'Yokohama', 139.69, 35.39], ['BUS', '釜山港', 'Busan', 129.08, 35.05],
    ['HKG', '香港港', 'Hong Kong', 114.12, 22.23], ['LAX', '洛杉矶港', 'Los Angeles', -118.25, 33.70],
    ['VAN', '温哥华港', 'Vancouver', -123.27, 49.31], ['RTM', '鹿特丹港', 'Rotterdam', 3.98, 51.99],
    ['NYC', '纽约港', 'New York', -74.02, 40.54], ['CAN', '科隆港', 'Colón', -79.92, 9.37],
    ['BAL', '巴尔博亚港', 'Balboa', -79.55, 8.89], ['SAI', '塞得港', 'Port Said', 32.33, 31.29],
    ['SUE', '苏伊士港', 'Suez', 32.53, 29.91], ['JEA', '杰贝阿里港', 'Jebel Ali', 55.02, 25.02],
    ['CPT', '开普敦港', 'Cape Town', 18.42, -33.86], ['SYD', '悉尼港', 'Sydney', 151.28, -33.83],
    ['MEL', '墨尔本港', 'Melbourne', 144.90, -37.95], ['SAN', '桑托斯港', 'Santos', -46.32, -24.00],
    ['LIV', '利物浦港', 'Liverpool', -3.07, 53.48], ['MUM', '孟买港', 'Mumbai', 72.81, 18.88],
    ['CMB', '科伦坡港', 'Colombo', 79.80, 6.96], ['DUR', '德班港', 'Durban', 31.09, -29.89],
    ['HAM', '汉堡港', 'Hamburg', 9.89, 53.54], ['TAO', '青岛港', 'Qingdao', 120.37, 35.98],
    ['NGB', '宁波舟山港', 'Ningbo–Zhoushan', 122.20, 29.93], ['PRI', '比雷埃夫斯港', 'Piraeus', 23.60, 37.91],
]
pairs = """SHA-SIN SHA-YOK SHA-BUS SHA-LAX SHA-TAO SIN-RTM SIN-MUM SIN-MEL SIN-CMB HKG-SIN HKG-YOK
YOK-VAN BUS-LAX NGB-CMB LAX-BAL VAN-LAX CAN-NYC NYC-RTM LIV-NYC CPT-RTM CPT-DUR CPT-SAN
CPT-SIN SYD-SIN JEA-MUM JEA-SUE SAI-PRI SAI-RTM HAM-RTM SUE-CMB MEL-SYD""".split()
lookup = {p[0]: p for p in ports}
routes = []
for pair in pairs:
    a, b = pair.split('-')
    route = searoute.searoute(lookup[a][3:], lookup[b][3:], append_orig_dest=True)
    routes.append([a, b, round(route['properties']['length']), compact_line(route['geometry']['coordinates'], .045)])
save('marine.json', {'ports': ports, 'routes': routes})

civil_weather = ('NOAA ', 'METOP-', 'METEOSAT-', 'GOES ', 'HIMAWARI-', 'FENGYUN', 'FY-', 'JPSS-', 'SUOMI', 'GCOM-', 'MTSAT-')
civil_stations = ('ISS (ZARYA)', 'CSS (TIANHE)')
civil_geo = ('GOES ', 'HIMAWARI-', 'METEOSAT-', 'EUTELSAT ', 'INTELSAT ', 'ASTRA ', 'SES-', 'GALAXY ')
sats = {}
for filename, prefixes in [('stations', civil_stations), ('weather', civil_weather), ('geo', civil_geo)]:
    with (source / (filename + '.csv')).open() as stream:
        for row in csv.DictReader(stream):
            if any(row['OBJECT_NAME'].startswith(prefix) for prefix in prefixes):
                sats[row['NORAD_CAT_ID']] = row
save('satellites.json', list(sats.values()))

for filename, name, size, quality in [
    ('earth.jpg', 'earth', (4096, 2048), 86), ('night.jpg', 'lights', (3072, 1536), 79),
    ('moon.tif', 'moon', (2048, 1024), 80), ('shanghai-thumb.jpg', 'shanghai', (740, 440), 88),
]:
    image = Image.open(source / filename).convert('RGB')
    image = ImageOps.fit(image, size, method=Image.Resampling.LANCZOS, centering=(.5, .52))
    image.save(output / (name + '.webp'), quality=quality, method=6)
cloud = Image.open(source / 'cloud.png').getchannel('A')
cloud.resize((2048, 1024), Image.Resampling.LANCZOS).save(output / 'clouds.webp', quality=83, method=6)
print(f'{len(countries)} regions, {len(cities)} cities, {len(roads)} roads, {len(airports)} civil airports, '
      f'{len(routes)} shipping routes and {len(sats)} satellite records.')
