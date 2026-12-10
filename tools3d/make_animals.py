"""네발 동물(말·호랑이·늑대·멧돼지·곰) .glb 만들기. 실행: python3 tools3d/make_animals.py
색은 꼭짓점 색(vertex color)으로 칠해 재료 1개 → 관절(노드)당 메시 1개라서 가볍다.
관절 노드: head, tail, legFL, legFR, legBL, legBR, kneeFL … (원점=관절). 앞=Blender -Y(glTF +Z)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
from bl_common import *
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'models')
def P(bm, rgb): paint(bm, rgb); return bm
def shift(bm, v): bmesh.ops.translate(bm, vec=v, verts=bm.verts); return bm
def quad(name, S):
    root = reset(); M = mat('vc', (1, 1, 1))
    L, rx, rz, zc = S['L'], S['rx'], S['rz'], S['zc']; top = zc - rz * 0.5
    body = empty('body', (0, 0, zc), root)
    # 몸통: 가슴이 크고 허리가 가는 통 + 배 색
    rings = [(0, -L * 0.5, zc + 0.02, rx * 0.55, rz * 0.62), (0, -L * 0.36, zc + 0.03, rx * 0.95, rz * 1.0), (0, -L * 0.1, zc, rx, rz * 0.97), (0, L * 0.18, zc, rx * 0.93, rz * 0.93), (0, L * 0.42, zc - 0.01, rx * 0.8, rz * 0.82), (0, L * 0.52, zc - 0.02, rx * 0.5, rz * 0.55)]
    parts = [P(loft_y([(a, b, c, d, e) for (a, b, c, d, e) in rings], 16), S['c'])]
    parts.append(P(ell((0, -0.02, zc - rz * 0.72), (rx * 0.78, L * 0.34, rz * 0.34), 12, 8), S['belly']))
    for f in S.get('body_extra', lambda: [])(): parts.append(f)
    # 목
    nb = Vector(S['neck_base']); hp = Vector(S['head_pivot'])
    parts.append(P(tube([(nb.x, nb.y, nb.z, S['neck_r0']), ((nb.x + hp.x) / 2, (nb.y + hp.y) / 2, (nb.z + hp.z) / 2, (S['neck_r0'] + S['neck_r1']) / 2), (hp.x, hp.y, hp.z, S['neck_r1'])], 12), S['c']))
    finish(name + '_body', join(*parts), M, body)
    head = empty('head', tuple(hp), root); hs = S.get('hs', 1.0); hparts = []
    for b in S['head']():
        for v in b.verts: v.co *= hs
        hparts.append(shift(b, tuple(hp)))
    finish(name + '_head', join(*hparts), M, head)
    tb = Vector(S['tail_base']); tail = empty('tail', tuple(tb), root)
    finish(name + '_tail', join(*[shift(b, tuple(tb)) for b in S['tail']()]), M, tail)
    # 다리
    for fb, fy_, size in (('F', -L * 0.3, S.get('legF', 1.0)), ('B', L * 0.3, S.get('legB', 1.0))):
        for sd, lr in ((1, 'L'), (-1, 'R')):
            x = rx * 0.62 * sd; t = S['leg_t'] * size; kn = top * 0.5
            leg = empty('leg' + fb + lr, (x, fy_, top), root); knee = empty('knee' + fb + lr, (x, fy_ + (0.04 if fb == 'B' else 0), kn), leg)
            finish(name + '_leg' + fb + lr, join(P(loft([(x, fy_, top + 0.02, t * 1.25, t * 1.25), (x, fy_, kn + 0.02, t * 0.95, t * 0.95)], 10, False), S['c']), P(ell((x, fy_, top + 0.01), (t * 1.3, t * 1.4, t * 1.3), 8, 6), S['c'])), M, leg)
            fx = x
            finish(name + '_knee' + fb + lr, join(P(loft([(x, fy_ + (0.04 if fb == 'B' else 0), kn + 0.02, t * 0.95, t * 0.95), (x, fy_, 0.06, t * 0.7, t * 0.72)], 10, True), S['c2']), P(ell((x, fy_ - 0.015, 0.03), (t * 0.85, t * 1.25, 0.035), 10, 6), S['paw'])), M, knee)
    export(os.path.join(OUT, name + '.glb'), vcol=True)
V = Vector
# ───────── 말 ─────────
def horse_head():
    c = (0.5, 0.28, 0.15); d = (0.12, 0.08, 0.06)
    return [P(ell((0, -0.15, -0.1), (0.085, 0.2, 0.1), 12, 8, rot=(0.45, 0, 0)), c), P(ell((0, -0.3, -0.2), (0.07, 0.11, 0.075), 10, 8, rot=(0.45, 0, 0)), (0.42, 0.24, 0.13)),
            P(ell((0, -0.33, -0.225), (0.045, 0.045, 0.012), 8, 5, rot=(0.45, 0, 0)), (0.12, 0.08, 0.08))] + \
           [P(ell((0.09 * s, -0.08, -0.05), (0.02, 0.022, 0.03), 6, 5), (0.05, 0.04, 0.04)) for s in (1, -1)] + \
           [P(cone((0.055 * s, -0.01, 0.06), 0.026, 0.004, 0.11, 6, rot=(-0.15, 0.15 * s, 0)), c) for s in (1, -1)] + \
           [P(ell((0, -0.2, -0.13), (0.012, 0.15, 0.03), 6, 5, rot=(0.45, 0, 0)), (0.95, 0.93, 0.9))]
def horse_extra():
    d = (0.12, 0.08, 0.06); out = []
    for i in range(7): t = i / 6; out.append(P(ell((0, -0.5 - 0.27 * t + 0.03, 1.4 + 0.38 * t + 0.1), (0.03, 0.06, 0.1), 6, 5), d))
    out.append(P(box((0, -0.02, 1.43), (0.4, 0.4, 0.035)), (0.6, 0.15, 0.12)))      # 안장 깔개
    out.append(P(ell((0, -0.02, 1.47), (0.18, 0.2, 0.06), 10, 6), (0.35, 0.2, 0.12)))  # 안장
    return out
def horse_tail(): d = (0.12, 0.08, 0.06); return [P(tube([(0, 0, 0, 0.05), (0, 0.1, -0.15, 0.06), (0, 0.15, -0.4, 0.05), (0, 0.15, -0.6, 0.025)], 8), d)]
quad('horse', dict(L=1.25, rx=0.27, rz=0.3, zc=1.18, c=(0.5, 0.28, 0.15), c2=(0.45, 0.25, 0.13), belly=(0.4, 0.22, 0.12), paw=(0.1, 0.09, 0.09), leg_t=0.062, hs=1.35,
     neck_base=(0, -0.5, 1.3), head_pivot=(0, -0.76, 1.72), neck_r0=0.16, neck_r1=0.1, head=horse_head, body_extra=horse_extra, tail_base=(0, 0.58, 1.22), tail=horse_tail))
# ───────── 호랑이 ─────────
def tiger_head():
    o = (0.92, 0.5, 0.14); w = (0.96, 0.93, 0.86); k = (0.08, 0.06, 0.05)
    parts = [P(ell((0, -0.1, -0.02), (0.15, 0.14, 0.13), 14, 10), o), P(ell((0, -0.23, -0.07), (0.085, 0.07, 0.06), 10, 8), w), P(ell((0, -0.29, -0.045), (0.028, 0.012, 0.02), 8, 5), (0.85, 0.5, 0.5))]
    for s in (1, -1):
        parts.append(P(ell((0.07 * s, -0.215, 0.02), (0.02, 0.01, 0.026), 6, 5), (0.9, 0.8, 0.3))); parts.append(P(ell((0.07 * s, -0.226, 0.02), (0.01, 0.006, 0.014), 6, 5), k))
        parts.append(P(ell((0.1 * s, -0.04, 0.11), (0.045, 0.03, 0.045), 8, 6), o)); parts.append(P(ell((0.1 * s, -0.062, 0.11), (0.026, 0.012, 0.028), 6, 5), w))
        for j in range(2): parts.append(P(ell((0.14 * s, -0.12 + j * 0.05, 0.03 - j * 0.01), (0.008, 0.02, 0.012), 5, 4), k))
    parts.append(P(ell((0, -0.15, 0.115), (0.04, 0.01, 0.008), 6, 4), k)); return parts
def tiger_extra():
    k = (0.08, 0.06, 0.05); out = []
    for i in range(7):
        y = -0.4 + i * 0.12; ln = 0.1 - 0.012 * abs(i - 3)
        for s in (1, -1): out.append(P(ell((0.2 * s, y, 0.72 + 0.03), (0.014, 0.022, ln), 6, 5, rot=(0, 0.25 * s, 0)), k))
        out.append(P(ell((0, y, 0.72 + 0.22), (0.07, 0.018, 0.014), 6, 4), k))
    return out
def tiger_tail():
    o = (0.92, 0.5, 0.14); k = (0.08, 0.06, 0.05); pts = [(0, 0, 0, 0.045), (0, 0.18, 0.04, 0.045), (0, 0.4, 0.14, 0.04), (0, 0.55, 0.3, 0.035)]
    return [P(tube(pts, 8), o)] + [P(ell((0, 0.2 + 0.1 * i, 0.04 + 0.04 * i * 1.2), (0.048, 0.02, 0.048), 8, 4), k) for i in range(1, 4)]
quad('tiger', dict(L=1.15, rx=0.22, rz=0.22, zc=0.72, c=(0.92, 0.5, 0.14), c2=(0.9, 0.5, 0.15), belly=(0.96, 0.92, 0.84), paw=(0.95, 0.88, 0.75), leg_t=0.055,
     neck_base=(0, -0.45, 0.78), head_pivot=(0, -0.7, 0.88), neck_r0=0.15, neck_r1=0.13, head=tiger_head, body_extra=tiger_extra, tail_base=(0, 0.55, 0.78), tail=tiger_tail))
# ───────── 늑대 ─────────
def wolf_head():
    g = (0.5, 0.5, 0.52); l = (0.78, 0.78, 0.76); k = (0.06, 0.05, 0.05)
    parts = [P(ell((0, -0.08, -0.02), (0.085, 0.1, 0.085), 12, 8), g), P(ell((0, -0.2, -0.045), (0.05, 0.11, 0.045), 10, 8), l), P(ell((0, -0.305, -0.04), (0.022, 0.014, 0.02), 6, 5), k)]
    for s in (1, -1):
        parts.append(P(cone((0.055 * s, -0.01, 0.085), 0.03, 0.002, 0.13, 6, rot=(-0.1, 0.18 * s, 0)), g)); parts.append(P(ell((0.045 * s, -0.15, 0.0), (0.012, 0.01, 0.018), 6, 5), (0.9, 0.75, 0.3)))
    return parts
def wolf_tail(): g = (0.45, 0.45, 0.47); return [P(ell((0, 0.12, -0.08), (0.06, 0.18, 0.06), 8, 6, rot=(0.7, 0, 0)), g), P(ell((0, 0.24, -0.2), (0.05, 0.12, 0.05), 8, 6, rot=(0.7, 0, 0)), (0.3, 0.3, 0.32))]
def wolf_extra(): return [P(ell((0, -0.15 + 0.12 * i, 0.68 + 0.185), (0.05, 0.09, 0.025), 6, 4), (0.4, 0.4, 0.42)) for i in range(5)]
quad('wolf', dict(L=0.95, rx=0.14, rz=0.17, zc=0.66, c=(0.5, 0.5, 0.52), c2=(0.42, 0.42, 0.44), belly=(0.8, 0.8, 0.78), paw=(0.22, 0.2, 0.2), leg_t=0.04, hs=1.15,
     neck_base=(0, -0.38, 0.72), head_pivot=(0, -0.56, 0.78), neck_r0=0.1, neck_r1=0.08, head=wolf_head, body_extra=wolf_extra, tail_base=(0, 0.48, 0.72), tail=wolf_tail))
# ───────── 멧돼지 ─────────
def boar_head():
    d = (0.28, 0.19, 0.13); l = (0.42, 0.3, 0.22); k = (0.06, 0.05, 0.05); w = (0.95, 0.92, 0.82)
    parts = [P(ell((0, -0.1, -0.05), (0.13, 0.16, 0.12), 12, 8), d), P(ell((0, -0.26, -0.09), (0.075, 0.11, 0.065), 10, 8), l), P(ell((0, -0.355, -0.085), (0.055, 0.02, 0.045), 8, 6), (0.55, 0.38, 0.35))]
    for s in (1, -1):
        parts.append(P(cone((0.06 * s, -0.31, -0.095), 0.014, 0.002, 0.11, 6, rot=(0.9, 0, 0.4 * s)), w)); parts.append(P(ell((0.075 * s, -0.17, 0.0), (0.014, 0.012, 0.016), 6, 5), k))
        parts.append(P(cone((0.09 * s, -0.04, 0.08), 0.04, 0.004, 0.09, 6, rot=(-0.2, 0.3 * s, 0)), d))
    return parts
def boar_extra(): return [P(ell((0, -0.4 + 0.1 * i, 0.58 + 0.25), (0.035, 0.07, 0.07 - 0.006 * i), 6, 5), (0.15, 0.1, 0.07)) for i in range(9)]
def boar_tail(): return [P(tube([(0, 0, 0, 0.018), (0, 0.06, 0.05, 0.014), (0, 0.04, 0.12, 0.01)], 6), (0.2, 0.14, 0.1))]
quad('boar', dict(L=1.0, rx=0.25, rz=0.25, zc=0.56, c=(0.28, 0.19, 0.13), c2=(0.25, 0.17, 0.12), belly=(0.4, 0.3, 0.22), paw=(0.1, 0.08, 0.07), leg_t=0.05,
     neck_base=(0, -0.38, 0.62), head_pivot=(0, -0.58, 0.6), neck_r0=0.2, neck_r1=0.15, head=boar_head, body_extra=boar_extra, tail_base=(0, 0.5, 0.62), tail=boar_tail))
# ───────── 곰 ─────────
def bear_head():
    d = (0.25, 0.17, 0.12); t = (0.6, 0.45, 0.3); k = (0.05, 0.04, 0.04)
    parts = [P(ell((0, -0.1, -0.02), (0.15, 0.15, 0.14), 14, 10), d), P(ell((0, -0.24, -0.05), (0.075, 0.075, 0.06), 10, 8), t), P(ell((0, -0.31, -0.03), (0.032, 0.014, 0.024), 8, 5), k)]
    for s in (1, -1):
        parts.append(P(ell((0.1 * s, -0.03, 0.13), (0.05, 0.035, 0.05), 8, 6), d)); parts.append(P(ell((0.075 * s, -0.215, 0.02), (0.014, 0.01, 0.016), 6, 5), k))
    return parts
def bear_extra(): return [P(ell((0, -0.32, 0.88 + 0.35), (0.22, 0.25, 0.14), 10, 8), (0.25, 0.17, 0.12))]
def bear_tail(): return [P(ell((0, 0.04, 0), (0.05, 0.05, 0.05), 6, 5), (0.25, 0.17, 0.12))]
quad('bear', dict(L=1.3, rx=0.37, rz=0.4, zc=0.86, c=(0.25, 0.17, 0.12), c2=(0.22, 0.15, 0.11), belly=(0.3, 0.2, 0.14), paw=(0.12, 0.09, 0.08), leg_t=0.085, legF=1.1,
     neck_base=(0, -0.55, 0.98), head_pivot=(0, -0.82, 0.98), neck_r0=0.26, neck_r1=0.2, head=bear_head, body_extra=bear_extra, tail_base=(0, 0.66, 0.9), tail=bear_tail))
