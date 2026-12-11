"""Quaternius Stylized Nature MegaKit(CC0) 나무를 게임용 glb로 바꾸기.
실행: python3 tools3d/import_nature.py /tmp/sn/glTF   (압축 푼 glTF 폴더)
- 텍스처는 512px로 줄이고 노멀맵은 뺀다. 벚꽃·단풍은 잎 색만 바꾼 복사본.
- 결과: public/models/{oak,pine,sakura,maple}.glb (+ _lo 저폴리). 높이는 기존 나무 크기에 맞춘다."""
import bpy, os, sys, json, shutil
from PIL import Image, ImageEnhance
import colorsys
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models'); W = '/tmp/nat_work'
shutil.rmtree(W, ignore_errors=True); os.makedirs(W)
def small(src, dst, px=256):
    im = Image.open(os.path.join(SRC, src)).convert('RGBA'); im = im.resize((px, px), Image.LANCZOS); im.save(os.path.join(W, dst), optimize=False)
def tint(src, dst, hue, sat=1.0, val=1.0, px=256):
    im = Image.open(os.path.join(SRC, src)).convert('RGBA').resize((px, px), Image.LANCZOS); r, g, b, a = im.split(); px_ = im.convert('RGB').convert('HSV'); h, s, v = px_.split()
    h = h.point(lambda x: int(hue * 255) % 256); s = s.point(lambda x: min(255, int(x * sat))); v = v.point(lambda x: min(255, int(x * val)))
    out = Image.merge('HSV', (h, s, v)).convert('RGB'); out.putalpha(a); out.save(os.path.join(W, dst))
small('Bark_NormalTree.png', 'bark.png', 128); small('Leaves_NormalTree_C.png', 'leaf_oak.png'); small('Leaf_Pine_C.png', 'leaf_pine.png')
tint('Leaves_NormalTree_C.png', 'leaf_sakura.png', 0.93, 0.45, 1.55); tint('Leaves_NormalTree_C.png', 'leaf_maple.png', 0.03, 1.15, 1.35)
# (이름, 원본 gltf, 잎 텍스처, 목표 높이, 저폴리 비율, 큰 모델 비율, 가로 줄임)
BARK_HI = 0.55
JOBS = [('oak', 'CommonTree_5', 'leaf_oak.png', 4.6, 0.25, 1.0, 1.0), ('sakura', 'CommonTree_5', 'leaf_sakura.png', 4.6, 0.25, 1.0, 1.0), ('maple', 'CommonTree_5', 'leaf_maple.png', 4.6, 0.25, 1.0, 1.0), ('pine', 'Pine_5', 'leaf_pine.png', 5.4, 0.25, 1.0, 0.75)]
for name, g, leaf, H, ratio, hiratio, sxz in JOBS:
    j = json.load(open(os.path.join(SRC, g + '.gltf'))); shutil.copy(os.path.join(SRC, g + '.bin'), os.path.join(W, g + '.bin')); j['buffers'][0]['uri'] = g + '.bin'
    for m in j['materials']:
        m.pop('normalTexture', None); bc = m['pbrMetallicRoughness']['baseColorTexture']['index']; tex = j['textures'][bc]; img = j['images'][tex['source']]
        img['uri'] = 'bark.png' if m['name'].startswith('Bark') else leaf
    for im in j['images']:
        pass
    p = os.path.join(W, name + '.gltf'); json.dump(j, open(p, 'w'))
    for suffix, rt in (('', 1.0), ('_lo', ratio)):
        bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=p)
        meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
        for o in meshes: o.parent = None; o.matrix_world = o.matrix_world.copy()
        for o in [o for o in bpy.context.scene.objects if o.type != 'MESH']: bpy.data.objects.remove(o)
        for o in meshes: bpy.context.view_layer.objects.active = o; o.select_set(True)
        bpy.ops.object.join(); o = bpy.context.view_layer.objects.active
        zs = [v.co.z for v in o.data.vertices]; top = max(zs)
        # 원본이 Y-up로 임포트돼 Blender Z-up로 바뀐 상태: 높이 = z
        s = H / top; o.scale = (s * sxz, s * sxz, s); bpy.ops.object.transform_apply(scale=True)
        if rt < 1:   # 잎 조각(카드)을 솎아 내고 남은 조각은 키워서 풍성함 유지 (줄기는 그대로)
            import bmesh, random
            random.seed(7); bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table()
            leaf_i = [i for i, m in enumerate(o.data.materials) if m and 'eaf' in m.name or (m and 'eaves' in m.name)]
            seen = set(); parts = []
            for f in bm.faces:
                if f.index in seen or f.material_index not in leaf_i: continue
                st = [f]; part = []; seen.add(f.index)
                while st:
                    c = st.pop(); part.append(c)
                    for e in c.edges:
                        for nf in e.link_faces:
                            if nf.index not in seen and nf.material_index in leaf_i: seen.add(nf.index); st.append(nf)
                parts.append(part)
            keep = max(1, int(len(parts) * rt * 1.2)); random.shuffle(parts); dele = []
            for k, part in enumerate(parts):
                if k < keep:
                    vs = list({v for f in part for v in f.verts}); c = sum((v.co for v in vs), type(vs[0].co)()) / len(vs)
                    for v in vs: v.co = c + (v.co - c) * 1.7
                else: dele.extend(part)
            bmesh.ops.delete(bm, geom=dele, context='FACES'); bm.to_mesh(o.data); bm.free()
            # 먼 나무: 줄기를 단순한 원뿔 줄기로 바꾼다(찢어짐 방지). 같은 껍질 무늬를 쓴다
            bpy.ops.object.mode_set(mode='OBJECT'); bi = [i for i in range(len(o.data.materials)) if i not in leaf_i][0]
            bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table()
            low = [v for f in bm.faces if f.material_index == bi for v in f.verts if v.co.z < 0.5]
            r0 = max(0.08, 0.5 * max((max(v.co.x for v in low) - min(v.co.x for v in low)), (max(v.co.y for v in low) - min(v.co.y for v in low)))) * 0.8 if low else 0.2
            cx = sum(v.co.x for v in low) / max(1, len(low)); cy = sum(v.co.y for v in low) / max(1, len(low))
            bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index == bi], context='FACES')
            bm.to_mesh(o.data); bm.free()
            bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=r0, radius2=r0 * 0.4, depth=H * 0.6, end_fill_type='NOTHING', location=(cx, cy, H * 0.3)); c = bpy.context.active_object
            c.data.materials.append(o.data.materials[bi]); bpy.ops.object.select_all(action='DESELECT'); c.select_set(True); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join()
        print(name + suffix, 'tris', sum(len(p.vertices) - 2 for p in o.data.polygons))
        bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + suffix + '.glb'), export_format='GLB', export_image_format='AUTO', export_apply=True, export_yup=True)

# ---- 바위·꽃(작은 소품): 단순 변환(줄이기 없음). rock_lo는 같은 모델 복사 ----
small('Rocks_Diffuse.png', 'rock.png', 128); small('Leaves.png', 'leaves.png', 128); small('Flowers.png', 'flowers.png', 128)
PROPS = [('rock', 'Rock_Medium_2', {'Rocks': 'rock.png'}, 0.95), ('flowers', 'Flower_3_Single', {'Leaves': 'leaves.png', 'Flowers': 'flowers.png'}, 0.55)]
for name, g, texmap, H in PROPS:
    j = json.load(open(os.path.join(SRC, g + '.gltf'))); shutil.copy(os.path.join(SRC, g + '.bin'), os.path.join(W, g + '.bin')); j['buffers'][0]['uri'] = g + '.bin'
    for m in j['materials']:
        m.pop('normalTexture', None); tex = j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]; j['images'][tex['source']]['uri'] = texmap[m['name']]
    p = os.path.join(W, name + '.gltf'); json.dump(j, open(p, 'w'))
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=p)
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    for o in meshes: o.parent = None
    for o in [o for o in bpy.context.scene.objects if o.type != 'MESH']: bpy.data.objects.remove(o)
    for o in meshes: bpy.context.view_layer.objects.active = o; o.select_set(True)
    if len(meshes) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; top = max(v.co.z for v in o.data.vertices); lowz = min(v.co.z for v in o.data.vertices); k = H / (top - lowz)
    o.scale = (k, k, k); bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices: v.co.z -= lowz * k   # 바닥을 0에 맞춤
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_image_format='AUTO', export_apply=True, export_yup=True)
    if name == 'rock': shutil.copy(os.path.join(OUT, 'rock.glb'), os.path.join(OUT, 'rock_lo.glb'))
    print(name, 'tris', sum(len(p.vertices) - 2 for p in o.data.polygons))

# ---- 후처리: glb 속 그림(bufferView)을 data: 주소로 바꾼다. 일부 보기 환경(미리보기 창 등)은 blob: 주소를 막아서 나무 그림을 못 읽는다 ----
import struct, base64
def inline_images(path):
    d = open(path, 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + jl]); bo = 20 + jl; bl = struct.unpack('<I', d[bo:bo + 4])[0]; binb = d[bo + 8:bo + 8 + bl]
    for im in j.get('images', []):
        if 'bufferView' in im:
            bv = j['bufferViews'][im.pop('bufferView')]; raw = binb[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
            im['uri'] = 'data:' + im.get('mimeType', 'image/png') + ';base64,' + base64.b64encode(raw).decode(); im.pop('mimeType', None)
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); binb += b'\0' * (-len(binb) % 4)
    out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(binb)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(binb)) + b'BIN\0' + binb
    open(path, 'wb').write(out)
for name in [j[0] for j in JOBS] + ['rock', 'flowers']:
    for suffix in ('', '_lo'):
        f = os.path.join(OUT, name + suffix + '.glb')
        if os.path.exists(f): inline_images(f)
print('inlined')
