/* ===================== 우리 집: 걸어다니는 방 + 가구 꾸미기 + 도시마다 집 =====================
   - 집은 도시(마을) 단위예요: p.homes[도시id] = { items:[{id,c,r,f}] }, p.homeOwn[도시id]=1 (시작 도시는 처음부터 내 집).
     집은 가문 단위로 이어져서 시대가 바뀌어도 그대로예요. 물건을 놓으면 돈이 줄고, 거두면 값의 절반이 돌아와요.
   - 장면은 12×14칸(한 칸 32px): 위 벽(0~1줄) · 방 바닥(2~7줄) · 앞벽(8줄, 가운데 문) · 마당(9~12줄) · 울타리(13줄, 가운데 대문=나가는 곳).
   - 물건 그림은 사각형 목록(HSP)으로 그려서 윤곽선을 자동으로 둘러요. 상태 변경은 GSM.dispatch('HOME_*')에서만 해요. */
const HROOMS = [{ k: 'y', n: '마당', ic: '🌳' }, { k: 'm', n: '안채', ic: '🏠' }, { k: 's', n: '사랑채', ic: '📚' }];   /* r: 물건이 놓이는 곳(y=마당, m·s=방 안) */
const HITEMS = [
  /* 마당 */
  { id: 'jang', r: 'y', ic: '🏺', n: '장독대', p: 40, e: 1, d: '된장·간장 같은 장을 담가 두던 장독들이 모인 곳이에요.' },
  { id: 'jeolgu', r: 'y', ic: '🪨', n: '돌절구', p: 35, e: 1, d: '곡식을 찧던 도구예요. 절구에 절굿공이로 곡식을 빻았어요.' },
  { id: 'flower', r: 'y', ic: '🌸', n: '꽃밭', p: 30, e: 1, d: '마당 한쪽에 계절 꽃을 가꾸던 작은 꽃밭이에요.' },
  { id: 'tree', r: 'y', ic: '🌳', n: '감나무', p: 50, e: 1, d: '마당에 심어 가을에 감을 따 먹던 나무예요.' },
  { id: 'hen', r: 'y', ic: '🐔', n: '닭', p: 25, e: 1, d: '마당에서 닭을 키우며 달걀을 얻었어요.' },
  { id: 'sotdae', r: 'y', ic: '🦆', n: '솟대', p: 70, e: 1, d: '긴 장대 끝에 나무 새를 얹어 마을의 평안을 빌던 상징물이에요.' },
  { id: 'pond', r: 'y', ic: '🪷', n: '연못', p: 90, e: 2, d: '연꽃을 띄우고 물고기를 기르던 못이에요. 양반집 정원에서 볼 수 있었어요.' },
  { id: 'dog', r: 'y', ic: '🐕', n: '삽살개', p: 60, e: 2, d: '집을 지키던 우리나라 토종개로 알려져 있어요.' },
  /* 안채 */
  { id: 'lamp', r: 'm', ic: '🏮', n: '등잔', p: 30, e: 1, d: '기름을 태워 방을 밝히던 등잔이에요.' },
  { id: 'hwaro', r: 'm', ic: '🔥', n: '화로', p: 45, e: 1, d: '숯불을 담아 방을 데우고 음식을 데우던 그릇이에요.' },
  { id: 'banda', r: 'm', ic: '📦', n: '반닫이', p: 55, e: 1, d: '앞면 위쪽 반만 열리는 우리나라 전통 수납 가구예요.' },
  { id: 'mirror', r: 'm', ic: '🪞', n: '경대', p: 60, e: 1, d: '거울을 달아 머리를 빗고 단장하던 작은 화장대예요.' },
  { id: 'bed', r: 'm', ic: '🛏️', n: '이부자리', p: 70, e: 1, d: '온돌방 바닥에 이불을 깔고 잠을 잤어요.' },
  { id: 'loom', r: 'm', ic: '🧵', n: '베틀', p: 90, e: 1, d: '실로 천을 짜던 도구예요. 옛 가정의 중요한 살림 도구였어요.' },
  { id: 'screen', r: 'm', ic: '🖼️', n: '병풍', p: 80, e: 2, d: '여러 폭을 이어 방을 가리거나 꾸미던 접이식 가림막이에요.' },
  { id: 'cheongja', r: 'm', ic: '🏺', n: '고려청자', p: 130, e: 3, d: '고려 시대에 발달한 푸른빛 도자기예요. 고려의 대표 문화유산이에요.' },
  { id: 'baekja', r: 'm', ic: '🏺', n: '조선백자', p: 130, e: 4, d: '조선 시대에 널리 만들어진 흰빛 도자기예요.' },
  /* 사랑채 */
  { id: 'seoan', r: 's', ic: '📜', n: '서안', p: 70, e: 1, d: '책을 올려 놓고 읽던 낮은 책상이에요.' },
  { id: 'ink', r: 's', ic: '🖌️', n: '문방사우', p: 50, e: 1, d: '종이·붓·먹·벼루, 글쓰기에 쓰던 네 가지 벗이에요.' },
  { id: 'books', r: 's', ic: '📚', n: '책장', p: 90, e: 1, d: '책을 꽂아 두던 장이에요. 공부하는 집안의 자랑이었어요.' },
  { id: 'baduk', r: 's', ic: '⚫', n: '바둑판', p: 60, e: 1, d: '검은 돌과 흰 돌로 승부를 겨루던 오래된 놀이판이에요.' },
  { id: 'sword', r: 's', ic: '🗡️', n: '비파형 동검', p: 100, e: 1, d: '고조선을 대표하는 청동 검으로, 날 모양이 비파를 닮았어요.' },
  { id: 'gayageum', r: 's', ic: '🎼', n: '가야금', p: 120, e: 2, d: '가야의 악기로 전해지며, 열두 줄을 뜯어 연주해요.' },
  { id: 'mural', r: 's', ic: '🎴', n: '고분벽화 족자', p: 110, e: 2, d: '고구려 무덤 안 벽에 그려진 그림을 본뜬 족자예요.' },
  { id: 'tripitaka', r: 's', ic: '🪵', n: '대장경 목판', p: 140, e: 3, d: '고려 사람들이 나무판에 새긴 팔만대장경의 목판을 본뜬 거예요.' },
  { id: 'hangul', r: 's', ic: '🔤', n: '훈민정음 족자', p: 140, e: 4, d: '조선 세종 때 만든 우리 글자, 훈민정음을 적은 족자예요.' }
];

const HFP = { pond: [2, 2], bed: [2, 1], screen: [2, 1], gayageum: [2, 1] };   /* 물건이 차지하는 칸(가로,세로). 없으면 1×1 */
HITEMS.forEach(function (it) { it.fp = HFP[it.id] || [1, 1]; });
const HID = {}; HITEMS.forEach(function (it) { HID[it.id] = it; });
const HCOLS = 12, HROWS = 14, HT = 32, HDOOR = [5, 6];
const HZONE = { y: [9, 12], m: [2, 7], s: [2, 7] };      /* 물건 종류별로 놓을 수 있는 줄 범위 */
const HTIER = [[10, '아늑한 집'], [25, '번듯한 가문집'], [45, '명문가의 집']];
const HPRICE = [300, 500, 800, 1200, 1600];             /* 두 번째·세 번째… 도시 집 값 */
function HOME_TIERS() { return HTIER.length; }

/* ---- 데이터 ---- */
function homeInit(p) {
  if (!p.homes) p.homes = {}; if (!p.homeOwn) p.homeOwn = {};
  if (!Object.keys(p.homeOwn).length) { const st = ERAS[0].start; p.homeOwn[st] = 1; p.homes[st] = { items: [] }; }
  if (!p.homeMig) {   /* 예전 칸 방식 집은 시작 도시 집으로 옮겨요 */
    p.homeMig = 1; const st = Object.keys(p.homeOwn)[0], H = p.homes[st] || (p.homes[st] = { items: [] }), old = p.home || {};
    ['y', 'm', 's'].forEach(function (k) { (old[k] || []).forEach(function (x) { const it = HID[x.id]; if (!it) return; const s = homeFindSpot(H, it); if (s) H.items.push({ id: x.id, c: s[0], r: s[1], f: 0 }); }); });
    p.home = { y: [], m: [], s: [] };
  }
  return p.homes;
}
function homeOf(p, node) { homeInit(p); return p.homes[node] || null; }
function homeCount(p) { return Object.keys(homeInit(p) && p.homeOwn).length; }
function homeNextPrice(p) { const n = homeCount(p) - 1; return HPRICE[Math.min(HPRICE.length - 1, Math.max(0, n))]; }
function homeScore(p) { let s = 0; homeInit(p); Object.keys(p.homes).forEach(function (k) { p.homes[k].items.forEach(function (x) { s += Math.round(HID[x.id].p / 10); }); }); return s; }
function homeBlockedStatic(c, r) {   /* 벽·울타리·가장자리 */
  if (c < 1 || c > HCOLS - 2 || r < 2 || r > HROWS - 2) return true; if (r === 8) return HDOOR.indexOf(c) < 0; return false;
}
function homeOcc(H, skip) {
  const o = {}; H.items.forEach(function (x) { if (x === skip) return; const f = HID[x.id].fp; for (let a = 0; a < f[0]; a++) for (let b = 0; b < f[1]; b++) o[(x.c + a) + ',' + (x.r + b)] = x; }); return o;
}
function homeCanPlace(H, it, c, r) {
  const z = HZONE[it.r], occ = homeOcc(H);
  for (let a = 0; a < it.fp[0]; a++) for (let b = 0; b < it.fp[1]; b++) {
    const cc = c + a, rr = r + b; if (homeBlockedStatic(cc, rr) || rr < z[0] || rr > z[1] || occ[cc + ',' + rr]) return false;
    if (HDOOR.indexOf(cc) >= 0 && rr >= 7) return false;      /* 문으로 가는 길은 비워 둬요 */
  } return true;
}
function homeFindSpot(H, it) { const z = HZONE[it.r]; for (let r = z[0]; r <= z[1]; r++) for (let c = 1; c <= HCOLS - 2; c++) if (homeCanPlace(H, it, c, r)) return [c, r]; return null; }
function homeBuy(p, node) {
  homeInit(p); const n = NODEMAP[node]; if (!n || n.t !== 'town' || p.homeOwn[node]) return false; const pr = homeNextPrice(p); if (p.coin < pr) return false;
  p.coin -= pr; p.homeOwn[node] = 1; p.homes[node] = { items: [] }; p.deeds.push({ era: S.era, text: n.n[S.era - 1] + '에 집을 샀어요' }); GSM.saveNow(); UI.emit('hud'); return true;
}
function homePlace(p, node, c, r, id) {
  const H = homeOf(p, node), it = HID[id]; if (!H || !it || it.e > S.era || p.coin < it.p || !homeCanPlace(H, it, c, r)) return null;
  p.coin -= it.p; H.items.push({ id: id, c: c, r: r, f: 0 });
  const sc = homeScore(p), res = { tier: null };
  while (p.homeTier < HOME_TIERS() && sc >= HTIER[p.homeTier][0]) { const t = HTIER[p.homeTier]; p.homeTier++; res.tier = t[1]; p.titles.push({ era: S.era, name: t[1] }); p.stats[SKEYS[p.homeTier % 4]] += 1; p.deeds.push({ era: S.era, text: '집이 「' + t[1] + '」이(가) 됐어요' }); }
  GSM.saveNow(); UI.emit('hud'); return res;
}
function homeItemAt(H, c, r) { return homeOcc(H)[c + ',' + r] || null; }
function homeTake(p, node, c, r) {
  const H = homeOf(p, node); if (!H) return false; const x = homeItemAt(H, c, r); if (!x) return false;
  p.coin += Math.floor(HID[x.id].p / 2); H.items.splice(H.items.indexOf(x), 1); GSM.saveNow(); UI.emit('hud'); return true;
}
function homeFlip(p, node, c, r) { const H = homeOf(p, node); if (!H) return false; const x = homeItemAt(H, c, r); if (!x) return false; x.f = x.f ? 0 : 1; GSM.saveNow(); return true; }

/* ---- 물건 그림: 사각형 목록 → 윤곽선 자동 ---- */
const HK = '#14181b', HC = { wd: '#a8683a', wl: '#d9a066', wk: '#7a4a1c', st: '#9aa6b3', sl: '#c9d3de', sk: '#566170', cr: '#efe2c0', cd: '#cdb98a', rd: '#c0392b', rl: '#e8604f', bl: '#3b78d8', gn: '#3fa24a', gl: '#7fcf6a', yl: '#e2b030', yh: '#ffe58a', pk: '#f08aa8', wh: '#f4f0e6', bk: '#3a3a40', br: '#8a5a2b', cel: '#8fd4b4', or: '#e08a2c' };
function hEll(col, cx, cy, rx, ry) { const o = []; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.0001))); if (w > 0) o.push([col, cx - w, cy + y, w * 2, 1]); } return o; }
function hJar(x, y, w, h, col, hi) { return [[col, x + 1, y, w - 2, 2], [col, x, y + 2, w, h - 2], [hi, x + 1, y + 3, 1, Math.max(1, h - 5)]]; }
const HSP = {   /* id: [가로, 세로(점), [색, x, y, w, h]…]  — 한 점 = 2px */
  jang: [16, 14, [].concat(hJar(0, 6, 6, 8, HC.wd, HC.wl), hJar(5, 3, 7, 11, HC.wd, HC.wl), hJar(11, 7, 5, 7, HC.wd, HC.wl), [[HC.wk, 6, 3, 5, 1], [HC.wk, 1, 6, 4, 1], [HC.wk, 12, 7, 3, 1]])],
  jeolgu: [12, 10, [[HC.st, 0, 3, 12, 7], [HC.sk, 2, 3, 8, 2], [HC.sl, 1, 5, 1, 4], [HC.sk, 0, 9, 12, 1], [HC.wd, 8, 0, 2, 5], [HC.wl, 8, 0, 1, 5]]],
  flower: [16, 10, [[HC.wk, 0, 5, 16, 5], [HC.br, 1, 5, 14, 4], [HC.gn, 3, 3, 1, 3], [HC.pk, 2, 1, 3, 3], [HC.gn, 8, 2, 1, 4], [HC.yl, 7, 0, 3, 3], [HC.gn, 12, 3, 1, 3], [HC.rd, 11, 1, 3, 3], [HC.gn, 5, 4, 1, 2], [HC.wh, 5, 3, 2, 2]]],
  tree: [16, 30, [[HC.wk, 7, 16, 3, 13], [HC.br, 7, 16, 1, 13], [HC.wk, 5, 27, 7, 2]].concat(hEll(HC.gn, 8, 10, 8, 7), hEll(HC.gl, 6, 6, 4, 3), [[HC.or, 4, 9, 2, 2], [HC.or, 11, 7, 2, 2], [HC.or, 8, 13, 2, 2], [HC.or, 3, 13, 2, 2], [HC.or, 12, 12, 2, 2]])],
  hen: [10, 10, [[HC.wh, 2, 3, 6, 5], [HC.wh, 6, 1, 3, 3], [HC.yl, 9, 2, 1, 1], [HC.rd, 7, 0, 2, 1], [HC.wh, 0, 2, 2, 4], [HC.yl, 3, 8, 1, 2], [HC.yl, 6, 8, 1, 2], [HC.cd, 3, 5, 4, 1]]],
  sotdae: [8, 22, [[HC.wk, 3, 6, 2, 16], [HC.br, 1, 2, 5, 4], [HC.br, 5, 1, 2, 2], [HC.yl, 7, 2, 1, 1], [HC.st, 1, 20, 6, 2], [HC.wl, 3, 6, 1, 14]]],
  pond: [32, 28, [].concat(hEll(HC.sk, 16, 18, 16, 10), hEll(HC.st, 16, 17, 15, 9), hEll('#4f9ee8', 16, 17, 12, 7), hEll('#8fd0ff', 11, 15, 4, 2), hEll(HC.gn, 10, 19, 3, 2), hEll(HC.gn, 21, 16, 3, 2), [[HC.pk, 20, 14, 2, 2], [HC.wh, 22, 21, 3, 1]])],
  dog: [14, 10, [].concat(hEll('#d8d0c0', 6, 6, 6, 3), hEll('#d8d0c0', 12, 4, 2, 3), [[HC.bk, 13, 4, 1, 1], [HC.bk, 14, 5, 1, 1], [HC.bk, 11, 1, 1, 2], [HC.sl, 1, 3, 2, 2], [HC.cd, 3, 8, 1, 2], [HC.cd, 9, 8, 1, 2], [HC.cd, 5, 8, 1, 2]])],
  lamp: [8, 14, [[HC.wk, 1, 0, 6, 1], [HC.yh, 1, 1, 6, 6], [HC.yl, 3, 3, 2, 3], [HC.wk, 1, 7, 6, 1], [HC.wk, 3, 8, 2, 4], [HC.wk, 1, 12, 6, 2]]],
  hwaro: [12, 10, [[HC.sk, 1, 3, 10, 6], [HC.bk, 2, 3, 8, 2], [HC.rd, 3, 2, 6, 2], [HC.or, 4, 1, 4, 1], [HC.yh, 5, 0, 2, 1], [HC.sk, 2, 9, 2, 1], [HC.sk, 8, 9, 2, 1]]],
  banda: [16, 13, [[HC.wd, 0, 3, 16, 10], [HC.wl, 0, 3, 16, 2], [HC.wk, 0, 8, 16, 1], [HC.yl, 6, 6, 4, 3], [HC.yh, 7, 5, 2, 1], [HC.wk, 1, 12, 2, 1], [HC.wk, 13, 12, 2, 1]]],
  mirror: [12, 16, [[HC.wk, 2, 0, 8, 8], [HC.sl, 3, 1, 6, 6], [HC.wh, 4, 2, 2, 2], [HC.wd, 1, 8, 10, 8], [HC.wk, 1, 12, 10, 1], [HC.yl, 5, 10, 2, 1], [HC.yl, 5, 14, 2, 1]]],
  bed: [32, 12, [[HC.cr, 0, 3, 32, 9], [HC.cd, 0, 11, 32, 1], [HC.rd, 0, 3, 22, 9], [HC.rl, 0, 3, 22, 2], [HC.yl, 4, 7, 14, 1], [HC.wh, 24, 4, 7, 5], [HC.cd, 24, 8, 7, 1]]],
  loom: [16, 18, [[HC.wk, 0, 2, 2, 16], [HC.wk, 14, 2, 2, 16], [HC.wk, 0, 2, 16, 2], [HC.wd, 2, 8, 12, 2], [HC.wh, 3, 4, 1, 4], [HC.wh, 6, 4, 1, 4], [HC.wh, 9, 4, 1, 4], [HC.wh, 12, 4, 1, 4], [HC.rd, 3, 10, 10, 5], [HC.wl, 4, 15, 8, 3]]],
  screen: [32, 22, [[HC.wk, 0, 2, 32, 20], [HC.cr, 1, 3, 6, 18], [HC.cr, 9, 3, 6, 18], [HC.cr, 17, 3, 6, 18], [HC.cr, 25, 3, 6, 18], [HC.gn, 2, 13, 4, 5], [HC.pk, 10, 6, 3, 3], [HC.gn, 10, 12, 4, 6], [HC.bl, 18, 5, 4, 4], [HC.gn, 18, 13, 4, 5], [HC.rd, 26, 6, 3, 3], [HC.gn, 26, 12, 4, 6]]],
  cheongja: [8, 14, [].concat(hJar(0, 4, 8, 10, HC.cel, '#cdeedd'), [[HC.cel, 2, 0, 4, 4], [HC.cel, 1, 0, 6, 1], ['#6aa88a', 2, 8, 4, 1]])],
  baekja: [8, 14, [].concat(hJar(0, 4, 8, 10, HC.wh, '#ffffff'), [[HC.wh, 2, 0, 4, 4], [HC.wh, 1, 0, 6, 1], [HC.bl, 2, 8, 4, 1], [HC.bl, 3, 10, 2, 1]])],
  seoan: [16, 10, [[HC.wd, 0, 3, 16, 3], [HC.wl, 0, 3, 16, 1], [HC.wk, 1, 6, 2, 4], [HC.wk, 13, 6, 2, 4], [HC.cr, 4, 1, 8, 2], [HC.rd, 3, 1, 1, 2], [HC.rd, 12, 1, 1, 2]]],
  ink: [12, 8, [[HC.bk, 0, 3, 7, 4], [HC.sk, 1, 3, 4, 1], [HC.wk, 8, 0, 1, 6], [HC.bk, 8, 5, 1, 2], [HC.wh, 7, 2, 5, 5], [HC.cd, 7, 6, 5, 1]]],
  books: [16, 22, [[HC.wd, 0, 0, 16, 22], [HC.wk, 2, 2, 12, 18], [HC.wd, 2, 8, 12, 1], [HC.wd, 2, 14, 12, 1], [HC.rd, 3, 3, 2, 5], [HC.bl, 5, 4, 2, 4], [HC.gn, 7, 3, 2, 5], [HC.yl, 9, 4, 2, 4], [HC.wh, 11, 3, 2, 5], [HC.bl, 3, 10, 2, 4], [HC.rd, 5, 9, 2, 5], [HC.cr, 7, 10, 3, 4], [HC.gn, 10, 9, 2, 5], [HC.yl, 3, 16, 3, 4], [HC.rd, 6, 15, 2, 5], [HC.bl, 8, 16, 2, 4], [HC.cr, 10, 15, 3, 5]]],
  baduk: [16, 10, [[HC.wl, 0, 2, 16, 6], [HC.wk, 0, 2, 16, 1], [HC.wk, 3, 3, 1, 4], [HC.wk, 7, 3, 1, 4], [HC.wk, 11, 3, 1, 4], [HC.bk, 4, 4, 2, 2], [HC.wh, 8, 3, 2, 2], [HC.bk, 10, 5, 2, 2], [HC.wk, 1, 8, 2, 2], [HC.wk, 13, 8, 2, 2]]],
  sword: [8, 18, [[HC.wk, 0, 14, 8, 4], [HC.wd, 0, 14, 8, 1], ['#c98a3a', 3, 1, 2, 12], ['#e8b45a', 3, 1, 1, 12], [HC.yl, 2, 12, 4, 1], [HC.wk, 3, 13, 2, 2]]],
  gayageum: [32, 8, [[HC.wd, 0, 2, 32, 6], [HC.wl, 0, 2, 32, 1], [HC.wk, 0, 2, 2, 6], [HC.wk, 30, 2, 2, 6], [HC.wh, 2, 3, 28, 1], [HC.wh, 2, 5, 28, 1], [HC.rd, 8, 2, 1, 5], [HC.rd, 14, 2, 1, 5], [HC.rd, 20, 2, 1, 5], [HC.rd, 26, 2, 1, 5]]],
  mural: [12, 20, [[HC.wk, 0, 0, 12, 2], [HC.cr, 1, 2, 10, 16], [HC.wk, 0, 18, 12, 2], [HC.rd, 3, 5, 6, 4], [HC.bl, 4, 10, 4, 5], [HC.gn, 2, 14, 3, 3], [HC.yl, 8, 12, 2, 2]]],
  tripitaka: [12, 14, [[HC.wd, 0, 0, 12, 4], [HC.wl, 0, 0, 12, 1], [HC.wk, 2, 2, 8, 1], [HC.wd, 1, 5, 11, 4], [HC.wl, 1, 5, 11, 1], [HC.wk, 3, 7, 7, 1], [HC.wd, 0, 10, 12, 4], [HC.wl, 0, 10, 12, 1], [HC.wk, 2, 12, 8, 1]]],
  hangul: [12, 20, [[HC.wk, 0, 0, 12, 2], [HC.cr, 1, 2, 10, 16], [HC.wk, 0, 18, 12, 2], [HC.rd, 3, 3, 6, 2], [HC.bk, 3, 7, 1, 8], [HC.bk, 5, 7, 1, 8], [HC.bk, 7, 7, 1, 8], [HC.bk, 9, 7, 1, 8]]]
};
const HIMG = {};
function homeImg(id) {
  if (HIMG[id]) return HIMG[id]; const d = HSP[id], w = d[0], h = d[1], c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2; const g = c.getContext('2d');
  d[2].forEach(function (q) { g.fillStyle = q[0]; g.fillRect(q[1] + 1, q[2] + 1, q[3], q[4]); });
  const im = g.getImageData(0, 0, w + 2, h + 2), a = im.data, o = new Uint8ClampedArray(a.length), K = [20, 24, 27];
  for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) { const i = (y * (w + 2) + x) * 4; if (a[i + 3]) continue; const nb = (x > 0 && a[i - 4 + 3]) || (x < w + 1 && a[i + 4 + 3]) || (y > 0 && a[i - (w + 2) * 4 + 3]) || (y < h + 1 && a[i + (w + 2) * 4 + 3]); if (nb) { o[i] = K[0]; o[i + 1] = K[1]; o[i + 2] = K[2]; o[i + 3] = 255; } }
  for (let i = 0; i < a.length; i += 4) if (o[i + 3]) { a[i] = o[i]; a[i + 1] = o[i + 1]; a[i + 2] = o[i + 2]; a[i + 3] = 255; }
  g.putImageData(im, 0, 0); return HIMG[id] = c;
}

/* ---- 장면: 걸어다니는 방 ---- */
const HM = { open: false, node: null, sel: null, busy: false, mode: 'walk', tool: 'put', px: 0, py: 0, dir: 0, mv: false, t0: 0, hov: null, joy: null, keys: {}, raf: 0, last: 0, buyAsk: null };
function homeFade(text, mid, done) {
  let f = document.getElementById('hfade'); if (!f) { f = document.createElement('div'); f.id = 'hfade'; document.body.appendChild(f); }
  f.innerHTML = '<div class="hft">' + text + '</div>'; f.className = 'on'; HM.busy = true;
  setTimeout(function () { mid(); setTimeout(function () { f.className = ''; HM.busy = false; if (done) done(); }, 700); }, 1100);
}
function homeEnter(node) {
  if (HM.open || HM.busy) return; const p = human(); homeInit(p); node = node || Object.keys(p.homeOwn)[0]; if (!p.homeOwn[node]) return;
  closeModal(true); M.open = true; M.mand = true;
  homeFade('🏠 집으로 들어가는 중…', function () { HM.open = true; HM.node = node; HM.sel = null; HM.mode = 'walk'; HM.tool = 'put'; HM.px = 5.5 * HT + 0; HM.py = 10.2 * HT; HM.dir = 1; HM.mv = false; HM.t0 = performance.now(); HM.keys = {}; HM.joy = null; homeShow(); });
}
function homeLeave() {
  if (!HM.open || HM.busy) return;
  homeFade('🚪 마을로 나가는 중…', function () { HM.open = false; cancelAnimationFrame(HM.raf); const h = document.getElementById('home'); if (h) h.hidden = true; M.open = false; M.mand = false; UI.emit('hud'); });
}
function homeShow() {
  let h = document.getElementById('home');
  if (!h) { h = document.createElement('div'); h.id = 'home'; document.body.appendChild(h); h.addEventListener('click', homeClick); window.addEventListener('resize', function () { if (HM.open) homeFit(); }); homeInput(); }
  h.hidden = false; homeUI(); HM.last = performance.now(); cancelAnimationFrame(HM.raf); HM.raf = requestAnimationFrame(homeLoop);
}
function homeUI() {
  const p = human(), h = document.getElementById('home'), n = NODEMAP[HM.node], dec = HM.mode === 'dec', sc = homeScore(p), nt = HTIER[p.homeTier];
  const items = HITEMS.filter(function (it) { return (HM.shopTab || 'y') === 'y' ? it.r === 'y' : it.r !== 'y'; });
  const shop = items.map(function (it) {
    const lock = it.e > S.era; return '<button class="hit' + (HM.sel === it.id ? ' on' : '') + '" data-act="hsel" data-id="' + it.id + '"' + (lock ? ' disabled' : '') + '><canvas class="hi" width="' + (HSP[it.id][0] + 2) + '" height="' + (HSP[it.id][1] + 2) + '" data-ic="' + it.id + '"></canvas><span class="hn">' + esc(it.n) + '</span><span class="hp">' + (lock ? '🔒 ' + it.e + '시대' : it.p + '냥') + '</span></button>';
  }).join('');
  const sel = HM.sel && HID[HM.sel];
  const info = sel ? '<div class="hinfo"><b>' + esc(sel.n) + '</b> · ' + sel.p + '냥<br>' + esc(sel.d) + '<br><small>' + (sel.r === 'y' ? '마당' : '방 안') + '의 빈 곳을 눌러 놓아요</small></div>' : '<div class="hinfo"><small>물건을 고른 뒤 빈 곳을 눌러 놓아요. 🔄 로 뒤집고 🧺 로 거두면 값의 절반이 돌아와요.</small></div>';
  h.innerHTML = '<div class="hbar"><b class="ht">🏠 ' + esc(n.n[S.era - 1].replace(/\(.*\)/, '')) + '의 집</b>' +
    '<button class="btn tab' + (!dec ? ' on' : '') + '" data-act="hmode" data-m="walk">🚶 걷기</button><button class="btn tab' + (dec ? ' on' : '') + '" data-act="hmode" data-m="dec">🪑 꾸미기</button>' +
    (dec ? ['put', 'flip', 'take'].map(function (k) { return '<button class="btn tab' + (HM.tool === k ? ' on' : '') + '" data-act="htool" data-k="' + k + '">' + { put: '📍 놓기', flip: '🔄 뒤집기', take: '🧺 거두기' }[k] + '</button>'; }).join('') : '') +
    '<span class="hco">🪙 ' + p.coin + '</span><span class="hco">✨ 꾸밈 ' + sc + (nt ? '/' + nt[0] : '') + '</span><button class="btn pri" data-act="hleave">🚪 나가기</button></div>' +
    '<div class="hmain"><div class="hgw"><canvas id="hcv"></canvas></div>' + (dec ? '<div class="hshop"><div class="hinfo2">' + [['y', '🌳 마당'], ['i', '🏠 방 안']].map(function (t) { return '<button class="btn tab' + ((HM.shopTab || 'y') === t[0] ? ' on' : '') + '" data-act="hshoptab" data-k="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + info + '<div class="hlist">' + shop + '</div></div>' : '') + '</div>';
  Array.prototype.forEach.call(h.querySelectorAll('canvas[data-ic]'), function (c) { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(homeImg(c.dataset.ic), 0, 0); });
  homeFit();
}
function homeFit() {
  const cv = document.getElementById('hcv'); if (!cv) return; const w = cv.parentNode.clientWidth, hh = cv.parentNode.clientHeight; cv.width = Math.max(100, w); cv.height = Math.max(100, hh);
  HM.z = Math.max(0.5, Math.min(cv.width / (HCOLS * HT), cv.height / (HROWS * HT)));
}
function homeInput() {
  window.addEventListener('keydown', function (e) { if (!HM.open) return; const k = e.key.toLowerCase(); if ('wasd'.indexOf(k) >= 0 && k.length === 1 || k.indexOf('arrow') === 0) { HM.keys[k] = 1; e.preventDefault(); } });
  window.addEventListener('keyup', function (e) { delete HM.keys[e.key.toLowerCase()]; });
  const pos = function (e) { const cv = document.getElementById('hcv'), r = cv.getBoundingClientRect(), z = HM.z, ox = (cv.width - HCOLS * HT * z) / 2, oy = (cv.height - HROWS * HT * z) / 2; return { x: (e.clientX - r.left - ox) / z, y: (e.clientY - r.top - oy) / z, sx: e.clientX, sy: e.clientY }; };
  document.addEventListener('pointerdown', function (e) {
    if (!HM.open || HM.busy || e.target.id !== 'hcv') return; const q = pos(e);
    if (HM.mode === 'walk') { HM.joy = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 }; try { e.target.setPointerCapture(e.pointerId); } catch (x) { } return; }
    homeTap(Math.floor(q.x / HT), Math.floor(q.y / HT));
  });
  document.addEventListener('pointermove', function (e) {
    if (!HM.open) return; if (HM.joy && HM.joy.id === e.pointerId) { HM.joy.dx = e.clientX - HM.joy.x0; HM.joy.dy = e.clientY - HM.joy.y0; }
    if (e.target.id === 'hcv' && HM.mode === 'dec') { const q = pos(e); HM.hov = [Math.floor(q.x / HT), Math.floor(q.y / HT)]; }
  });
  const up = function (e) { if (HM.joy && HM.joy.id === e.pointerId) HM.joy = null; };
  document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
}
function homeTap(c, r) {
  const p = human(), H = homeOf(p, HM.node); if (!H) return; const x = homeItemAt(H, c, r);
  if (HM.tool === 'take') { if (x) { GSM.dispatch('HOME_TAKE', { slot: p.id, node: HM.node, c: c, r: r }); UI.toast('🧺 ' + HID[x.id].n + ' — ' + Math.floor(HID[x.id].p / 2) + '냥을 돌려받았어요'); homeRefresh(); } return; }
  if (HM.tool === 'flip') { if (x) GSM.dispatch('HOME_FLIP', { slot: p.id, node: HM.node, c: c, r: r }); return; }
  if (!HM.sel) { UI.toast(x ? '거두려면 🧺 거두기를 눌러요.' : '먼저 오른쪽에서 물건을 골라요.'); return; }
  const it = HID[HM.sel]; if (p.coin < it.p) { UI.toast('엽전이 부족해요. 마을에서 의뢰와 교역으로 벌어 오세요!'); return; }
  if (!homeCanPlace(H, it, c, r)) { UI.toast(it.r === 'y' ? '마당의 빈 곳에 놓을 수 있어요(문 앞 길은 비워 둬요).' : '방 안의 빈 곳에 놓을 수 있어요(문 앞 길은 비워 둬요).'); return; }
  const res = GSM.dispatch('HOME_PLACE', { slot: p.id, node: HM.node, c: c, r: r, id: HM.sel }); homeRefresh();
  if (res && res.tier) UI.toast('🏅 집이 「' + res.tier + '」이(가) 됐어요! 능력치 +1');
}
function homeRefresh() { const p = human(), h = document.getElementById('home'); if (!h) return; const a = h.querySelector('.hco'); if (a) a.textContent = '🪙 ' + p.coin; const b = h.querySelectorAll('.hco')[1], nt = HTIER[p.homeTier]; if (b) b.textContent = '✨ 꾸밈 ' + homeScore(p) + (nt ? '/' + nt[0] : ''); }
function homeSolid(H, x, y) { const c = Math.floor(x / HT), r = Math.floor(y / HT); return homeBlockedStatic(c, r) || !!homeItemAt(H, c, r); }
function homeStep(dt) {
  const p = human(), H = homeOf(p, HM.node); let vx = 0, vy = 0, k = HM.keys;
  if (k.a || k.arrowleft) vx -= 1; if (k.d || k.arrowright) vx += 1; if (k.w || k.arrowup) vy -= 1; if (k.s || k.arrowdown) vy += 1;
  if (HM.joy) { const L = Math.hypot(HM.joy.dx, HM.joy.dy); if (L > 8) { vx = HM.joy.dx / Math.max(L, 40); vy = HM.joy.dy / Math.max(L, 40); } }
  const L = Math.hypot(vx, vy); HM.mv = L > 0.05; if (!HM.mv) return; if (L > 1) { vx /= L; vy /= L; }
  const sp = 96, nx = HM.px + vx * sp * dt, ny = HM.py + vy * sp * dt, hit = function (x, y) { return homeSolid(H, x - 5, y) || homeSolid(H, x + 5, y) || homeSolid(H, x - 5, y - 6) || homeSolid(H, x + 5, y - 6); };
  if (!hit(nx, HM.py)) HM.px = nx; if (!hit(HM.px, ny)) HM.py = ny;
  HM.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 2 : 3) : (vy < 0 ? 1 : 0);
  if (HM.py >= 13 * HT - 3 && HM.px > HDOOR[0] * HT && HM.px < (HDOOR[1] + 1) * HT && performance.now() - HM.t0 > 1500) homeLeave();
}
function homeLoop(now) {
  if (!HM.open) return; const dt = Math.min(0.05, (now - HM.last) / 1000); HM.last = now;
  if (!HM.busy) homeStep(dt); homeDraw(now / 1000); HM.raf = requestAnimationFrame(homeLoop);
}
function homeDraw(t) {
  const cv = document.getElementById('hcv'); if (!cv) return; const g = cv.getContext('2d'), p = human(), H = homeOf(p, HM.node), z = HM.z || 1; if (!H) return;
  g.imageSmoothingEnabled = false; g.fillStyle = '#1d130a'; g.fillRect(0, 0, cv.width, cv.height);
  g.save(); g.translate(Math.round((cv.width - HCOLS * HT * z) / 2), Math.round((cv.height - HROWS * HT * z) / 2)); g.scale(z, z);
  const tl = function (im, c, r) { g.drawImage(im, c * HT, r * HT, HT, HT); };
  for (let r = 0; r < HROWS; r++) for (let c = 0; c < HCOLS; c++) {
    if (r >= 2 && r <= 7) { if (SPR.inF) tl(SPR.inF[(c + r) % 2 ? 0 : 1], c, r); else { g.fillStyle = (c + r) % 2 ? '#e6b878' : '#dcae6c'; g.fillRect(c * HT, r * HT, HT, HT); } }
    else if (r >= 9 && r <= 12) { if (TILE.grass) tl(TILE.grass[(c * 7 + r * 13) % 11 < 8 ? 0 : 1 + (c + r) % 5], c, r); else { g.fillStyle = '#7fae5c'; g.fillRect(c * HT, r * HT, HT, HT); } }
  }
  /* 벽(위 2줄) + 앞벽(8줄, 가운데 문) */
  g.fillStyle = '#6b4426'; g.fillRect(0, 0, HCOLS * HT, 2 * HT); g.fillStyle = '#8a5a34'; for (let c = 0; c < HCOLS * 2; c++) g.fillRect(c * 16 + 1, 4, 14, 2 * HT - 14); g.fillStyle = '#4a2c14'; g.fillRect(0, 2 * HT - 10, HCOLS * HT, 10); g.fillStyle = '#c99a5a'; g.fillRect(0, 2 * HT - 10, HCOLS * HT, 2);
  g.fillStyle = '#4a2c14'; g.fillRect(0, 0, 1 * HT, 8 * HT); g.fillRect((HCOLS - 1) * HT, 0, HT, 8 * HT);
  g.fillStyle = '#6b4426'; g.fillRect(0, 2 * HT, 6, 6 * HT); g.fillRect(HCOLS * HT - 6, 2 * HT, 6, 6 * HT);
  for (let c = 0; c < HCOLS; c++) { if (HDOOR.indexOf(c) >= 0) { g.fillStyle = '#b88a4c'; g.fillRect(c * HT, 8 * HT, HT, HT); g.fillStyle = '#8a5a2b'; g.fillRect(c * HT, 8 * HT + 20, HT, 12); continue; } g.fillStyle = '#6b4426'; g.fillRect(c * HT, 8 * HT, HT, HT); g.fillStyle = '#8a5a34'; g.fillRect(c * HT + 1, 8 * HT + 3, HT - 2, 18); g.fillStyle = '#4a2c14'; g.fillRect(c * HT, 8 * HT + 22, HT, 10); }
  /* 울타리(13줄, 가운데 대문) */
  for (let c = 0; c < HCOLS; c++) { if (HDOOR.indexOf(c) >= 0) { if (TILE.grass) tl(TILE.grass[0], c, 13); continue; } if (TILE.grass) tl(TILE.grass[0], c, 13); g.fillStyle = '#14181b'; g.fillRect(c * HT + 4, 13 * HT + 2, 24, 28); g.fillStyle = '#b07a42'; g.fillRect(c * HT + 6, 13 * HT + 4, 20, 24); g.fillStyle = '#8a5a2b'; g.fillRect(c * HT + 6, 13 * HT + 12, 20, 3); g.fillStyle = '#d9a066'; g.fillRect(c * HT + 6, 13 * HT + 4, 20, 3); }
  g.fillStyle = '#f6e7c1'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText('▼ 대문', (HDOOR[0] + 1) * HT, 13 * HT + 14);
  /* 물건 + 나(발 위치 순서대로) */
  const L = []; H.items.forEach(function (x) { const f = HID[x.id].fp; L.push({ y: (x.r + f[1]) * HT, it: x }); }); L.push({ y: HM.py, me: 1 });
  L.sort(function (a, b) { return a.y - b.y; });
  L.forEach(function (o) {
    if (o.me) {
      const im = pSpr(p, HM.dir, HM.mv ? 1 + (((t * 8) | 0) & 1) : 0); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(HM.px, HM.py - 1, 9, 4, 0, 0, 7); g.fill(); g.drawImage(im, Math.round(HM.px - 16), Math.round(HM.py - 46), 32, 48); return;
    }
    const x = o.it, d = HID[x.id], im = homeImg(x.id), w = im.width * 2, h = im.height * 2, cx = x.c * HT + d.fp[0] * HT / 2, by = (x.r + d.fp[1]) * HT;
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(cx, by - 3, Math.min(w / 2, d.fp[0] * HT / 2) - 2, 4, 0, 0, 7); g.fill();
    g.save(); g.translate(cx, by + 2 - h); if (x.f) { g.scale(-1, 1); } g.drawImage(im, -w / 2, 0, w, h); g.restore();
  });
  /* 꾸미기: 놓을 자리 미리보기 */
  if (HM.mode === 'dec' && HM.hov && HM.tool === 'put' && HM.sel) { const it = HID[HM.sel], ok = homeCanPlace(H, it, HM.hov[0], HM.hov[1]); g.strokeStyle = ok ? '#3fd16a' : '#e04040'; g.lineWidth = 2; g.fillStyle = ok ? 'rgba(63,209,106,.25)' : 'rgba(224,64,64,.25)'; g.fillRect(HM.hov[0] * HT, HM.hov[1] * HT, it.fp[0] * HT, it.fp[1] * HT); g.strokeRect(HM.hov[0] * HT + 1, HM.hov[1] * HT + 1, it.fp[0] * HT - 2, it.fp[1] * HT - 2); }
  if (HM.mode === 'dec' && HM.hov && HM.tool !== 'put') { const x = homeItemAt(H, HM.hov[0], HM.hov[1]); if (x) { const f = HID[x.id].fp; g.strokeStyle = '#ffd040'; g.lineWidth = 2; g.strokeRect(x.c * HT + 1, x.r * HT + 1, f[0] * HT - 2, f[1] * HT - 2); } }
  g.restore();
  /* 걷기: 떠 있는 조이스틱 */
  if (HM.joy) { const j = HM.joy, r = cv.getBoundingClientRect(), ox = j.x0 - r.left, oy = j.y0 - r.top, L = Math.min(40, Math.hypot(j.dx, j.dy)), a = Math.atan2(j.dy, j.dx); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(ox, oy, 44, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(ox + Math.cos(a) * L, oy + Math.sin(a) * L, 18, 0, 7); g.fill(); }
}
function homeClick(e) {
  const el = e.target.closest('[data-act]'); if (!el || HM.busy) return;
  switch (el.dataset.act) {
    case 'hleave': homeLeave(); break;
    case 'hmode': HM.mode = el.dataset.m; HM.joy = null; HM.hov = null; homeUI(); break;
    case 'htool': HM.tool = el.dataset.k; homeUI(); break;
    case 'hshoptab': HM.shopTab = el.dataset.k; HM.sel = null; homeUI(); break;
    case 'hsel': HM.sel = HM.sel === el.dataset.id ? null : el.dataset.id; HM.tool = 'put'; homeUI(); break;
  }
}
