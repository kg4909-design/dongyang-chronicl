"""KayKit Forest Nature Pack(CC0) → 게임용 glb (풀 2종·덤불 3종). 순수 파이썬(블렌더 불필요).
실행: python3 tools3d/import_forest.py /tmp/kz/Forest_Nature_Pack/KayKit_Forest_Nature_Pack_1.0_FREE
결과: public/models/kf_{g1,g2,b1,b2,b3}.glb  (그림은 128px 색표를 data: 주소로 안에 넣음)"""
import json, struct, base64, io, os, sys
from PIL import Image
SRC = os.path.join(sys.argv[1], 'Assets', 'gltf'); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models')
im = Image.open(os.path.join(SRC, 'forest_texture.png')).convert('RGBA').resize((128, 128), Image.NEAREST); bio = io.BytesIO(); im.save(bio, 'PNG'); URI = 'data:image/png;base64,' + base64.b64encode(bio.getvalue()).decode()
JOBS = {'kf_g1': 'Grass_1_A_Singlesided_Color1', 'kf_g2': 'Grass_2_A_Singlesided_Color1', 'kf_b1': 'Bush_1_A_Color1', 'kf_b2': 'Bush_2_A_Color1', 'kf_b3': 'Bush_4_A_Color1'}
for out, src in JOBS.items():
    j = json.load(open(os.path.join(SRC, src + '.gltf'))); b = open(os.path.join(SRC, src + '.bin'), 'rb').read()
    j['images'][0]['uri'] = URI; j['buffers'][0].pop('uri', None); j['buffers'][0]['byteLength'] = len(b)
    for m in j['materials']: m.pop('normalTexture', None)
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); b += b'\0' * (-len(b) % 4)
    d = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(b)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(b)) + b'BIN\0' + b
    open(os.path.join(OUT, out + '.glb'), 'wb').write(d); print(out, len(d) // 1024, 'KB')
