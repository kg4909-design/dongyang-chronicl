"""기본 주인공(흰 한복) .glb. 실행: python3 tools3d/make_hero.py
앞=Blender -Y(glTF +Z), 키 1.8. 관절: hips > (spine > head, armL/R > elbowL/R), (legL/R > kneeL/R > ankleL/R)
옷 메시 이름: `<슬롯>_<아이디>__<부위>` (슬롯 top/bottom/shoes/hair). skin__*, face__* 는 항상 보임."""
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
from bl_common import *
out = sys.argv[-1] if sys.argv[-1].endswith('.glb') else os.path.join(os.path.dirname(__file__), '..', 'public', 'models', 'hero.glb')
root = reset()
M = {'skin': mat('skin', (0.95, 0.76, 0.6)), 'white': mat('hanbok_white', (0.97, 0.95, 0.9)), 'hair': mat('hair', (0.1, 0.09, 0.12)), 'eye': mat('eye', (0.07, 0.05, 0.06)), 'band': mat('band', (0.13, 0.13, 0.22)),
     'cheek': mat('cheek', (0.98, 0.62, 0.56)), 'sash': mat('sash', (0.86, 0.83, 0.75)), 'hl': mat('hl', (1, 1, 1)), 'mouth': mat('mouth', (0.62, 0.25, 0.25))}
_fin = finish
def finish(name, bm, material, parent, *a, **k):
    if parent.name == 'head': bmesh.ops.translate(bm, vec=(0, 0, 1.52), verts=bm.verts)   # 머리 부품은 머리 관절 기준(로컬)으로 적었으니 월드로 옮긴다
    return _fin(name, bm, material, parent, *a, **k)
hips = empty('hips', (0, 0, 0.95), root); spine = empty('spine', (0, 0, 1.0), hips); head = empty('head', (0, 0, 1.52), spine)
J = {}
for s, n in ((1, 'L'), (-1, 'R')):
    J['leg' + n] = empty('leg' + n, (0.09 * s, 0, 0.93), hips); J['knee' + n] = empty('knee' + n, (0.09 * s, 0.004, 0.5), J['leg' + n]); J['ankle' + n] = empty('ankle' + n, (0.09 * s, 0, 0.1), J['knee' + n])
    J['arm' + n] = empty('arm' + n, (0.195 * s, 0, 1.41), spine); J['elbow' + n] = empty('elbow' + n, (0.195 * s, 0, 1.12), J['arm' + n])
sg = lambda s: 'L' if s > 0 else 'R'
# ── 몸(피부) ──
finish('skin__torso', loft([(0, 0, 1.56, 0.048, 0.05), (0, 0, 1.5, 0.11, 0.075), (0, 0, 1.45, 0.175, 0.095), (0, 0, 1.3, 0.158, 0.1), (0, 0, 1.12, 0.122, 0.083), (0, 0, 0.98, 0.15, 0.1)]), M['skin'], spine)
finish('skin__pelvis', loft([(0, 0, 1.0, 0.15, 0.1), (0, 0, 0.92, 0.16, 0.105), (0, 0, 0.82, 0.14, 0.1)]), M['skin'], hips)
# ── 머리·얼굴 (표면 위에 정확히 붙이기) ──
HC = (0, 0, 0.14); HR = (0.105, 0.115, 0.125)   # 머리 중심(머리 관절 기준), 반지름
def fy(x, z, out=0.0):
    k = 1 - (x / HR[0]) ** 2 - ((z - HC[2]) / HR[2]) ** 2
    return -HR[1] * math.sqrt(max(k, 0.02)) - out
finish('skin__head', join(ell(HC, HR, 18, 14), ell((0, -0.018, 0.075), (0.088, 0.093, 0.085), 14, 10)), M['skin'], head)   # 머리+턱
for s in (1, -1):
    n = sg(s); ex, ez = 0.042 * s, 0.15
    finish('face__eye' + n, ell((ex, fy(ex, ez, 0.0), ez), (0.019, 0.009, 0.03), 10, 8), M['eye'], head)
    finish('face__hl' + n, ell((ex - 0.005 * s, fy(ex, ez + 0.012, 0.004), ez + 0.012), (0.0055, 0.003, 0.007), 6, 5), M['hl'], head)
    finish('face__cheek' + n, ell((0.066 * s, fy(0.066 * s, 0.105, 0.0), 0.105), (0.017, 0.005, 0.011), 8, 6), M['cheek'], head)
    finish('face__brow' + n, ell((0.045 * s, fy(0.045 * s, 0.19, 0.001), 0.19), (0.022, 0.005, 0.005), 8, 6, rot=(0, 0.25 * s, 0)), M['hair'], head)
    finish('skin__ear' + n, ell((0.108 * s, 0.0, 0.135), (0.011, 0.02, 0.03), 8, 6), M['skin'], head)
finish('face__nose', ell((0, fy(0, 0.118, -0.008), 0.118), (0.011, 0.012, 0.018), 8, 6), M['skin'], head)
finish('face__mouth', join(ell((0, fy(0, 0.076, 0.0), 0.076), (0.013, 0.004, 0.004), 8, 6), ell((0.016, fy(0.016, 0.081, 0.0), 0.081), (0.006, 0.004, 0.004), 6, 4), ell((-0.016, fy(-0.016, 0.081, 0.0), 0.081), (0.006, 0.004, 0.004), 6, 4)), M['mouth'], head)
finish('skin__neck', loft([(0, 0, -0.05, 0.043, 0.045), (0, 0, 0.07, 0.04, 0.042)], 10), M['skin'], head)
# ── 팔·손(피부) ──
def hand(sx, n):
    fing = [ell((sx + (i - 1.5) * 0.017, -0.008, 0.745), (0.0085, 0.011, 0.033), 6, 5) for i in range(4)]
    return join(*fing, ell((sx, 0, 0.8), (0.034, 0.02, 0.05), 10, 8), ell((sx - 0.026 * (1 if sx > 0 else -1), -0.012, 0.83), (0.011, 0.011, 0.03), 8, 6, rot=(0.3, 0, 0.5 if sx > 0 else -0.5)))
for s in (1, -1):
    n = sg(s); sx = 0.195 * s
    finish('skin__upperarm' + n, loft([(sx, 0, 1.43, 0.052, 0.052), (sx, 0, 1.28, 0.044, 0.044), (sx, 0, 1.12, 0.038, 0.038)], 10, False), M['skin'], J['arm' + n])
    finish('skin__forearm' + n, join(loft([(sx, 0, 1.12, 0.038, 0.038), (sx, 0, 0.96, 0.034, 0.034), (sx, 0, 0.84, 0.028, 0.028)], 10, True), hand(sx, n)), M['skin'], J['elbow' + n])
    finish('skin__shoulder' + n, ell((sx, 0, 1.42), (0.056, 0.056, 0.056), 10, 8), M['skin'], J['arm' + n])
# ── 다리·발(피부) ──
for s in (1, -1):
    n = sg(s); sx = 0.09 * s
    finish('skin__thigh' + n, loft([(sx, 0, 0.94, 0.078, 0.082), (sx, 0, 0.72, 0.066, 0.07), (sx, 0, 0.5, 0.05, 0.054)], 10, False), M['skin'], J['leg' + n])
    finish('skin__shin' + n, loft([(sx, 0.004, 0.5, 0.05, 0.054), (sx, 0.01, 0.3, 0.048, 0.05), (sx, 0, 0.1, 0.032, 0.036)], 10, True), M['skin'], J['knee' + n])
    finish('skin__foot' + n, ell((sx, -0.05, 0.045), (0.04, 0.115, 0.042), 10, 8), M['skin'], J['ankle' + n])
# ═══ 옷: 기본 흰 한복 ═══
finish('top_hanbok_white__torso', join(loft([(0, 0, 1.58, 0.065, 0.062), (0, 0, 1.47, 0.188, 0.118), (0, 0, 1.3, 0.182, 0.122), (0, 0, 1.12, 0.165, 0.112), (0, 0, 0.96, 0.178, 0.12)], 18)), M['white'], spine)
finish('top_hanbok_white__collar', join(ell((0.032, fy(0.03, 1.36 - 1.52 + 0.14, 0.0) - 0.0, 1.37), (0.014, 0.008, 0.095), 6, 5, rot=(0, -0.2, 0)) if False else ell((0.032, -0.113, 1.38), (0.013, 0.009, 0.1), 6, 5, rot=(0, 0.25, 0)), ell((-0.032, -0.113, 1.38), (0.013, 0.009, 0.1), 6, 5, rot=(0, -0.25, 0))), M['sash'], spine)
finish('top_hanbok_white__sash', join(ell((0.05, -0.127, 1.24), (0.011, 0.008, 0.115), 6, 5), ell((0.075, -0.128, 1.12), (0.02, 0.008, 0.075), 6, 5), ell((0.03, -0.126, 1.2), (0.01, 0.007, 0.095), 6, 5, rot=(0, 0.3, 0))), M['band'], spine)
finish('top_hanbok_white__belt', loft([(0, 0, 0.99, 0.185, 0.128), (0, 0, 0.955, 0.186, 0.13)], 18), M['band'], spine)
for s in (1, -1):
    n = sg(s); sx = 0.195 * s
    finish('top_hanbok_white__upperarm' + n, loft([(sx, 0, 1.45, 0.07, 0.07), (sx + 0.012 * s, 0, 1.28, 0.083, 0.082), (sx + 0.022 * s, 0, 1.12, 0.094, 0.09)], 12, False), M['white'], J['arm' + n])
    finish('top_hanbok_white__forearm' + n, loft([(sx + 0.022 * s, 0, 1.12, 0.094, 0.09), (sx + 0.04 * s, 0, 0.98, 0.108, 0.1), (sx + 0.045 * s, 0, 0.9, 0.104, 0.097)], 12, True), M['white'], J['elbow' + n])
finish('bottom_hanbok_white__pelvis', loft([(0, 0, 1.0, 0.178, 0.12), (0, 0, 0.93, 0.19, 0.128), (0, 0, 0.82, 0.175, 0.12)], 18), M['white'], hips)
for s in (1, -1):
    n = sg(s); sx = 0.09 * s
    finish('bottom_hanbok_white__thigh' + n, loft([(sx, 0, 0.94, 0.115, 0.115), (sx, 0, 0.72, 0.112, 0.112), (sx, 0, 0.5, 0.098, 0.098)], 12, False), M['white'], J['leg' + n])
    finish('bottom_hanbok_white__shin' + n, loft([(sx, 0.004, 0.5, 0.098, 0.098), (sx, 0.01, 0.32, 0.09, 0.09), (sx, 0, 0.17, 0.058, 0.058)], 12, True), M['white'], J['knee' + n])
    finish('bottom_hanbok_white__daenim' + n, loft([(sx, 0, 0.19, 0.063, 0.063), (sx, 0, 0.155, 0.061, 0.061)], 12), M['band'], J['knee' + n])
    finish('shoes_beoseon_white__foot' + n, join(ell((sx, -0.055, 0.05), (0.048, 0.12, 0.05), 12, 8), ell((sx, -0.155, 0.068), (0.034, 0.05, 0.034), 8, 6, rot=(0.5, 0, 0))), M['white'], J['ankle' + n])
# ── 머리카락: 상투 ──
finish('hair_sangtu_black__cap', ell((0, 0.02, 0.15), (0.119, 0.126, 0.125), 18, 12), M['hair'], head)
finish('hair_sangtu_black__knot', join(ell((0, 0.0, 0.3), (0.042, 0.042, 0.05), 10, 8), ell((0, 0.01, 0.262), (0.026, 0.026, 0.022), 8, 6)), M['hair'], head)
finish('hair_sangtu_black__band', loft([(0, 0.01, 0.205, 0.12, 0.128), (0, 0.01, 0.225, 0.12, 0.128)], 18), M['band'], head)
finish('hair_sangtu_black__back', ell((0, 0.07, 0.085), (0.105, 0.078, 0.108), 12, 8), M['hair'], head)
for s in (1, -1):
    finish('hair_sangtu_black__side' + sg(s), join(ell((0.097 * s, -0.035, 0.17), (0.02, 0.03, 0.05), 8, 6), ell((0.1 * s, -0.04, 0.115), (0.011, 0.016, 0.04), 6, 5)), M['hair'], head)
finish('hair_sangtu_black__tie', ell((0, -0.02, 0.268), (0.034, 0.034, 0.008), 10, 4), M['band'], head)
cap = bpy.data.objects['hair_sangtu_black__cap']; bm = bmesh.new(); bm.from_mesh(cap.data)
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 1.52 + 0.158), plane_no=(0, 0, 1), clear_inner=True)
bm.to_mesh(cap.data); bm.free()
export(out)
