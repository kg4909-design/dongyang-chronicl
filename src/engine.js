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
    prog: 0, tut: 0, moved: 0, jobChosen: false, crafted: false, evDone: false, online: true,
    lv: 1, xp: 0, sp: 0, found: [], relics: [], gather: {}, gt: {}, npcs: {}, ruins: [],
    camps: 0, foeN: 0, tutCombat: 0, tutCombat2: 0, home: { y: [], m: [], s: [] }, homes: {}, homeOwn: {}, homeMig: 0, homeTier: 0, era: 1, eraOpen: 1, eraTop: 1, unlock: {}, eraMig: 0, fish: {}, pets: [], pet: null, friends: [], horse: false, festDay: -1, festGot: [], festTitles: [], festSeen: -1, fogMs: [], beacons: [] };
}
const S = {
  v: 1, code: genCode(), era: 1, cap: 4, focus: false, aiOn: true, view: 'teacher', ended: false,
  players: [0, 1, 2, 3].map(newPlayer), event: { active: false, gauge: 0, done: false, near: 0, t0: 0 }, coop: null, coopDone: [],
  mul: {}, groups: [], log: [], t: 0, cl: 0.06 * 360
};
function genCode() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let s = ''; for (let i = 0; i < 3; i++) s += a[(Math.random() * a.length) | 0]; return s + (100 + ((Math.random() * 900) | 0)); }
function spawn(p) { const n = NODEMAP[ERAS[S.era - 1].start]; p.x = n.x + rnd(-50, 50); p.y = n.y + rnd(40, 90); for (let r = 0; r < 200 && !walkable(p.x, p.y); r++) { p.x = n.x + rnd(-70, 70); p.y = n.y + rnd(20, 100); } p.dest = null; p.arrive = null; p.path = null; }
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
  saveNow: function () { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, S: { code: S.code, era: S.era, cap: S.cap, aiOn: S.aiOn, ended: S.ended, event: S.event, coop: S.coop, coopDone: S.coopDone, cl: S.cl, players: S.players.map(slim) } })); } catch (e) { } },
  load: function () {
    try {
      const raw = localStorage.getItem(SAVE_KEY); if (!raw) return false; const d = JSON.parse(raw); if (!d || d.v !== 1) return false;
      const s = d.S; S.code = s.code; S.era = s.era; S.cap = s.cap || 4; S.aiOn = s.aiOn; S.ended = s.ended; S.event = s.event; S.event.t0 = 0; S.coop = s.coop; S.coopDone = s.coopDone || []; S.cl = s.cl != null ? s.cl : S.cl;
      S.players = s.players.map(function (sp, i) { const p = Object.assign(newPlayer(i), sp); p.fog = typeof sp.fog === 'string' ? fogUnpack(sp.fog) : null; p.dest = null; p.arrive = null; p.joy = null; p.moving = false; if (!p.eraMig) { p.era = p.eraOpen = p.eraTop = S.era; p.eraMig = 1; unBackfill(p); } return p; });
      return true;
    } catch (e) { return false; }
  },
  reset: function () { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } location.reload(); },

  dispatch: function (type, a) {
    const p = a && a.slot != null ? S.players[a.slot] : null;
    switch (type) {
      case 'SET_VIEW': S.view = a.view;
        // 아직 직업도 고르지 않은 학생 자리는 AI가 걸어 둔 위치·진행을 버리고 시작 마을에서 새로 시작해요(첫 5분 안내가 맞도록)
        if (typeof a.view === 'number') { const hp = S.players[a.view]; if (hp && !hp.jobChosen && !hp.quests.length && !hp.done.length) { spawn(hp); hp.tut = 0; hp.moved = 0; hp.ai = { mode: 'wander', t: 2, node: null, work: 0, until: 0 }; } }
        UI.emit('view'); break;
      case 'TOGGLE_AI': S.aiOn = !S.aiOn; UI.emit('hud'); break;
      case 'TOGGLE_FOCUS': S.focus = !S.focus; Net.send('focus', { on: S.focus }); UI.emit('focus'); break;
      case 'NEXT_ERA': nextEra(); break;
      case 'ERA_GO': if (p) eraGo(a.era, p); break;
      case 'ERA_CAP': S.cap = Math.max(1, Math.min(4, a.cap | 0)); GSM.saveNow(); UI.emit('hud'); UI.emit('view'); break;
      case 'MOVE_TO': if (S.focus) return; p.dest = { x: clamp(a.x, 10, W - 10), y: clamp(a.y, 10, H - 10) }; p.arrive = a.node || null; break;
      case 'EMOTE': emote(p, a.k); break;
      case 'PICK_JOB': pickJob(p, a.job); break;
      case 'ACCEPT': acceptQuest(p, a.qid); break;
      case 'QUEST_OK': questDone(p, a.qid, a.first); break;
      case 'TRAIN_OK': trainDone(p, a.stat, a.key, a.first); break;
      case 'BUY': trade(p, a.good, 1, true); break;
      case 'SELL': trade(p, a.good, 1, false); break;
      case 'CRAFT': craft(p); break;
      case 'DIG': return doDig(p, a.id);
      case 'NPC_ACCEPT': npcAccept(p, a.id); break;
      case 'NPC_GIVE': return npcGive(p, a.id);
      case 'RUIN_OK': return ruinClear(p, a.id);
      case 'RESCUE': { const n = nearNode(p, 1e5) || NODEMAP[ERAS[S.era - 1].start]; p.x = n.x; p.y = n.y + 70; for (let r = 0; r < 300 && !walkable(p.x, p.y); r++) { p.x = n.x + rnd(-90, 90); p.y = n.y + rnd(20, 130); } p.dest = null; p.arrive = null; p.path = null; p.boat = false; p.jam = 0; UI.emit('hud'); return true; }
      case 'FOE_DOWN': return rewardFoe(p, a.kind);
      case 'CAMP_CLEAR': return rewardCamp(p);
      case 'BEACON': return lightBeacon(p, a.id);
      case 'FSELL': return sellLoot(p);
      case 'FBUY': return buySupply(p, a.what);
      case 'RELIC': return relicTake(p, a.id);
      case 'HOME_PLACE': return homePlace(p, a.node, a.c, a.r, a.id);
      case 'HOME_FLIP': return homeFlip(p, a.node, a.c, a.r);
      case 'HOME_BUY': return homeBuy(p, a.node);
      case 'HOME_TAKE': return homeTake(p, a.node, a.c, a.r);
      case 'BUY_HORSE': return buyHorse(p);
      case 'FISH': return fishCatch(p, a.water);
      case 'FEED': return feedAnimal(p, a.id);
      case 'FEST': return festPick(p, a.id);
    }
  }
};
function slim(p) { const o = Object.assign({}, p); if (o.fog) o.fog = fogPack(o.fog); delete o.fogAt; delete o.fogN; delete o.dest; delete o.arrive; delete o.joy; delete o.path; delete o.pathFor; delete o.gt; delete o.petPos; if (p.cb) o.cbs = { stk: p.cb.stick, fz: p.cb.fz, wp: p.cb.wp, wl: p.cb.wl, wood: p.cb.wood, dish: p.cb.dish, ammo: p.cb.ammo }; delete o.cb; return o; }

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
/* 시대 이동. 처음 들어가는 시대에서만 가문 계승(능력치 40%·엽전 절반)을 하고, 이미 가 본 시대로 오갈 때는 아무것도 지우지 않아요.
   같은 월드에 있던 사람(AI 동료 포함)이 함께 움직여요. 2단계(방)에서는 학생마다 자기 화면의 S.era만 다르면 돼요. */
function eraGo(to, by) {
  const from = S.era; if (S.ended || to === from || to < 1 || to > 5) return false;
  if (by && (to > by.eraOpen || (to <= 4 ? to > S.cap : S.cap < 4))) return false;
  const mv = S.players.filter(function (p) { return p.era === from; });
  if (to === 5) { mv.forEach(recordEra); S.ended = true; GSM.saveNow(); Net.send('ended', {}, true); UI.emit('ending'); return true; }
  mv.forEach(function (p) { if (to > p.eraTop) recordEra(p); });
  S.era = to; S.event = { active: false, gauge: 0, done: false, near: 0, t0: S.t }; S.coop = null; S.mul = {};
  mv.forEach(function (p) {
    const first = to > p.eraTop; p.era = to; p.eraOpen = Math.max(p.eraOpen, to); p.dest = null; p.arrive = null;
    if (first) {
      p.eraTop = to;
      let sold = 0; Object.keys(p.inv).forEach(function (g) { sold += Math.round(GOODS[g].b * 0.5 * p.inv[g]); });
      SKEYS.forEach(function (k) { p.stats[k] = Math.round(p.stats[k] * 0.4) + 3 + p.heir.length; });
      p.coin = Math.floor(p.coin * 0.5) + 50 + sold; p.inv = {}; p.quests = []; p.done = []; p.seen = {}; p.wrong = {}; p.gen++; p.jobChosen = false; p.crafted = false; p.evDone = false;
      p.pickT = 0; p.gt = {};
    }
    spawn(p);
  });
  seedGroups(); GSM.logAdd('시대 이동 → ' + ERAS[to - 1].name); GSM.saveNow(); Net.send('era', { era: S.era }, true); UI.emit('era'); return true;
}
/* 시험·시연용: 사람 자리(없으면 0번)의 문을 열고 다음 시대로 가요(옛 "교사가 다음 시대" 동작) */
function nextEra() { const p = humanSlot() >= 0 ? human() : S.players[0]; if (S.era >= 4) p.eraOpen = 5; else p.eraOpen = Math.max(p.eraOpen, S.era + 1); eraGo(S.era >= 4 ? 5 : S.era + 1, p); }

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
  const c = GSM.gain(p, r); xpGive(p, XPV.quest); skQuizBonus(p); p.deeds.push({ era: S.era, text: q.title }); if (p.tut < 4) p.tut = 4;
  GSM.logAdd(p.fam + '가문이 의뢰를 마쳤어요: ' + q.title); GSM.saveNow(); Net.send('quest_done', { slot: p.id, qid: qid }, true);
  UI.toast('의뢰 완료! 엽전 +' + c + (r.amt ? ' · ' + STATS[r.stat].n + ' +' + r.amt : '')); UI.emit('hud');
}
function trainDone(p, stat, key, first) {
  if (p.seen[key] === 'done') return; p.seen[key] = 'done';
  const r = { coin: first ? 20 : 5, stat: stat, amt: first ? 1 : 0 }; const c = GSM.gain(p, r); xpGive(p, XPV.train); skQuizBonus(p);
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
  if (p.cb && (p.cb.stunT > 0 || p.cb.rollT > 0)) { p.moving = p.cb.rollT > 0; p.boat = !isLand(p.x, p.y); return; }
  if (p.joy && (Math.abs(p.joy.x) + Math.abs(p.joy.y)) > 0.12) { vx = p.joy.x; vy = p.joy.y; p.dest = null; p.arrive = null; p.path = null; }
  else if (p.dest) {
    if (!p.path || !p.pathFor || Math.hypot(p.pathFor.x - p.dest.x, p.pathFor.y - p.dest.y) > 24) { p.path = findPath(p.x, p.y, p.dest.x, p.dest.y); p.pathFor = { x: p.dest.x, y: p.dest.y }; p.stuck = 0; }
    while (p.path.length && Math.hypot(p.path[0].x - p.x, p.path[0].y - p.y) < 7) p.path.shift();
    if (!p.path.length) arrived(p);   // 도착 (막힌 곳을 눌렀다면 가장 가까운 곳까지 와서 멈춰요)
    else { const w = p.path[0], d = Math.hypot(w.x - p.x, w.y - p.y); vx = (w.x - p.x) / d; vy = (w.y - p.y) / d; }
  }
  const mag = Math.hypot(vx, vy);
  if (mag > 0.01) {
    if (mag > 1) { vx /= mag; vy /= mag; }
    const sp = (isLand(p.x, p.y) ? (p.horse ? hrSpeed(p) : 190) : 200) * GSM.buffs().speed * (p.cb && p.cb.guard ? 0.45 : 1) * (p.cb && p.cb.atkT > 0 ? 0.65 : 1); const stepLen = Math.min(sp * dt, 40);
    const ox = p.x, oy = p.y, nx = clamp(p.x + vx * stepLen, 10, W - 10), ny = clamp(p.y + vy * stepLen, 10, H - 10);
    if (walkable(nx, p.y)) p.x = nx; if (walkable(p.x, ny)) p.y = ny;
    const real = Math.hypot(p.x - ox, p.y - oy); p.moving = real > 0.01; p.moved += real;
    if (p.id === humanSlot() && S.view !== 'teacher') { if (real < 0.01) { p.jam = (p.jam || 0) + dt; if (p.jam > 3 && S.t - (p.jamMsg || -99) > 20) { p.jamMsg = S.t; UI.toast('🆘 갇혔나요? 🎒 가방 맨 아래 「길 잃음 도움」을 누르면 가까운 마을로 가요.'); } } else p.jam = 0; }
    if (p.cb) { const am = Math.hypot(vx, vy) || 1; if (!p.cb.guard) p.cb.aim = { x: vx / am, y: vy / am }; } if (Math.abs(vx) > 0.1) p.face = vx > 0 ? 1 : -1; p.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 2 : 3) : (vy < 0 ? 1 : 0);
    if (p.dest && real < stepLen * 0.25) { p.stuck = (p.stuck || 0) + dt; if (p.stuck > 0.6) { p.stuck = 0; p.path = null; p.retry = (p.retry || 0) + 1; if (p.retry > 3) { p.dest = null; p.arrive = null; p.retry = 0; p.moving = false; } } } else p.stuck = 0;
    if (p.tut === 0 && p.moved > 120) p.tut = 1;
  } else p.moving = false;
  p.boat = !isLand(p.x, p.y);
}
function arrived(p) {
  const node = p.arrive; p.dest = null; p.arrive = null; p.moving = false; p.path = null; p.retry = 0;
  if (node && p.id === humanSlot()) UI.openNode(node);
}
function aiUpdate(p, dt) {
  const A = p.ai; A.t -= dt;
  if (!S.aiOn) { p.dest = null; p.joy = null; return; }
  const H1 = S.players[humanSlot() >= 0 ? humanSlot() : 0];
  if (A.mode === 'follow' && S.t < A.until) { const w = S.players[A.who] || H1; const d = Math.hypot(w.x - p.x, w.y - p.y); if (d > 220) p.dest = { x: w.x + rnd(-50, 50), y: w.y + rnd(30, 70) }; return; }
  if (A.mode === 'help' && S.t < A.until) {
    const tx = A.rush && S.event.active && !S.event.done ? NODEMAP[ERAS[S.era - 1].crisis.node].x : A.tx, ty = A.rush && S.event.active && !S.event.done ? NODEMAP[ERAS[S.era - 1].crisis.node].y : A.ty;
    if (Math.hypot(tx - p.x, ty - p.y) > 150) p.dest = { x: tx + rnd(-40, 40), y: ty + rnd(30, 70) }; return;
  }
  if (A.mode !== 'wander') { A.mode = 'wander'; A.t = 1; A.rush = false; }
  if (p.dest) return;
  if (A.t > 0) return;
  // 자리에 도착해서 쉬는 중이면 "일" 처리
  if (A.node && Math.hypot(NODEMAP[A.node].x - p.x, NODEMAP[A.node].y - p.y) < 150 && A.work > 0) {
    A.work--; A.t = rnd(2, 4);
    if (Math.random() < 0.55) { const k = Math.random() < 0.6 ? p.job : pick(SKEYS); p.stats[k] += 1; p.coin += 12; p.prog++; if (Math.random() < 0.5) say(p, pick(['공부했어요!', '의뢰 성공!', '엽전을 벌었어요', '튼튼해졌어!'])); }
    return;
  }
  // 새 목적지 고르기
  const towns = NODES.filter(function (n) { return n.t === 'town'; });
  const ev = S.event.active && !S.event.done ? NODEMAP[ERAS[S.era - 1].crisis.node] : null;
  let tgt;
  if (ev && humanSlot() >= 0 && S.event.near > 4 && Math.random() < 0.7) tgt = ev;   // 사람이 사건 근처에서 머무는 걸 보면 합류
  else { const h = H1; const cands = towns.filter(function (n) { return Math.hypot(n.x - h.x, n.y - h.y) < 2600; }); tgt = pick(cands.length ? cands : towns); }
  A.node = tgt.id; A.work = (tgt === ev) ? 0 : 1 + ((Math.random() * 2) | 0); A.t = rnd(2, 5);
  p.dest = { x: tgt.x + rnd(-45, 45), y: tgt.y + rnd(40, 80) };
  if (Math.random() < 0.25) say(p, pick(['어디 갈까?', '같이 가자!', '여기 퀘스트!']));
}
function inRange(p, n, r) { return Math.hypot(p.x - n.x, p.y - n.y) <= r; }
function crisisUpdate(dt) {
  const ev = ERAS[S.era - 1].crisis, node = NODEMAP[ev.node], E = S.event;
  const h = S.players[humanSlot() >= 0 ? humanSlot() : 0];
  if (inRange(h, node, 700) && !E.done) E.near += dt; else E.near = Math.max(0, E.near - dt);
  if (!E.active && !E.done && ((humanSlot() >= 0 && S.players[humanSlot()].prog >= 2) || S.t - E.t0 > 150)) { E.active = true; UI.toast('⚠️ 시대 위기 사건 발생! ' + ev.short + ' — 친구와 함께 모여요'); UI.emit('hud'); }
  if (!E.active || E.done) return;
  const present = S.players.filter(function (p) { return inRange(p, node, 230); });
  E.present = present.length;
  if (present.length >= 2) {
    const avg = present.reduce(function (s, p) { return s + p.stats[ev.stat]; }, 0) / present.length;
    E.gauge = Math.min(100, E.gauge + dt * present.length * 2.0 * (1 + avg / 60) * GSM.buffs().coop);
    if (E.gauge >= 100) {
      E.done = true; E.active = false;
      present.forEach(function (p) { const c = GSM.gain(p, { coin: ev.coin, stat: ev.stat, amt: 2 }); if (!p.titles.some(function (t) { return t.era === S.era && t.name === ev.tname; })) p.titles.push({ era: S.era, name: ev.tname }); p.deeds.push({ era: S.era, text: ev.short + ' 성공' }); p.evDone = true; p.reward = c; unMark(p, S.era, 'crisis'); });
      GSM.logAdd('시대 위기 사건 성공! ' + present.map(function (p) { return p.fam; }).join('·')); GSM.saveNow(); Net.send('crisis_done', { era: S.era }, true);
      UI.emit('crisis');
    }
  }
}
function coopUpdate(dt) {
  const C = S.coop; if (!C || C.done) return; const q = questById(C.id); const node = NODEMAP[q.to];
  const present = S.players.filter(function (p) { return inRange(p, node, 200); }); C.present = present.length;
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
    stepPlayer(p, dt); fogReveal(p);
    if (p.speech && S.t > p.spUntil) p.speech = '';
  });
  crisisUpdate(dt); coopUpdate(dt); exploreUpdate(dt); lifeUpdate(dt); hrUpdate(dt); combatUpdate(dt); zeldaUpdate(dt); fieldUpdate(dt); bldUpdate(dt); dropUpdate(dt);
  // 시세 변동(20초마다)
  if (((S.t / 20) | 0) !== (((S.t - dt) / 20) | 0)) { Object.keys(S.mul).forEach(function (k) { S.mul[k] = clamp(S.mul[k] + rnd(-0.07, 0.07), 0.88, 1.12); }); UI.emit('market'); }
  if (((S.t / 2.5) | 0) !== (((S.t - dt) / 2.5) | 0)) groupsTick();
  if (((S.t / 30) | 0) !== (((S.t - dt) / 30) | 0)) GSM.saveNow();
}


/* ===================== 렌더링 (Canvas 2D · 위에서 내려다본 도트 월드) ===================== */
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
let dpr = 1, vw = 800, vh = 450, Q = 4;
const cam = { x: 1500, y: 600, z: 2 };
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2); vw = window.innerWidth; vh = window.innerHeight;
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
  const a = clamp(Math.round(Math.min(vw / 400, vh / 230)), 2, 5);   // 도트 1개가 화면에서 차지하는 css px
  Q = Math.max(2, Math.round(a * dpr)); cam.z = Q / (2 * dpr);       // 도트 1개 = 정수 화면 픽셀 → 또렷
}
const REGC = { kr: '#3d6a8a', cn: '#b8392e', jp: '#4a4a56' };
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
function drawLabel(text, sx, sy, bold, bg, fg) {
  ctx.font = (bold ? 'bold ' : '') + '14px "Malgun Gothic","Apple SD Gothic Neo",sans-serif'; const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = bg || 'rgba(255,248,230,.92)'; roundRect(ctx, sx - w / 2, sy - 11, w, 22, 8); ctx.fill(); ctx.strokeStyle = 'rgba(120,90,40,.6)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = fg || '#3b2a14'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, sx, sy + 1);
}
function guide(p) {
  // 튜토리얼 / 다음 할 일: {text,node}
  const av = QUESTS.filter(function (q) { return q.era === S.era && !q.coop && p.quests.indexOf(q.id) < 0 && p.done.indexOf(q.id) < 0; });
  if (p.tut === 0) return { text: (window.__NO2D ? '왼쪽 조이스틱으로 걷고, 오른쪽 화면을 밀어 카메라를 돌려요!' : '화면을 눌러 걷거나, 왼쪽 아래 조이스틱으로 움직여 보세요!'), node: null };
  const act = p.quests.map(questById)[0];
  if (p.tut === 1) { const q = av[0]; const at = q ? q.at : ERAS[S.era - 1].start; return { text: '👉 ' + nname(at) + ' 🏮 주점을 찾아 의뢰를 받아 보세요! (노란 화살표 방향)', node: at }; }
  if (act) return { text: '📜 의뢰: ' + act.title + ' → 목적지 ' + nname(act.to), node: act.to };
  if (p.tut === 2) return { text: '의뢰를 받았어요! 목표 장소로 이동해 보세요.', node: null };
  if (p.tut === 3) { const q = av[0]; if (q) return { text: '👉 새 의뢰: ' + nname(q.at) + ' 주점을 찾아가 보세요', node: q.at }; }
  if (S.coop && !S.coop.done) { const cq = questById(S.coop.id); return { text: '🤝 협동 의뢰: ' + cq.title.replace('[협동] ', '') + ' → ' + nname(cq.to) + ' (2명 이상!)', node: cq.to }; }
  const E = S.event; if (E.active && !E.done) { const c = ERAS[S.era - 1].crisis; return { text: '⚠️ ' + c.title + ' → ' + nname(c.node) + '에서 친구와 함께!', node: c.node }; }
  if (p.tut >= 3 && p.relics.length === 0) return { text: '🧭 땅이 반짝이는 곳을 파서 유물을 찾아 보세요! 마을 옆 💬 주민도 만나 보세요.', node: null };
  if (av.length) return { text: '👉 의뢰를 더 받아 보세요: ' + nname(av[0].at), node: av[0].at };
  return { text: '마을의 📚 단련이나 💰 시장 교역으로 가문을 키워요. 시대가 바뀌면 후손이 이어받아요!', node: null };
}

function sx(wx) { return (wx - cam.x) * cam.z + vw / 2; }
function sy(wy) { return (wy - cam.y) * cam.z + vh / 2; }
let lastGuide = null;
const HGT = { hut: 30, hanok: 38, hall: 62 };   // 건물 그림 높이(도트)
function mainSpr(n) { const e = S.era; return e === 1 ? SPR.hut : e === 2 ? SPR.hanok[n.reg] : SPR.hall[n.reg]; }
function topY(n) {   // 이름표를 달 높이(월드 y)
  const c = tileOf(n), by = (c.cy - 1) * TS;
  if (n.id === 'baekdu') return by - 124; if (n.id === 'greatwall') return by - 100;
  return by - 2 * (S.era === 1 ? HGT.hut : S.era === 2 ? HGT.hanok : HGT.hall);
}
function spr(img, x, y, ox, oy) { if (img.ay !== undefined) { ox = img.ax; oy = img.ay; } ctx.drawImage(img, Math.round(x - ox * 2), Math.round(y - oy * 2), img.width * 2, img.height * 2); }
function shadow(x, y, rx, ry) { if (NA.ready) { naShadow(x, y, rx, ry); return; } ctx.fillStyle = 'rgba(30,50,20,.26)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
function drawObj(o, t) {
  switch (o.k) {
    case 'tree': if (o.cutT > S.t) { shadow(o.x, o.y - 5, 10, 4); ctx.fillStyle = '#7a5226'; ctx.fillRect(o.x - 5, o.y - 12, 10, 8); ctx.fillStyle = '#c8924a'; ctx.fillRect(o.x - 5, o.y - 12, 10, 3); break; } shadow(o.x, o.y - 5, 15, 6); if (o.shk > S.t) { const sh = Math.sin((S.t - o.shk) * 60) * 3 * (o.shk - S.t) / 0.3; spr(SPR.tree[o.v], o.x + Math.round(sh), o.y - 6, 9, 23); } else spr(SPR.tree[o.v], o.x, o.y - 6, 9, 23); break;
    case 'mtn': shadow(o.x, o.y - 4, 44, 9); spr(SPR.mtn[o.v], o.x, o.y - 2, 25, 42); break;
    case 'baekdu': shadow(o.x, o.y - 2, 70, 10); spr(SPR.baekdu, o.x, o.y + 2, 42, 58); break;
    case 'gate': spr(SPR.gate, o.x, o.y + 6, 34, 46); break;
    case 'main': { const n = NODEMAP[o.node], e = S.era; shadow(o.x, o.y - 4, e === 1 ? 30 : 60, 8); const im = mainSpr(n); spr(im, o.x, o.y - 2, im.width / 2, e === 1 ? 26 : e === 2 ? 35 : 60);
      const f = n.f[e - 1]; if (f) { const fx = o.x + (e === 1 ? 40 : e === 2 ? 52 : 74), fy = o.y - 8; ctx.fillStyle = '#5b4020'; ctx.fillRect(fx, fy - 76, 3, 78); ctx.fillStyle = REGC[n.reg]; const wv = Math.sin(t * 4 + o.x) * 2; ctx.beginPath(); ctx.moveTo(fx + 3, fy - 74); ctx.lineTo(fx + 32, fy - 70 + wv); ctx.lineTo(fx + 32, fy - 50 + wv); ctx.lineTo(fx + 3, fy - 48); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2d1d12'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f, fx + 17, fy - 60 + wv / 2); }
      break; }
    case 'x': o.draw(t); break;
    case 'ruin': shadow(o.x, o.y - 4, 48, 8); spr(SPR.ruin, o.x, o.y - 2, 29, 46); break;
    case 'house': { const e = S.era; shadow(o.x, o.y - 4, 26, 6); if (e >= 3) { const im = SPR.hanokS[o.reg]; spr(im, o.x, o.y - 2, 18, 29); } else spr(SPR.hut, o.x, o.y - 2, 16, 26); break; }
  }
}
function drawPlayer(p, t) {
  const x = Math.round(p.x / 2) * 2, y = Math.round(p.y / 2) * 2, dir = p.dir | 0, fr = p.moving ? 1 + (((t * 8) | 0) & 1) : 0;
  if (p.boat) {
    const bob = Math.round(Math.sin(t * 3 + p.id) * 1) * 2; shadow(x, y + 4, 30, 8);
    { const bw = SPR.boat.width, bh = SPR.boat.height, w = NA.ready ? bw * 1.05 : 68, h = NA.ready ? bh * 1.05 : 52; ctx.drawImage(SPR.boat, x - w / 2, y - h + 2 + bob, w, h); }
    const im = pSpr(p, dir === 1 ? 1 : 0, 0); ctx.drawImage(im, 0, NA.ready ? 8 : 0, 16, 14, x - 16 - (NA.ready ? 0 : 12), y - (NA.ready ? 34 : 44) + bob, 32, 28);
    if (p.moving) { ctx.fillStyle = 'rgba(255,255,255,.75)'; const o = ((t * 6) | 0) % 3; ctx.fillRect(x - p.face * 36 - 6 + o * 4, y - 2, 8, 2); ctx.fillRect(x - p.face * 46 + o * 3, y + 4, 6, 2); }
    return;
  }
  if (p.horse) { hrDrawRider(p, t, x, y, dir); return; }
  if (combatDrawPlayer(p, t, x, y, dir, fr)) return;
  shadow(x, y + 1, 12, 5); if (NA.ready) naRing(x, y, p.color);
  ctx.drawImage(pSpr(p, dir, fr), x - 16, y - 46 - (fr ? (fr === 1 ? 0 : 0) : 0), 32, 48);
  combatDrawPlayerAfter(p, x, y);
}
function wv(a, tx, ty) { return a.length > 2 ? 2 * ((hash2(tx, ty, 9) * (a.length / 2)) | 0) : 0; }
function render(t) {
  if (S.view === 'teacher') return;
  const h = human(), z = cam.z, hw = vw / 2 / z, hh = vh / 2 / z;
  const tgx = W > hw * 2 ? clamp(h.x, hw, W - hw) : W / 2, tgy = H > hh * 2 ? clamp(h.y, hh, H - hh) : H / 2;
  cam.x += (tgx - cam.x) * 0.15; cam.y += (tgy - cam.y) * 0.15;
  const k = z * dpr, ox = Math.round(dpr * vw / 2 - cam.x * k), oy = Math.round(dpr * vh / 2 - cam.y * k);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#2c76b4'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(k, 0, 0, k, ox, oy);
  const x0 = cam.x - hw, x1 = cam.x + hw, y0 = cam.y - hh, y1 = cam.y + hh;
  const tx0 = Math.max(0, Math.floor(x0 / TS)), tx1 = Math.min(GW - 1, Math.floor(x1 / TS)), ty0 = Math.max(0, Math.floor(y0 / TS)), ty1 = Math.min(GH - 1, Math.floor(y1 / TS));
  const wf = ((t * 1.6) | 0) & 1;
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const id = ty * GW + tx, c = terr[id]; let im;
    if (c === T.DEEP) im = TILE.deep[wf + wv(TILE.deep, tx, ty)]; else if (c === T.SHAL) im = TILE.shal[wf + wv(TILE.shal, tx, ty)]; else if (c === T.RIVY) im = TILE.rivy[wf + wv(TILE.rivy, tx, ty)]; else if (c === T.RIVB) im = TILE.rivb[wf + wv(TILE.rivb, tx, ty)];
    else if (c === T.WALL) im = TILE.wall; else if (c === T.BRIDGE) im = TILE.bridge;
    else { const r = hash2(tx, ty, 3); const v = c === T.GRASS ? (r < 0.5 ? 0 : r < 0.75 ? 4 : r < 0.85 ? 5 : r < 0.92 ? 2 : r < 0.97 ? 1 : 3) : (r * 6) | 0; im = (c === T.GRASS ? TILE.grass : c === T.SAND ? TILE.sand : TILE.road)[v]; if (NA.ready && c !== T.GRASS) im = naGround(c, tx, ty); }
    ctx.drawImage(im, tx * TS, ty * TS, TS, TS);
    if (c <= T.SHAL && foamMask[id]) ctx.drawImage(TILE.foam[foamMask[id]], tx * TS, ty * TS, TS, TS);
  }
  // 위기 사건 / 협동 반경
  const cr = ERAS[S.era - 1].crisis, cn = NODEMAP[cr.node];
  ctx.lineWidth = 3; ctx.setLineDash([12, 8]);
  if (S.event.active && !S.event.done) { ctx.strokeStyle = 'rgba(220,40,40,' + (0.5 + 0.35 * Math.sin(t * 5)).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(cn.x, cn.y + 40, 230, 0, 7); ctx.stroke(); }
  if (S.coop && !S.coop.done) { const q = questById(S.coop.id), tn = NODEMAP[q.to]; ctx.strokeStyle = 'rgba(30,110,220,' + (0.5 + 0.3 * Math.sin(t * 5)).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(tn.x, tn.y + 40, 200, 0, 7); ctx.stroke(); }
  ctx.setLineDash([]);
  // 안내 링(바닥)
  const g = guide(h); lastGuide = g;
  if (g.node) { const gn = NODEMAP[g.node]; ctx.strokeStyle = 'rgba(255,205,60,.95)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(gn.x, gn.y + 44, 70 + Math.sin(t * 5) * 5, 34 + Math.sin(t * 5) * 3, 0, 0, 7); ctx.stroke(); }
  if (h.dest) { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(h.dest.x, h.dest.y, 12 + Math.sin(t * 8) * 3, 6 + Math.sin(t * 8) * 1.5, 0, 0, 7); ctx.stroke(); }
  // 세워진 것 + 사람을 y 순서로
  const items = [];
  for (let i = 0; i < WOBJ.length; i++) { const o = WOBJ[i]; if (o.x > x0 - 160 && o.x < x1 + 160 && o.y > y0 - 40 && o.y < y1 + 200) items.push(o); }
  exploreItems(items, x0, y0, x1, y1); lifeItems(items, x0, y0, x1, y1); combatItems(items, x0, y0, x1, y1); zeldaItems(items, x0, y0, x1, y1); fieldItems(items, x0, y0, x1, y1); bldItems(items, x0, y0, x1, y1); hrItems(items, x0, y0, x1, y1); dropItems(items, x0, y0, x1, y1);
  S.players.forEach(function (p) { if (p.x > x0 - 60 && p.x < x1 + 60 && p.y > y0 - 60 && p.y < y1 + 90) items.push({ k: 'p', p: p, y: p.y + 1 }); });
  items.sort(function (a, b) { return a.y - b.y; });
  items.forEach(function (o) { if (o.k === 'p') drawPlayer(o.p, t); else drawObj(o, t); });
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(Math.round(h.x / 2) * 2, h.y + 2, 16, 6.5, 0, 0, 7); ctx.stroke();

  // ---- 화면 좌표 레이어 (글자) ----
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawAtmosphere(t); naFx(t); drawCombatScreen(); zeldaScreen(); bldScreen(); evwScreen();
  NODES.forEach(function (n) {
    const X = sx(n.x), Y = sy(topY(n)) - 12;
    if (X < -120 || X > vw + 120 || Y < -60 || Y > vh + 140) return;
    drawLabel(n.n[S.era - 1], X, Y, true);
    let mark = '';
    if (n.t === 'town') {
      if (QUESTS.some(function (q) { return q.era === S.era && q.at === n.id && !q.coop && h.quests.indexOf(q.id) < 0 && h.done.indexOf(q.id) < 0; })) mark = '❗';
      if (h.quests.some(function (id) { return questById(id).to === n.id; })) mark = '❓';
    } else if (h.quests.some(function (id) { return questById(id).to === n.id; })) mark = '❓';
    if (S.event.active && !S.event.done && n.id === cr.node) mark = '⚠️';
    if (S.coop && !S.coop.done && questById(S.coop.id).to === n.id) mark = '🤝';
    if (mark) { ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(mark, X, Y - 26 + Math.sin(t * 5) * 3); }
  });
  // 탐험 표시: 유적 탐지, 마을 사람 ❗, 유적 문 이름
  const E = expEra(S.era);
  E.npc.forEach(function (n) { const X = sx(n.x), Y = sy(n.y - 58); if (X < -40 || X > vw + 40 || Y < -40 || Y > vh + 40) return; const st = npcState(h, n.def.id); if (st === 'done') return; ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(st === 'active' ? '✉️' : '💬', X, Y + Math.sin(t * 5 + n.i) * 3); });
  ruinList().forEach(function (r) { const X = sx(r.x), Y = sy(r.y - 104); if (X < -100 || X > vw + 100 || Y < -40 || Y > vh + 60) return; drawLabel((h.ruins.indexOf(S.era + r.id) >= 0 ? '✅ ' : '🧩 ') + '유적 문', X, Y, true); });
  if (!(typeof M !== 'undefined' && M.open)) { const dh = digHint(h); if (dh < 900) { drawLabel(dh < 240 ? '🔥 바로 근처예요! 땅이 반짝여요' : dh < 480 ? '🌡️ 따뜻해요… 가까워지고 있어요' : '🧭 어딘가에 유물이 묻혀 있어요', sx(h.x), sy(h.y) + 26, true, 'rgba(255,240,200,.95)', dh < 240 ? '#c0392b' : '#5b4020'); } }
  const placed = []; const plist = S.players.slice().sort(function (a, b) { return a.y - b.y; });
  plist.forEach(function (p) {
    const X = sx(p.x); let Y = sy(p.y) - 62 * z;
    for (let q = 0; q < 4; q++) { let hit = false; for (let j = 0; j < placed.length; j++) if (Math.abs(placed[j][0] - X) < 120 && Math.abs(placed[j][1] - Y) < 24) { hit = true; break; } if (!hit) break; Y -= 25; }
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
    const gn = NODEMAP[g.node], X = sx(gn.x), Y = sy(gn.y + 40); const m = 70;
    if (X < m || X > vw - m || Y < 110 || Y > vh - 110) {
      const cx = vw / 2, cy = vh / 2, dx = X - cx, dy = Y - cy, kk = Math.min((vw / 2 - 90) / Math.abs(dx || 1), (vh / 2 - 130) / Math.abs(dy || 1));
      const ax = cx + dx * kk, ay = cy + dy * kk, ang = Math.atan2(dy, dx);
      ctx.save(); ctx.globalAlpha = 0.8; ctx.translate(ax, ay); ctx.rotate(ang); ctx.fillStyle = '#ffc428'; ctx.strokeStyle = '#7a4e00'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-10, -16); ctx.lineTo(-4, 0); ctx.lineTo(-10, 16); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
}
/* ---------- 안개 지도: 걸어 본 곳만 밝아져요 (4x4 타일 = 1칸) ---------- */
const FC = 4, FGW = Math.ceil(GW / FC), FGH = Math.ceil(GH / FC);
let LAND_CELLS = 0; const landCell = new Uint8Array(FGW * FGH);
(function () { for (let ty = 0; ty < GH; ty++) for (let tx = 0; tx < GW; tx++) if (terr[ty * GW + tx] >= T.GRASS) landCell[((ty / FC) | 0) * FGW + ((tx / FC) | 0)] = 1; for (let i = 0; i < landCell.length; i++) LAND_CELLS += landCell[i]; })();
let fogDirty = true;
function fogOf(p) { if (!p.fog || p.fog.length !== FGW * FGH) p.fog = new Uint8Array(FGW * FGH); return p.fog; }
function fogReveal(p) {   // 걷는 사람 둘레 5칸(≈20타일)을 밝혀요
  const f = fogOf(p), cx = Math.floor(p.x / TS / FC), cy = Math.floor(p.y / TS / FC); if (p.fogAt === cx + ',' + cy) return; p.fogAt = cx + ',' + cy;
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) { if (dx * dx + dy * dy > 27) continue; const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= FGW || y >= FGH) continue; const i = y * FGW + x; if (!f[i]) { f[i] = 1; if (landCell[i]) p.fogN = (p.fogN || 0) + 1; fogDirty = true; } }
}
function fogBurst(p, x, y, rt) {   // 봉수대: 타일 반지름 rt 안을 한꺼번에 밝혀요
  const f = fogOf(p), cx = Math.floor(x / TS / FC), cy = Math.floor(y / TS / FC), r = Math.ceil(rt / FC); let n = 0;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (dx * dx + dy * dy > r * r) continue; const xx = cx + dx, yy = cy + dy; if (xx < 0 || yy < 0 || xx >= FGW || yy >= FGH) continue; const i = yy * FGW + xx; if (!f[i]) { f[i] = 1; n++; if (landCell[i]) p.fogN = (p.fogN || 0) + 1; } }
  fogDirty = true; return n;
}
function fogCount(p) { if (p.fogN == null) { let n = 0; const f = fogOf(p); for (let i = 0; i < f.length; i++) if (f[i] && landCell[i]) n++; p.fogN = n; } return p.fogN; }
function fogPct(p) { return Math.min(100, Math.floor(fogCount(p) * 100 / LAND_CELLS)); }
function fogPack(f) { let s = ''; for (let i = 0; i < f.length; i += 8) { let b = 0; for (let k = 0; k < 8; k++) if (f[i + k]) b |= 1 << k; s += String.fromCharCode(b); } return btoa(s); }
function fogUnpack(str) { const f = new Uint8Array(FGW * FGH); try { const s = atob(str); for (let i = 0; i < s.length; i++) { const b = s.charCodeAt(i); for (let k = 0; k < 8; k++) if (b & (1 << k) && i * 8 + k < f.length) f[i * 8 + k] = 1; } } catch (e) { } return f; }
let fogCv = null, fogKey = '';
function fogCanvas() {   // 지금 보는 사람(선생님 화면이면 모두 합쳐서)의 안개
  const hs = humanSlot(), list = hs >= 0 ? [S.players[hs]] : S.players; const key = list.map(function (p) { return p.id; }).join();
  if (!fogCv) { fogCv = mkc(FGW, FGH); fogDirty = true; }
  if (fogDirty || key !== fogKey) {
    fogKey = key; fogDirty = false; const g = fogCv.getContext('2d'), im = g.createImageData(FGW, FGH), fs = list.map(fogOf);
    for (let i = 0; i < FGW * FGH; i++) { let seen = false; for (let k = 0; k < fs.length; k++) if (fs[k][i]) { seen = true; break; } const o = i * 4; im.data[o] = 74; im.data[o + 1] = 54; im.data[o + 2] = 30; im.data[o + 3] = seen ? 0 : 150; }
    g.putImageData(im, 0, 0);
  }
  return fogCv;
}
/* 미니맵: 내 둘레만 크게 보여 줘요(전체는 🗺️ 지도) */
const mm = document.getElementById('mm'); const mmc = mm ? mm.getContext('2d') : null;
let mmBase = null;
const MMCOL = [[44, 118, 180], [70, 172, 213], [121, 184, 79], [236, 216, 162], [207, 168, 106], [211, 175, 88], [88, 180, 221], [138, 127, 110], [169, 118, 60]];
function buildMini() {
  mmBase = mkc(GW, GH); const g = mmBase.getContext('2d'), im = g.createImageData(GW, GH);
  for (let i = 0; i < GW * GH; i++) { const c = MMCOL[terr[i]], o = i * 4; im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255; }
  g.putImageData(im, 0, 0);
  WOBJ.forEach(function (o) { if (o.k === 'tree') { g.fillStyle = '#4a9440'; g.fillRect(Math.floor(o.x / TS), Math.floor(o.y / TS) - 1, 1, 1); } else if (o.k === 'mtn') { g.fillStyle = '#9a8f78'; g.fillRect(Math.floor(o.x / TS) - 1, Math.floor(o.y / TS) - 2, 3, 2); } });
}
function drawMapTo(ctx, w, hh, sx, sy, sw, sh, fog) {   // 지도의 (sx,sy,sw,sh) 타일 영역을 그려요
  if (!mmBase) buildMini(); const k = w / sw, kx = k * TS, ky = hh / sh * TS;
  ctx.imageSmoothingEnabled = false; ctx.drawImage(mmBase, sx, sy, sw, sh, 0, 0, w, hh);
  if (fog) { ctx.imageSmoothingEnabled = true; ctx.drawImage(fogCanvas(), sx / FC, sy / FC, sw / FC, sh / FC, 0, 0, w, hh); }
  return function (x, y) { return [(x / TS - sx) * k, (y / TS - sy) * hh / sh]; };
}
function drawMini() {
  if (!mmc || !mm.offsetParent) return; const w = mm.width, hh = mm.height, sw = 118, sh = Math.round(sw * hh / w);
  const p = human(), tx = p.x / TS, ty = p.y / TS; const sx = clamp(Math.round(tx - sw / 2), 0, GW - sw), sy = clamp(Math.round(ty - sh / 2), 0, GH - sh);
  const m = drawMapTo(mmc, w, hh, sx, sy, sw, sh, true);
  const cn = NODEMAP[ERAS[S.era - 1].crisis.node]; if (S.event.active && !S.event.done) { const q = m(cn.x, cn.y); mmc.fillStyle = '#d62828'; mmc.beginPath(); mmc.arc(q[0], q[1], 4, 0, 7); mmc.fill(); }
  NODES.forEach(function (n) { const q = m(n.x, n.y); if (q[0] < 0 || q[1] < 0 || q[0] > w || q[1] > hh) return; mmc.fillStyle = '#fff'; mmc.fillRect(q[0] - 1.5, q[1] - 1.5, 3, 3); });
  zeldaMarks(mmc, m, w, hh, 1);
  S.players.forEach(function (p) { const q = m(p.x, p.y); if (q[0] < -4 || q[1] < -4 || q[0] > w + 4 || q[1] > hh + 4) return; mmc.fillStyle = p.color; mmc.beginPath(); mmc.arc(q[0], q[1], p.id === humanSlot() ? 4.5 : 3, 0, 7); mmc.fill(); if (p.id === humanSlot()) { mmc.strokeStyle = '#fff'; mmc.lineWidth = 1.5; mmc.stroke(); } });
}
