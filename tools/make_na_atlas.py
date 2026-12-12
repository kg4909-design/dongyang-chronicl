#!/usr/bin/env python3
"""Ninja Adventure(Pixel-Boy, CC0) 팩에서 게임에 쓸 조각만 모아 아틀라스 한 장으로 만들어요.
사용: python3 tools/make_na_atlas.py "<팩 폴더>" [바닥 규칙 json]
결과: art/na/atlas.png (미리보기용) + src/na_data.js (게임에 들어가는 base64 + 좌표)
팩 원본은 저장소에 넣지 않아요(필요한 조각만 atlas.png 로 남김, CC0)."""
import sys, json, base64, colorsys, pathlib, io
import numpy as np, cv2
from PIL import Image

root = pathlib.Path(__file__).resolve().parent.parent
PACK = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/nafull/Ninja Adventure - Asset Pack')
RULES = json.load(open(sys.argv[2] if len(sys.argv) > 2 else root / 'art/na/floor_rules.json'))
TS = PACK / 'Backgrounds/Tilesets/'
flo = Image.open(TS / 'TilesetFloor.png').convert('RGBA')
nat = Image.open(TS / 'TilesetNature.png').convert('RGBA')
hou = Image.open(TS / 'TilesetHouse.png').convert('RGBA')
wat = Image.open(TS / 'TilesetWater.png').convert('RGBA')

def keep_main(im):
    a = np.array(im)[:, :, 3]; m = (a > 0).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((3, 3), np.uint8)), connectivity=8)
    if n <= 2: return im
    best = 1 + int(np.argmax(st[1:, 4])); arr = np.array(im); arr[lab != best] = 0
    o = Image.fromarray(arr); bb = o.getbbox(); return o.crop(bb) if bb else o

def recolor(im, rule, ymax=None, ymin=0):
    arr = np.array(im).astype(np.float32) / 255; out = arr.copy(); h, w = arr.shape[:2]
    for y in range(ymin, ymax if ymax is not None else h):
        for x in range(w):
            r, g, b, a = arr[y, x]
            if a == 0: continue
            hh, ss, vv = colorsys.rgb_to_hsv(r, g, b)
            if vv < 0.22: continue
            res = rule(hh * 360, ss, vv)
            if res is None: continue
            nh, ns, nv = res; rr, gg, bb = colorsys.hsv_to_rgb((nh % 360) / 360, max(0, min(1, ns)), max(0, min(1, nv)))
            out[y, x, :3] = (rr, gg, bb)
    return Image.fromarray((out * 255).astype(np.uint8))

isred = lambda h, s: (h < 22 or h > 335) and s > 0.35
isorange = lambda h, s: 10 <= h <= 50 and s > 0.45
house_red = keep_main(hou.crop((192, 0, 256, 50))); house_or = keep_main(hou.crop((0, 0, 64, 50)))
ROOF = int(house_red.height * 0.56); RO2 = int(house_or.height * 0.55)
kr = recolor(house_red, lambda h, s, v: (222, 0.16 + 0.10 * (1 - v), v * 0.72) if isred(h, s) else None, ymax=ROOF)
def kwall(h, s, v):
    if isred(h, s): return (26, 0.55, v * 0.78)
    if 25 <= h <= 55 and s < 0.6: return (40, 0.07, min(1, v * 1.06 + 0.05))
kr = recolor(kr, kwall, ymin=ROOF)
kc = recolor(house_or, lambda h, s, v: (44, 0.50, min(1, v * 0.98)) if isorange(h, s) else None, ymax=RO2)
def mud(h, s, v):
    if s > 0.5 and 8 <= h <= 32: return (26, 0.50, v * 0.72)
    if 15 <= h <= 55 and s <= 0.5 and v > 0.45: return (40, 0.15, min(1, v * 1.14))
kc = recolor(kc, mud, ymin=RO2)
cn = recolor(house_red, lambda h, s, v: (175, 0.20, v * 0.62) if isred(h, s) else None, ymax=ROOF)
wood = keep_main(hou.crop((400, 226, 466, 306)))   # 큰 목조 집 → 나라별 지붕색
def roofhue(hue, sat, vf):
    return lambda h, s, v: (hue, sat, v * vf) if (8 <= h <= 40 and s > 0.25) else None
hall_kr = recolor(wood, roofhue(215, 0.16, 0.80), ymax=int(wood.height * 0.62))
hall_cn = recolor(wood, roofhue(2, 0.62, 0.95), ymax=int(wood.height * 0.62))
hall_jp = wood

SPRITES = {   # 이름: PIL 이미지
    'pine': keep_main(nat.crop((32, 0, 64, 32))), 'round': keep_main(nat.crop((256, 0, 288, 32))),
    'cherry_s': keep_main(nat.crop((224, 0, 256, 32))), 'pinegrp': keep_main(nat.crop((0, 32, 64, 76))),
    'big': keep_main(nat.crop((64, 32, 131, 76))), 'cherry': keep_main(nat.crop((192, 32, 258, 76))),
    'big2': keep_main(nat.crop((256, 32, 322, 76))), 'rock': keep_main(nat.crop((270, 222, 338, 272))),
    'h_kr': kr, 'h_kc': kc, 'h_cn': cn, 'h_jp': house_red, 'h_or': house_or,
    'hall_kr': hall_kr, 'hall_cn': hall_cn, 'hall_jp': hall_jp,
    'dome': keep_main(hou.crop((47, 127, 96, 161))), 'torii': keep_main(hou.crop((6, 80, 44, 114))),
    'shop': keep_main(hou.crop((304, 0, 368, 50))), 'thatch': keep_main(hou.crop((400, 112, 466, 193))),
}
CHARS = {'mu': 'FighterRed', 'ji': 'Monk2', 'jeong': 'Noble', 'mae': 'Villager4', 'npc1': 'Master', 'npc2': 'Child',
         'npc3': 'Hunter', 'npc4': 'Woman', 'npc5': 'OldMan', 'npc6': 'Villager', 'npc7': 'Princess', 'npc8': 'Boy'}
for k, name in CHARS.items():
    SPRITES['c_' + k] = Image.open(PACK / 'Actor/Character' / name / 'SpriteSheet.png').convert('RGBA')

for nm in ['Samurai', 'GladiatorBlue', 'Hunter', 'NinjaGreen', 'NinjaBlue', 'NinjaYellow', 'NinjaRed', 'NinjaDark', 'NinjaGray', 'Knight']:
    SPRITES['c_f_' + nm] = Image.open(PACK / 'Actor/Character' / nm / 'SpriteSheet.png').convert('RGBA')
for k, pth in {'a_wolf': 'Animal/Hyena/SpriteSheet.png', 'a_boar': 'Animal/WildBoar/SpriteSheet.png', 'a_tiger': 'Animal/CatOrange/SpriteSheet.png', 'a_bear': 'Monster/Bear/SpriteSheet.png'}.items():
    SPRITES[k] = Image.open(PACK / 'Actor' / pth).convert('RGBA')

def first_sheet(folder):
    fs = sorted((PACK / 'Actor' / folder).glob('SpriteSheet*.png')); return Image.open(fs[0]).convert('RGBA')
for k, nm in {'hare': 'Hamster', 'deer': 'Donkey', 'crane': 'Parrot', 'fox': 'DogOrange', 'monkey': 'Monkey'}.items():
    SPRITES['z_' + k] = first_sheet('Animal/' + nm)
for k, f in {'herb': 'Resource/Plant.png', 'stone': 'Resource/Rock.png', 'wood': 'Resource/Log.png', 'shell': 'Food/Shrimp.png'}.items():
    SPRITES['i_' + k] = Image.open(PACK / 'Items' / f).convert('RGBA')
SPRITES['boat'] = keep_main(Image.open(PACK / 'Backgrounds/Vehicles/Boat.png').convert('RGBA'))
_rk = SPRITES['rock'].copy(); _a = np.array(_rk)
for y in range(int(_rk.height * 0.42)):   # 백두산: 윗부분을 눈 색으로
    for x in range(_rk.width):
        if _a[y, x, 3]:
            r, g, b = _a[y, x, :3].astype(int)
            if r + g + b > 150: v = min(255, (r + g + b) // 3 + 90); _a[y, x, :3] = (v, v, min(255, v + 6))
SPRITES['rock_snow'] = Image.fromarray(_a)
_tp = Image.open(TS / 'TilesetTemple.png').convert('RGBA')
SPRITES['ruin'] = _tp.crop((128, 96, 176, 144)); SPRITES['t_wall'] = _tp.crop((70, 112, 86, 128))
def _tiger():
    sh = Image.open(PACK / 'Actor/Animal/Lion/SpriteSheetOrangeSide.png').convert('RGBA'); ar = np.array(sh)
    for y in range(ar.shape[0]):
        for x in range(ar.shape[1]):
            r, g, b, al = [int(v) for v in ar[y, x]]
            if not al: continue
            if (r, g, b) == (59, 54, 67): ar[y, x, :3] = (190, 88, 40)        # 갈기 어두운 색 -> 짙은 주황
            elif (r, g, b) == (78, 72, 74): ar[y, x, :3] = (228, 109, 58)      # 갈기 밝은 색 -> 주황
            elif (r, g, b) == (228, 109, 58) and x % 5 == 2 and 5 < y % 16 < 12: ar[y, x, :3] = (59, 40, 40)  # 줄무늬
    return Image.fromarray(ar)
SPRITES['z_tiger'] = _tiger()
from PIL import ImageDraw
def _quad(kind):
    """사슴·말을 직접 그린 오른쪽 보는 옆모습(2프레임 가로로 이어 붙임). 윤곽·색은 팩 팔레트와 맞춤."""
    W, H = 26, 22; out = Image.new('RGBA', (W * 2, H), (0, 0, 0, 0))
    deer = kind == 'deer'
    B = (204, 140, 78, 255) if deer else (150, 92, 52, 255); L = (243, 215, 170, 255) if deer else (176, 118, 72, 255)
    M = (110, 72, 44, 255) if deer else (46, 30, 24, 255); K = (20, 27, 27, 255)
    for f in range(2):
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        bx0, bx1, by0, by1 = (4, 16, 9, 14) if deer else (3, 17, 8, 14)
        d.ellipse((bx0, by0, bx1, by1), fill=B); d.rectangle((bx0 + 2, by1 - 2, bx1 - 2, by1), fill=L)
        d.polygon([(bx1 - 2, by0 + 1), (bx1 + 2, by0 - 5), (bx1 + 4, by0 - 5), (bx1 + 2, by0 + 3)], fill=B)       # 목
        hx = bx1 + 3
        d.ellipse((hx - 1, by0 - 8, hx + 4, by0 - 4), fill=B); d.rectangle((hx + 3, by0 - 6, hx + 6, by0 - 4), fill=L)   # 머리·주둥이
        d.point((hx + 3, by0 - 6), fill=K)
        lo = 1 if f else 0
        for lx, ph in ((bx0 + 1, 0), (bx0 + 3, 1), (bx1 - 4, 1), (bx1 - 2, 0)):
            yo = lo if ph else -lo; d.rectangle((lx, by1 - 1, lx + 1, by1 + 5 + yo), fill=B); d.point((lx, by1 + 5 + yo), fill=M)
        if deer:
            for (sx, sy) in ((7, 10), (10, 9), (12, 11), (8, 12)): d.point((sx, sy), fill=(255, 246, 228, 255))
            d.point((bx0 - 1, by0 + 1), fill=(255, 246, 228, 255)); d.point((bx0 - 1, by0 + 2), fill=(255, 246, 228, 255))
            for (ax, ay) in ((hx, by0 - 9), (hx - 1, by0 - 11), (hx + 1, by0 - 12), (hx + 2, by0 - 9), (hx + 3, by0 - 11), (hx + 4, by0 - 12)): d.point((ax, ay), fill=M)
        else:
            d.rectangle((bx1 - 1, by0 - 6, bx1 + 1, by0 + 1), fill=M); d.rectangle((bx0 - 3, by0 + 1, bx0, by0 + 6), fill=M)   # 갈기·꼬리
            d.point((hx, by0 - 9), fill=B); d.point((hx + 1, by0 - 9), fill=B)
        a = np.array(im); m = (a[:, :, 3] > 0).astype(np.uint8)
        e = cv2.dilate(m, np.ones((3, 3), np.uint8)) - m
        a[e > 0] = K; out.paste(Image.fromarray(a), (f * W, 0))
    return out
_st = Image.new('RGBA', (46, 42), (0, 0, 0, 0)); _st.alpha_composite(hou.crop((256, 236, 302, 252)), (0, 0)); _st.alpha_composite(hou.crop((256, 254, 302, 280)), (0, 16)); SPRITES['stall'] = _st
_inf = Image.open(PACK / 'Backgrounds/Tilesets/Interior/TilesetInteriorFloor.png').convert('RGBA')
for _k, (_c, _r) in {'in_f0': (7, 1), 'in_f1': (8, 1), 'in_f2': (8, 7)}.items(): SPRITES[_k] = _inf.crop((_c * 16, _r * 16, _c * 16 + 16, _r * 16 + 16))   # 집 안 바닥(벽돌무늬)
SPRITES['z_deer'] = _quad('deer'); SPRITES['z_horse'] = _quad('horse')

def tile(sh, c, r): return sh.crop((c * 16, r * 16, c * 16 + 16, r * 16 + 16))
TILES = {}
for i, (c, r) in enumerate([(0, 12), (1, 12), (2, 12), (3, 12), (4, 12), (2, 11), (3, 11)]): TILES['grass%d' % i] = tile(flo, c, r)
for i, (c, r) in enumerate([(0, 11), (1, 11), (2, 10), (3, 10), (4, 10), (5, 10)]): TILES['deco%d' % i] = tile(nat, c, r)
BLOCKS = {'dirt': flo.crop((0, 7 * 16, 11 * 16, 13 * 16)), 'sand': flo.crop((0, 0, 11 * 16, 6 * 16))}

# ---- 아틀라스 배치(선반 방식) ----
items = []
for k, im in SPRITES.items(): items.append((k, im))
for k, im in BLOCKS.items(): items.append(('b_' + k, im))
for k, im in TILES.items(): items.append(('t_' + k, im))
items.sort(key=lambda kv: -kv[1].height)
AW = 512; x = y = 0; rowh = 0; pos = {}
for k, im in items:
    if x + im.width > AW: x = 0; y += rowh + 1; rowh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + 1; rowh = max(rowh, im.height)
AH = y + rowh
atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
for k, im in items: atlas.paste(im, tuple(pos[k][:2]))
(root / 'art/na').mkdir(parents=True, exist_ok=True); atlas.save(root / 'art/na/atlas.png')

# 바닥 규칙: 8방향 이웃 비트 → 블록 안 (칸,줄)
names = ['top_side', 'top_right_corner', 'right_side', 'bottom_right_corner', 'bottom_side', 'bottom_left_corner', 'left_side', 'top_left_corner']
lut = {}
for k, v in RULES.items():
    if v['terrain'] != 1: continue
    c, r = map(int, k.split(',')); sig = ''.join('1' if v[n] else '0' for n in names)
    if 7 <= r < 13 and c < 11: lut.setdefault(sig, [c, r - 7])
buf = io.BytesIO(); atlas.save(buf, 'PNG')
b64 = base64.b64encode(buf.getvalue()).decode()
js = '/* 자동 생성: tools/make_na_atlas.py · Ninja Adventure by Pixel-Boy (CC0) */\nconst NA_PNG = "data:image/png;base64,' + b64 + '";\nconst NA_POS = ' + json.dumps(pos, separators=(',', ':')) + ';\nconst NA_LUT = ' + json.dumps(lut, separators=(',', ':')) + ';\n'
(root / 'src/na_data.js').write_text(js, encoding='utf8')
print('atlas', atlas.size, 'png', len(buf.getvalue()) // 1024, 'KB', 'lut', len(lut), 'sprites', len(SPRITES))
