"""Blender(bpy) 공용 도구: 재료·관절·타원체·단면 이어 붙이기·내보내기. 모델 만드는 스크립트들이 같이 쓴다.
규칙: 앞(얼굴)은 Blender -Y (= glTF +Z). 키/크기 단위=미터. 관절 empty 원점이 회전축."""
import bpy, bmesh, math, os
from mathutils import Vector

_mats = {}
def reset():
    _mats.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    root = bpy.data.objects.new('model', None); bpy.context.collection.objects.link(root); return root

def mat(name, rgb, rough=0.9):
    if name in _mats and _mats[name].name in bpy.data.materials: return _mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; _mats[name] = m; return m

def update(): bpy.context.view_layer.update()

def empty(name, loc, parent):
    """loc=월드 좌표. 부모는 이동만 있다고 가정(회전·크기 없음)."""
    update(); e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e)
    e.parent = parent; e.matrix_parent_inverse = parent.matrix_world.inverted()
    e.location = Vector(loc); update(); return e

def finish(name, bm, material, parent, smooth=True, vcol=None):
    """bm(월드 좌표)을 메시로 만들어 parent 아래에 붙인다. vcol=(r,g,b) 이면 색 속성으로도 칠한다."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if vcol is not None: paint(bm, vcol)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    for ca in list(me.color_attributes):
        if ca.name != 'Col': me.color_attributes.remove(ca)
    ob = bpy.data.objects.new(name, me)
    if material: me.materials.append(material)
    bpy.context.collection.objects.link(ob); update(); ob.parent = parent; ob.matrix_parent_inverse = parent.matrix_world.inverted(); return ob

def paint(bm, rgb):
    lay = bm.loops.layers.color.get('Col') or bm.loops.layers.color.new('Col')
    for f in bm.faces:
        for l in f.loops: l[lay] = (rgb[0], rgb[1], rgb[2], 1.0)

def loft(rings, seg=14, cap=True):
    """rings: [(cx,cy,z,rx,ry)] 순서대로 타원 단면을 이어 붙인 통."""
    bm = bmesh.new(); rs = []
    for (cx, cy, z, rx, ry) in rings:
        rs.append([bm.verts.new((cx + math.cos(2 * math.pi * k / seg) * rx, cy + math.sin(2 * math.pi * k / seg) * ry, z)) for k in range(seg)])
    for i in range(len(rs) - 1):
        for k in range(seg): bm.faces.new((rs[i][k], rs[i][(k + 1) % seg], rs[i + 1][(k + 1) % seg], rs[i + 1][k]))
    if cap:
        for r in (rs[0], rs[-1]): bm.faces.new(r)
    return bm

def loft_y(rings, seg=14, cap=True):
    """rings: [(cx,y,cz,rx,rz)] Y축(몸 길이 방향)을 따라 XZ 타원 단면을 이어 붙인 통 (동물 몸통)."""
    bm = bmesh.new(); rs = []
    for (cx, y, cz, rx, rz) in rings:
        rs.append([bm.verts.new((cx + math.cos(2 * math.pi * k / seg) * rx, y, cz + math.sin(2 * math.pi * k / seg) * rz)) for k in range(seg)])
    for i in range(len(rs) - 1):
        for k in range(seg): bm.faces.new((rs[i][k], rs[i][(k + 1) % seg], rs[i + 1][(k + 1) % seg], rs[i + 1][k]))
    if cap:
        for r in (rs[0], rs[-1]): bm.faces.new(r)
    return bm

def tube(path, seg=10, cap=True):
    """path: [(x,y,z,r)] 점들을 따라가는 둥근 통(꼬리·목·나뭇가지). 단면은 진행 방향에 수직."""
    bm = bmesh.new(); rs = []
    pts = [Vector(p[:3]) for p in path]
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        a = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0)); u = t.cross(a).normalized(); v = t.cross(u).normalized(); r = path[i][3]
        rs.append([bm.verts.new(p + (u * math.cos(2 * math.pi * k / seg) + v * math.sin(2 * math.pi * k / seg)) * r) for k in range(seg)])
    for i in range(len(rs) - 1):
        for k in range(seg): bm.faces.new((rs[i][k], rs[i][(k + 1) % seg], rs[i + 1][(k + 1) % seg], rs[i + 1][k]))
    if cap:
        for r in (rs[0], rs[-1]): bm.faces.new(r)
    return bm

def ell(c, r, seg=14, rings=9, rot=None):
    """타원체. rot=(rx,ry,rz) 오일러(라디안)로 기울이기."""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2]))
    if rot:
        from mathutils import Euler
        m = Euler(rot).to_matrix().to_4x4()
        for v in bm.verts: v.co = m @ v.co
    for v in bm.verts: v.co += Vector(c)
    return bm

def cone(c, r1, r2, h, seg=8, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=h)
    if rot:
        from mathutils import Euler
        m = Euler(rot).to_matrix().to_4x4()
        for v in bm.verts: v.co = m @ v.co
    for v in bm.verts: v.co += Vector(c)
    return bm

def box(c, s, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * s[0], v.co.y * s[1], v.co.z * s[2]))
    if rot:
        from mathutils import Euler
        m = Euler(rot).to_matrix().to_4x4()
        for v in bm.verts: v.co = m @ v.co
    for v in bm.verts: v.co += Vector(c)
    return bm

def join(*bms):
    bm = bmesh.new()
    for b in bms:
        me = bpy.data.meshes.new('t'); b.to_mesh(me); b.free(); bm.from_mesh(me); bpy.data.meshes.remove(me)
    return bm

def export(path, vcol=False):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    kw = dict(filepath=path, export_format='GLB', export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
    if vcol: kw.update(export_materials='EXPORT', export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True)
    bpy.ops.export_scene.gltf(**kw)
    print('OK', os.path.basename(path), os.path.getsize(path) // 1024, 'KB')
