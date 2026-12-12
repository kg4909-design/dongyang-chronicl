/* ===================== 전투 코어: 논타겟팅 액션(1단계) =====================
   조작: ⚔️ 공격(내가 보는 방향으로 휘둘러요) · 💨 구르기(번쩍하는 동안 맞지 않아요) · 🛡️ 막기(꾹 누르기, 맞기 직전에 누르면 튕겨내기!)
   표현: 피 없이 "기절" 하면 별이 돌고 물러나요. 사병·재산은 이 위에 나중에 얹어요.
   상태 변경(엽전·칭호)은 GSM.dispatch('FOE_DOWN'/'CAMP_CLEAR')에서만 해요. 체력·타이머는 p.cb(저장 안 함). */
const FACS = {
  bandit: { n: '도적', body: '#6b4a2a', hat: '#3a2a1a', acc: '#c0392b', hk: 'cloth' },
  han: { n: '한나라 척후병', body: '#8b2a2a', hat: '#2a2a2a', acc: '#e0b030', hk: 'cap' },
  tang: { n: '수·당 척후병', body: '#a8323a', hat: '#2a2a2a', acc: '#e0b030', hk: 'cap' },
  xiongnu: { n: '흉노 기병', body: '#7a4a2a', hat: '#8a6a4a', acc: '#d9b64a', hk: 'fur' },
  malgal: { n: '말갈 척후병', body: '#6a5a3a', hat: '#e8dcc0', acc: '#8a6a3a', hk: 'fur' },
  khitan: { n: '거란 군사', body: '#2a4a7a', hat: '#4a3a2a', acc: '#c9b27a', hk: 'fur' },
  jurchen: { n: '여진 군사', body: '#3f5a3a', hat: '#6a4a2a', acc: '#d8c9a0', hk: 'fur' },
  huangjin: { n: '황건적', body: '#c9a227', hat: '#e0c040', acc: '#e0c040', hk: 'band' },
  red: { n: '홍건적', body: '#d8c9a0', hat: '#b3261e', acc: '#b3261e', hk: 'band' },
  waegu: { n: '왜구', body: '#2e3a4a', hat: '#cfc7b0', acc: '#7a2a2a', hk: 'cone' }
};
/* 시대별로 나올 수 있는 무리: [무리, 지역(north=북방·만주, china=중원, korea=한반도, coast=바닷가), 가중치] */
const ERA_POOL = [
  [['bandit', 'any', 1], ['han', 'china', 2], ['xiongnu', 'north', 3]],
  [['bandit', 'any', 1], ['tang', 'china', 1.5], ['huangjin', 'china', 2], ['malgal', 'north', 3], ['waegu', 'coast', 1.2]],
  [['bandit', 'any', 1], ['red', 'china', 3], ['red', 'korea', 0.7], ['khitan', 'north', 2], ['jurchen', 'north', 2], ['waegu', 'coast', 2.5]],
  [['bandit', 'any', 1], ['jurchen', 'north', 3], ['waegu', 'coast', 3]]
];
const NOMAD = { xiongnu: 1, malgal: 1, khitan: 1, jurchen: 1 };
function cbRegion(x, y) {
  const lon = LON0 + x / KX, lat = LAT1 - y / KY, r = {};
  if (lat > 39.8 || lon > 125.2 && lat > 38.5) r.north = 1; else if (lon < 122.5 && lat < 40) r.china = 1; else if (lon > 124.3 && lon < 130.5 && lat > 33 && lat < 39.8) r.korea = 1;
  for (let a = 0; a < 8; a++) { if (terrAt(x + Math.cos(a * 0.785) * 420, y + Math.sin(a * 0.785) * 420) <= T.SHAL) { r.coast = 1; break; } }
  return r;
}
function cbPickFac(x, y, era, rng) {
  const pool = ERA_POOL[Math.min(3, Math.max(0, era - 1))], R = cbRegion(x, y), ok = pool.filter(function (e) { return e[1] === 'any' || R[e[1]]; });
  let tot = 0; ok.forEach(function (e) { tot += e[2]; }); let q = rng() * tot; for (let i = 0; i < ok.length; i++) { q -= ok[i][2]; if (q <= 0) return ok[i][0]; } return 'bandit';
}
const FTYPE = {
  melee: { n: '', hp: 3, sp: 92, wind: 0.55, rng: 56, cone: 0.62, dmg: 1, notice: 240, coin: 4, size: 1 },
  archer: { n: '궁수', hp: 2, sp: 80, wind: 0.75, rng: 300, dmg: 1, notice: 320, coin: 5, size: 1 },
  brute: { n: '두목', hp: 8, sp: 66, wind: 0.95, rng: 78, dmg: 2, notice: 260, coin: 16, size: 1.35 },
  rider: { n: '기마병', hp: 5, sp: 150, wind: 0.8, rng: 72, cone: 0.95, dmg: 1, notice: 340, coin: 12, size: 1.3 },
  dummy: { n: '허수아비', hp: 9999, sp: 0, size: 1.1 }
};
const CB = { foes: [], camps: [], arrows: [], fx: [], barrels: [], parrows: [], apples: [], slowT: 0, stop: 0, frozen: false, jdFoe: null, era: 0, shake: 0, hurt: 0, hint: 0, vis: false };
function cbOf(p) {
  if (!p.cb) p.cb = { hp: -1, atkT: 0, swing: 0, combo: 0, comboT: 0, rollT: 0, rollCd: 0, rx: 0, ry: 0, guard: false, guardT: 0, inv: 0, stunT: 0, lastHit: 0, fight: 0, aim: { x: 0, y: 1 }, down: 0, sta: 100, staLock: 0, staFlash: 0, ammo: 20, bowCd: 0, rush: 0, rushT: 0, jdCd: 0, appleCd: 0, menu: 0, kt: 0, kvx: 0, kvy: 0, ammoT: 0 }; if (p.cbs) { const q = p.cbs; if (q.wp) p.cb.wp = q.wp; if (q.wood != null) p.cb.wood = q.wood; if (q.dish) p.cb.dish = q.dish; if (q.ammo != null) p.cb.ammo = q.ammo; if (q.wl) p.cb.wl = q.wl; if (q.stk != null) p.cb.stick = q.stk; if (q.fz) p.cb.fz = q.fz; }
  if (p.cb.hp < 0) p.cb.hp = pHpMax(p); return p.cb;
}
function pHpMax(p) { return Math.min(8, 4 + Math.floor((p.stats.mu || 0) / 5)) + Math.min(2, Math.floor(((p.trialH || []).length) / 3)) + lvHeart(p); }   // 수수께끼 도전 3번마다 하트 +1(최대 +2)

/* ---------- 그림 ---------- */
const FSPR = {};
function foeSpr(fk, type, fr) {
  const key = fk + type + fr; if (FSPR[key]) return FSPR[key];
  const F = FACS[fk], big = type === 'brute', w = big ? 30 : 22, h = big ? 38 : 30, c = mkc(w, h), g = c.getContext('2d'), P = function (col, x, y, ww, hh) { g.fillStyle = col; g.fillRect(x, y, ww || 1, hh || 1); };
  const ox = big ? 3 : 0, b = fr === 1 ? 1 : 0, skin = '#e8b98a';
  P('#1b1b1b', ox + 6, h - 3 + 0, 4, 3); P('#1b1b1b', ox + 12, h - 3, 4, 3);          // 발
  P('#2a2418', ox + 6, h - 9, 4, 7); P('#2a2418', ox + 12, h - 9, 4, 7);                // 다리
  P(F.body, ox + 4, h - 20 + b, 14, 12); P('#1b1b1b', ox + 4, h - 12 + b, 14, 2); P(F.acc, ox + 4, h - 20 + b, 14, 2);      // 몸·허리띠
  P(skin, ox + 7, h - 27 + b, 8, 7); P('#111', ox + 9, h - 25 + b, 1, 2); P('#111', ox + 13, h - 25 + b, 1, 2);               // 얼굴
  P(F.hat, ox + 6, h - 29 + b, 10, 3); P(F.hat, ox + 7, h - 30 + b, 8, 1);                                                   // 모자
  if (big) { P('#e8dcc0', ox + 4, h - 31 + b, 2, 3); P('#e8dcc0', ox + 16, h - 31 + b, 2, 3); }
  P(skin, ox + 2, h - 18 + b, 2, 6); P(skin, ox + 18, h - 18 + b, 2, 6);
  return FSPR[key] = c;
}
const DSPR = (function () { const c = mkc(26, 40), g = c.getContext('2d'); g.fillStyle = '#6b4a2a'; g.fillRect(12, 8, 3, 32); g.fillRect(3, 14, 20, 3); g.fillStyle = '#d9b64a'; g.fillRect(6, 16, 14, 16); g.fillStyle = '#b08a2a'; g.fillRect(8, 18, 3, 12); g.fillRect(15, 18, 3, 12); g.fillStyle = '#e8c870'; g.fillRect(7, 1, 12, 10); g.fillStyle = '#222'; g.fillRect(10, 5, 2, 2); g.fillRect(15, 5, 2, 2); g.fillStyle = '#c0392b'; g.fillRect(8, 13, 10, 2); return c; })();

/* ---------- 야영지 만들기 ---------- */
function cbBuild() {
  CB.era = S.era; CB.foes.length = 0; CB.camps.length = 0; CB.arrows.length = 0; CB.barrels.length = 0; CB.parrows.length = 0; CB.apples.length = 0;
  const rng = mkRng(5000 + S.era), towns = NODES.filter(function (n) { return n.t === 'town'; });
  [].forEach(function (n) {   /* 허수아비는 없앴어요(2026-12-12) */
    for (let a = 0; a < 14; a++) { const x = n.x + 170 + (rng() - 0.5) * 60, y = n.y + 120 + (rng() - 0.5) * 50; if (walkable(x, y) && walkable(x - 14, y) && walkable(x + 14, y)) { CB.foes.push({ id: CB.foes.length, type: 'dummy', fk: 'bandit', x: x, y: y, hx: x, hy: y, hp: 9999, hpMax: 9999, st: 'idle', t: 0, wob: 0, flash: 0, camp: null, face: 1, dead: 0, aim: { x: 0, y: 1 } }); break; } }
  });
  for (let i = 0, tries = 0; i < 34 && tries < 3000; tries++) {
    const n = towns[(rng() * towns.length) | 0], ang = rng() * 6.283, d = 800 + rng() * 1400, x = n.x + Math.cos(ang) * d, y = n.y + Math.sin(ang) * d;
    if (!walkable(x, y) || terrAt(x, y) !== T.GRASS) continue;
    let bad = false; NODES.forEach(function (m) { if (Math.hypot(m.x - x, m.y - y) < 760) bad = true; }); CB.camps.forEach(function (c) { if (Math.hypot(c.x - x, c.y - y) < 1300) bad = true; }); if (zeldaBeaconNear(x, y, 520)) bad = true; if (bad) continue;
    const camp = { id: i, x: Math.round(x), y: Math.round(y), foes: [], cleared: false, reAt: 0, fac: cbPickFac(x, y, S.era, rng), claimed: false }; CB.camps.push(camp); cbSpawn(camp, rng); i++;
  }
}
function cbSpawn(camp, rng) {
  camp.foes.forEach(function (f) { const i = CB.foes.indexOf(f); if (i >= 0) CB.foes.splice(i, 1); }); camp.foes = []; camp.cleared = false; camp.claimed = false;
  const layout = NOMAD[camp.fac] ? ['rider', 'rider', 'archer'].concat(camp.id % 3 === 0 ? ['brute'] : (camp.id % 2 ? ['rider'] : [])) : (camp.fac === 'waegu' || camp.fac === 'red' || camp.fac === 'huangjin') ? ['melee', 'melee', 'melee', 'archer'].concat(camp.id % 3 === 0 ? ['brute'] : []) : ['melee', 'melee', 'archer'].concat(camp.id % 3 === 0 ? ['brute'] : (camp.id % 2 ? ['melee'] : []));
  layout.forEach(function (tp, k) {
    for (let a = 0; a < 20; a++) {
      const ang = (k / layout.length) * 6.283 + (rng ? rng() : Math.random()) * 0.6, d = 50 + (rng ? rng() : Math.random()) * 50, x = camp.x + Math.cos(ang) * d, y = camp.y + Math.sin(ang) * d;
      const tt0 = terrAt(x, y); if (!walkable(x, y) || (tt0 !== T.GRASS && tt0 !== T.SAND && tt0 !== T.ROAD)) continue; const T0 = FTYPE[tp], f = { id: CB.foes.length + 1000 * (camp.id + 1) + k, type: tp, fk: camp.fac, x: x, y: y, hx: x, hy: y, hp: T0.hp, hpMax: T0.hp, st: 'idle', t: 0, wob: 0, flash: 0, camp: camp, face: 1, dead: 0, cd: 0, idleT: Math.random() * 2, aim: { x: 0, y: 1 }, stag: 0, bang: 0, vx: 0, vy: 0 };
      CB.foes.push(f); camp.foes.push(f); break;
    }
  });
  campBuff(camp); zeldaBarrels(camp);
}

/* ---------- 효과 ---------- */
function fxNum(x, y, txt, col) { CB.fx.push({ k: 'num', x: x, y: y, txt: txt, col: col || '#fff', t: 0 }); }
function fxSpark(x, y, col) { for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28; CB.fx.push({ k: 'sp', x: x, y: y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 30, col: col || '#fff7c0', t: 0 }); } }

/* ---------- 무기 내구도 (칼·도끼): 맞힐 때마다 닳고, 0이면 부러져요. 마을에서 목재로 고쳐요 ---------- */
const WPN = { sword: { n: '청동 칼', max: 40, ic: '🗡️' }, axe: { n: '돌도끼', max: 30, ic: '🪓' } };
/* ---------- 무기 강화(스크래빌드): 대장간에서 재료를 더해 단계(+1~+3)를 올려요. 석기→청동기→철기 ---------- */
const WLV = [null,
  { n: '갈아 세운', need: { stone: 3, wood: 2 }, tip: '돌을 갈아 날을 세웠어요 (구석기·신석기)' },
  { n: '청동으로 벼린', need: { ore: 3, wood: 2 }, tip: '광석을 녹여 청동을 입혔어요 (청동기)' },
  { n: '철로 단련한', need: { ore: 6, wood: 4 }, tip: '철을 두드려 단련했어요 (철기)' }];
const WCOL = [0xb9c0c8, 0xd8d2bd, 0xd89a52, 0x7fa8c9];
function wlOf(c) { if (!c.wl) c.wl = { sword: 0, axe: 0 }; return c.wl; }
function wMax(c, k) { return WPN[k].max + 12 * (wlOf(c)[k] || 0); }
function wName(c, k) { const l = wlOf(c)[k] || 0; return (l ? WLV[l].n + ' ' : '') + WPN[k].n + (l ? ' +' + l : ''); }
function wUpNeed(c, k) { const l = wlOf(c)[k] || 0; return l >= 3 ? null : WLV[l + 1].need; }
/* 목재는 저장되는 p.gather.timber 에 둔다(전투 임시 상태 p.cb 에 두면 사라질 수 있어요). 예전 c.wood 는 처음 읽을 때 옮겨 와요 */
function woodGet(p) { p.gather = p.gather || {}; const c = p.cb; if (c && c.wood > 0) { p.gather.timber = (p.gather.timber || 0) + c.wood; c.wood = 0; } return p.gather.timber || 0; }
function woodAdd(p, n) { const v = woodGet(p) + n; p.gather.timber = v < 0 ? 0 : v; }
function wUpHave(p, c, need) { return Object.keys(need).every(function (r) { return (r === 'wood' ? woodGet(p) : ((p.gather && p.gather[r]) || 0)) >= need[r]; }); }
function wpUpgrade(p, k) {
  const c = cbOf(p); wpOf(c); const need = wUpNeed(c, k); if (!need) { say(p, WPN[k].n + '는 더 강화할 수 없어요 (최고 단계)'); return false; }
  if (!wUpHave(p, c, need)) { say(p, '재료가 모자라요: ' + Object.keys(need).map(function (r) { return (GKIND[r] ? GKIND[r].n : '목재') + ' ' + need[r]; }).join(' · ')); return false; }
  Object.keys(need).forEach(function (r) { if (r === 'wood') woodAdd(p, -need[r]); else p.gather[r] -= need[r]; });
  const l = ++wlOf(c)[k]; wpOf(c)[k] = wMax(c, k); fxNum(p.x, p.y - 64, '⚒️ ' + wName(c, k) + '!', '#ffd24a'); CB.shake = Math.max(CB.shake, 5); say(p, WLV[l].tip + ' → ' + wName(c, k)); UI.emit('hud'); return true;
}
function wpOf(c) { if (!c.wp) c.wp = { sword: WPN.sword.max, axe: WPN.axe.max }; if (c.wood == null) c.wood = 0; return c.wp; }
function wpPick(c, tree) { const w = wpOf(c), st = (c.stick || 0) > 0 ? 'stick' : null; if (tree) return w.axe > 0 ? 'axe' : (w.sword > 0 ? 'sword' : st); return w.sword > 0 ? 'sword' : (w.axe > 0 ? 'axe' : st); }
/* ---- 나뭇가지 몽둥이 + 즉석 합성(스크래빌드): 무기가 다 부러져도 나무에서 가지를 구해 싸울 수 있어요 ---- */
const FUZ = { stone: { n: '돌', ic: '🪨', dur: 6, atk: 1, tag: '돌' }, ore: { n: '광석', ic: '⛏️', dur: 9, atk: 1.5, tag: '광석' }, ingot: { n: '청동 덩이', ic: '🟫', dur: 14, atk: 2.5, tag: '청동' } };
function stickWrap(p) { const c = cbOf(p); p.gather = p.gather || {}; if ((c.stick || 0) <= 0) { say(p, '감을 몽둥이가 없어요'); return false; } if ((p.gather.fiber || 0) < 1) { say(p, '풀섬유가 필요해요. 덤불을 쳐 보세요'); return false; } if (c.stick >= 18) { say(p, '이미 튼튼해요'); return false; } p.gather.fiber--; c.stick = Math.min(18, c.stick + 4); fxNum(p.x, p.y - 64, '🧵 단단히 묶었어요 +4', '#cfe8a0'); GSM.saveNow(); UI.emit('hud'); return true; }
function stickName(c) { return (c.fz && FUZ[c.fz] ? FUZ[c.fz].tag + ' ' : '') + '나뭇가지 몽둥이'; }
function stickGive(p, c) { if ((c.stick || 0) > 0) return false; c.stick = 8; c.fz = ''; fxNum(p.x, p.y - 64, '🌿 나뭇가지를 주웠어요!', '#cfe8a0'); say(p, '나뭇가지 몽둥이를 얻었어요. 돌·광석을 붙여(☰ 메뉴 → 합성) 더 강하게 만들 수 있어요'); return true; }
function wpFuse(p, k) {
  const c = cbOf(p), f = FUZ[k]; p.gather = p.gather || {}; if (!f) return false;
  if ((c.stick || 0) <= 0) { say(p, '먼저 나뭇가지 몽둥이가 있어야 해요. 무기가 부러졌을 때 나무를 쳐 보세요'); return false; }
  if (c.fz) { say(p, '이미 ' + FUZ[c.fz].n + '이(가) 붙어 있어요'); return false; }
  if ((p.gather[k] || 0) < 1) { say(p, f.n + '이(가) 1개 필요해요'); return false; }
  p.gather[k]--; c.fz = k; c.stick = Math.min(18, c.stick + f.dur); fxNum(p.x, p.y - 64, '🔧 ' + stickName(c) + '!', '#ffe9b0'); GSM.saveNow(); UI.emit('hud'); return true;
}
function wpWear(p, c, key, n) {
  if (!key) return;
  if (key === 'stick') { const b = c.stick || 0; c.stick = Math.max(0, b - n); c.wuse = key; if (b > 0 && c.stick === 0) { fxNum(p.x, p.y - 64, '💥 몽둥이 부러짐!', '#ffb04a'); c.fz = ''; CB.shake = Math.max(CB.shake, 6); say(p, '나뭇가지가 부러졌어요. 나무를 치면 또 구할 수 있어요'); } return; } const w = wpOf(c), b = w[key]; w[key] = Math.max(0, b - n); c.wuse = key;
  if (b > 0 && w[key] === 0) { fxNum(p.x, p.y - 64, '💥 ' + WPN[key].n + ' 부러짐!', '#ffb04a'); CB.shake = Math.max(CB.shake, 8); say(p, WPN[key].n + '가 부러졌어요! 마을에서 목재로 고칠 수 있어요'); }
  else if (b > 6 && w[key] <= 6) fxNum(p.x, p.y - 64, '⚠️ ' + WPN[key].n + ' 곧 부러져요', '#ffd24a');
}
function wpRepairCost(c) { const w = wpOf(c); let cost = 0; Object.keys(WPN).forEach(function (k) { if (w[k] < wMax(c, k)) cost += w[k] <= 0 ? 3 : 1; }); return cost; }
function wpRepair(p) {
  const c = cbOf(p), w = wpOf(c); let used = 0; const fixed = [];
  Object.keys(WPN).forEach(function (k) { if (w[k] >= wMax(c, k)) return; const cost = w[k] <= 0 ? 3 : 1; if (woodGet(p) - used >= cost) { used += cost; w[k] = wMax(c, k); fixed.push(wName(c, k)); } });
  if (!fixed.length) { say(p, '목재가 모자라요. 나무를 베어 모아 와요'); return false; }
  woodAdd(p, -used); fxNum(p.x, p.y - 56, '🔨 수리 완료', '#9be37a'); say(p, fixed.join('·') + ' 수리 완료! (목재 ' + used + ')'); return true;
}
/* ---------- 몹 강화: 마을에서 멀수록 단단하고, 일부 야영지엔 이름 붙은 강한 두목이 있어요 ---------- */
function foeTier(x, y) { let d = 1e9; NODES.forEach(function (n) { const q = Math.hypot(n.x - x, n.y - y); if (q < d) d = q; }); const t = d / TS; return t < 38 ? 0 : t < 58 ? 1 : 2; }
function foeScale(f, elite, nm) {
  if (f.type === 'dummy') return; const t = foeTier(f.hx != null ? f.hx : f.x, f.hy != null ? f.hy : f.y); f.tier = t;
  const m = [1, 1.5, 2][t] * (elite ? 2.2 : 1) * [0.6, 1, 1.5][CB.diff == null ? 1 : CB.diff]; f.hp = f.hpMax = Math.round(f.hpMax * m); f.dm = elite ? 1 : 0;
  if (elite) { f.elite = 1; f.nm = nm; }
}
function campBuff(camp) {
  const t = foeTier(camp.x, camp.y); let done = false;
  camp.foes.forEach(function (f, k) { const el = !done && t >= 1 && (t >= 2 || camp.id % 2 === 1) && f.type !== 'archer'; if (el) done = true; foeScale(f, el, FACS[camp.fac].n + ' 두목'); });
}
/* ---------- 요리: 고기·버섯을 불가에서 구워 먹어요 (🍖 체력 · 🍄 활기(스태미나 덜 닳음) · 🍲 둘 다) ---------- */
const DISH = { roast: { ic: '🍖', n: '고기 구이' }, mush: { ic: '🍄', n: '버섯 구이' }, stew: { ic: '🍲', n: '모듬 구이' } };
function dishOf(c) { if (!c.dish) c.dish = { roast: 0, mush: 0, stew: 0 }; if (c.vigor == null) c.vigor = 0; return c.dish; }
function cookKind(p) { const m = (p.loot && p.loot.meat) || 0, u = (p.gather && p.gather.mush) || 0; return m > 0 && u > 0 ? 'stew' : m > 0 ? 'roast' : u > 0 ? 'mush' : null; }
function cookIt(p) {
  const k = cookKind(p); if (!k) return null; const d = dishOf(cbOf(p));
  if (k === 'stew' || k === 'roast') p.loot.meat--; if (k === 'stew' || k === 'mush') p.gather.mush--; d[k]++; fxNum(p.x, p.y - 56, DISH[k].ic + ' ' + DISH[k].n + ' 완성!', '#ffd9a0'); UI.emit('hud'); return k;
}
function eatDish(p, k) {
  const c = cbOf(p), d = dishOf(c); if (!d[k] || c.hp <= 0) return false; const mx = pHpMax(p);
  if (k === 'roast' && c.hp >= mx) { fxNum(p.x, p.y - 56, '배가 불러요', '#fff'); return false; }
  d[k]--; if (k !== 'mush') c.hp = Math.min(mx, c.hp + (k === 'stew' ? mx : 2)); if (k !== 'roast') { c.vigor = k === 'stew' ? 60 : 45; c.sta = 100; c.staLock = 0; }
  fxNum(p.x, p.y - 56, k === 'roast' ? '🍖 +2' : k === 'mush' ? '🍄 활기!' : '🍲 힘이 솟아요!', '#9be37a'); return true;
}
/* ---------- 플레이어 행동 ---------- */
function cbAttack(p) {
  const c = cbOf(p); if (p.boat || c.stunT > 0 || c.rollT > 0 || c.atkT > 0 || c.guard || M.open || HM.open) return; c.menu = 0;
  c.combo = c.comboT > 0 ? c.combo + 1 : 1; if (c.combo > 3) c.combo = 1; c.comboT = 0.7; c.atkT = c.combo === 3 ? 0.42 : 0.3; c.swing = c.atkT; c.fight = 7;
  const mu = p.stats.mu || 0, wk = wpPick(c, false); c.wuse = wk; const dmg0 = 1 + (mu >= 8 ? 1 : 0) + (c.combo === 3 ? 1 : 0), dmg = wk ? dmg0 + (wk === 'sword' ? 0.5 * (wlOf(c).sword || 0) : 0) + (wk === 'stick' ? 0.3 + (c.fz && FUZ[c.fz] ? FUZ[c.fz].atk : 0) : 0) : Math.max(0.5, dmg0 * 0.5), range = c.combo === 3 ? 84 : 70, half = c.combo === 3 ? 1.35 : 1.05;
  let rip = 0; if (c.ripT > S.t && skLv(p, 'riposte') > 0) { rip = skLv(p, 'riposte'); c.ripT = 0; fxNum(p.x, p.y - 70, '🌀 반격!', '#9be3ff'); }
  c.pend = { t: 0.1, dmg: dmg + rip, range: range, half: half, c3: c.combo === 3, wk: wk };
  zeldaRush(p, c);
}
function cbDoSwing(p, c) {
  const pd = c.pend; c.pend = null; if (!pd) return; let any = false, real = false;
  CB.foes.forEach(function (f) {
    if (f.dead || f.type === 'dummy' && false) return; const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy); if (d > pd.range + 14 * FTYPE[f.type].size) return;
    const ang = Math.atan2(dy, dx), aa = Math.atan2(c.aim.y, c.aim.x); let da = Math.abs(ang - aa); if (da > Math.PI) da = 6.283 - da; if (da > pd.half && d > 26) return;
    any = true; if (f.type !== 'dummy') real = true; f.hp -= pd.dmg; f.flash = 0.18; f.wob = 0.3; fxNum(f.x, f.y - 40, '' + pd.dmg, pd.c3 ? '#ffd24a' : '#fff'); fxSpark(f.x, f.y - 20);
    if (f.type !== 'dummy') { const k = pd.c3 ? 46 : 26; f.kvx = dx / (d || 1) * k / 0.15; f.kvy = dy / (d || 1) * k / 0.15; f.kt = 0.15; f.stag = Math.max(f.stag, pd.c3 ? 0.7 : 0.25); if (f.st === 'wind') { f.st = 'chase'; f.t = 0; } if (f.st === 'idle' || f.st === 'return') f.st = 'chase'; }
    if (f.hp <= 0 && f.type !== 'dummy') cbFoeDown(p, f);
  });
  CB.shake = Math.max(CB.shake, any ? 4 : 0); if (any) CB.stop = 0.05; if (real && pd.wk) wpWear(p, c, pd.wk, pd.c3 ? 2 : 1);
  zeldaBarrelsSwing(p, c, pd); zeldaGrass(p, c); if (!any) bldGather(p, c);
  CB.fx.push({ k: 'slash', x: p.x, y: p.y - 16, a: Math.atan2(c.aim.y, c.aim.x), r: pd.range, half: pd.half, t: 0, big: pd.c3 });
}
function cbRoll(p) {
  const c = cbOf(p); if (p.boat || c.stunT > 0 || c.rollT > 0 || c.rollCd > 0 || M.open || HM.open) return;
  if (c.staLock > 0 || c.sta < 25) { zeldaStaFail(p, c); return; } c.sta -= 25; if (c.sta <= 0.5) { c.sta = 0; c.staLock = 2; } c.menu = 0;
  c.rollT = 0.34; c.rollCd = 0.55; c.ripT = S.t + 1.6; c.inv = Math.max(c.inv, 0.32); c.rx = c.aim.x; c.ry = c.aim.y; c.guard = false; c.fight = 7; c.atkT = 0; c.pend = null;
  CB.fx.push({ k: 'dust', x: p.x, y: p.y, t: 0 });
}
function cbGuard(p, on) { const c = cbOf(p); if (on && (p.boat || c.stunT > 0 || c.rollT > 0 || M.open || HM.open)) return; if (on && (c.staLock > 0 || c.sta <= 0)) { zeldaStaFail(p, c); return; } if (on) c.menu = 0; if (on && !c.guard) c.guardT = 0; c.guard = on; if (on) c.fight = 7; }

/* 플레이어가 맞을 때: 반환 'hit' | 'block' | 'parry' | 'miss' */
function cbHurt(p, f, dmg, fx, fy, canParry) {
  const c = cbOf(p); if (c.inv > 0 || c.stunT > 0) { if (c.rollT > 0.09 && c.jdCd <= 0 && f && f.type !== 'dummy' && c.stunT <= 0) zeldaJust(p, c, f); return 'miss'; }
  if (c.guard) {
    const dx = fx - p.x, dy = fy - p.y, d = Math.hypot(dx, dy) || 1, dot = (c.aim.x * dx + c.aim.y * dy) / d;
    if (dot > -0.25) {
      const parry = c.guardT < 0.2 && canParry; fxSpark(p.x + c.aim.x * 22, p.y - 18, parry ? '#8fe3ff' : '#ffffff');
      if (parry) { if (f) { f.stag = 1.3; f.st = 'stag'; f.t = 0; f.flash = 0.3; } fxNum(p.x, p.y - 56, '튕겨냈다!', '#8fe3ff'); CB.shake = 6; c.inv = 0.3; return 'parry'; }
      fxNum(p.x, p.y - 56, '막았다', '#fff'); CB.shake = 3; c.inv = 0.25; return 'block';
    }
  }
  const df = CB.diff == null ? 1 : CB.diff; if (df === 0 && dmg > 1) dmg -= 1; c.hp = Math.max(0, c.hp - dmg); c.menu = 0; c.inv = [1.4, 1.0, 0.7][df]; c.lastHit = 0; c.fight = 8; c.atkT = 0; c.pend = null; CB.hurt = 0.5; CB.shake = 7; fxNum(p.x, p.y - 56, '-' + dmg, '#ff6a6a');
  const dx = p.x - fx, dy = p.y - fy, d = Math.hypot(dx, dy) || 1, nx = p.x + dx / d * 30, ny = p.y + dy / d * 30; if (walkable(nx, p.y)) p.x = nx; if (walkable(p.x, ny)) p.y = ny;
  UI.emit('hud'); if (c.hp <= 0) cbFaint(p, c); return 'hit';
}
function cbFaint(p, c) { c.stunT = 2.4; c.guard = false; c.rollT = 0; UI.toast('😵 기절했어요… 잠시 뒤 가까운 마을에서 깨어나요!'); CB.foes.forEach(function (f) { if (f.st === 'chase' || f.st === 'wind') { f.st = 'return'; } }); }
function cbWake(p, c) { GSM.dispatch('RESCUE', { slot: p.id }); c.hp = pHpMax(p); c.stunT = 0; c.inv = 1.5; UI.emit('hud'); }
function cbFoeDown(p, f) {
  f.dead = 1.1; f.st = 'down'; fxNum(f.x, f.y - 52, '물러났다!', '#ffe07a');
  if (f.elite) { fxNum(f.x, f.y - 90, '⭐ ' + f.nm + ' 물리침!', '#ffd24a'); for (let q = 0; q < 2; q++) GSM.dispatch('FOE_DOWN', { slot: p.id, kind: f.type, fk: f.fk }); CB.apples.push({ x: f.x + 14, y: f.y, t: 0 }, { x: f.x - 14, y: f.y + 6, t: 0 }); woodAdd(p, 3); fxNum(f.x, f.y - 108, '🪵+3 🍎🍎', '#9be37a'); }
  const rw = GSM.dispatch('FOE_DOWN', { slot: p.id, kind: f.type, fk: f.fk }); if (rw && rw.loot) fxNum(f.x, f.y - 70, '🟫+' + rw.loot.hide + (rw.loot.meat ? ' 🥩+' + rw.loot.meat : ''), '#ffe9a0');
  const camp = f.camp; if (camp && !camp.claimed && camp.foes.every(function (q) { return q.dead || q.hp <= 0; })) { camp.cleared = true; camp.claimed = true; zeldaAmmo(p, 8); camp.reAt = S.t + 240; const r = GSM.dispatch('CAMP_CLEAR', { slot: p.id }); if (r) UI.toast('🏕️ ' + FACS[camp.fac].n + ' 야영지를 정리했어요! 엽전 +' + r.coin + (r.title ? ' · 칭호 「' + r.title + '」' : '')); }
}

/* ---------- 매 프레임 ---------- */
function combatUpdate(dt0) {
  if (CB.era !== S.era) cbBuild();
  const dt = Math.min(dt0, 0.05); CB.frozen = false; if (CB.stop > 0) { CB.stop -= dt; CB.frozen = true; return; }
  CB.slowT = Math.max(0, CB.slowT - dt); const fdt = CB.slowT > 0 ? dt * 0.25 : dt; CB.shake = Math.max(0, CB.shake - dt * 30); CB.hurt = Math.max(0, CB.hurt - dt);
  CB.fx = CB.fx.filter(function (f) { f.t += dt; if (f.k === 'sp') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 260 * dt; } return f.t < (f.k === 'num' ? 0.9 : f.k === 'dust' ? 0.4 : f.k === 'sp' ? 0.45 : f.k === 'boom' ? 0.5 : 0.26); });
  if (S.view === 'teacher') return; const p = human(); const c = cbOf(p);
  // 진짜 사람 한 명만 전투해요(AI 학생은 안전하게 지나가요)
  c.atkT = Math.max(0, c.atkT - dt); c.swing = Math.max(0, c.swing - dt); c.comboT = Math.max(0, c.comboT - dt); c.rollCd = Math.max(0, c.rollCd - dt); c.inv = Math.max(0, c.inv - dt); c.lastHit += dt; c.fight = Math.max(0, c.fight - dt); if (c.guard) c.guardT += dt;
  if (c.pend) { c.pend.t -= dt; if (c.pend.t <= 0) cbDoSwing(p, c); }
  if (c.rollT > 0) { c.rollT -= dt; const sp = 360, nx = p.x + c.rx * sp * dt, ny = p.y + c.ry * sp * dt; if (walkable(nx, p.y)) p.x = nx; if (walkable(p.x, ny)) p.y = ny; p.moving = true; }
  if (c.stunT > 0) { c.stunT -= dt; if (c.stunT <= 0) cbWake(p, c); }
  const safe = nearNode(p, 250) !== null, mx = pHpMax(p);   // 회복: 마을 가까이는 빨리, 전투 중이 아니면 천천히
  if (c.hp > 0 && c.hp < mx && !c.stunT) { c.regen = (c.regen || 0) + dt * (safe ? 0.5 : (c.fight <= 0 && c.lastHit > 8 ? 0.083 : 0)); if (c.regen >= 1) { c.regen = 0; c.hp++; UI.emit('hud'); } }
  // 적
  let near = 0, dummyNear = false; const px = p.x, py = p.y;
  CB.foes.forEach(function (f) {
    const dt = fdt; const d = Math.hypot(f.x - px, f.y - py); if (d > 1600) return;
    f.flash = Math.max(0, f.flash - dt); f.wob = Math.max(0, f.wob - dt);
    if (f.type === 'dummy') { if (d < 130) dummyNear = true; if (!p.tutCombat && d < 300) { p.tutCombat = 1; UI.toast('🎯 마을 옆 허수아비 가까이 가면 ⚔️ 공격·💨 구르기·🛡️ 막기 버튼이 나와요. 연습해 봐요!'); } return; }
    if (f.dead > 0) { f.dead -= dt; if (f.dead <= 0) { f.dead = -1; } return; }
    if (f.dead < 0) return;
    f.cd = Math.max(0, (f.cd || 0) - dt); f.stag = Math.max(0, f.stag - dt); f.t += dt; f.bang = Math.max(0, f.bang - dt);
    zeldaFoeTick(f, dt, p); if (f.siege && bldFoeTick(f, dt, p)) return;
    const T0 = FTYPE[f.type], tgt = !p.boat && c.stunT <= 0 && nearNode(p, 250) === null;   // 마을 안은 안전
    const dx = px - f.x, dy = py - f.y, dd = Math.hypot(dx, dy) || 1, home = Math.hypot(f.hx - f.x, f.hy - f.y);
    if (d < 520 && f.st !== 'down') near++;
    if (f.stag > 0) { f.st = 'stag'; return; } else if (f.st === 'stag') { f.st = 'chase'; f.t = 0; }
    function move(vx, vy, sp) { const nx = f.x + vx * sp * dt, ny = f.y + vy * sp * dt; if (walkable(nx, f.y) && isLand(nx, f.y)) f.x = nx; if (walkable(f.x, ny) && isLand(f.x, ny)) f.y = ny; if (Math.abs(vx) > 0.2) f.face = vx > 0 ? 1 : -1; }
    if (f.st === 'idle') {
      f.idleT -= dt; if (f.idleT <= 0) { f.idleT = 1.5 + Math.random() * 2; const a = Math.random() * 6.28; f.vx = Math.cos(a) * 0.5; f.vy = Math.sin(a) * 0.5; if (home > 90) { f.vx = (f.hx - f.x) / home; f.vy = (f.hy - f.y) / home; } if (Math.random() < 0.4) { f.vx = 0; f.vy = 0; } }
      if (f.vx || f.vy) move(f.vx, f.vy, 32);
      if (tgt && dd < fieldNotice(f, T0)) { f.st = 'chase'; f.t = 0; f.bang = 0.7; }
    } else if (f.st === 'chase') {
      if (!tgt || home > 620 || dd > 760) { f.st = 'return'; f.t = 0; return; }
      const sx0 = dx / dd, sy0 = dy / dd;
      if (f.type === 'archer') { if (dd < 170) move(-sx0, -sy0, T0.sp); else if (dd > 280) move(sx0, sy0, T0.sp); if (dd < T0.rng && dd > 120 && f.cd <= 0) { f.st = 'wind'; f.t = 0; f.aim = { x: sx0, y: sy0 }; } }
      else { if (dd > T0.rng - 8) move(sx0, sy0, T0.sp); if (dd < T0.rng + 6 && f.cd <= 0) { f.st = 'wind'; f.t = 0; f.aim = { x: sx0, y: sy0 }; } }
    } else if (f.st === 'wind') {
      if (f.t >= T0.wind) {
        if (f.type === 'archer') { CB.arrows.push({ x: f.x, y: f.y - 18, vx: f.aim.x * 330, vy: f.aim.y * 330, t: 0, f: f }); f.cd = 1.8; }
        else {
          const dx2 = p.x - f.x, dy2 = p.y - f.y, d2 = Math.hypot(dx2, dy2) || 1;
          if (f.type === 'brute') { if (d2 < T0.rng + 10) cbHurt(p, f, T0.dmg + (f.dm || 0), f.x, f.y, true); CB.shake = 8; CB.fx.push({ k: 'ring', x: f.x, y: f.y, t: 0 }); }
          else { const ang = Math.atan2(dy2, dx2), aa = Math.atan2(f.aim.y, f.aim.x); let da = Math.abs(ang - aa); if (da > Math.PI) da = 6.283 - da; if (d2 < T0.rng + 12 && da < T0.cone + 0.2) cbHurt(p, f, T0.dmg + (f.dm || 0), f.x, f.y, true); }
          zeldaFoeBarrel(f, T0); f.cd = f.type === 'brute' ? 2.2 : 1.3;
        }
        f.st = 'rec'; f.t = 0;
      }
    } else if (f.st === 'rec') { if (f.t > 0.5) { f.st = 'chase'; f.t = 0; } }
    else if (f.st === 'return') {
      if (f.hp < f.hpMax) f.hp = Math.min(f.hpMax, f.hp + dt * 2);
      if (home < 14) { f.st = 'idle'; f.hp = f.hpMax; } else move((f.hx - f.x) / home, (f.hy - f.y) / home, T0.sp * 1.3);
      if (tgt && dd < fieldNotice(f, T0) * 0.7 && home < 400) { f.st = 'chase'; f.t = 0; f.bang = 0.5; }
    }
  });
  // 화살
  CB.arrows = CB.arrows.filter(function (a) {
    const dt = fdt; a.t += dt; a.x += a.vx * dt; a.y += a.vy * dt; if (a.t > 1.4 || blockedAt(a.x, a.y)) return false;
    if (Math.hypot(a.x - p.x, (a.y + 18) - p.y) < 20 && !p.boat) { const r = cbHurt(p, a.f, 1, a.x - a.vx * 0.1, a.y - a.vy * 0.1, false); if (r !== 'miss') return false; }
    return true;
  });
  // 야영지 되살리기
  CB.camps.forEach(function (cm) { if (cm.cleared && S.t > cm.reAt && Math.hypot(cm.x - px, cm.y - py) > 900) cbSpawn(cm); });
  c.engaged = near > 0 || dummyNear || c.fight > 0;
  if (near > 0 && !p.tutCombat2 && !dummyNear) { p.tutCombat2 = 1; UI.toast('⚠️ 적이 나타났어요! 빨간 표시가 보이면 💨 구르기로 피하고, 🛡️ 막기로 튕겨내 봐요.'); }
}

/* ---------- 그리기 ---------- */
function combatItems(items, x0, y0, x1, y1) {
  const t = S.t, p = human(), c = cbOf(p);
  CB.foes.forEach(function (f) {
    if (f.x < x0 - 80 || f.x > x1 + 80 || f.y < y0 - 100 || f.y > y1 + 80 || f.dead < 0) return;
    if (f.st === 'wind') items.push({ k: 'x', y: f.y - 3, draw: function () { drawTele(f, t); } });
    items.push({ k: 'x', y: f.y, draw: function () { drawFoe(f, t); } });
  });
  CB.camps.forEach(function (cm) { if (cm.x < x0 - 80 || cm.x > x1 + 80 || cm.y < y0 - 80 || cm.y > y1 + 80) return; items.push({ k: 'x', y: cm.y - 30, draw: function () { drawCampfire(cm, t); } }); });
  CB.arrows.forEach(function (a) { items.push({ k: 'x', y: a.y, draw: function () { ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(Math.atan2(a.vy, a.vx)); ctx.fillStyle = '#6b4a2a'; ctx.fillRect(-12, -1, 22, 3); ctx.fillStyle = '#ddd'; ctx.fillRect(8, -3, 6, 7); ctx.restore(); } }); });
  CB.fx.forEach(function (f) { items.push({ k: 'x', y: f.y + 40, draw: function () { drawFx(f); } }); });
  if (c.engaged && c.stunT <= 0 && !p.boat) items.push({ k: 'x', y: p.y + 1, draw: function () { ctx.save(); ctx.translate(p.x + c.aim.x * 46, p.y - 12 + c.aim.y * 46); ctx.rotate(Math.atan2(c.aim.y, c.aim.x)); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4, -6); ctx.lineTo(-4, 6); ctx.fill(); ctx.restore(); } });
}
function drawTele(f, t) {
  const T0 = FTYPE[f.type], pr = Math.min(1, f.t / T0.wind), a = 0.18 + 0.3 * pr; ctx.fillStyle = 'rgba(225,45,35,' + a.toFixed(2) + ')'; ctx.strokeStyle = 'rgba(255,90,70,.75)'; ctx.lineWidth = 2;
  if (f.type === 'brute') { ctx.beginPath(); ctx.ellipse(f.x, f.y, T0.rng * pr, T0.rng * pr * 0.7, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(f.x, f.y, T0.rng, T0.rng * 0.7, 0, 0, 7); ctx.stroke(); }
  else if (f.type === 'archer') { const ax = f.aim.x, ay = f.aim.y; ctx.save(); ctx.translate(f.x, f.y - 12); ctx.rotate(Math.atan2(ay, ax)); ctx.fillRect(0, -6, 300 * pr, 12); ctx.strokeRect(0, -6, 300, 12); ctx.restore(); }
  else { const aa = Math.atan2(f.aim.y, f.aim.x); ctx.beginPath(); ctx.moveTo(f.x, f.y - 6); ctx.arc(f.x, f.y - 6, T0.rng + 8, aa - T0.cone, aa + T0.cone); ctx.closePath(); ctx.fill(); ctx.stroke(); }
}
function drawFoe(f, t) {
  const T0 = FTYPE[f.type]; ctx.fillStyle = 'rgba(30,50,20,.25)'; ctx.beginPath(); ctx.ellipse(f.x, f.y + 1, 12 * T0.size, 4.5, 0, 0, 7); ctx.fill();
  if (f.type === 'dummy') {
    const w = f.wob > 0 ? Math.sin(f.wob * 40) * f.wob * 0.5 : 0; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(w); if (f.flash > 0) ctx.globalAlpha = 0.6; ctx.drawImage(DSPR, -13, -42, 26, 40); ctx.restore(); return;
  }
  const down = f.dead > 0, fr = (f.st === 'chase' || f.st === 'return') ? (((t * 7 + f.id) | 0) & 1) : (f.st === 'wind' ? 1 : 0), im = (T0.beast ? beastSpr(f.type, fr) : foeSpr(f.fk, f.type, fr)), sc = (T0.beast ? 1.3 : 1.5) * T0.size;
  ctx.save(); ctx.translate(f.x, f.y); if (f.face < 0) ctx.scale(-1, 1); if (down) { ctx.globalAlpha = Math.max(0, f.dead / 1.1); ctx.rotate(0.0); }
  const lift = f.st === 'wind' ? -3 : 0; ctx.drawImage(im, -im.width * sc / 2, -im.height * sc + lift, im.width * sc, im.height * sc);
  if (f.flash > 0) { ctx.globalAlpha = 0.55; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, -im.width * sc / 2, -im.height * sc + lift, im.width * sc, im.height * sc); }
  ctx.restore();
  // 무기 (몸 위에 그려요)
  if (!down && !T0.beast) { ctx.save(); ctx.translate(f.x, f.y - 22 * T0.size); const raise = f.st === 'wind' ? Math.min(1, f.t / T0.wind) : 0; const aa = f.st === 'wind' ? Math.atan2(f.aim.y, f.aim.x) : (f.face > 0 ? 0.5 : 2.6);
    if (f.type === 'archer') { ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.face * 10, 0, 12, aa - 1.2, aa + 1.2); ctx.stroke(); }
    else { ctx.rotate(aa - raise * 0.8); ctx.fillStyle = f.type === 'brute' ? '#6b4a2a' : '#cfd6dc'; ctx.fillRect(8, -2, f.type === 'brute' ? 34 : 24, f.type === 'brute' ? 7 : 4); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(4, -2, 5, 5); }
    ctx.restore(); }
  if (f.burn > 0) { ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🔥', f.x, f.y - 70 * T0.size + Math.sin(S.t * 14) * 2); }
  if (f.bang > 0) { ctx.fillStyle = '#ffdf4a'; ctx.strokeStyle = '#7a1a10'; ctx.lineWidth = 3; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center'; ctx.strokeText('!', f.x, f.y - 66 * T0.size); ctx.fillText('!', f.x, f.y - 66 * T0.size); }
  if (f.st === 'stag' || down) { ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; const sa = S.t * 7; for (let i = 0; i < 3; i++) ctx.fillText('⭐', f.x + Math.cos(sa + i * 2.1) * 14, f.y - 56 * T0.size + Math.sin(sa + i * 2.1) * 4); }
  if (!down && (f.hp < f.hpMax || f.cmd || f.dep) && f.hp > 0) { const w = 34 * T0.size; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(f.x - w / 2, f.y - 58 * T0.size, w, 5); ctx.fillStyle = '#e0503a'; ctx.fillRect(f.x - w / 2 + 1, f.y - 58 * T0.size + 1, (w - 2) * f.hp / f.hpMax, 3); }
  if (f.st !== 'idle' || f.hp < f.hpMax || f.cmd || f.dep || f.eng) { ctx.font = f.cmd ? 'bold 14px sans-serif' : '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = f.cmd ? '#ffe14a' : '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 3; const nm = f.cmd ? '👑 ' + f.nm : f.dep ? '📦 ' + f.nm : f.eng ? '🛠 ' + f.nm : ((T0.beast ? '' : FACS[f.fk].n) + (T0.n ? ' ' + T0.n : '')).trim(); ctx.strokeText(nm, f.x, f.y - 62 * T0.size - 6); ctx.fillText(nm, f.x, f.y - 62 * T0.size - 6); }
}
function drawCampfire(cm, t) {
  ctx.fillStyle = 'rgba(30,20,10,.35)'; ctx.beginPath(); ctx.ellipse(cm.x, cm.y + 2, 18, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#5a3a1a'; ctx.fillRect(cm.x - 14, cm.y - 3, 28, 5);
  if (!cm.cleared) { const h = 12 + Math.sin(t * 9 + cm.id) * 3; ctx.fillStyle = '#e0702a'; ctx.beginPath(); ctx.moveTo(cm.x - 9, cm.y - 3); ctx.quadraticCurveTo(cm.x, cm.y - h * 2.2, cm.x + 9, cm.y - 3); ctx.fill(); ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.moveTo(cm.x - 5, cm.y - 3); ctx.quadraticCurveTo(cm.x, cm.y - h * 1.3, cm.x + 5, cm.y - 3); ctx.fill(); }
  else { ctx.fillStyle = 'rgba(80,80,80,.5)'; ctx.fillRect(cm.x - 7, cm.y - 8, 14, 5); }
}
function drawFx(f) {
  if (f.k === 'num') { const a = 1 - f.t / 0.9; ctx.globalAlpha = Math.max(0, a); ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.lineWidth = 4; ctx.strokeText(f.txt, f.x, f.y - f.t * 36); ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, f.y - f.t * 36); ctx.globalAlpha = 1; }
  else if (f.k === 'sp') { ctx.globalAlpha = Math.max(0, 1 - f.t / 0.45); ctx.fillStyle = f.col; ctx.fillRect(f.x - 2, f.y - 2, 4, 4); ctx.globalAlpha = 1; }
  else if (f.k === 'slash') { const a = 1 - f.t / 0.26; ctx.globalAlpha = Math.max(0, a); ctx.strokeStyle = f.big ? '#ffe9a0' : '#ffffff'; ctx.lineWidth = f.big ? 12 : 8; ctx.lineCap = 'round'; ctx.beginPath(); const s = f.a - f.half + f.t * 4, e = f.a + f.half; ctx.arc(f.x, f.y, f.r * 0.8, Math.min(s, e - 0.2), e); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineCap = 'butt'; }
  else if (f.k === 'dust') { ctx.globalAlpha = Math.max(0, 0.6 - f.t * 1.5); ctx.fillStyle = '#e8e0c8'; for (let i = 0; i < 4; i++) ctx.fillRect(f.x - 14 + i * 8 - f.t * 20, f.y - 4 - f.t * 12 * (i % 2), 6, 6); ctx.globalAlpha = 1; }
  else if (f.k === 'boom') zeldaBoom(f);
  else if (f.k === 'ring') { ctx.globalAlpha = Math.max(0, 0.7 - f.t * 2.2); ctx.strokeStyle = '#ffb84a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(f.x, f.y, 30 + f.t * 220, (30 + f.t * 220) * 0.7, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
}
/* 플레이어 그리기 보조: 구르기·무적 깜빡임·기절. 반환 true 면 직접 그린 것 */
function combatDrawPlayer(p, t, x, y, dir, fr) {
  const c = p.cb; if (!c) return false;
  if (c.stunT > 0) { shadow(x, y + 1, 14, 5); ctx.save(); ctx.translate(x, y - 8); ctx.rotate(1.45); ctx.drawImage(pSpr(p, 0, 0), -16, -24, 32, 48); ctx.restore(); ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; for (let i = 0; i < 3; i++) ctx.fillText('⭐', x + Math.cos(t * 6 + i * 2.1) * 16, y - 40 + Math.sin(t * 6 + i * 2.1) * 4); return true; }
  if (c.rollT > 0) { shadow(x, y + 1, 12, 5); ctx.save(); ctx.translate(x, y - 14); ctx.rotate(t * 22 * (c.rx >= 0 ? 1 : -1)); ctx.drawImage(pSpr(p, dir, 1), -14, -18, 28, 36); ctx.restore(); return true; }
  if (c.inv > 0 && ((t * 16) | 0) % 2) ctx.globalAlpha = 0.45;
  return false;
}
function combatDrawPlayerAfter(p, x, y) {
  ctx.globalAlpha = 1; const c = p.cb; if (!c) return;
  if (c.guard) { ctx.save(); ctx.translate(x + c.aim.x * 20, y - 18 + c.aim.y * 14); ctx.rotate(Math.atan2(c.aim.y, c.aim.x)); ctx.fillStyle = c.guardT < 0.2 ? '#8fe3ff' : '#b8c4cc'; ctx.strokeStyle = '#3b4a54'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(6, 0, 7, 16, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  if (c.swing > 0 && !c.pend) { /* 베기 효과는 fx 로 그려요 */ }
  else if (c.pend) { ctx.save(); ctx.translate(x, y - 20); ctx.rotate(Math.atan2(c.aim.y, c.aim.x) - 0.9); ctx.fillStyle = '#cfd6dc'; ctx.fillRect(10, -2, 26, 4); ctx.restore(); }
}
function drawCombatScreen() {
  if (CB.hurt > 0) { const a = CB.hurt / 0.5 * 0.35, g = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.3, vw / 2, vh / 2, Math.max(vw, vh) * 0.7); g.addColorStop(0, 'rgba(200,0,0,0)'); g.addColorStop(1, 'rgba(200,0,0,' + a.toFixed(2) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh); }
  const p = human(), c = p.cb; if (c && c.stunT > 0) { ctx.fillStyle = 'rgba(10,10,30,.45)'; ctx.fillRect(0, 0, vw, vh); ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('😵 기절했어요… 마을에서 깨어나요', vw / 2, vh / 2); }
}
function heartsHtml(p) { const c = cbOf(p), mx = pHpMax(p); let s = ''; for (let i = 0; i < mx; i++) s += i < c.hp ? '❤️' : '🖤'; return '<div class="hp" id="hpRow">' + s + '</div>'; }
function rewardFoe(p, kind) { const T0 = FTYPE[kind]; if (!T0) return null; const c = GSM.gain(p, { coin: T0.coin }); p.foeN = (p.foeN || 0) + 1; xpGive(p, T0.beast ? XPV.beast : (XPV[kind] || XPV.foe)); return { coin: c, loot: T0.beast ? lootAdd(p, kind) : null }; }
function rewardCamp(p) {
  const r = { coin: GSM.gain(p, { coin: 35 }), title: null }; p.camps = (p.camps || 0) + 1; xpGive(p, XPV.camp); const T3 = [[1, '야영지 정리꾼'], [5, '변경의 파수꾼'], [12, '이름난 용사']];
  T3.forEach(function (t) { if (p.camps === t[0]) { r.title = t[1]; p.titles.push({ era: S.era, name: t[1] }); p.stats.mu += 1; p.deeds.push({ era: S.era, text: '「' + t[1] + '」이(가) 됐어요 (야영지 ' + p.camps + '곳 정리)' }); GSM.logAdd(p.fam + '가문이 야영지 ' + p.camps + '곳을 정리했어요'); } });
  GSM.saveNow(); UI.emit('hud'); return r;
}
/* 입력 연결 */
(function () {
  function bind(id, down, up) { const b = document.getElementById(id); if (!b) return; b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.setPointerCapture(e.pointerId); down(); }); const u = function (e) { if (up) up(); }; b.addEventListener('pointerup', u); b.addEventListener('pointercancel', u); b.addEventListener('contextmenu', function (e) { e.preventDefault(); }); }
  bind('bAtk', function () { if (S.view !== 'teacher') cbAttack(human()); });
  bind('bRoll', function () { if (S.view !== 'teacher') cbRoll(human()); });
  bind('bGuard', function () { if (S.view !== 'teacher') cbGuard(human(), true); }, function () { cbGuard(human(), false); });
  window.addEventListener('keydown', function (e) { if (e.repeat || S.view === 'teacher' || M.open || HM.open) return; const k = e.key.toLowerCase(); if (k === 'j' || k === ' ') { cbAttack(human()); e.preventDefault(); } else if (k === 'k' || k === 'shift') cbRoll(human()); else if (k === 'l') cbGuard(human(), true); else if (k === 'i') zeldaBow(human()); });
  window.addEventListener('keyup', function (e) { if (e.key.toLowerCase() === 'l') cbGuard(human(), false); });
})();
