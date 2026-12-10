"""기본 주인공(흰 한복) .glb 만들기. 실행: python3 tools3d/make_hero.py
- 앞(얼굴)은 Blender -Y(= glTF +Z). 키 약 1.8.
- 옷 슬롯: 메시 이름 `<슬롯>_<아이디>__<부위>` (슬롯: top, bottom, shoes, hair). 게임에서 슬롯·아이디로 켜고 끈다.
- 관절 노드: armL, armR, legL, legR, head (원점=관절)."""
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix
out = sys.argv[-1] if sys.argv[-1].endswith('.glb') else os.path.join(os.path.dirname(__file__), '..', 'public', 'models', 'hero.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name, rgb, rough=0.9):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; return m
M = {'skin': mat('skin', (0.95, 0.76, 0.6)), 'white': mat('hanbok_white', (0.96, 0.94, 0.88)), 'hair': mat('hair', (0.1, 0.09, 0.12)), 'eye': mat('eye', (0.07, 0.05, 0.06)), 'band': mat('band', (0.12, 0.12, 0.2)), 'cheek': mat('cheek', (0.98, 0.6, 0.55)), 'sash': mat('sash', (0.85, 0.82, 0.74))}
root = bpy.data.objects.new('hero', None); bpy.context.collection.objects.link(root)
def empty(name, loc, parent=root):
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e); e.parent = parent; e.matrix_parent_inverse = parent.matrix_world.inverted(); e.location = Vector(loc) - (parent.location if parent is not root else Vector()); bpy.context.view_layer.update(); return e
def finish(name, bm, material, parent, smooth=True):
    if parent.name == 'head': bmesh.ops.translate(bm, vec=(0, 0, 1.52), verts=bm.verts)   # 머리 부품은 머리 관절 기준 좌표로 적었으므로 월드로 옮긴다
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    ob = bpy.data.objects.new(name, me); me.materials.append(material); bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.update(); ob.parent = parent; ob.matrix_parent_inverse = parent.matrix_world.inverted(); return ob
def loft(rings, seg=14, cap=True):
    """rings: [(cx,cy,z,rx,ry)] 위→아래 아무 순서나. 타원 단면을 이어 붙인다."""
    bm = bmesh.new(); rs = []
    for (cx, cy, z, rx, ry) in rings:
        rs.append([bm.verts.new((cx + math.cos(2 * math.pi * k / seg) * rx, cy + math.sin(2 * math.pi * k / seg) * ry, z)) for k in range(seg)])
    for i in range(len(rs) - 1):
        for k in range(seg): bm.faces.new((rs[i][k], rs[i][(k + 1) % seg], rs[i + 1][(k + 1) % seg], rs[i + 1][k]))
    if cap:
        for r in (rs[0], rs[-1]): bm.faces.new(r)
    return bm
def ell(c, r, seg=14, rings=9):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * r[0] + c[0], v.co.y * r[1] + c[1], v.co.z * r[2] + c[2]))
    return bm
def join(*bms):
    bm = bmesh.new()
    for b in bms:
        me = bpy.data.meshes.new('t'); b.to_mesh(me); b.free(); bm.from_mesh(me); bpy.data.meshes.remove(me)
    return bm
S = 0.0   # 좌우 부호는 아래에서 돌림
# ── 관절 노드 ──
head = empty('head', (0, 0, 1.52)); legs = {s: empty('leg' + n, (x, 0, 0.92)) for s, n, x in ((1, 'L', 0.085), (-1, 'R', -0.085))}; arms = {s: empty('arm' + n, (0.2 * s, 0, 1.4)) for s, n in ((1, 'L'), (-1, 'R'))}
# ── 몸(피부) : 목·몸통·골반 (옷 벗은 기본형) ──
finish('skin__torso', loft([(0, 0, 1.55, 0.05, 0.05), (0, 0, 1.45, 0.17, 0.1), (0, 0, 1.3, 0.17, 0.105), (0, 0, 1.1, 0.14, 0.095), (0, 0, 0.92, 0.155, 0.1)]), M['skin'], root)
# ── 머리·얼굴 ──
finish('skin__head', ell((0, 0, 0.14), (0.115, 0.125, 0.135), 16, 12), M['skin'], head)
for s in (1, -1):
    finish('face__eye' + ('L' if s > 0 else 'R'), ell((0.043 * s, -0.112, 0.15), (0.016, 0.01, 0.024), 8, 6), M['eye'], head)
    finish('face__cheek' + ('L' if s > 0 else 'R'), ell((0.07 * s, -0.1, 0.105), (0.018, 0.006, 0.011), 8, 6), M['cheek'], head)
    finish('face__brow' + ('L' if s > 0 else 'R'), ell((0.045 * s, -0.114, 0.188), (0.021, 0.006, 0.005), 8, 6), M['hair'], head)
    finish('skin__ear' + ('L' if s > 0 else 'R'), ell((0.118 * s, 0.0, 0.135), (0.012, 0.02, 0.03), 8, 6), M['skin'], head)
# ── 팔·손(피부) ──
for s, n in ((1, 'L'), (-1, 'R')):
    p = arms[s]; sx = 0.2 * s
    finish('skin__arm' + n, join(loft([(sx, 0, 1.41, 0.05, 0.05), (sx, 0, 1.2, 0.045, 0.045), (sx, 0, 0.88, 0.034, 0.034)], 10), ell((sx, 0, 0.82), (0.036, 0.026, 0.06), 10, 8)), M['skin'], p)
# ── 다리·발(피부) ──
for s, n in ((1, 'L'), (-1, 'R')):
    p = legs[s]; sx = 0.085 * s
    finish('skin__leg' + n, join(loft([(sx, 0, 0.93, 0.075, 0.08), (sx, 0, 0.5, 0.058, 0.06), (sx, 0, 0.12, 0.036, 0.04)], 10), ell((sx, -0.04, 0.045), (0.042, 0.115, 0.045), 10, 8)), M['skin'], p)
# ═══ 옷 슬롯 ═══
# 기본 흰 한복 상의(저고리): 몸통+넓은 소매+옷깃 선+고름+허리띠
finish('top_hanbok_white__torso', join(loft([(0, 0, 1.47, 0.062, 0.06), (0, 0, 1.45, 0.19, 0.122), (0, 0, 1.3, 0.19, 0.125), (0, 0, 1.12, 0.178, 0.118), (0, 0, 0.97, 0.185, 0.122)], 16),
        loft([(0, 0, 0.99, 0.19, 0.124), (0, 0, 0.955, 0.19, 0.124)], 16, True)), M['white'], root)
finish('top_hanbok_white__collar', loft([(0, -0.052, 1.505, 0.062, 0.012)], 12) if False else join(ell((0.03, -0.108, 1.38), (0.012, 0.01, 0.1), 6, 5), ell((-0.03, -0.108, 1.38), (0.012, 0.01, 0.1), 6, 5)), M['sash'], root)
finish('top_hanbok_white__sash', join(ell((0.05, -0.128, 1.24), (0.012, 0.01, 0.11), 6, 5), ell((0.075, -0.128, 1.15), (0.018, 0.01, 0.06), 6, 5)), M['sash'], root)
finish('top_hanbok_white__belt', loft([(0, 0, 0.99, 0.195, 0.128), (0, 0, 0.965, 0.195, 0.128)], 16), M['band'], root)
for s, n in ((1, 'L'), (-1, 'R')):
    sx = 0.2 * s
    finish('top_hanbok_white__arm' + n, loft([(sx, 0, 1.43, 0.075, 0.075), (sx + 0.02 * s, 0, 1.25, 0.09, 0.088), (sx + 0.03 * s, 0, 1.0, 0.105, 0.1), (sx + 0.03 * s, 0, 0.9, 0.1, 0.095)], 12), M['white'], arms[s])
# 기본 흰 한복 하의(바지): 골반+통 넓은 바지, 발목은 대님으로 조임
finish('bottom_hanbok_white__pelvis', loft([(0, 0, 1.0, 0.19, 0.125), (0, 0, 0.92, 0.2, 0.13), (0, 0, 0.8, 0.185, 0.12)], 16), M['white'], root)
for s, n in ((1, 'L'), (-1, 'R')):
    sx = 0.085 * s
    finish('bottom_hanbok_white__leg' + n, loft([(sx, 0, 0.93, 0.12, 0.12), (sx, 0, 0.62, 0.115, 0.115), (sx, 0, 0.35, 0.1, 0.1), (sx, 0, 0.17, 0.062, 0.062)], 12), M['white'], legs[s])
    finish('bottom_hanbok_white__daenim' + n, loft([(sx, 0, 0.19, 0.068, 0.068), (sx, 0, 0.15, 0.066, 0.066)], 12), M['band'], legs[s])
    # 버선(흰 양말·발) 기본 신발
    finish('shoes_beoseon_white__foot' + n, ell((sx, -0.05, 0.05), (0.05, 0.125, 0.052), 12, 8), M['white'], legs[s])
# 머리: 상투 + 머리띠(망건)
finish('hair_sangtu_black__cap', join(ell((0, 0.025, 0.155), (0.126, 0.13, 0.125), 16, 10)), M['hair'], head)
finish('hair_sangtu_black__knot', join(ell((0, 0.0, 0.305), (0.045, 0.045, 0.05), 10, 8), ell((0, 0.012, 0.268), (0.028, 0.028, 0.025), 8, 6)), M['hair'], head)
finish('hair_sangtu_black__band', loft([(0, 0.01, 0.215, 0.127, 0.133), (0, 0.01, 0.235, 0.127, 0.133)], 16), M['band'], head)
# 머리 뒤쪽·목덜미
finish('hair_sangtu_black__back', ell((0, 0.075, 0.085), (0.108, 0.078, 0.11), 12, 8), M['hair'], head)
# ── 모자·맨머리용 기본 머리카락은 위 hair 슬롯으로 처리. 내보내기 ──
# 머리 윗부분 cap 은 이마·얼굴을 가리지 않게 앞쪽 일부를 잘라낸다
cap = bpy.data.objects['hair_sangtu_black__cap']; bm = bmesh.new(); bm.from_mesh(cap.data)
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 1.52 + 0.15), plane_no=(0, 0, 1), clear_inner=True)
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, -0.045, 0.2), plane_no=(0, -1, 0), clear_inner=True) if False else None
bm.to_mesh(cap.data); bm.free()
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_yup=True, export_materials='EXPORT', export_cameras=False, export_lights=False)
print('OK', out, os.path.getsize(out) // 1024, 'KB', len(bpy.data.objects), 'objects')
