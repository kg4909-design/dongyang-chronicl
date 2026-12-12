/* ===================== 살아 있는 세계: 낮밤·날씨·계절 축제·낚시·말·동물 친구·탐험 칭호 =====================
   - 시계(S.cl)는 초 단위로 흘러요. 하루 = 6분, 계절 = 3일. 저장도 돼요.
   - 상태를 바꾸는 일(낚시·먹이·말 사기·축제 줍기)은 GSM.dispatch 안의 함수에서만 해요. */
const DAY_SEC = 360, SEASON_DAYS = 3;
const SEASONS = [{ n: '봄', ic: '🌸' }, { n: '여름', ic: '🌿' }, { n: '가을', ic: '🍁' }, { n: '겨울', ic: '❄️' }];
function clockInfo() {
  const day = Math.floor(S.cl / DAY_SEC), ph = (S.cl % DAY_SEC) / DAY_SEC, hr = (6 + ph * 24) % 24;
  return { day: day, hr: hr, season: Math.floor(day / SEASON_DAYS) % 4, dis: day % SEASON_DAYS, night: hr >= 19.5 || hr < 4.5 };
}
function weatherOf(day) {   // 날마다 정해져요(모두 같은 날씨)
  const r = hash2(day, 7, 99), season = Math.floor(day / SEASON_DAYS) % 4;
  if (season === 3) return r < 0.35 ? 'snow' : r < 0.5 ? 'cloud' : 'clear';
  return r < 0.2 ? 'rain' : r < 0.4 ? 'cloud' : 'clear';
}
function isNight() { return clockInfo().night; }
function clockText() {
  const c = clockInfo(), w = weatherOf(c.day), h = Math.floor(c.hr), m = Math.floor((c.hr - h) * 60 / 10) * 10;
  const part = c.hr < 4.5 || c.hr >= 19.5 ? '🌙 밤' : c.hr < 7 ? '🌅 새벽' : c.hr < 17 ? '☀️ 낮' : '🌇 저녁';
  return SEASONS[c.season].ic + ' ' + SEASONS[c.season].n + ' · ' + part + ' ' + (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ' ' + ({ clear: '', cloud: '☁️', rain: '🌧️', snow: '🌨️' })[w];
}

/* ---------- 그림 ---------- */
const LSPR = {};
(function () {
  const P = function (g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
  function horse(fr) {
    const c = mkc(26, 18), g = c.getContext('2d'), B = '#8a5a2b', D = '#3b2412', o = fr ? 1 : 0;
    P(g, D, 2, 6, 3, 6); P(g, B, 5, 6, 13, 6); P(g, '#a8733a', 5, 11, 13, 1); P(g, B, 16, 2, 4, 8); P(g, B, 18, 2, 6, 4); P(g, '#d9b48a', 22, 4, 2, 2); P(g, '#111', 20, 3); P(g, B, 17, 0, 2, 3); P(g, D, 15, 1, 2, 8); P(g, '#c0392b', 9, 5, 5, 2);
    P(g, B, 6, 12, 2, 5 - o); P(g, B, 9, 12, 2, 4 + o); P(g, B, 14, 12, 2, 4 + o); P(g, B, 17, 12, 2, 5 - o); P(g, D, 6, 17 - o, 2, 1); P(g, D, 17, 17 - o, 2, 1); return c;
  }
  LSPR.horse = [horse(0), horse(1)];
  function animal(k) {
    const c = mkc(16, 14), g = c.getContext('2d'), E = '#111';
    if (k === 'hare') { P(g, '#e9e2d4', 3, 6, 8, 6); P(g, '#e9e2d4', 10, 4, 4, 4); P(g, '#e9e2d4', 11, 0, 1, 4); P(g, '#e9e2d4', 13, 0, 1, 4); P(g, '#f2a0a0', 12, 1, 1, 2); P(g, '#fff', 2, 7, 2, 2); P(g, E, 13, 5); P(g, '#c9bfae', 4, 12, 3, 1); P(g, '#c9bfae', 9, 12, 3, 1); }
    if (k === 'deer') { P(g, '#c48a4a', 3, 5, 9, 5); P(g, '#f0d7b0', 3, 9, 9, 1); P(g, '#fff', 5, 6, 1, 1); P(g, '#fff', 8, 7, 1, 1); P(g, '#c48a4a', 11, 2, 2, 4); P(g, '#c48a4a', 11, 1, 4, 3); P(g, E, 14, 2); P(g, '#7a4e2a', 11, 0, 1, 1); P(g, '#7a4e2a', 14, 0, 1, 1); P(g, '#7a4e2a', 10, 0, 1, 1); P(g, '#7a4e2a', 4, 10, 1, 4); P(g, '#7a4e2a', 7, 10, 1, 4); P(g, '#7a4e2a', 9, 10, 1, 4); P(g, '#7a4e2a', 11, 10, 1, 4); P(g, '#fff', 2, 6, 1, 1); }
    if (k === 'tiger') { P(g, '#e08a2c', 2, 5, 10, 6); P(g, '#fff0d0', 3, 10, 8, 1); P(g, '#e08a2c', 11, 3, 5, 5); P(g, '#fff0d0', 13, 6, 3, 2); P(g, E, 14, 4); P(g, '#e08a2c', 11, 2, 1, 2); P(g, '#e08a2c', 15, 2, 1, 2); [4, 6, 8].forEach(function (x) { P(g, '#2a1a0a', x, 5, 1, 4); }); P(g, '#2a1a0a', 12, 3, 1, 2); P(g, '#e08a2c', 0, 4, 2, 5); P(g, '#2a1a0a', 0, 6, 2, 1); P(g, '#e08a2c', 3, 11, 2, 3); P(g, '#e08a2c', 9, 11, 2, 3); }
    if (k === 'crane') { P(g, '#fafafa', 3, 5, 7, 5); P(g, '#2a2a2a', 3, 8, 3, 2); P(g, '#fafafa', 10, 1, 1, 5); P(g, '#fafafa', 10, 0, 3, 2); P(g, '#d83a2a', 10, 0, 2, 1); P(g, '#e8a020', 13, 1, 2, 1); P(g, E, 11, 1); P(g, '#3a3a3a', 6, 10, 1, 4); P(g, '#3a3a3a', 8, 10, 1, 4); }
    if (k === 'fox') { P(g, '#e07a30', 3, 6, 8, 5); P(g, '#e07a30', 10, 4, 5, 4); P(g, '#fff', 13, 6, 2, 2); P(g, E, 13, 5); P(g, '#e07a30', 10, 2, 1, 3); P(g, '#e07a30', 14, 2, 1, 3); P(g, '#e07a30', 0, 6, 4, 3); P(g, '#fff', 0, 7, 2, 2); P(g, '#3a2a1a', 4, 11, 1, 3); P(g, '#3a2a1a', 9, 11, 1, 3); }
    if (k === 'monkey') { P(g, '#8a7e72', 4, 5, 7, 6); P(g, '#8a7e72', 10, 3, 5, 5); P(g, '#e07a6a', 12, 4, 3, 3); P(g, E, 12, 4); P(g, '#8a7e72', 0, 4, 1, 6); P(g, '#8a7e72', 1, 3, 3, 1); P(g, '#8a7e72', 4, 11, 2, 3); P(g, '#8a7e72', 9, 11, 2, 3); P(g, '#e07a6a', 9, 2, 1, 2); }
    return c;
  }
  LSPR.animal = {}; ['hare', 'deer', 'tiger', 'crane', 'fox', 'monkey'].forEach(function (k) { LSPR.animal[k] = animal(k); });
  function fest(k) {
    const c = mkc(14, 14), g = c.getContext('2d');
    if (k === 0) { P(g, '#f4ecd8', 2, 4, 10, 6); P(g, '#f4ecd8', 4, 3, 6, 8); P(g, '#f08aa8', 5, 5, 4, 4); P(g, '#fff0a0', 6, 6, 2, 2); }          // 화전
    if (k === 1) { P(g, '#8a5a2b', 6, 8, 2, 6); P(g, '#d83a2a', 1, 1, 12, 7); P(g, '#2c6b7a', 1, 4, 12, 4); P(g, '#f4ecd8', 3, 2, 8, 2); }        // 단오 부채
    if (k === 2) { P(g, '#f4ecd8', 1, 5, 12, 6); P(g, '#f4ecd8', 3, 3, 8, 10); P(g, '#7ab05a', 3, 5, 8, 6); P(g, '#e8f0d0', 4, 6, 6, 3); }          // 송편
    if (k === 3) { for (let i = 0; i < 6; i++) { P(g, i % 2 ? '#d83a2a' : '#2c6b7a', 6 - i, i, 2 + i * 2, 1); } for (let i = 0; i < 5; i++) P(g, i % 2 ? '#2c6b7a' : '#d83a2a', 2 + i, 6 + i, 10 - i * 2, 1); P(g, '#f4ecd8', 6, 6, 2, 2); }   // 연
    return c;
  }
  LSPR.fest = [fest(0), fest(1), fest(2), fest(3)];
})();
const FESTS = [
  { n: '삼짇날', ic: '🌸', item: '화전', fact: '음력 3월 3일 삼짇날에는 진달래꽃을 얹어 부친 화전을 먹으며 봄놀이를 했어요.' },
  { n: '단오', ic: '🎏', item: '단오 부채', fact: '음력 5월 5일 단오에는 창포물에 머리를 감고 그네뛰기와 씨름을 했고, 부채를 나눠 주기도 했어요.' },
  { n: '추석(한가위)', ic: '🌕', item: '송편', fact: '음력 8월 15일 추석에는 햇곡식으로 송편을 빚고 차례를 지내요. 신라의 \'가배\' 풍속에서 비롯됐다고 전해져요.' },
  { n: '설날', ic: '🎍', item: '연', fact: '음력 1월 1일 설날에는 떡국을 먹고 세배를 하며, 윷놀이와 연날리기를 즐겼어요.' }
];
function festToday() { const c = clockInfo(); return c.dis === 1 ? { f: FESTS[c.season], day: c.day, season: c.season } : null; }
const FEST_CACHE = {};
function festList(day) {
  if (FEST_CACHE[day]) return FEST_CACHE[day]; const rng = mkRng(777 + day), out = [], towns = NODES.filter(function (n) { return n.t === 'town'; });
  for (let i = 0, a = 0; i < 9 && a < 300; a++) {
    const n = towns[(rng() * towns.length) | 0], x = n.x + (rng() - 0.5) * 520, y = n.y + 60 + rng() * 240;
    if (!walkable(x, y) || !walkable(x - 10, y) || !walkable(x + 10, y)) continue; out.push({ id: day + ':' + i, x: Math.round(x), y: Math.round(y), i: i }); i++;
  }
  FEST_CACHE[day] = out; return out;
}

/* ---------- 동물 ---------- */
const AKIND = { hare: { n: '산토끼', d: '풀밭을 깡충깡충 뛰어다녀요.' }, deer: { n: '사슴', d: '일본 나라(奈良)에서는 사슴을 신의 심부름꾼으로 여겨 왔어요.' }, tiger: { n: '호랑이', d: '단군 신화와 민화에 자주 나오는 한반도의 동물이에요.' }, crane: { n: '두루미', d: '학이라고도 불러요. 십장생에 들어갈 만큼 장수를 뜻해요.' }, fox: { n: '여우', d: '옛이야기에 자주 나오는 영리한 동물이에요.' }, monkey: { n: '일본원숭이', d: '추운 지방에서도 살아서 눈 속 온천 원숭이로 유명해요.' } };
const AKEYS = Object.keys(AKIND);
const ANIMALS = (function () {
  const rng = mkRng(4242), out = [], sets = { kr: [['tiger', 0.2], ['hare', 0.45], ['deer', 0.35]], cn: [['crane', 0.3], ['hare', 0.4], ['fox', 0.3]], jp: [['deer', 0.4], ['monkey', 0.35], ['fox', 0.25]] };
  ['kr', 'cn', 'jp'].forEach(function (reg) {
    const rn = NODES.filter(function (n) { return n.reg === reg && n.t === 'town'; });
    for (let i = 0, a = 0; i < 12 && a < 400; a++) {
      const n = rn[(rng() * rn.length) | 0], x = n.x + (rng() - 0.5) * 3600, y = n.y + (rng() - 0.5) * 3000;
      if (terrAt(x, y) !== T.GRASS || !walkable(x, y) || !walkable(x + 30, y) || !walkable(x - 30, y)) continue;
      let near = false; NODES.forEach(function (m) { if (Math.hypot(m.x - x, m.y - y) < 260) near = true; }); if (near) continue;
      let r = rng(), kind = sets[reg][0][0]; for (let k = 0, acc = 0; k < sets[reg].length; k++) { acc += sets[reg][k][1]; if (r < acc) { kind = sets[reg][k][0]; break; } }
      out.push({ id: out.length, kind: kind, hx: Math.round(x), hy: Math.round(y) }); i++;
    }
  });
  return out;
})();
function animalPos(a, t) { return { x: a.hx + Math.sin(t * 0.3 + a.id) * 36, y: a.hy + Math.cos(t * 0.23 + a.id * 2) * 20 }; }
function foodCount(p) { return (p.gather.herb || 0) + (p.gather.shell || 0); }
function feedAnimal(p, id) {
  const a = ANIMALS[id]; if (!a || p.friends.indexOf(id) >= 0) return null; if (foodCount(p) < 1) return { need: true };
  if (p.gather.herb) p.gather.herb--; else p.gather.shell--;
  p.friends.push(id); const first = p.pets.indexOf(a.kind) < 0; if (first) p.pets.push(a.kind); p.pet = a.kind; p.petPos = null;
  const r = { kind: a.kind, first: first, coin: 0 };
  if (first) { r.coin = GSM.gain(p, { coin: 15 }); p.deeds.push({ era: S.era, text: josaWa(AKIND[a.kind].n) + ' 친구가 됐어요' }); }
  r.title = null; if (first && (p.pets.length === 3 || p.pets.length === 6)) { r.title = p.pets.length === 3 ? '동물 친구' : '숲의 친구'; p.titles.push({ era: S.era, name: r.title }); p.stats.mae += 1; }
  GSM.saveNow(); UI.emit('hud'); return r;
}

/* ---------- 낚시 ---------- */
const FISH = {
  sea: [{ n: '멸치', ic: '🐟', c: 3, w: 30 }, { n: '고등어', ic: '🐟', c: 4, w: 25 }, { n: '조기', ic: '🐠', c: 5, w: 20 }, { n: '갈치', ic: '🐟', c: 6, w: 12 }, { n: '오징어', ic: '🦑', c: 7, w: 8 }, { n: '도미', ic: '🐡', c: 14, w: 5 }],
  river: [{ n: '붕어', ic: '🐟', c: 3, w: 32 }, { n: '잉어', ic: '🐠', c: 5, w: 26 }, { n: '메기', ic: '🐟', c: 6, w: 18 }, { n: '은어', ic: '🐟', c: 7, w: 12 }, { n: '뱀장어', ic: '🐍', c: 8, w: 7 }, { n: '쏘가리', ic: '🐠', c: 14, w: 5 }]
};
function waterNear(p) {   // 땅 위에서 물 가까이에 서 있나? 'sea' | 'river' | null
  if (p.boat) return null; const tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS); let sea = false, riv = false;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!inB(tx + dx, ty + dy)) continue; const c = terr[(ty + dy) * GW + tx + dx]; if (c === T.RIVY || c === T.RIVB) riv = true; else if (c <= T.SHAL) sea = true; }
  return riv ? 'river' : sea ? 'sea' : null;
}
function fishRoll(water, rain) {
  const list = FISH[water], tot = list.reduce(function (s, f) { return s + f.w + (rain && f.c >= 7 ? 4 : 0); }, 0); let r = Math.random() * tot;
  for (let i = 0; i < list.length; i++) { r -= list[i].w + (rain && list[i].c >= 7 ? 4 : 0); if (r <= 0) return list[i]; } return list[0];
}
function fishCatch(p, water) {
  const rain = weatherOf(clockInfo().day) === 'rain', f = fishRoll(water, rain), key = water + f.n, first = !p.fish[key];
  p.fish[key] = (p.fish[key] || 0) + 1; const coin = GSM.gain(p, { coin: f.c + (rain ? 2 : 0) }); const kinds = Object.keys(p.fish).length;
  const r = { fish: f, coin: coin, first: first, kinds: kinds, title: null };
  if (first && (kinds === 6 || kinds === 12)) { r.title = kinds === 6 ? '낚시 새내기' : '강과 바다의 낚시왕'; p.titles.push({ era: S.era, name: r.title }); p.stats.jeong += 1; }
  if (first) p.deeds.push({ era: S.era, text: josaEul(f.n) + ' 처음 낚았어요' }); GSM.saveNow(); UI.emit('hud'); return r;
}

/* ---------- 축제 줍기 · 탐험 칭호 ---------- */
function festPick(p, id) {
  const T0 = festToday(); if (!T0) return null; const day = T0.day; if (p.festDay !== day) { p.festDay = day; p.festGot = []; }
  if (p.festGot.indexOf(id) >= 0) return null; p.festGot.push(id); const n = p.festGot.length; const r = { n: n, f: T0.f, reward: null };
  if (n === 5) {
    const stat = pick(SKEYS); const c = GSM.gain(p, { coin: 60, stat: stat, amt: 1 }); r.reward = { coin: c, stat: stat, title: null };
    if (p.festTitles.indexOf(T0.f.n) < 0) { p.festTitles.push(T0.f.n); r.reward.title = T0.f.n + ' 잔치꾼'; p.titles.push({ era: S.era, name: r.reward.title }); }
    p.deeds.push({ era: S.era, text: T0.f.n + ' 잔치를 즐겼어요' }); GSM.logAdd(p.fam + '가문이 ' + T0.f.n + ' 잔치를 즐겼어요'); GSM.saveNow(); UI.emit('hud');
  }
  return r;
}
const EXPLORE_MS = [[10, 30, '발걸음을 뗀 탐험가'], [25, 60, '고을 탐험가'], [50, 100, '동아시아 탐험가'], [75, 150, '대륙의 개척자']];
function fogMilestone(p) {
  const pct = fogPct(p); for (let i = 0; i < EXPLORE_MS.length; i++) { const m = EXPLORE_MS[i]; if (pct >= m[0] && p.fogMs.indexOf(m[0]) < 0) { p.fogMs.push(m[0]); const c = GSM.gain(p, { coin: m[1], stat: 'mae', amt: 1 }); p.titles.push({ era: S.era, name: m[2] }); GSM.logAdd(p.fam + '가문 탐험 ' + m[0] + '% 달성!'); GSM.saveNow(); UI.toast('🗺️ 탐험 ' + m[0] + '%! 칭호 「' + m[2] + '」 · 엽전 +' + c); UI.emit('hud'); return; } }
}

/* ---------- 매 프레임 ---------- */
let lastFestDay = -1;
function lifeUpdate(dt) {
  S.cl += dt;
  S.players.forEach(function (p) {   // 따라다니는 동물
    if (!p.pet) return; if (!p.petPos) p.petPos = { x: p.x - 30, y: p.y + 6 };
    const tx = p.x - (p.face || 1) * 34, ty = p.y + 8, d = Math.hypot(tx - p.petPos.x, ty - p.petPos.y); if (d > 400) { p.petPos.x = tx; p.petPos.y = ty; } else if (d > 10) { const k = Math.min(1, dt * 4.5); p.petPos.x += (tx - p.petPos.x) * k; p.petPos.y += (ty - p.petPos.y) * k; }
  });
  const hs = humanSlot(); if (hs < 0 || S.view === 'teacher') return; const p = S.players[hs];
  const f = festToday(); if (f && lastFestDay !== f.day && !M.open) { lastFestDay = f.day; if (p.festSeen !== f.day) { p.festSeen = f.day; UI.festIntro && UI.festIntro(f); } }
  if (f) { const list = festList(f.day); if (p.festDay !== f.day) { p.festDay = f.day; p.festGot = []; } list.forEach(function (it) { if (p.festGot.indexOf(it.id) >= 0) return; if (Math.hypot(it.x - p.x, it.y - p.y) < 34) { const r = GSM.dispatch('FEST', { slot: p.id, id: it.id }); if (r) UI.toast(f.f.ic + ' ' + f.f.item + ' ' + r.n + '/5' + (r.n === 5 ? ' · 잔치 완성!' : '')); } }); }
  if (((S.t * 2) | 0) % 5 === 0) fogMilestone(p);
}
/* 줄 세워 그릴 것들(동물·축제 물건) */
function lifeItems(items, x0, y0, x1, y1) {
  const p = human(), t = S.t;
  ANIMALS.forEach(function (a) {
    if (a.hx < x0 - 60 || a.hx > x1 + 60 || a.hy < y0 - 60 || a.hy > y1 + 60 || p.friends.indexOf(a.id) >= 0) return; const q = animalPos(a, t);
    items.push({ k: 'x', y: q.y, draw: function () { const im = LSPR.animal[a.kind], fl = Math.cos(t * 0.3 + a.id) > 0 ? 1 : -1, hop = a.kind === 'hare' ? -Math.abs(Math.round(Math.sin(t * 5 + a.id) * 2)) * 2 : 0; ctx.fillStyle = 'rgba(30,50,20,.22)'; ctx.beginPath(); ctx.ellipse(q.x, q.y + 1, 12, 4, 0, 0, 7); ctx.fill(); ctx.save(); ctx.translate(Math.round(q.x / 2) * 2, Math.round(q.y / 2) * 2 + hop); ctx.scale(fl, 1); ctx.drawImage(im, -im.width, -im.height * 2 + 2, im.width * 2, im.height * 2); ctx.restore(); } });
  });
  S.players.forEach(function (q) { if (!q.pet || !q.petPos || q.petPos.x < x0 - 60 || q.petPos.x > x1 + 60 || q.petPos.y < y0 - 60 || q.petPos.y > y1 + 60) return; items.push({ k: 'x', y: q.petPos.y, draw: function () { const im = LSPR.animal[q.pet], fl = (q.petPos.x < q.x ? 1 : -1); ctx.fillStyle = 'rgba(30,50,20,.22)'; ctx.beginPath(); ctx.ellipse(q.petPos.x, q.petPos.y + 1, 11, 4, 0, 0, 7); ctx.fill(); ctx.save(); ctx.translate(Math.round(q.petPos.x / 2) * 2, Math.round(q.petPos.y / 2) * 2); ctx.scale(fl, 1); ctx.drawImage(im, -im.width, -im.height * 2 + 2, im.width * 2, im.height * 2); ctx.restore(); } }); });
  const f = festToday(); if (f) festList(f.day).forEach(function (it) { if (it.x < x0 - 30 || it.x > x1 + 30 || it.y < y0 - 30 || it.y > y1 + 30 || (p.festDay === f.day && p.festGot.indexOf(it.id) >= 0)) return; items.push({ k: 'x', y: it.y, draw: function () { const b = Math.round(Math.sin(t * 3 + it.i) * 2); ctx.fillStyle = 'rgba(30,50,20,.22)'; ctx.beginPath(); ctx.ellipse(it.x, it.y + 2, 9, 3.5, 0, 0, 7); ctx.fill(); ctx.drawImage(LSPR.fest[f.season], it.x - 14, it.y - 26 + b, 28, 28); } }); });
}
function lifePOI(p) {   // 가까이 있으면 할 수 있는 일(가장 낮은 우선순위)
  let best = null, bd = 1e9;
  ANIMALS.forEach(function (a) { if (p.friends.indexOf(a.id) >= 0) return; const q = animalPos(a, S.t), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 64 && d < bd) { bd = d; best = { k: 'animal', o: a, label: '🐾 ' + AKIND[a.kind].n + ' 쓰다듬기', key: 'an' + a.id }; } });
  if (best) return best; const w = waterNear(p); if (w) return { k: 'fish', o: { water: w }, label: '🎣 낚시하기', key: 'fish' + w };
  return null;
}
/* 하늘: 낮밤 색·계절 색·날씨(비·눈)·밤의 마을 불빛 + 축제 등불 */
function drawAtmosphere(t) {
  const c = clockInfo(), w = weatherOf(c.day); let col = null;
  const hr = c.hr; if (hr >= 19.5 || hr < 4.5) col = [18, 28, 70, 0.46]; else if (hr < 7) col = [255, 160, 110, 0.16 * (1 - (hr - 4.5) / 2.5) + 0.04]; else if (hr >= 17) col = hr < 19.5 ? [255, 140, 70, 0.08 + 0.2 * (hr - 17) / 2.5] : null;
  if (col) { ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + col[3].toFixed(3) + ')'; ctx.fillRect(0, 0, vw, vh); }
  if (c.season === 2) { ctx.fillStyle = 'rgba(210,120,30,.06)'; ctx.fillRect(0, 0, vw, vh); } else if (c.season === 3) { ctx.fillStyle = 'rgba(220,235,255,.09)'; ctx.fillRect(0, 0, vw, vh); } else if (c.season === 0) { ctx.fillStyle = 'rgba(255,200,220,.04)'; ctx.fillRect(0, 0, vw, vh); }
  if (w === 'cloud' || w === 'rain' || w === 'snow') { ctx.fillStyle = 'rgba(70,80,95,' + (w === 'cloud' ? 0.1 : 0.18) + ')'; ctx.fillRect(0, 0, vw, vh); }
  if (w === 'rain') { ctx.strokeStyle = 'rgba(200,225,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 90; i++) { const x = (hash2(i, 1, 5) * (vw + 60) + t * 120) % (vw + 60) - 30, y = (hash2(i, 2, 5) * vh + t * 640) % vh; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 14); } ctx.stroke(); }
  if (w === 'snow') { ctx.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 70; i++) { const x = (hash2(i, 3, 5) * vw + Math.sin(t + i) * 20 + vw) % vw, y = (hash2(i, 4, 5) * vh + t * 60 * (0.6 + hash2(i, 5, 5))) % vh; ctx.fillRect(x, y, 3, 3); } }
  if (c.night) {   // 마을 불빛
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    NODES.forEach(function (n) { const X = sx(n.x), Y = sy(n.y + 30); if (X < -260 || X > vw + 260 || Y < -260 || Y > vh + 260) return; const r = 170 * cam.z, g = ctx.createRadialGradient(X, Y, 8, X, Y, r); g.addColorStop(0, 'rgba(255,190,90,.34)'); g.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g; ctx.fillRect(X - r, Y - r, r * 2, r * 2); });
    ctx.restore();
  }
  const f = festToday(); if (f) { ctx.textBaseline = 'middle'; NODES.forEach(function (n) {   /* 축제: 이모지 대신 도트 등롱 두 개 + 이름표 */
    if (n.t !== 'town') return; const X = Math.round(sx(n.x)), Y = Math.round(sy(topY(n))) - 40; if (X < -80 || X > vw + 80 || Y < -40 || Y > vh + 40) return;
    [-26, 26].forEach(function (dx, k) { const by = Y + Math.round(Math.sin(t * 2 + n.x + k) * 1.5); ctx.fillStyle = '#14181b'; ctx.fillRect(X + dx - 7, by - 10, 14, 20); ctx.fillStyle = '#d83a2a'; ctx.fillRect(X + dx - 5, by - 8, 10, 16); ctx.fillStyle = '#ff8a5a'; ctx.fillRect(X + dx - 3, by - 6, 3, 10); ctx.fillStyle = '#e2b030'; ctx.fillRect(X + dx - 4, by - 10, 8, 2); ctx.fillRect(X + dx - 4, by + 8, 8, 2); });
    ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; const w = ctx.measureText(f.f.n).width + 12; ctx.fillStyle = 'rgba(20,24,27,.8)'; roundRect(ctx, X - w / 2, Y - 11, w, 20, 5); ctx.fill(); ctx.fillStyle = '#ffe9a8'; ctx.fillText(f.f.n, X, Y - 1);
  }); }
}
