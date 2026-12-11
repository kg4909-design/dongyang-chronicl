"""귀염 2등신 주인공(흰 한복) .glb. 실행: python3 tools3d/make_hero.py
앞=Blender -Y(glTF +Z), 키 약 1.3(상투 포함 1.45). 관절 이름·옷 슬롯 규칙은 사람 비율 버전과 같다.
관절: hips > (spine > head, armL/R > elbowL/R), (legL/R > kneeL/R > ankleL/R)
옷 메시 이름: `<슬롯>_<아이디>__<부위>` (슬롯 top/bottom/shoes/hair). skin__*, face__* 는 항상 보임."""
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
from bl_common import *
out = sys.argv[-1] if sys.argv[-1].endswith('.glb') else os.path.join(os.path.dirname(__file__), '..', 'public', 'models', 'hero.glb')
root = reset()
M = {'skin': mat('skin', (0.99, 0.82, 0.68)), 'white': mat('hanbok_white', (0.98, 0.96, 0.92)), 'hair': mat('hair', (0.12, 0.1, 0.15)), 'eye': mat('eye', (0.09, 0.06, 0.1)), 'band': mat('band', (0.2, 0.22, 0.4)),
     'cheek': mat('cheek', (1.0, 0.6, 0.58)), 'sash': mat('sash', (0.9, 0.86, 0.78)), 'hl': mat('hl', (1, 1, 1)), 'mouth': mat('mouth', (0.7, 0.28, 0.3))}
HZ = 0.66                                   # 머리 관절(목) 높이
_fin = finish
def finish(name, bm, material, parent, *a, **k):
    if parent.name == 'head': bmesh.ops.translate(bm, vec=(0, 0, HZ), verts=bm.verts)   # 머리 부품은 머리 관절 기준(로컬)으로 적었으니 월드로 옮긴다
    return _fin(name, bm, material, parent, *a, **k)
hips = empty('hips', (0, 0, 0.34), root); spine = empty('spine', (0, 0, 0.38), hips); head = empty('head', (0, 0, HZ), spine)
J = {}
for s, n in ((1, 'L'), (-1, 'R')):
    J['leg' + n] = empty('leg' + n, (0.085 * s, 0, 0.34), hips); J['knee' + n] = empty('knee' + n, (0.085 * s, 0.004, 0.19), J['leg' + n]); J['ankle' + n] = empty('ankle' + n, (0.085 * s, 0, 0.05), J['knee' + n])
    J['arm' + n] = empty('arm' + n, (0.2 * s, 0, 0.6), spine); J['elbow' + n] = empty('elbow' + n, (0.215 * s, 0, 0.46), J['arm' + n])
sg = lambda s: 'L' if s > 0 else 'R'
# ── 몸(피부) ──
finish('skin__torso', loft([(0, 0, 0.7, 0.05, 0.05), (0, 0, 0.62, 0.15, 0.115), (0, 0, 0.48, 0.17, 0.13), (0, 0, 0.36, 0.17, 0.13)], 16), M['skin'], spine)
finish('skin__pelvis', loft([(0, 0, 0.36, 0.17, 0.13), (0, 0, 0.26, 0.16, 0.12)], 16), M['skin'], hips)
# ── 머리·얼굴 ──
HC = (0, 0, 0.3); HR = (0.33, 0.31, 0.3)
def fy(x, z, out=0.0):
    k = 1 - (x / HR[0]) ** 2 - ((z - HC[2]) / HR[2]) ** 2
    return -HR[1] * math.sqrt(max(k, 0.02)) - out
finish('skin__head', join(ell(HC, HR, 24, 18), ell((0, -0.03, 0.17), (0.27, 0.27, 0.19), 18, 12)), M['skin'], head)   # 둥근 머리 + 통통한 볼
for s in (1, -1):
    n = sg(s); ex, ez = 0.125 * s, 0.255
    finish('face__eye' + n, ell((ex, fy(ex, ez, 0.0), ez), (0.052, 0.02, 0.072), 14, 10), M['eye'], head)
    finish('face__hl' + n, ell((ex - 0.016 * s, fy(ex, ez + 0.03, 0.01), ez + 0.03), (0.02, 0.008, 0.025), 8, 6), M['hl'], head)
    finish('face__hl2' + n, ell((ex + 0.017 * s, fy(ex, ez - 0.03, 0.008), ez - 0.03), (0.01, 0.006, 0.012), 6, 5), M['hl'], head)
    finish('face__cheek' + n, ell((0.2 * s, fy(0.2 * s, 0.17, 0.0), 0.17), (0.05, 0.012, 0.03), 10, 6), M['cheek'], head)
    finish('face__brow' + n, ell((0.125 * s, fy(0.125 * s, 0.36, 0.002), 0.36), (0.05, 0.01, 0.011), 8, 6, rot=(0, 0.2 * s, 0)), M['hair'], head)
    finish('skin__ear' + n, ell((0.325 * s, 0.0, 0.26), (0.03, 0.045, 0.06), 8, 6), M['skin'], head)
finish('face__nose', ell((0, fy(0, 0.2, -0.004), 0.2), (0.016, 0.012, 0.012), 8, 6), M['skin'], head)
finish('face__mouth', join(ell((0, fy(0, 0.145, 0.0), 0.145), (0.03, 0.01, 0.011), 10, 6), ell((0.036, fy(0.036, 0.158, 0.0), 0.158), (0.013, 0.008, 0.01), 6, 4), ell((-0.036, fy(-0.036, 0.158, 0.0), 0.158), (0.013, 0.008, 0.01), 6, 4)), M['mouth'], head)
finish('skin__neck', loft([(0, 0, -0.03, 0.075, 0.075), (0, 0, 0.08, 0.07, 0.07)], 10), M['skin'], head)
# ── 팔·손(피부, 통통한 손) ──
for s in (1, -1):
    n = sg(s); sx = 0.2 * s
    finish('skin__upperarm' + n, loft([(sx, 0, 0.61, 0.045, 0.045), (sx + 0.015 * s, 0, 0.46, 0.04, 0.04)], 10, False), M['skin'], J['arm' + n])
    finish('skin__forearm' + n, join(loft([(sx + 0.015 * s, 0, 0.46, 0.04, 0.04), (sx + 0.025 * s, 0, 0.37, 0.036, 0.036)], 10, True), ell((sx + 0.028 * s, 0, 0.335, ), (0.052, 0.046, 0.05), 12, 9), ell((sx + 0.005 * s, -0.025, 0.345), (0.02, 0.022, 0.028), 8, 6)), M['skin'], J['elbow' + n])
    finish('skin__shoulder' + n, ell((sx, 0, 0.6), (0.058, 0.058, 0.058), 10, 8), M['skin'], J['arm' + n])
# ── 다리·발(피부) ──
for s in (1, -1):
    n = sg(s); sx = 0.085 * s
    finish('skin__thigh' + n, loft([(sx, 0, 0.35, 0.07, 0.07), (sx, 0, 0.19, 0.06, 0.06)], 10, False), M['skin'], J['leg' + n])
    finish('skin__shin' + n, loft([(sx, 0.004, 0.19, 0.06, 0.06), (sx, 0, 0.06, 0.045, 0.045)], 10, True), M['skin'], J['knee' + n])
    finish('skin__foot' + n, ell((sx, -0.04, 0.035), (0.06, 0.1, 0.04), 10, 8), M['skin'], J['ankle' + n])
# ═══ 옷: 기본 흰 한복 ═══
finish('top_hanbok_white__torso', loft([(0, 0, 0.7, 0.085, 0.075), (0, 0, 0.63, 0.19, 0.14), (0, 0, 0.5, 0.215, 0.16), (0, 0, 0.4, 0.225, 0.165), (0, 0, 0.34, 0.215, 0.16)], 18), M['white'], spine)
finish('top_hanbok_white__collar', join(ell((0.05, -0.135, 0.64), (0.02, 0.014, 0.075), 6, 5, rot=(0, 0.35, 0)), ell((-0.05, -0.135, 0.64), (0.02, 0.014, 0.075), 6, 5, rot=(0, -0.35, 0))), M['sash'], spine)
finish('top_hanbok_white__sash', join(ell((0.04, -0.16, 0.55), (0.014, 0.011, 0.075), 6, 5), ell((0.075, -0.162, 0.47), (0.026, 0.011, 0.05), 6, 5), ell((0.015, -0.161, 0.52), (0.012, 0.01, 0.06), 6, 5, rot=(0, 0.3, 0))), M['band'], spine)
finish('top_hanbok_white__belt', loft([(0, 0, 0.395, 0.226, 0.167), (0, 0, 0.365, 0.226, 0.167)], 18), M['band'], spine)
for s in (1, -1):
    n = sg(s); sx = 0.2 * s
    finish('top_hanbok_white__upperarm' + n, loft([(sx, 0, 0.64, 0.085, 0.085), (sx + 0.02 * s, 0, 0.55, 0.1, 0.1), (sx + 0.03 * s, 0, 0.46, 0.11, 0.105)], 12, False), M['white'], J['arm' + n])
    finish('top_hanbok_white__forearm' + n, loft([(sx + 0.03 * s, 0, 0.46, 0.11, 0.105), (sx + 0.05 * s, 0, 0.4, 0.12, 0.11), (sx + 0.05 * s, 0, 0.365, 0.11, 0.1)], 12, True), M['white'], J['elbow' + n])
finish('bottom_hanbok_white__pelvis', loft([(0, 0, 0.37, 0.21, 0.155), (0, 0, 0.3, 0.225, 0.165), (0, 0, 0.22, 0.2, 0.15)], 18), M['white'], hips)
for s in (1, -1):
    n = sg(s); sx = 0.085 * s
    finish('bottom_hanbok_white__thigh' + n, loft([(sx, 0, 0.35, 0.12, 0.12), (sx, 0, 0.27, 0.125, 0.125), (sx, 0, 0.19, 0.11, 0.11)], 12, False), M['white'], J['leg' + n])
    finish('bottom_hanbok_white__shin' + n, loft([(sx, 0.004, 0.19, 0.11, 0.11), (sx, 0.006, 0.12, 0.1, 0.1), (sx, 0, 0.085, 0.07, 0.07)], 12, True), M['white'], J['knee' + n])
    finish('bottom_hanbok_white__daenim' + n, loft([(sx, 0, 0.095, 0.075, 0.075), (sx, 0, 0.07, 0.074, 0.074)], 12), M['band'], J['knee' + n])
    finish('shoes_beoseon_white__foot' + n, join(ell((sx, -0.04, 0.04), (0.07, 0.115, 0.05), 12, 8), ell((sx, -0.13, 0.055), (0.05, 0.05, 0.04), 8, 6, rot=(0.5, 0, 0))), M['white'], J['ankle' + n])
# ── 머리카락: 큰 상투 ──
finish('hair_sangtu_black__cap', ell((0, 0.02, 0.31), (0.345, 0.33, 0.325), 22, 14), M['hair'], head)
finish('hair_sangtu_black__knot', join(ell((0, 0.0, 0.72), (0.11, 0.11, 0.12), 14, 10), ell((0, 0.01, 0.62), (0.07, 0.07, 0.05), 10, 8)), M['hair'], head)
finish('hair_sangtu_black__band', loft([(0, 0.01, 0.585, 0.12, 0.12), (0, 0.01, 0.615, 0.115, 0.115)], 16), M['band'], head)
finish('hair_sangtu_black__back', ell((0, 0.07, 0.31), (0.335, 0.27, 0.3), 18, 12), M['hair'], head)
finish('hair_sangtu_black__bangs', join(*[ell((x, fy(x, 0.42, -0.0), 0.405 + 0.012 * (1 - abs(x) / 0.2)), (0.105, 0.05, 0.05), 12, 8, rot=(0.15, 0, x * 1.5)) for x in (-0.2, 0.0, 0.2)]), M['hair'], head)
for s in (1, -1):
    finish('hair_sangtu_black__side' + sg(s), join(ell((0.3 * s, -0.06, 0.32), (0.05, 0.06, 0.1), 8, 6), ell((0.31 * s, -0.07, 0.2), (0.03, 0.04, 0.08), 6, 5)), M['hair'], head)
finish('hair_sangtu_black__tie', ell((0, -0.01, 0.65), (0.1, 0.1, 0.015), 12, 4), M['band'], head)
cap = bpy.data.objects['hair_sangtu_black__cap']; bm = bmesh.new(); bm.from_mesh(cap.data)
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, HZ + 0.395), plane_no=(0, 0, 1), clear_inner=True)
bm.to_mesh(cap.data); bm.free()

# ── 머리 모양 5종 더(공통 머리통·앞머리 + 모양별 장식) ──
M['rose'] = mat('hanbok_rose', (0.95, 0.62, 0.7)); M['chima'] = mat('chima_blue', (0.42, 0.6, 0.86)); M['red'] = mat('red', (0.82, 0.2, 0.26))
def hair_base(hid, dome=True):
    p = 'hair_' + hid + '__'
    finish(p + 'cap', ell((0, 0.02, 0.31), (0.345, 0.33, 0.325), 22, 14), M['hair'], head)
    finish(p + 'back', ell((0, 0.07, 0.31), (0.335, 0.27, 0.3), 18, 12), M['hair'], head)
    finish(p + 'bangs', join(*[ell((x, fy(x, 0.42, -0.0), 0.405 + 0.012 * (1 - abs(x) / 0.2)), (0.105, 0.05, 0.05), 12, 8, rot=(0.15, 0, x * 1.5)) for x in (-0.2, 0.0, 0.2)]), M['hair'], head)
    for s_ in (1, -1):
        finish(p + 'side' + sg(s_), join(ell((0.3 * s_, -0.06, 0.32), (0.05, 0.06, 0.1), 8, 6), ell((0.31 * s_, -0.07, 0.2), (0.03, 0.04, 0.08), 6, 5)), M['hair'], head)
    return p
# 짧은 머리: 위에 살짝 솟은 머리카락
p = hair_base('short')
finish(p + 'tufts', join(*[ell((x, y, 0.62), (0.07, 0.06, 0.06), 10, 7, rot=(0, x * 2, 0)) for x, y in ((-0.12, -0.04), (0.0, -0.08), (0.12, -0.04), (0.0, 0.05))]), M['hair'], head)
# 묶음머리(뒤로 묶은 꼬리)
p = hair_base('tied')
finish(p + 'knot', ell((0, 0.27, 0.5), (0.07, 0.07, 0.07), 10, 8), M['hair'], head)
finish(p + 'tail', ell((0, 0.34, 0.36), (0.06, 0.06, 0.16), 10, 8, rot=(-0.25, 0, 0)), M['hair'], head)
finish(p + 'band', loft([(0, 0.27, 0.46, 0.07, 0.07), (0, 0.27, 0.49, 0.075, 0.075)], 10), M['red'], head)
# 땋은 머리(댕기)
p = hair_base('braid')
finish(p + 'braid', join(*[ell((0, 0.33 + 0.004 * i, 0.46 - 0.115 * i), (0.075 - 0.006 * i, 0.07 - 0.005 * i, 0.07), 10, 8) for i in range(6)]), M['hair'], head)
finish(p + 'ribbon', join(ell((0, 0.34, -0.2), (0.06, 0.05, 0.03), 8, 6), ell((0.05, 0.34, -0.25), (0.03, 0.025, 0.06), 6, 5), ell((-0.05, 0.34, -0.25), (0.03, 0.025, 0.06), 6, 5)), M['red'], head)
# 쪽머리(비녀)
p = hair_base('bun')
finish(p + 'bun', ell((0, 0.3, 0.27), (0.14, 0.1, 0.12), 12, 9), M['hair'], head)
finish(p + 'pin', ell((0, 0.31, 0.27), (0.2, 0.02, 0.018), 8, 6), M['red'], head)
# 양갈래
p = hair_base('twin')
for s_ in (1, -1):
    finish(p + 'knot' + sg(s_), ell((0.3 * s_, 0.1, 0.42), (0.065, 0.065, 0.065), 8, 6), M['red'], head)
    finish(p + 'tail' + sg(s_), ell((0.34 * s_, 0.13, 0.26), (0.06, 0.06, 0.17), 10, 8, rot=(0, 0.08 * s_, 0)), M['hair'], head)
# ── 여자 한복: 분홍 저고리 + 파랑 치마 ──
finish('top_hanbok_rose__torso', loft([(0, 0, 0.7, 0.085, 0.075), (0, 0, 0.63, 0.19, 0.14), (0, 0, 0.5, 0.2, 0.15), (0, 0, 0.43, 0.19, 0.145)], 18), M['rose'], spine)
finish('top_hanbok_rose__collar', join(ell((0.05, -0.135, 0.64), (0.02, 0.014, 0.075), 6, 5, rot=(0, 0.35, 0)), ell((-0.05, -0.135, 0.64), (0.02, 0.014, 0.075), 6, 5, rot=(0, -0.35, 0))), M['white'], spine)
finish('top_hanbok_rose__ribbon', join(ell((0.04, -0.16, 0.55), (0.014, 0.011, 0.075), 6, 5), ell((0.075, -0.162, 0.4), (0.026, 0.011, 0.11), 6, 5), ell((0.015, -0.161, 0.5), (0.012, 0.01, 0.09), 6, 5, rot=(0, 0.3, 0))), M['chima'], spine)
for s in (1, -1):
    n = sg(s); sx = 0.2 * s
    finish('top_hanbok_rose__upperarm' + n, loft([(sx, 0, 0.64, 0.085, 0.085), (sx + 0.02 * s, 0, 0.55, 0.1, 0.1), (sx + 0.03 * s, 0, 0.46, 0.11, 0.105)], 12, False), M['rose'], J['arm' + n])
    finish('top_hanbok_rose__forearm' + n, loft([(sx + 0.03 * s, 0, 0.46, 0.11, 0.105), (sx + 0.05 * s, 0, 0.4, 0.12, 0.11), (sx + 0.05 * s, 0, 0.365, 0.11, 0.1)], 12, True), M['rose'], J['elbow' + n])
    finish('top_hanbok_rose__cuff' + n, loft([(sx + 0.05 * s, 0, 0.385, 0.121, 0.111), (sx + 0.05 * s, 0, 0.365, 0.111, 0.101)], 12), M['white'], J['elbow' + n])
finish('bottom_chima_blue__skirt', loft([(0, 0, 0.44, 0.2, 0.15), (0, 0, 0.36, 0.25, 0.2), (0, 0, 0.24, 0.31, 0.26), (0, 0, 0.12, 0.35, 0.3)], 22), M['chima'], hips)
finish('bottom_chima_blue__hem', loft([(0, 0, 0.14, 0.352, 0.302), (0, 0, 0.11, 0.352, 0.302)], 22), M['white'], hips)

export(out)
