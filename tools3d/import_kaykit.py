"""KayKit Adventurers 2.0 (CC0) -> 게임용 glb. 실행: python3 tools3d/import_kaykit.py /tmp/kk/KayKit_Adventurers_2.0_FREE
- 캐릭터 5종+후드 로그: 그림(팔레트)을 128px로 줄여 data: 주소로 glb 안에 넣음 -> public/models/kk_<이름>.glb
- 동작: 필요한 것만 골라 한 파일(kk_anims.glb) -> Idle_A, Walking_A, Running_A, Hit_A, Death_A, Interact, Throw
- 무기: sword/shield/bow/axe/staff -> kk_w_<이름>.glb"""
import json, struct, base64, io, os, sys
from PIL import Image
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models')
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
# ---- 캐릭터 ----
for nm, tex in (('knight', 'knight'), ('barbarian', 'barbarian'), ('mage', 'mage'), ('ranger', 'ranger'), ('rogue_hooded', 'rogue')):
    f = {'rogue_hooded': 'Rogue_Hooded'}.get(nm, nm.capitalize()); j, b = read_glb(os.path.join(SRC, 'Characters/gltf', f + '.glb'))
    j['images'][0]['uri'] = small_png(os.path.join(SRC, 'Characters/gltf', tex + '_texture.png')); j['images'][0].pop('bufferView', None); j['images'][0].pop('mimeType', None)
    j.pop('animations', None); used = set()
    for m in j['meshes']:
        for p in m['primitives']:
            used.update(p['attributes'].values()); used.add(p['indices'])
    for s in j['skins']: used.add(s['inverseBindMatrices'])
    acc, bv, nb, amap = compact(j, b, used)
    for m in j['meshes']:
        for p in m['primitives']:
            p['attributes'] = {k: amap[v] for k, v in p['attributes'].items()}; p['indices'] = amap[p['indices']]
    for s in j['skins']: s['inverseBindMatrices'] = amap[s['inverseBindMatrices']]
    j['accessors'] = acc; j['bufferViews'] = bv; write_glb(os.path.join(OUT, 'kk_' + nm + '.glb'), j, nb); print('char', nm, os.path.getsize(os.path.join(OUT, 'kk_' + nm + '.glb')))
# ---- 동작 ----
KEEP = ['Idle_A', 'Walking_A', 'Running_A', 'Hit_A', 'Death_A', 'Interact', 'Throw']
allj = None; clips = []
for f in ('General', 'MovementBasic'):
    j, b = read_glb(os.path.join(SRC, 'Animations/gltf/Rig_Medium', 'Rig_Medium_' + f + '.glb'))
    for a in j['animations']:
        if a['name'] in KEEP: clips.append((j, b, a))
base = clips[0][0]; used = []; plan = []
nb = bytearray(); newacc = []; newbv = []; anims = []
for j, b, a in clips:
    need = set()
    for s in a['samplers']: need.add(s['input']); need.add(s['output'])
    acc, bv, bb, amap = compact(j, b, need)
    while len(nb) % 4: nb.append(0)
    ao = len(newacc); bo = len(newbv); base_off = len(nb)
    for x in acc: x = dict(x); x['bufferView'] += bo; newacc.append(x)
    for x in bv: x = dict(x); x['byteOffset'] += base_off; newbv.append(x)
    nb += bb
    anims.append({'name': a['name'], 'channels': [{'sampler': c['sampler'], 'target': c['target']} for c in a['channels']], 'samplers': [{'input': amap[s['input']] + ao, 'output': amap[s['output']] + ao, 'interpolation': s.get('interpolation', 'LINEAR')} for s in a['samplers']]})
out = {'asset': {'version': '2.0'}, 'scene': base.get('scene', 0), 'scenes': base['scenes'], 'nodes': base['nodes'], 'accessors': newacc, 'bufferViews': newbv, 'animations': anims}
# 뼈대만 남기기(메시·스킨 참조 제거)
for n in out['nodes']: n.pop('mesh', None); n.pop('skin', None)
write_glb(os.path.join(OUT, 'kk_anims.glb'), out, bytes(nb)); print('anims', len(anims), os.path.getsize(os.path.join(OUT, 'kk_anims.glb')))
# ---- 무기 ----
for nm, g, tex in (('sword', 'sword_1handed', 'knight'), ('shield', 'shield_round', 'knight'), ('bow', 'bow_withString', 'ranger'), ('axe', 'axe_1handed', 'barbarian'), ('staff', 'staff', 'mage')):
    j = json.load(open(os.path.join(SRC, 'Assets/gltf', g + '.gltf'))); b = open(os.path.join(SRC, 'Assets/gltf', g + '.bin'), 'rb').read()
    j['images'][0]['uri'] = small_png(os.path.join(SRC, 'Assets/gltf', tex + '_texture.png')); used = set()
    for m in j['meshes']:
        m.pop('weights', None)
        for p in m['primitives']: p.pop('targets', None); used.update(p['attributes'].values()); used.add(p['indices'])
    acc, bv, nb2, amap = compact(j, b, used)
    for m in j['meshes']:
        for p in m['primitives']: p['attributes'] = {k: amap[v] for k, v in p['attributes'].items()}; p['indices'] = amap[p['indices']]
    j['accessors'] = acc; j['bufferViews'] = bv; write_glb(os.path.join(OUT, 'kk_w_' + nm + '.glb'), j, nb2); print('weapon', nm, os.path.getsize(os.path.join(OUT, 'kk_w_' + nm + '.glb')))
