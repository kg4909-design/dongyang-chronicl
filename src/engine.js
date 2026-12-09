/* ===================== 월드 지오메트리 ===================== */
const W = 3200, H = 1900;
const LAND = {
  cn: [[0, 40], [760, 40], [900, 140], [960, 260], [940, 380], [880, 480], [940, 560], [1010, 620], [1100, 650], [1170, 700], [1160, 780], [1090, 800], [1020, 830], [1000, 920], [1040, 1020], [1000, 1140], [900, 1270], [760, 1400], [560, 1520], [300, 1600], [0, 1620]],
  kr: [[1260, 40], [1900, 40], [1930, 220], [1850, 340], [1760, 440], [1720, 560], [1740, 680], [1790, 800], [1800, 920], [1760, 1040], [1690, 1130], [1620, 1210], [1540, 1250], [1460, 1245], [1400, 1190], [1380, 1110], [1385, 1030], [1350, 950], [1360, 860], [1335, 780], [1345, 700], [1330, 620], [1300, 540], [1260, 450], [1230, 330], [1240, 200]],
  jp: [[2080, 1000], [2160, 960], [2200, 900], [2260, 860], [2340, 800], [2420, 730], [2500, 640], [2580, 560], [2680, 480], [2780, 400], [2860, 380], [2900, 440], [2880, 540], [2820, 640], [2760, 740], [2680, 830], [2580, 900], [2480, 940], [2380, 990], [2300, 1040], [2230, 1100], [2150, 1130], [2070, 1110], [2030, 1060]]
};
const ISL = [[1292, 840, 46, 32], [1440, 1295, 50, 32], [1645, 1295, 50, 32], [2960, 300, 70, 50], [700, 1700, 60, 40]];
const RIVERS = [
  { c: '#d9b45a', w: 13, p: [[0, 600], [200, 540], [360, 620], [480, 520], [600, 640], [720, 760], [860, 700], [960, 690], [1100, 660]] },
  { c: '#6bbfd6', w: 7, p: [[1750, 262], [1640, 250], [1560, 232], [1460, 250], [1360, 290], [1240, 330]] },
  { c: '#6bbfd6', w: 7, p: [[1780, 820], [1700, 850], [1620, 870], [1540, 884], [1440, 850], [1350, 835]] },
  { c: '#6bbfd6', w: 7, p: [[1700, 480], [1600, 515], [1520, 535], [1430, 560], [1325, 595]] }
];
const WALL = [[90, 310], [250, 255], [400, 275], [520, 232], [680, 205], [860, 185]];
const MOUNTS = [[80, 300], [150, 390], [60, 520], [120, 650], [330, 150], [980, 140], [1790, 560], [1770, 700], [1700, 800], [1680, 880], [2300, 840], [2480, 700], [2640, 600], [2200, 1000], [420, 1200], [250, 1400], [720, 1250]];

const CELL = 20, GW = Math.ceil(W / CELL), GH = Math.ceil(H / CELL);
const grid = new Uint8Array(GW * GH);
function pip(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
(function buildGrid() {
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    const x = gx * CELL + CELL / 2, y = gy * CELL + CELL / 2;
    let land = pip(x, y, LAND.cn) || pip(x, y, LAND.kr) || pip(x, y, LAND.jp);
    if (!land) for (let i = 0; i < ISL.length; i++) { const e = ISL[i]; const dx = (x - e[0]) / e[2], dy = (y - e[1]) / e[3]; if (dx * dx + dy * dy <= 1) { land = true; break; } }
    grid[gy * GW + gx] = land ? 1 : 0;
  }
})();
function isLand(x, y) { const gx = (x / CELL) | 0, gy = (y / CELL) | 0; if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) return false; return grid[gy * GW + gx] === 1; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(a) { return a[(Math.random() * a.length) | 0]; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

/* ===================== 상태 / 네트워크 레이어 (GameStateManager) =====================
   ▶ 나중에 Cloudflare Workers(WebSocket) + Firebase 를 붙일 때는 Net.adapter 만 바꾸면 돼요.
   - 좌표·말풍선처럼 자주 바뀌는 값은 WebSocket 메모리에서만 중계(DB 저장 안 함)
   - 능력치·퀘스트·칭호·연대기처럼 중요한 값은 'persist' 이벤트로 시대 전환/퀘스트 완료 때 한 번만 저장
   현재는 한 화면에서 혼자 테스트하는 LocalAdapter(콘솔 기록)만 있어요. */
const Net = {
  adapter: { name: 'LocalAdapter', send: function (m) { if (window.__DYC_DEBUG) console.log('[net]', m.type, m.persist ? '(persist)' : '(live)'); } },
  send: function (type, payload, persist) { try { this.adapter.send({ type: type, payload: payload, persist: !!persist, code: S.code }); } catch (e) { } }
};

const SAVE_KEY = 'dyc_v1';
function newPlayer(i) {
  const f = FAM[i]; const st = { mu: 5, ji: 5, jeong: 5, mae: 5 };
  return { id: i, fam: f.name, color: f.color, job: f.job, gen: 1, stats: st, coin: 100, inv: {}, x: 0, y: 0, dest: null, arrive: null, moving: false, boat: false, face: 1, joy: null,
    quests: [], done: [], seen: {}, wrong: {}, deeds: [], titles: [], heir: [], chron: [], speech: '', spUntil: 0, ai: { mode: 'wander', t: 2, node: null, work: 0, until: 0 },
    prog: 0, tut: 0, moved: 0, jobChosen: false, crafted: false, evDone: false, online: true };
}
const S = {
  v: 1, code: genCode(), era: 1, focus: false, aiOn: true, view: 'teacher', ended: false,
  players: [0, 1, 2, 3].map(newPlayer), event: { active: false, gauge: 0, done: false, near: 0, t0: 0 }, coop: null, coopDone: [],
  mul: {}, groups: [], log: [], t: 0
};
function genCode() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let s = ''; for (let i = 0; i < 3; i++) s += a[(Math.random() * a.length) | 0]; return s + (100 + ((Math.random() * 900) | 0)); }
function spawn(p) { const n = NODEMAP[ERAS[S.era - 1].start]; p.x = n.x + rnd(-50, 50); p.y = n.y + rnd(40, 90); p.dest = null; p.arrive = null; }
S.players.forEach(spawn);
function nname(id) { return NODEMAP[id].n[S.era - 1]; }
function nodeIcon(n) { return n.t === 'lm' ? (n.id === 'baekdu' ? '⛰️' : '🧱') : '🏘️'; }

const UI = { toast: function () { }, emit: function () { }, openModal: function () { }, hud: function () { } };   // ui.js 가 채워요
const GSM = {
  buffs: function () {
    const j = {}; S.players.forEach(function (p) { j[p.job] = 1; });
    return { speed: j.mae ? 1.15 : 1, shield: !!j.ji, coop: j.mu ? 1.2 : 1, coin: j.jeong ? 1.1 : 1, jobs: j };
  },
  logAdd: function (s) { S.log.unshift({ t: Date.now(), s: s }); if (S.log.length > 12) S.log.pop(); },
  gain: function (p, r, why) {
    const b = GSM.buffs(); const base = r.coin || 0;
    const c = Math.round(base * (1 + p.stats.jeong * 0.01) * b.coin);
    p.coin += c;
    if (r.stat && r.amt) p.stats[r.stat] += r.amt;
    if (r.stat2) p.stats[r.stat2] += 1;
    p.prog++;
    return c;
  },
  saveNow: function () { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, S: { code: S.code, era: S.era, aiOn: S.aiOn, ended: S.ended, event: S.event, coop: S.coop, coopDone: S.coopDone, players: S.players.map(slim) } })); } catch (e) { } },
  load: function () {
    try {
      const raw = localStorage.getItem(SAVE_KEY); if (!raw) return false; const d = JSON.parse(raw); if (!d || d.v !== 1) return false;
      const s = d.S; S.code = s.code; S.era = s.era; S.aiOn = s.aiOn; S.ended = s.ended; S.event = s.event; S.event.t0 = 0; S.coop = s.coop; S.coopDone = s.coopDone || [];
      S.players = s.players.map(function (sp, i) { const p = Object.assign(newPlayer(i), sp); p.dest = null; p.arrive = null; p.joy = null; p.moving = false; return p; });
      return true;
    } catch (e) { return false; }
  },
  reset: function () { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } location.reload(); },

  dispatch: function (type, a) {
    const p = a && a.slot != null ? S.players[a.slot] : null;
    switch (type) {
      case 'SET_VIEW': S.view = a.view; UI.emit('view'); break;
      case 'TOGGLE_AI': S.aiOn = !S.aiOn; UI.emit('hud'); break;
      case 'TOGGLE_FOCUS': S.focus = !S.focus; Net.send('focus', { on: S.focus }); UI.emit('focus'); break;
      case 'NEXT_ERA': nextEra(); break;
      case 'MOVE_TO': if (S.focus) return; p.dest = { x: clamp(a.x, 10, W - 10), y: clamp(a.y, 10, H - 10) }; p.arrive = a.node || null; break;
      case 'EMOTE': emote(p, a.k); break;
      case 'PICK_JOB': pickJob(p, a.job); break;
      case 'ACCEPT': acceptQuest(p, a.qid); break;
      case 'QUEST_OK': questDone(p, a.qid, a.first); break;
      case 'TRAIN_OK': trainDone(p, a.stat, a.key, a.first); break;
      case 'BUY': trade(p, a.good, 1, true); break;
      case 'SELL': trade(p, a.good, 1, false); break;
      case 'CRAFT': craft(p); break;
    }
  }
};
function slim(p) { const o = Object.assign({}, p); delete o.dest; delete o.arrive; delete o.joy; return o; }

function emote(p, k) {
  const e = EMOTES.find(function (x) { return x.k === k; }); if (!e) return;
  say(p, e.t); Net.send('emote', { slot: p.id, k: k });
  S.players.forEach(function (q) {
    if (q === p || !S.aiOn || q.id === humanSlot()) return;
    q.ai.rush = false;   // 이전 '도와줘!' 상태가 남지 않게
    if (k === 'go') { q.ai.mode = 'follow'; q.ai.until = S.t + 25; q.ai.who = p.id; setTimeout(function () { say(q, '좋아요! 👍'); }, 500 + q.id * 300); }
    if (k === 'quest') { q.ai.mode = 'help'; q.ai.until = S.t + 18; q.ai.who = p.id; q.ai.tx = p.x; q.ai.ty = p.y; setTimeout(function () { say(q, '어디? 갈게요!'); }, 600 + q.id * 250); }
    if (k === 'help') { q.ai.mode = 'help'; q.ai.until = S.t + 40; q.ai.who = p.id; q.ai.tx = p.x; q.ai.ty = p.y; q.ai.rush = true; setTimeout(function () { say(q, '지금 갈게요!'); }, 400 + q.id * 300); }
  });
}
function say(p, t) { p.speech = t; p.spUntil = S.t + 3.2; }
function humanSlot() { return typeof S.view === 'number' ? S.view : -1; }
function human() { return S.view === 'teacher' ? S.players[0] : S.players[S.view]; }

/* ---- 직업 · 시대 전환(가문 계승) ---- */
function pickJob(p, j) {
  p.job = j; p.jobChosen = true; p.stats[j] += (p.gen === 1 ? 3 : 2);
  if (p.gen === 1) { /* 1대는 기본 5에 +3 */ }
  GSM.logAdd(p.fam + '가문 ' + p.gen + '대손: ' + JOBS[j].n + '(으)로 시작!'); UI.emit('hud');
}
function recordEra(p) {
  p.chron.push({ era: S.era, gen: p.gen, job: p.job, stats: Object.assign({}, p.stats), coin: p.coin, titles: p.titles.filter(function (t) { return t.era === S.era; }).map(function (t) { return t.name; }),
    deeds: p.deeds.filter(function (d) { return d.era === S.era; }).map(function (d) { return d.text; }) });
}
function nextEra() {
  S.players.forEach(recordEra);
  if (S.era >= 4) { S.ended = true; GSM.saveNow(); Net.send('ended', {}, true); UI.emit('ending'); return; }
  S.era++; S.event = { active: false, gauge: 0, done: false, near: 0, t0: S.t }; S.coop = null; S.mul = {};
  S.players.forEach(function (p) {
    let sold = 0; Object.keys(p.inv).forEach(function (g) { sold += Math.round(GOODS[g].b * 0.5 * p.inv[g]); });
    SKEYS.forEach(function (k) { p.stats[k] = Math.round(p.stats[k] * 0.4) + 3 + p.heir.length; });
    p.coin = Math.floor(p.coin * 0.5) + 50 + sold; p.inv = {}; p.quests = []; p.done = []; p.seen = {}; p.wrong = {}; p.gen++; p.jobChosen = false; p.crafted = false; p.evDone = false;
    p.dest = null; p.arrive = null; spawn(p);
    p.pickT = 0;
  });
  seedGroups(); GSM.logAdd('시대 전환 → ' + ERAS[S.era - 1].name); GSM.saveNow(); Net.send('era', { era: S.era }, true); UI.emit('era');
}

/* ---- 의뢰 ---- */
function questById(id) { return QUESTS.find(function (q) { return q.id === id; }); }
function acceptQuest(p, qid) {
  const q = questById(qid); if (!q || q.era !== S.era) return;
  if (q.coop) { if (S.coop && !S.coop.done) { UI.toast('이미 진행 중인 협동 의뢰가 있어요!'); return; } if (S.coopDone.indexOf(qid) >= 0) return; S.coop = { id: qid, gauge: 0, done: false, by: p.id }; GSM.logAdd(p.fam + '가문이 협동 의뢰를 받았어요: ' + q.title); }
  else { if (p.quests.indexOf(qid) >= 0 || p.done.indexOf(qid) >= 0) return; p.quests.push(qid); GSM.logAdd(p.fam + '가문이 의뢰를 받았어요: ' + q.title); }
  if (p.tut < 2) p.tut = 2; UI.emit('hud'); Net.send('quest_accept', { slot: p.id, qid: qid });
}
function questDone(p, qid, first) {
  const q = questById(qid); if (!q || p.quests.indexOf(qid) < 0) return;
  p.quests.splice(p.quests.indexOf(qid), 1); p.done.push(qid);
  const r = Object.assign({}, q.r); if (!first) { r.coin = Math.round(r.coin * 0.5); r.amt = 0; }
  const c = GSM.gain(p, r); p.deeds.push({ era: S.era, text: q.title }); if (p.tut < 4) p.tut = 4;
  GSM.logAdd(p.fam + '가문이 의뢰를 마쳤어요: ' + q.title); GSM.saveNow(); Net.send('quest_done', { slot: p.id, qid: qid }, true);
  UI.toast('의뢰 완료! 엽전 +' + c + (r.amt ? ' · ' + STATS[r.stat].n + ' +' + r.amt : '')); UI.emit('hud');
}
function trainDone(p, stat, key, first) {
  if (p.seen[key] === 'done') return; p.seen[key] = 'done';
  const r = { coin: first ? 20 : 5, stat: stat, amt: first ? 1 : 0 }; const c = GSM.gain(p, r);
  if (p.tut < 3) p.tut = 3; UI.toast('단련 성공! ' + (first ? STATS[stat].n + ' +1 · ' : '') + '엽전 +' + c); UI.emit('hud');
}

/* ---- 교역 ---- */
function goodRegion(g) { const P = PROD[S.era]; for (const r in P) if (P[r].indexOf(g) >= 0) return r; return null; }
function priceMul(g, reg) { const k = g + reg; if (S.mul[k] == null) S.mul[k] = 1; return S.mul[k]; }
function price(g, reg, buy, p) {
  const pr = goodRegion(g); const base = GOODS[g].b * (pr === reg ? 0.9 : 1.2) * priceMul(g, reg);
  return Math.max(1, Math.round(base * (buy ? (1 - Math.min(0.15, p.stats.mae * 0.006)) : (1 + Math.min(0.1, p.stats.mae * 0.004)))));
}
function invCount(p) { let n = 0; for (const g in p.inv) n += p.inv[g]; return n; }
const CARRY = 6;
function trade(p, g, n, buy) {
  const near = nearNode(p, 110); if (!near || near.t !== 'town') { UI.toast('시장이 있는 마을에서만 교역할 수 있어요.'); return; }
  const reg = near.reg;
  if (buy) {
    if (goodRegion(g) !== reg) { UI.toast('이 지역에서는 팔지 않는 물건이에요.'); return; }
    if (invCount(p) >= CARRY) { UI.toast('짐이 가득 찼어요! (최대 ' + CARRY + '개)'); return; }
    const pr = price(g, reg, true, p); if (p.coin < pr) { UI.toast('엽전이 부족해요.'); return; }
    p.coin -= pr; p.inv[g] = (p.inv[g] || 0) + 1; p.lastBuy = p.lastBuy || {}; p.lastBuy[g] = pr;
  } else {
    if (!p.inv[g]) return; const pr = price(g, reg, false, p); p.coin += pr; p.inv[g]--; if (!p.inv[g]) delete p.inv[g];
    const gain = pr - ((p.lastBuy && p.lastBuy[g]) || pr); if (gain > 0) { p.prog++; if (p.stats.mae < 99 && Math.random() < 0.15) { } }
    UI.toast(GOODS[g].n + ' ' + pr + '엽전에 팔았어요' + (gain > 0 ? ' (+' + gain + ' 이익)' : gain < 0 ? ' (' + gain + ' 손해)' : ''));
  }
  UI.emit('hud'); UI.emit('market');
}
function craftNeeds() { const P = PROD[S.era]; return ['kr', 'cn', 'jp'].map(function (r) { return P[r][0]; }); }
function craft(p) {
  const near = nearNode(p, 110); if (!near || near.reg !== 'kr' || near.t !== 'town') { UI.toast('가보는 한반도 마을의 시장에서 만들 수 있어요.'); return; }
  if (p.crafted) { UI.toast('이번 시대의 가보는 이미 만들었어요.'); return; }
  const needs = craftNeeds(); for (let i = 0; i < needs.length; i++) if (!p.inv[needs[i]]) { UI.toast('재료가 부족해요: ' + GOODS[needs[i]].n); return; }
  if (p.coin < 100) { UI.toast('엽전 100개가 필요해요.'); return; }
  needs.forEach(function (g) { p.inv[g]--; if (!p.inv[g]) delete p.inv[g]; }); p.coin -= 100; p.crafted = true;
  p.heir.push({ era: S.era, name: ERAS[S.era - 1].short + ' 가보' }); p.titles.push({ era: S.era, name: '가보 제작자' }); p.deeds.push({ era: S.era, text: '가문의 보물(가보)을 만들었어요' }); p.prog++;
  GSM.logAdd(p.fam + '가문이 가보를 만들었어요!'); UI.toast('🏺 가보 완성! 다음 시대 후손의 모든 능력치가 +1 돼요.'); UI.emit('hud'); UI.emit('market');
}

/* ===================== 이동 · AI · 사건 ===================== */
function nearNode(p, r) {
  let best = null, bd = r * r;
  for (let i = 0; i < NODES.length; i++) { const n = NODES[i]; const d = (n.x - p.x) * (n.x - p.x) + (n.y - p.y) * (n.y - p.y); if (d < bd) { bd = d; best = n; } }
  return best;
}
function stepPlayer(p, dt) {
  let vx = 0, vy = 0;
  if (p.joy && (Math.abs(p.joy.x) + Math.abs(p.joy.y)) > 0.12) { vx = p.joy.x; vy = p.joy.y; p.dest = null; p.arrive = null; }
  else if (p.dest) { const dx = p.dest.x - p.x, dy = p.dest.y - p.y, d = Math.hypot(dx, dy); if (d < 8) { arrived(p); } else { vx = dx / d; vy = dy / d; } }
  const mag = Math.hypot(vx, vy);
  if (mag > 0.01) {
    if (mag > 1) { vx /= mag; vy /= mag; }
    const sp = (isLand(p.x, p.y) ? 230 : 190) * GSM.buffs().speed; const stepLen = sp * dt;
    let nx = p.x + vx * stepLen, ny = p.y + vy * stepLen;
    if (p.dest) { const d = Math.hypot(p.dest.x - p.x, p.dest.y - p.y); if (stepLen >= d) { nx = p.dest.x; ny = p.dest.y; } }
    p.x = clamp(nx, 10, W - 10); p.y = clamp(ny, 10, H - 10); p.moving = true; if (Math.abs(vx) > 0.1) p.face = vx > 0 ? 1 : -1; p.moved += stepLen;
    if (p.tut === 0 && p.moved > 120) p.tut = 1;
  } else p.moving = false;
  p.boat = !isLand(p.x, p.y);
}
function arrived(p) {
  const node = p.arrive; p.dest = null; p.arrive = null; p.moving = false;
  if (node && p.id === humanSlot()) UI.openNode(node);
}
function aiUpdate(p, dt) {
  const A = p.ai; A.t -= dt;
  if (!S.aiOn) { p.dest = null; p.joy = null; return; }
  const H1 = S.players[humanSlot() >= 0 ? humanSlot() : 0];
  if (A.mode === 'follow' && S.t < A.until) { const w = S.players[A.who] || H1; const d = Math.hypot(w.x - p.x, w.y - p.y); if (d > 90) p.dest = { x: w.x + rnd(-50, 50), y: w.y + rnd(30, 70) }; return; }
  if (A.mode === 'help' && S.t < A.until) {
    const tx = A.rush && S.event.active && !S.event.done ? NODEMAP[ERAS[S.era - 1].crisis.node].x : A.tx, ty = A.rush && S.event.active && !S.event.done ? NODEMAP[ERAS[S.era - 1].crisis.node].y : A.ty;
    if (Math.hypot(tx - p.x, ty - p.y) > 70) p.dest = { x: tx + rnd(-40, 40), y: ty + rnd(30, 70) }; return;
  }
  if (A.mode !== 'wander') { A.mode = 'wander'; A.t = 1; A.rush = false; }
  if (p.dest) return;
  if (A.t > 0) return;
  // 자리에 도착해서 쉬는 중이면 "일" 처리
  if (A.node && Math.hypot(NODEMAP[A.node].x - p.x, NODEMAP[A.node].y - p.y) < 120 && A.work > 0) {
    A.work--; A.t = rnd(2, 4);
    if (Math.random() < 0.55) { const k = Math.random() < 0.6 ? p.job : pick(SKEYS); p.stats[k] += 1; p.coin += 12; p.prog++; if (Math.random() < 0.5) say(p, pick(['공부했어요!', '의뢰 성공!', '엽전을 벌었어요', '튼튼해졌어!'])); }
    return;
  }
  // 새 목적지 고르기
  const towns = NODES.filter(function (n) { return n.t === 'town'; });
  const ev = S.event.active && !S.event.done ? NODEMAP[ERAS[S.era - 1].crisis.node] : null;
  let tgt;
  if (ev && humanSlot() >= 0 && S.event.near > 4 && Math.random() < 0.7) tgt = ev;   // 사람이 사건 근처에서 머무는 걸 보면 합류
  else { const h = H1; const cands = towns.filter(function (n) { return Math.hypot(n.x - h.x, n.y - h.y) < 1100; }); tgt = pick(cands.length ? cands : towns); }
  A.node = tgt.id; A.work = (tgt === ev) ? 0 : 1 + ((Math.random() * 2) | 0); A.t = rnd(2, 5);
  p.dest = { x: tgt.x + rnd(-45, 45), y: tgt.y + rnd(40, 80) };
  if (Math.random() < 0.25) say(p, pick(['어디 갈까?', '같이 가자!', '여기 퀘스트!']));
}
function inRange(p, n, r) { return Math.hypot(p.x - n.x, p.y - n.y) <= r; }
function crisisUpdate(dt) {
  const ev = ERAS[S.era - 1].crisis, node = NODEMAP[ev.node], E = S.event;
  const h = S.players[humanSlot() >= 0 ? humanSlot() : 0];
  if (inRange(h, node, 420) && !E.done) E.near += dt; else E.near = Math.max(0, E.near - dt);
  if (!E.active && !E.done && ((humanSlot() >= 0 && S.players[humanSlot()].prog >= 2) || S.t - E.t0 > 150)) { E.active = true; UI.toast('⚠️ 시대 위기 사건 발생! ' + ev.short + ' — 친구와 함께 모여요'); UI.emit('hud'); }
  if (!E.active || E.done) return;
  const present = S.players.filter(function (p) { return inRange(p, node, 170); });
  E.present = present.length;
  if (present.length >= 2) {
    const avg = present.reduce(function (s, p) { return s + p.stats[ev.stat]; }, 0) / present.length;
    E.gauge = Math.min(100, E.gauge + dt * present.length * 2.0 * (1 + avg / 60) * GSM.buffs().coop);
    if (E.gauge >= 100) {
      E.done = true; E.active = false;
      present.forEach(function (p) { const c = GSM.gain(p, { coin: ev.coin, stat: ev.stat, amt: 2 }); p.titles.push({ era: S.era, name: ev.tname }); p.deeds.push({ era: S.era, text: ev.short + ' 성공' }); p.evDone = true; p.reward = c; });
      GSM.logAdd('시대 위기 사건 성공! ' + present.map(function (p) { return p.fam; }).join('·')); GSM.saveNow(); Net.send('crisis_done', { era: S.era }, true);
      UI.emit('crisis');
    }
  }
}
function coopUpdate(dt) {
  const C = S.coop; if (!C || C.done) return; const q = questById(C.id); const node = NODEMAP[q.to];
  const present = S.players.filter(function (p) { return inRange(p, node, 150); }); C.present = present.length;
  if (present.length >= q.coop.n) {
    C.gauge = Math.min(100, C.gauge + dt * present.length * q.coop.rate * GSM.buffs().coop * 0.5);
    if (C.gauge >= 100) {
      C.done = true; S.coopDone.push(C.id);
      present.forEach(function (p) { GSM.gain(p, q.r); p.deeds.push({ era: S.era, text: q.title.replace('[협동] ', '') }); p.coopWin = q.id; });
      GSM.logAdd('협동 의뢰 성공! ' + q.title); GSM.saveNow(); UI.emit('coop');
    }
  }
}
function seedGroups() {
  S.groups = []; for (let i = 2; i <= 7; i++) S.groups.push({ no: i, m: 2 + ((Math.random() * 3) | 0), loc: pick(NODES.filter(function (n) { return n.t === 'town'; })).id, q: 0, g: 0, done: false });
}
function groupsTick() {
  S.groups.forEach(function (g) {
    if (Math.random() < 0.35) g.loc = pick(NODES.filter(function (n) { return n.t === 'town'; })).id;
    if (Math.random() < 0.3) g.q++;
    if (Math.random() < 0.5) g.g = Math.min(100, g.g + rnd(2, 9)); if (g.g >= 100) g.done = true;
  });
}
seedGroups();

function update(dt) {
  S.t += dt;
  const hs = humanSlot();
  S.players.forEach(function (p) {
    if (p.id !== hs && S.view !== 'teacher') aiUpdate(p, dt); else if (S.view === 'teacher') aiUpdate(p, dt);
    if (!p.jobChosen && hs >= 0 && p.id !== hs && S.aiOn) { p.pickT = (p.pickT || 0) + dt; if (p.pickT > 6) pickJob(p, p.job); }   // 보고 있지 않은 파티원은 AI가 직업을 골라요
    stepPlayer(p, dt);
    if (p.speech && S.t > p.spUntil) p.speech = '';
  });
  crisisUpdate(dt); coopUpdate(dt);
  // 시세 변동(20초마다)
  if (((S.t / 20) | 0) !== (((S.t - dt) / 20) | 0)) { Object.keys(S.mul).forEach(function (k) { S.mul[k] = clamp(S.mul[k] + rnd(-0.07, 0.07), 0.88, 1.12); }); UI.emit('market'); }
  if (((S.t / 2.5) | 0) !== (((S.t - dt) / 2.5) | 0)) groupsTick();
  if (((S.t / 30) | 0) !== (((S.t - dt) / 30) | 0)) GSM.saveNow();
}

/* ===================== 렌더링 (Canvas 2D, 2.5D) ===================== */
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
let dpr = 1, vw = 800, vh = 450;
const cam = { x: 1500, y: 600, z: 1 };
let paper = null, mmBase = null;
function makePaper() {
  const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d');
  g.fillStyle = '#efe0b9'; g.fillRect(0, 0, 160, 160);
  for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(' + (150 + ((Math.random() * 40) | 0)) + ',' + (115 + ((Math.random() * 30) | 0)) + ',60,' + (Math.random() * 0.10).toFixed(3) + ')'; g.fillRect(Math.random() * 160, Math.random() * 160, 1 + Math.random() * 3, 1 + Math.random() * 2); }
  g.strokeStyle = 'rgba(140,105,55,.07)'; for (let i = 0; i < 30; i++) { g.beginPath(); const x = Math.random() * 160, y = Math.random() * 160; g.moveTo(x, y); g.lineTo(x + rnd(-30, 30), y + rnd(-6, 6)); g.stroke(); }
  paper = ctx.createPattern(c, 'repeat');
}
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 1.75); vw = window.innerWidth; vh = window.innerHeight;
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
  cam.z = clamp(Math.min(vw / 980, vh / 540), 0.62, 1.5); makePaper();
}
const LANDPATH = {};
function polyPath(pts) { const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); return p; }
Object.keys(LAND).forEach(function (k) { LANDPATH[k] = polyPath(LAND[k]); });
const ISLPATH = ISL.map(function (e) { const p = new Path2D(); p.ellipse(e[0], e[1], e[2], e[3], 0, 0, Math.PI * 2); return p; });
const ALLLAND = Object.keys(LANDPATH).map(function (k) { return LANDPATH[k]; }).concat(ISLPATH);
const REGC = { kr: '#3d6a8a', cn: '#b8392e', jp: '#4a4a56' };

function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
function drawHut(x, y, s) {
  ctx.fillStyle = '#8d6a3a'; ctx.fillRect(x - 9 * s, y - 10 * s, 18 * s, 12 * s);
  ctx.fillStyle = '#c9a15a'; ctx.beginPath(); ctx.moveTo(x - 15 * s, y - 8 * s); ctx.lineTo(x, y - 30 * s); ctx.lineTo(x + 15 * s, y - 8 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a6a30'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#3b2a14'; ctx.fillRect(x - 3 * s, y - 7 * s, 6 * s, 9 * s);
}
function drawHall(x, y, s, reg, tier) {
  const rc = REGC[reg];
  const bw = 32 * s, bh = 24 * s;
  ctx.fillStyle = '#e9d4a2'; ctx.fillRect(x - bw, y - bh, bw * 2, bh);
  ctx.fillStyle = '#cdb27a'; ctx.beginPath(); ctx.moveTo(x + bw, y - bh); ctx.lineTo(x + bw + 12 * s, y - bh - 8 * s); ctx.lineTo(x + bw + 12 * s, y - 8 * s); ctx.lineTo(x + bw, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a3402d'; for (let i = -2; i <= 2; i++) ctx.fillRect(x + i * 12 * s - 2 * s, y - bh, 4 * s, bh);
  // 지붕
  const top = y - bh - 22 * s;
  ctx.fillStyle = rc; ctx.beginPath(); ctx.moveTo(x - bw - 14 * s, y - bh + 2 * s); ctx.quadraticCurveTo(x - bw + 4 * s, y - bh - 2 * s, x - bw + 10 * s, top + 6 * s); ctx.lineTo(x + bw - 10 * s, top + 6 * s); ctx.quadraticCurveTo(x + bw - 4 * s, y - bh - 2 * s, x + bw + 14 * s, y - bh + 2 * s); ctx.lineTo(x + bw + 12 * s, y - bh + 6 * s); ctx.lineTo(x - bw - 12 * s, y - bh + 6 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (tier >= 2) { // 2층
    ctx.fillStyle = '#e9d4a2'; ctx.fillRect(x - 20 * s, top - 14 * s, 40 * s, 14 * s);
    ctx.fillStyle = rc; ctx.beginPath(); ctx.moveTo(x - 30 * s, top - 12 * s); ctx.lineTo(x - 14 * s, top - 30 * s); ctx.lineTo(x + 14 * s, top - 30 * s); ctx.lineTo(x + 30 * s, top - 12 * s); ctx.closePath(); ctx.fill();
  }
  return top - (tier >= 2 ? 30 * s : 0);
}
function drawNode(n, t) {
  const era = S.era, x = n.x, y = n.y;
  ctx.fillStyle = 'rgba(70,45,10,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 52, 15, 0, 0, Math.PI * 2); ctx.fill();
  if (n.id === 'baekdu') {
    ctx.fillStyle = '#9a8f78'; ctx.beginPath(); ctx.moveTo(x - 70, y + 4); ctx.lineTo(x - 18, y - 70); ctx.lineTo(x + 20, y - 56); ctx.lineTo(x + 74, y + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 30, y - 46); ctx.lineTo(x - 18, y - 70); ctx.lineTo(x + 20, y - 56); ctx.lineTo(x + 36, y - 38); ctx.lineTo(x + 14, y - 44); ctx.lineTo(x, y - 34); ctx.lineTo(x - 14, y - 44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6bc7e6'; ctx.beginPath(); ctx.ellipse(x + 2, y - 58, 14, 5, 0, 0, Math.PI * 2); ctx.fill(); return;
  }
  if (n.id === 'greatwall') {
    ctx.fillStyle = '#9b8a6e'; ctx.fillRect(x - 40, y - 26, 80, 26); ctx.fillStyle = '#b3a283'; for (let i = -4; i <= 3; i++) ctx.fillRect(x + i * 10 + 1, y - 34, 8, 8);
    ctx.fillStyle = '#7c6c52'; ctx.fillRect(x - 8, y - 16, 16, 16); return;
  }
  if (era === 1) { drawHut(x - 22, y, 1); drawHut(x + 20, y + 5, 0.85); drawHut(x, y - 12, 0.8); }
  else {
    const tier = era >= 3 ? 2 : 1;
    const top = drawHall(x, y, era === 4 ? 1.15 : 1, n.reg, tier);
    if (era === 4 && n.reg !== 'jp') { ctx.fillStyle = '#d9c28e'; ctx.fillRect(x - 58, y - 6, 116, 8); ctx.fillStyle = '#b9a06a'; for (let i = -5; i <= 5; i++) ctx.fillRect(x + i * 11 - 3, y - 12, 6, 6); }
  }
  // 깃발
  const f = n.f[era - 1];
  if (f) {
    const fx = x + 50, fy = y - 70 + Math.sin(t * 3 + x) * 1.5;
    ctx.strokeStyle = '#5b4020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx, y - 4); ctx.lineTo(fx, fy - 4); ctx.stroke();
    ctx.fillStyle = REGC[n.reg]; ctx.beginPath(); ctx.moveTo(fx, fy - 4); ctx.lineTo(fx + 30, fy + 4 + Math.sin(t * 4 + x) * 2); ctx.lineTo(fx, fy + 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f, fx + 10, fy + 9);
  }
}
const JOBCOL = { mu: '#c0392b', ji: '#2c3e50', jeong: '#2563a8', mae: '#8d6a3a' };
function drawChar(p, t) {
  const x = p.x, y = p.y; const bob = p.moving ? Math.sin(t * 14 + p.id) * 2.2 : 0;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y + 3, p.boat ? 30 : 13, p.boat ? 9 : 5, 0, 0, Math.PI * 2); ctx.fill();
  if (p.boat) {
    const wob = Math.sin(t * 3 + p.id) * 2; ctx.save(); ctx.translate(x, y + wob);
    ctx.fillStyle = '#7a4e24'; ctx.beginPath(); ctx.moveTo(-28, -4); ctx.lineTo(28, -4); ctx.lineTo(18, 8); ctx.lineTo(-18, 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4b2e12'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -40); ctx.stroke();
    ctx.fillStyle = '#fbf3df'; ctx.beginPath(); ctx.moveTo(2, -38); ctx.lineTo(24 * p.face, -12); ctx.lineTo(2, -12); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#c9b88a'; ctx.stroke();
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(-8, -10, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(-8, -16, 4, 0, Math.PI * 2); ctx.fill();
    if (p.moving) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-p.face * 22, 10); ctx.lineTo(-p.face * 40, 12); ctx.stroke(); }
    ctx.restore(); return;
  }
  ctx.save(); ctx.translate(x, y + bob);
  ctx.fillStyle = p.color; roundRect(ctx, -9, -26, 18, 24, 6); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(0, -33, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const jc = JOBCOL[p.job]; ctx.fillStyle = jc;
  if (p.job === 'mu') { ctx.beginPath(); ctx.arc(0, -36, 9.5, Math.PI, 0); ctx.fill(); }
  else if (p.job === 'ji') { ctx.fillRect(-10, -37, 20, 3); ctx.fillRect(-6, -48, 12, 11); }
  else if (p.job === 'jeong') { ctx.fillRect(-7, -48, 14, 10); ctx.fillRect(-12, -41, 24, 3); }
  else { ctx.beginPath(); ctx.ellipse(0, -40, 14, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(0, -41, 7, Math.PI, 0); ctx.fill(); }
  ctx.fillStyle = '#222'; ctx.fillRect(2 * p.face - 1, -34, 2, 2);
  ctx.restore();
}
function drawLabel(text, sx, sy, bold, bg, fg) {
  ctx.font = (bold ? 'bold ' : '') + '14px "Malgun Gothic","Apple SD Gothic Neo",sans-serif'; const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = bg || 'rgba(255,248,230,.92)'; roundRect(ctx, sx - w / 2, sy - 11, w, 22, 8); ctx.fill(); ctx.strokeStyle = 'rgba(120,90,40,.6)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = fg || '#3b2a14'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, sx, sy + 1);
}
function sx(wx) { return (wx - cam.x) * cam.z + vw / 2; }
function sy(wy) { return (wy - cam.y) * cam.z + vh / 2; }
function guide(p) {
  // 튜토리얼 / 다음 할 일: {text,node}
  const av = QUESTS.filter(function (q) { return q.era === S.era && !q.coop && p.quests.indexOf(q.id) < 0 && p.done.indexOf(q.id) < 0; });
  if (p.tut === 0) return { text: '화면을 눌러 걷거나, 왼쪽 아래 조이스틱으로 움직여 보세요!', node: null };
  const act = p.quests.map(questById)[0];
  if (p.tut === 1) { const q = av[0]; const at = q ? q.at : ERAS[S.era - 1].start; return { text: '👉 ' + nname(at) + ' 🏮 주점을 찾아 의뢰를 받아 보세요!', node: at }; }
  if (act) return { text: '📜 의뢰: ' + act.title + ' → 목적지 ' + nname(act.to), node: act.to };
  if (p.tut === 2) return { text: '의뢰를 받았어요! 목표 장소로 이동해 보세요.', node: null };
  if (p.tut === 3) { const q = av[0]; if (q) return { text: '👉 새 의뢰: ' + nname(q.at) + ' 주점을 찾아가 보세요', node: q.at }; }
  if (S.coop && !S.coop.done) { const cq = questById(S.coop.id); return { text: '🤝 협동 의뢰: ' + cq.title.replace('[협동] ', '') + ' → ' + nname(cq.to) + ' (2명 이상!)', node: cq.to }; }
  const E = S.event; if (E.active && !E.done) { const c = ERAS[S.era - 1].crisis; return { text: '⚠️ ' + c.title + ' → ' + nname(c.node) + '에서 친구와 함께!', node: c.node }; }
  if (av.length) return { text: '👉 의뢰를 더 받아 보세요: ' + nname(av[0].at), node: av[0].at };
  return { text: '마을의 📚 단련이나 💰 시장 교역으로 가문을 키워요. 시대가 바뀌면 후손이 이어받아요!', node: null };
}
let lastGuide = null;
function render(t) {
  if (S.view === 'teacher') return;
  const h = human();
  cam.x += (h.x - cam.x) * 0.12; cam.y += (h.y - cam.y) * 0.12;
  const z = cam.z;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#34aea4'; ctx.fillRect(0, 0, vw, vh);
  ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (vw / 2 - cam.x * z), dpr * (vh / 2 - cam.y * z));
  const x0 = cam.x - vw / 2 / z, x1 = cam.x + vw / 2 / z, y0 = cam.y - vh / 2 / z, y1 = cam.y + vh / 2 / z;
  // 물결
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (let gy = Math.floor(y0 / 110) * 110; gy < y1; gy += 110) for (let gx = Math.floor(x0 / 130) * 130; gx < x1; gx += 130) {
    const ox = gx + ((gy / 110) & 1) * 65 + Math.sin(t * 0.8 + gy) * 8, oy = gy + Math.cos(t * 0.9 + gx) * 4;
    if (!isLand(ox, oy)) { ctx.beginPath(); ctx.moveTo(ox - 14, oy); ctx.quadraticCurveTo(ox - 7, oy - 6, ox, oy); ctx.quadraticCurveTo(ox + 7, oy + 6, ox + 14, oy); ctx.stroke(); }
  }
  // 얕은 바다 + 땅
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(176,240,222,.32)'; ctx.lineWidth = 70; for (let i = 0; i < ALLLAND.length; i++) ctx.stroke(ALLLAND[i]);
  ctx.strokeStyle = 'rgba(190,246,228,.5)'; ctx.lineWidth = 30; for (let i = 0; i < ALLLAND.length; i++) ctx.stroke(ALLLAND[i]);
  ctx.fillStyle = '#ecdcae'; for (let i = 0; i < ALLLAND.length; i++) ctx.fill(ALLLAND[i]);
  ctx.fillStyle = paper; for (let i = 0; i < ALLLAND.length; i++) ctx.fill(ALLLAND[i]);
  ctx.strokeStyle = '#a88548'; ctx.lineWidth = 4; for (let i = 0; i < ALLLAND.length; i++) ctx.stroke(ALLLAND[i]);
  // 강, 장성, 산
  ctx.lineCap = 'round';
  RIVERS.forEach(function (r) { ctx.strokeStyle = r.c; ctx.lineWidth = r.w; ctx.beginPath(); r.p.forEach(function (q, i) { i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); });
  ctx.strokeStyle = '#8a7b66'; ctx.lineWidth = 13; ctx.beginPath(); WALL.forEach(function (q, i) { i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke();
  ctx.strokeStyle = '#c9b999'; ctx.lineWidth = 6; ctx.setLineDash([9, 9]); ctx.stroke(); ctx.setLineDash([]);
  MOUNTS.forEach(function (m) {
    if (m[0] < x0 - 80 || m[0] > x1 + 80 || m[1] < y0 - 80 || m[1] > y1 + 80) return;
    ctx.fillStyle = '#b4a27a'; ctx.beginPath(); ctx.moveTo(m[0] - 30, m[1] + 14); ctx.lineTo(m[0] - 4, m[1] - 28); ctx.lineTo(m[0] + 10, m[1] - 10); ctx.lineTo(m[0] + 18, m[1] - 20); ctx.lineTo(m[0] + 38, m[1] + 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff8e4'; ctx.beginPath(); ctx.moveTo(m[0] - 12, m[1] - 14); ctx.lineTo(m[0] - 4, m[1] - 28); ctx.lineTo(m[0] + 4, m[1] - 18); ctx.lineTo(m[0] - 2, m[1] - 14); ctx.closePath(); ctx.fill();
  });
  // 위기 사건 / 협동 반경
  const cr = ERAS[S.era - 1].crisis, cn = NODEMAP[cr.node];
  if (S.event.active && !S.event.done) { ctx.strokeStyle = 'rgba(214,40,40,' + (0.45 + 0.35 * Math.sin(t * 5)).toFixed(2) + ')'; ctx.lineWidth = 6; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.arc(cn.x, cn.y, 170, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
  if (S.coop && !S.coop.done) { const q = questById(S.coop.id), tn = NODEMAP[q.to]; ctx.strokeStyle = 'rgba(30,110,200,' + (0.5 + 0.3 * Math.sin(t * 5)).toFixed(2) + ')'; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.arc(tn.x, tn.y, 150, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
  // 노드(마을) + 캐릭터를 y 순서로
  const items = []; NODES.forEach(function (n) { if (n.x > x0 - 140 && n.x < x1 + 140 && n.y > y0 - 140 && n.y < y1 + 160) items.push({ y: n.y, n: n }); });
  S.players.forEach(function (p) { items.push({ y: p.y, p: p }); });
  items.sort(function (a, b) { return a.y - b.y; });
  items.forEach(function (it) { if (it.n) drawNode(it.n, t); else drawChar(it.p, t); });
  // 안내 링
  const g = guide(h); lastGuide = g;
  if (g.node) { const gn = NODEMAP[g.node]; ctx.strokeStyle = 'rgba(255,196,40,.95)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(gn.x, gn.y - 10, 62 + Math.sin(t * 5) * 6, 0, Math.PI * 2); ctx.stroke(); }
  // 이동 목적지 표시
  if (h.dest) { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(h.dest.x, h.dest.y, 14 + Math.sin(t * 8) * 3, 0, Math.PI * 2); ctx.stroke(); }
  // 현재 조작 캐릭터 링
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(h.x, h.y + 4, 20, 8, 0, 0, Math.PI * 2); ctx.stroke();

  // ---- 화면 좌표 레이어 (글자) ----
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  NODES.forEach(function (n) {
    const X = sx(n.x), Y = sy(n.y);
    if (X < -90 || X > vw + 90 || Y < -50 || Y > vh + 60) return;
    drawLabel(n.n[S.era - 1], X, Y + 26 * Math.max(z, 0.8), true);
    // 마커
    let mark = '';
    if (n.t === 'town') {
      if (QUESTS.some(function (q) { return q.era === S.era && q.at === n.id && !q.coop && h.quests.indexOf(q.id) < 0 && h.done.indexOf(q.id) < 0; })) mark = '❗';
      if (h.quests.some(function (id) { return questById(id).to === n.id; })) mark = '❓';
    } else if (h.quests.some(function (id) { return questById(id).to === n.id; })) mark = '❓';
    if (S.event.active && !S.event.done && n.id === cr.node) mark = '⚠️';
    if (S.coop && !S.coop.done && questById(S.coop.id).to === n.id) mark = '🤝';
    if (mark) { ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(mark, X, Y - 62 * Math.max(z, 0.8) + Math.sin(t * 5) * 3); }
  });
  const placed = []; const plist = S.players.slice().sort(function (a, b) { return a.y - b.y; });
  plist.forEach(function (p) {
    const X = sx(p.x); let Y = sy(p.y) - 62 * Math.max(z, 0.8);
    for (let k = 0; k < 4; k++) { let hit = false; for (let j = 0; j < placed.length; j++) if (Math.abs(placed[j][0] - X) < 120 && Math.abs(placed[j][1] - Y) < 24) { hit = true; break; } if (!hit) break; Y -= 25; }
    placed.push([X, Y]);
    if (X < -100 || X > vw + 100 || Y < -40 || Y > vh + 60) return;
    drawLabel(JOBS[p.job].ic + ' ' + p.fam + '가 ' + p.gen + '대', X, Y, true, 'rgba(255,248,230,.94)', p.id === humanSlot() ? '#1d4ed8' : '#3b2a14');
    if (p.speech) {
      ctx.font = 'bold 15px "Malgun Gothic",sans-serif'; const w = ctx.measureText(p.speech).width + 20;
      ctx.fillStyle = '#fff'; roundRect(ctx, X - w / 2, Y - 54, w, 28, 12); ctx.fill(); ctx.strokeStyle = '#3b2a14'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X - 6, Y - 26); ctx.lineTo(X, Y - 18); ctx.lineTo(X + 6, Y - 26); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.fillStyle = '#3b2a14'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.speech, X, Y - 39);
    }
  });
  // 화면 밖 목표 화살표
  if (g.node) {
    const gn = NODEMAP[g.node], X = sx(gn.x), Y = sy(gn.y); const m = 70;
    if (X < m || X > vw - m || Y < 110 || Y > vh - 110) {
      const cx = vw / 2, cy = vh / 2, dx = X - cx, dy = Y - cy, k = Math.min((vw / 2 - 90) / Math.abs(dx || 1), (vh / 2 - 130) / Math.abs(dy || 1));
      const ax = cx + dx * k, ay = cy + dy * k, ang = Math.atan2(dy, dx);
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(ang); ctx.fillStyle = '#ffc428'; ctx.strokeStyle = '#7a4e00'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-10, -16); ctx.lineTo(-4, 0); ctx.lineTo(-10, 16); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
}
/* 미니맵 */
const mm = document.getElementById('mm'); const mmc = mm ? mm.getContext('2d') : null;
function drawMini() {
  if (!mmc || !mm.offsetParent) return; const w = mm.width, hh = mm.height, k = w / W;
  mmc.clearRect(0, 0, w, hh); mmc.fillStyle = '#34aea4'; mmc.fillRect(0, 0, w, hh);
  mmc.fillStyle = '#ecdcae'; Object.keys(LAND).forEach(function (kk) { mmc.beginPath(); LAND[kk].forEach(function (q, i) { i ? mmc.lineTo(q[0] * k, q[1] * k) : mmc.moveTo(q[0] * k, q[1] * k); }); mmc.closePath(); mmc.fill(); });
  const cn = NODEMAP[ERAS[S.era - 1].crisis.node]; if (S.event.active && !S.event.done) { mmc.fillStyle = '#d62828'; mmc.beginPath(); mmc.arc(cn.x * k, cn.y * k, 4, 0, 7); mmc.fill(); }
  S.players.forEach(function (p) { mmc.fillStyle = p.color; mmc.beginPath(); mmc.arc(p.x * k, p.y * k, p.id === humanSlot() ? 4.5 : 3, 0, 7); mmc.fill(); if (p.id === humanSlot()) { mmc.strokeStyle = '#fff'; mmc.lineWidth = 1.5; mmc.stroke(); } });
}
