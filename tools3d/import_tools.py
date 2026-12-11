"""(도구·재료 모델) KayKit Adventurers 2.0 (CC0) -> 게임용 glb. 실행: python3 tools3d/import_kaykit.py /tmp/kk/KayKit_Adventurers_2.0_FREE
- 캐릭터 5종+후드 로그: 그림(팔레트)을 128px로 줄여 data: 주소로 glb 안에 넣음 -> public/models/kk_<이름>.glb
- 동작: 필요한 것만 골라 한 파일(kk_anims.glb) -> Idle_A, Walking_A, Running_A, Hit_A, Death_A, Interact, Throw
- 무기: sword/shield/bow/axe/staff -> kk_w_<이름>.glb"""
import json, struct, base64, io, os, sys
from PIL import Image
SRC = sys.argv[1]; SRC2 = sys.argv[2]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models')
def read_glb(p):
    d = open(p, 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + jl]); bo = 20 + jl; bl = struct.unpack('<I', d[bo:bo + 4])[0]; return j, d[bo + 8:bo + 8 + bl]
def write_glb(p, j, b):
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); b += b'\0' * (-len(b) % 4); j['buffers'] = [{'byteLength': len(b)}]
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    open(p, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(b)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(b)) + b'BIN\0' + b)
def small_png(path, px=128):
    im = Image.open(path).convert('RGB').resize((px, px), Image.NEAREST); buf = io.BytesIO(); im.save(buf, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
def compact(j, b, keep_acc):
    """쓰는 accessor만 남겨 새 버퍼를 만든다(accessor index 재배치)"""
    nb = bytearray(); newbv = []; newacc = []; amap = {}
    for ai in sorted(keep_acc):
        a = dict(j['accessors'][ai]); bv = j['bufferViews'][a['bufferView']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); size = bv['byteLength'] if 'byteStride' in bv else None
        esz = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']] * {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}[a['componentType']]
        stride = bv.get('byteStride', esz); raw = b''.join(b[off + i * stride: off + i * stride + esz] for i in range(a['count']))
        while len(nb) % 4: nb.append(0)
        newbv.append({'buffer': 0, 'byteOffset': len(nb), 'byteLength': len(raw)}); nb += raw; a['bufferView'] = len(newbv) - 1; a.pop('byteOffset', None); newacc.append(a); amap[ai] = len(newacc) - 1
    return newacc, newbv, bytes(nb), amap

def conv(gl, png, out):
    j = json.load(open(gl)); b = open(gl[:-5] + '.bin', 'rb').read(); j['images'][0]['uri'] = small_png(png, 64); j['images'][0].pop('bufferView', None); used = set()
    for m in j['meshes']:
        m.pop('weights', None)
        for p in m['primitives']: p.pop('targets', None); used.update(p['attributes'].values()); used.add(p['indices'])
    acc, bv, nb2, amap = compact(j, b, used)
    for m in j['meshes']:
        for p in m['primitives']: p['attributes'] = {k: amap[v] for k, v in p['attributes'].items()}; p['indices'] = amap[p['indices']]
    j['accessors'] = acc; j['bufferViews'] = bv; write_glb(os.path.join(OUT, out), j, nb2); print(out, os.path.getsize(os.path.join(OUT, out)))
T = os.path.join(SRC, 'Assets/gltf'); R = os.path.join(SRC2, 'Assets/gltf')
for nm in ('axe', 'pickaxe'): conv(os.path.join(T, nm + '.gltf'), os.path.join(T, 'tools_bits_texture.png'), 'kt_' + nm + '.glb')
import glob
rp = [f for f in glob.glob(os.path.join(R, '*.png'))][0]
for nm, g in (('stone', 'Stone_Chunks_Small'), ('ore', 'Copper_Nugget_Small'), ('iron', 'Iron_Nugget_Small'), ('log', 'Wood_Log_A')): conv(os.path.join(R, g + '.gltf'), rp, 'kt_' + nm + '.glb')
# 버섯(Quaternius Stylized Nature MegaKit, CC0): 선택 인자 3번째 = glTF 폴더
if len(sys.argv) > 3:
    Q = sys.argv[3]
    for nm, g in (('m1', 'Mushroom_Common'), ('m2', 'Mushroom_Laetiporus')): conv(os.path.join(Q, g + '.gltf'), os.path.join(Q, 'Mushrooms.png'), 'kt_mush' + nm[1] + '.glb')
