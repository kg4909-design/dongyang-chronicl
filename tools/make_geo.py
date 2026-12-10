#!/usr/bin/env python3
"""실제 지도 데이터(Natural Earth 10m, 퍼블릭 도메인)를 게임용 작은 파일(src/geo.js)로 줄여요.
사용: tools/geo 폴더에 ne_10m_land / ne_10m_lakes / ne_10m_rivers_lake_centerlines .geojson 을 받아 놓고 실행.
  받는 곳: https://github.com/nvkelso/natural-earth-vector (geojson 폴더)
범위(경도 105~146, 위도 27~50)와 단순화 값을 바꾸면 지도의 크기·세밀함이 바뀌어요."""
import json, sys, os
from shapely.geometry import shape, box, Polygon, MultiPolygon, LineString
LON0, LON1, LAT0, LAT1 = 105.0, 146.0, 27.0, 50.0
BB = box(LON0, LAT0, LON1, LAT1)
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/geo'
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'geo.js')
TOL = 0.006
def q(v): return int(round(v * 100))
def enc_ring(coords):
    pts = [(q(x), q(y)) for x, y in coords]
    out = []; px = py = 0
    for i, (x, y) in enumerate(pts):
        if i == 0: out += [x, y]
        else: out += [x - px, y - py]
        px, py = x, y
    return out
def polys(g):
    if g.is_empty: return []
    if isinstance(g, Polygon): return [g]
    if isinstance(g, MultiPolygon): return list(g.geoms)
    return [p for s in getattr(g, 'geoms', []) for p in polys(s)]
def area_poly(feats, min_area):
    res = []
    for f in feats:
        g = shape(f['geometry'])
        if not g.intersects(BB): continue
        g = g.intersection(BB).simplify(TOL, preserve_topology=True)
        for p in polys(g):
            if p.area < min_area: continue
            res.append([enc_ring(p.exterior.coords)] + [enc_ring(h.coords) for h in p.interiors if Polygon(h).area > min_area])
    return res
land = area_poly(json.load(open(f'{SRC}/ne_10m_land.geojson'))['features'], 0.0006)
lakes = area_poly(json.load(open(f'{SRC}/ne_10m_lakes.geojson'))['features'], 0.25)
rivers = []
for f in json.load(open(f'{SRC}/ne_10m_rivers_lake_centerlines.geojson'))['features']:
    sr = f['properties']['scalerank']
    if sr is None or sr > 8: continue
    g = shape(f['geometry'])
    if not g.intersects(BB): continue
    g = g.intersection(BB)
    for ln in (g.geoms if hasattr(g, 'geoms') else [g]):
        if not isinstance(ln, LineString) or ln.length < 0.4: continue
        ln = ln.simplify(TOL * 2)
        rivers.append({'w': 1 if sr <= 3 else 0, 'p': enc_ring(ln.coords)})
# 한반도 대동강(자료에 없어서 직접 점을 찍어요: 평양 → 서해 하구. 위치는 대략이에요)
rivers.append({'w': 0, 'p': enc_ring([(126.1, 39.55), (125.75, 39.02), (125.45, 38.78), (125.25, 38.62)])})
js = 'const GEO = ' + json.dumps({'box': [LON0, LON1, LAT0, LAT1], 'land': land, 'lakes': lakes, 'rivers': rivers}, separators=(',', ':')) + ';\n'
open(OUT, 'w').write('/* 자동 생성: tools/make_geo.py · 자료: Natural Earth 10m (퍼블릭 도메인). 좌표는 1/100도, 첫 점 뒤는 앞 점과의 차이 */\n' + js)
print('land polys', len(land), 'lakes', len(lakes), 'rivers', len(rivers), 'bytes', len(js))
