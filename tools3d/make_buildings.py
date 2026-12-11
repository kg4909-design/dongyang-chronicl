"""건물·나무 .glb: 기와집, 초가집, 누각 성문, 궁궐 본채, 소나무, 활엽수. 실행: python3 tools3d/make_buildings.py
정적 모델: 꼭짓점 색 + 메시 1개(= 게임에서 인스턴싱 1호출). 바닥=z0, 정면=Blender -Y(glTF +Z)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
from bl_common import *
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'models')
def P(bm, rgb): paint(bm, rgb); return bm
def smooth(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)
def roof(w, d, z0, h, over, color, rim=None, nx=22, ny=16, lift=0.16, hip=1.7, thick=0.1):
    """팔작·맞배 사이 지붕: 가운데 높고 처마 끝이 살짝 들린 곡면. w,d=건물 폭·깊이."""
    Wx, Wy = w / 2 + over, d / 2 + over; bm = bmesh.new(); vs = []
    for j in range(ny + 1):
        row = []
        for i in range(nx + 1):
            u = -1 + 2 * i / nx; v = -1 + 2 * j / ny
            g1 = 1 - abs(u); g2 = (1 - abs(v)) * hip; f = max(0.0, min(g1, g2, 1.0))
            z = z0 + h * (f ** 0.75) + lift * (max(abs(u), abs(v)) ** 5) - (0 if f > 0 else 0)
            row.append(bm.verts.new((u * Wx, v * Wy, z)))
        vs.append(row)
    for j in range(ny):
        for i in range(nx): bm.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
    under = bmesh.ops.duplicate(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:])
    uv = [g for g in under['geom'] if isinstance(g, bmesh.types.BMVert)]; uf = [g for g in under['geom'] if isinstance(g, bmesh.types.BMFace)]
    for v in uv: v.co.z -= thick
    bmesh.ops.reverse_faces(bm, faces=uf)
    return P(bm, color)
def ridge(w, z0, h, color, y=0.0): return P(box((0, y, z0 + h + 0.03), (w * 0.62, 0.14, 0.12)), color)
def cyl(c, r, h, seg=8): return cone((c[0], c[1], c[2] + h / 2), r, r, h, seg)

def fence(parts, w, d, color=(0.5, 0.36, 0.2)):   # 마당 낮은 나무 울타리(양옆·뒤)
    xs = w / 2 + 0.95; n = max(3, int(d / 0.7))
    for sx in (-1, 1):
        for i in range(n + 1):
            y = -d / 2 + 0.2 + (d - 0.1) * i / n; parts.append(P(cyl((sx * xs, y, 0), 0.05, 0.62), color))
        parts.append(P(box((sx * xs, 0.05, 0.46), (0.05, d + 0.1, 0.07)), color)); parts.append(P(box((sx * xs, 0.05, 0.24), (0.05, d + 0.1, 0.07)), color))
    parts.append(P(box((0, d / 2 + 0.95, 0.46), (2 * xs, 0.05, 0.07)), color)); parts.append(P(box((0, d / 2 + 0.95, 0.24), (2 * xs, 0.05, 0.07)), color))
    for i in range(int(2 * xs / 0.7) + 1): parts.append(P(cyl((-xs + i * 0.7, d / 2 + 0.95, 0), 0.05, 0.62), color))
def giwa(name, w=4.6, d=3.2, wallh=1.5, big=False, pillar=(0.42, 0.27, 0.16), roofc=(0.2, 0.23, 0.28)):
    parts = []; base = 0.32 if not big else 0.55
    parts.append(P(box((0, 0, base / 2), (w + 0.5, d + 0.5, base)), (0.62, 0.6, 0.57)))                       # 돌 기단
    if big: parts.append(P(box((0, -d / 2 - 0.55, 0.14), (1.8, 0.9, 0.28)), (0.66, 0.64, 0.6)))             # 계단
    zb = base; n = 5
    for i in range(n + 1):
        x = -w / 2 + w * i / n
        for y in (-d / 2, d / 2): parts.append(P(cyl((x, y, zb), 0.1, wallh), pillar))
    parts.append(P(box((0, d / 2 - 0.05, zb + wallh / 2), (w, 0.1, wallh)), (0.95, 0.92, 0.84)))                # 뒷벽(회벽)
    for s in (1, -1): parts.append(P(box((s * (w / 2 - 0.05), 0, zb + wallh / 2), (0.1, d, wallh)), (0.95, 0.92, 0.84)))
    for i in range(n):                                                                                            # 앞 살문(창호지+문살)
        x0 = -w / 2 + w * (i + 0.5) / n
        parts.append(P(box((x0, -d / 2 + 0.02, zb + wallh * 0.5), (w / n - 0.14, 0.05, wallh * 0.82)), (0.96, 0.93, 0.8)))
        for k in range(3): parts.append(P(box((x0 + (k - 1) * (w / n) * 0.3, -d / 2 - 0.01, zb + wallh * 0.5), (0.025, 0.03, wallh * 0.82)), pillar))
        parts.append(P(box((x0, -d / 2 - 0.01, zb + wallh * 0.5), (w / n - 0.12, 0.03, 0.03)), pillar))
    parts.append(P(box((0, -d / 2, zb + wallh + 0.03), (w + 0.1, 0.16, 0.12)), pillar))                         # 처마 도리
    parts.append(P(box((0, -d / 2 - 0.42, zb + 0.07), (w * 0.55, 0.7, 0.14)), (0.62, 0.6, 0.56)))                  # 앞 디딤돌(문 앞 표시)
    parts.append(P(box((0, -d / 2 - 0.8, zb + 0.03), (w * 0.3, 0.5, 0.07)), (0.58, 0.56, 0.52)))
    for sx in (-1, 1):                                                                                            # 처마 끝 붉은 등
        parts.append(P(cyl((sx * (w / 2 - 0.25), -d / 2 - 0.1, zb + wallh - 0.55), 0.012, 0.35), (0.25, 0.2, 0.15)))
        parts.append(P(ell((sx * (w / 2 - 0.25), -d / 2 - 0.1, zb + wallh - 0.72), (0.12, 0.12, 0.16), 6, 4), (1.0, 0.5, 0.18)))
    h = 1.2 if not big else 1.6; z0 = zb + wallh + 0.04
    parts.append(roof(w, d, z0, h, 0.75 if not big else 0.95, roofc))
    parts.append(ridge(w, z0, h, (0.12, 0.14, 0.17)))
    if big:                                                                                                       # 2층 느낌: 붉은 기둥·단청띠, 작은 위층 지붕
        parts.append(P(box((0, -d / 2, zb + wallh * 0.92), (w + 0.04, 0.12, 0.14)), (0.7, 0.2, 0.15)))
        parts.append(P(box((0, 0, z0 + h + 0.1), (w * 0.4, d * 0.5, 0.5)), (0.9, 0.86, 0.75)))
        parts.append(roof(w * 0.4, d * 0.5, z0 + h + 0.35, 0.8, 0.5, roofc)); parts.append(ridge(w * 0.4, z0 + h + 0.35, 0.8, (0.12, 0.14, 0.17)))
    if not big: fence(parts, w, d)
    finish(name, join(*parts), mat('vc', (1, 1, 1)), ROOT)
def choga(name, w=3.2, d=2.6):
    parts = []; zb = 0.12
    parts.append(P(box((0, 0, zb + 0.55), (w, d, 1.1)), (0.78, 0.66, 0.5)))                                       # 흙벽
    parts.append(P(box((0, 0, 0.06), (w + 0.2, d + 0.2, 0.12)), (0.55, 0.5, 0.44)))
    parts.append(P(box((-0.5, -d / 2 - 0.01, zb + 0.5), (0.7, 0.04, 0.9)), (0.5, 0.36, 0.22)))                    # 문
    parts.append(P(box((0.85, -d / 2 - 0.01, zb + 0.65), (0.5, 0.04, 0.4)), (0.96, 0.93, 0.8)))                   # 창
    parts.append(roof(w, d, zb + 1.1, 1.25, 0.5, (0.78, 0.64, 0.32), hip=1.4, lift=0.0, thick=0.16))               # 짚 지붕
    for i in range(5): parts.append(P(ell((-w / 2 + w * i / 4, 0, zb + 2.42 - 0.12), (0.12, d * 0.62, 0.1), 6, 5), (0.7, 0.55, 0.26)))
    fence(parts, w, d)
    finish(name, join(*parts), mat('vc', (1, 1, 1)), ROOT)
def gate(name, w=6.0, d=2.8):
    parts = [P(box((0, 0, 1.1), (w, d, 2.2)), (0.6, 0.58, 0.55))]
    parts.append(P(box((0, -d / 2 - 0.01, 0.9), (1.9, 0.06, 1.8)), (0.12, 0.1, 0.1)))                              # 홍예문 어둠
    parts.append(P(ell((0, -d / 2 - 0.01, 1.8), (0.95, 0.04, 0.55), 12, 8), (0.12, 0.1, 0.1)))
    for i in range(9): parts.append(P(box((-w / 2 + w * (i + 0.5) / 9, -d / 2 - 0.01, 2.2 + 0.12), (w / 9 - 0.12, 0.1, 0.22)), (0.55, 0.53, 0.5)))   # 성가퀴
    zb = 2.2; n = 4
    for i in range(n + 1):
        x = -w * 0.34 + w * 0.68 * i / n
        for y in (-d * 0.3, d * 0.3): parts.append(P(cyl((x, y, zb), 0.1, 1.3), (0.62, 0.17, 0.12)))
    parts.append(P(box((0, d * 0.3, zb + 0.65), (w * 0.68, 0.08, 1.3)), (0.92, 0.88, 0.78)))
    parts.append(roof(w * 0.68, d * 0.6, zb + 1.3, 1.2, 0.9, (0.2, 0.23, 0.28), hip=1.6)); parts.append(ridge(w * 0.68, zb + 1.3, 1.2, (0.12, 0.14, 0.17)))
    finish(name, join(*parts), mat('vc', (1, 1, 1)), ROOT)
def pine(name, big=1.0):
    br = (0.36, 0.22, 0.14); parts = [P(tube([(0, 0, 0, 0.2), (0.08, 0.04, 1.2, 0.15), (-0.12, 0.0, 2.4, 0.11), (0.1, -0.05, 3.4, 0.07)], 6), br)]
    fol = [(0.7, -0.2, 2.3, 1.2), (-0.5, 0.35, 2.9, 1.05), (0.3, 0.15, 3.6, 0.95), (-0.1, -0.1, 4.3, 0.7), (0.0, 0.0, 4.9, 0.42)]
    for (x, y, z, r) in fol:
        parts.append(P(ell((x, y, z), (r * 1.15, r * 1.05, r * 0.78), 8, 5), (0.25, 0.5, 0.27)))
        parts.append(P(ell((x + 0.05, y, z + r * 0.3), (r * 0.8, r * 0.72, r * 0.45), 8, 4), (0.4, 0.66, 0.32)))   # 윗면 햇빛 받는 밝은 층
    parts.append(P(tube([(0.5, 0, 1.6, 0.06), (1.0, 0.1, 2.1, 0.04)], 6), br))
    finish(name, join(*parts), mat('vc', (1, 1, 1)), ROOT)
def oak(name, tint=None):
    br = (0.4, 0.27, 0.16); parts = [P(tube([(0, 0, 0, 0.22), (0.05, 0, 1.2, 0.17), (0, 0.05, 2.0, 0.14)], 7), br), P(tube([(0, 0, 1.6, 0.08), (0.7, 0.1, 2.4, 0.05)], 6), br), P(tube([(0, 0, 1.7, 0.08), (-0.6, -0.1, 2.5, 0.05)], 6), br)]
    for (x, y, z, r, c) in [(0, 0, 3.0, 1.3, (0.3, 0.55, 0.22)), (0.9, 0.1, 2.7, 0.95, (0.35, 0.6, 0.25)), (-0.85, -0.15, 2.8, 0.9, (0.28, 0.5, 0.2)), (0.1, 0.5, 3.6, 0.85, (0.4, 0.64, 0.28)), (-0.1, -0.5, 3.4, 0.8, (0.33, 0.58, 0.24))]:
        if tint: c = tuple(min(1, a * 0.45 + b) for a, b in zip(c, tint))
        parts.append(P(ell((x, y, z), (r, r * 0.97, r * 0.9), 10, 6), c))
        if tint: parts.append(P(ell((x + 0.1, y, z + r * 0.45), (r * 0.7, r * 0.65, r * 0.4), 7, 4), tuple(min(1, a + 0.1) for a in c)))   # 윗면 밝은 잎
    finish(name, join(*parts), mat('vc', (1, 1, 1)), ROOT)
def rock(name):
    g = (0.5, 0.49, 0.47); parts = [P(ell((0, 0, 0.25), (0.6, 0.5, 0.38), 7, 5, rot=(0.1, 0.1, 0.5)), g), P(ell((0.45, 0.2, 0.15), (0.36, 0.3, 0.24), 6, 4), (0.56, 0.54, 0.5)), P(ell((-0.35, -0.25, 0.12), (0.28, 0.25, 0.18), 6, 4), (0.44, 0.43, 0.42)), P(ell((0, 0, 0.5), (0.4, 0.34, 0.14), 6, 4), (0.36, 0.52, 0.26))]
    finish(name, join(*parts), mat('vc', (1, 1, 1)), ROOT)
def flowers(name):
    parts = []
    for i, (x, y, c) in enumerate([(0, 0, (1, 0.95, 0.9)), (0.14, 0.08, (1, 0.85, 0.3)), (-0.12, 0.1, (1, 0.6, 0.7)), (0.05, -0.14, (0.75, 0.7, 1)), (-0.1, -0.08, (1, 0.95, 0.9))]):
        h = 0.2 + 0.05 * (i % 3); parts.append(P(tube([(x, y, 0, 0.012), (x, y, h, 0.01)], 4), (0.3, 0.55, 0.22))); parts.append(P(ell((x, y, h + 0.02), (0.045, 0.045, 0.03), 6, 4), c)); parts.append(P(ell((x, y, h + 0.035), (0.016, 0.016, 0.012), 4, 3), (1, 0.8, 0.2)))
    finish(name, join(*parts), mat('vc', (1, 1, 1)), ROOT)
for nm, fn in (('giwa', lambda: giwa('giwa')), ('main', lambda: giwa('main', w=6.6, d=4.4, wallh=1.9, big=True, pillar=(0.62, 0.17, 0.12), roofc=(0.17, 0.22, 0.25))), ('choga', lambda: choga('choga')), ('sakura', lambda: oak('sakura', (0.78, 0.2, 0.38))), ('maple', lambda: oak('maple', (0.72, 0.28, -0.05))), ('rock', lambda: rock('rock')), ('flowers', lambda: flowers('flowers')), ('gate', lambda: gate('gate')), ('pine', lambda: pine('pine')), ('oak', lambda: oak('oak'))):
    ROOT = reset(); fn(); export(os.path.join(OUT, nm + '.glb'), vcol=True)
