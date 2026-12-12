/* ===================== 건국 · 건축 · 침입 (수집·제작·성장 + 역사 이벤트) =====================
   나무를 베고 산에서 돌을 캐서 → 본영 깃발을 세우고 → 목책·돌성벽·망루·초가집을 지어 내 마을을 키워요.
   마을이 커지면 시대에 맞는 나라의 군대가 침입해 와요(고조선–한, 고구려–당, 고려–몽골, 조선–일본). 막으면 보상, 못 막아도 건물은 "무너진 터"로 남아 고칠 수 있어요.
   저장: p.base = { parts:[{k,tx,ty,hp}], n(막은 횟수), lost } · 재료는 p.gather.timber(목재) / p.gather.stone(돌), 채집하면 drops.js 의 드롭으로 떨어져요. 나머지는 일시 상태예요. */
FACS.mongol = { n: '몽골 군사', body: '#3a5a8a', hat: '#6a4a2a', acc: '#d8c9a0', hk: 'fur' };
FACS.wae = { n: '일본군', body: '#2e3a4a', hat: '#4a4a4a', acc: '#b33', hk: 'cone' };
const BPART = {
  banner: { n: '본영 깃발', ic: '🚩', wood: 3, stone: 0, hp: 20, val: 2, one: 1, tip: '내 마을의 중심이에요. 하나만 세울 수 있고, 적은 여기를 노려요' },
  fence: { n: '목책', ic: '🪵', wood: 2, stone: 0, hp: 6, val: 1, tip: '나무 울타리. 싸고 빨리 지어요' },
  gate: { n: '대문', ic: '⛩️', wood: 3, stone: 0, hp: 8, val: 1, tip: '울타리 사이에 세우는 문. 나는 지나갈 수 있어요(🔄로 방향 돌리기)' },
  wall: { n: '돌성벽', ic: '🧱', wood: 0, stone: 3, hp: 16, val: 2, tip: '튼튼한 성벽. 적을 오래 막아요' },
  tower: { n: '망루', ic: '🗼', wood: 4, stone: 2, hp: 12, val: 3, tip: '가까운 적에게 화살을 쏴요' },
  house: { n: '초가집', ic: '🏠', wood: 6, stone: 1, hp: 10, val: 3, tip: '마을이 커져요(마을 등급)' }
};
const BORDER = ['banner', 'fence', 'gate', 'wall', 'tower', 'house'];
const BLEVEL = [[0, '움막 터'], [8, '작은 마을'], [20, '번성한 마을'], [38, '성읍']];
/* 시대별 침입: 군대 이름표(FACS 키) · 알림 · 승리 때 보여 줄 역사 이야기 (사실만 쉽게 풀어 썼어요) */
const BINV = {
  1: { fk: 'han', who: '한나라 군대', title: '한나라의 고조선 침입', text: '한나라 무제는 기원전 109년경부터 고조선을 공격해 왕검성을 오래 에워쌌어요. 고조선은 1년 가까이 버텼지만 기원전 108년에 무너졌어요. 게임에서는 우리가 마을을 지켜 본 거예요.' },
  2: { fk: 'tang', who: '당나라 군대', title: '당 태종의 고구려 침입(645년)', text: '당 태종이 대군을 이끌고 고구려를 공격했어요. 안시성 사람들은 몇 달 동안 성을 지켜 냈고, 결국 당나라 군대는 물러났어요. 성을 지킨 성주는 후대에 양만춘이라고 전해져요.' },
  3: { fk: 'mongol', who: '몽골 군대', title: '몽골의 고려 침입(1231년~)', text: '몽골은 1231년부터 여러 차례 고려를 침입했어요. 고려 조정은 강화도로 옮겨 오래 맞섰고, 백성들은 곳곳에서 힘을 모아 버텼어요.' },
  4: { fk: 'wae', who: '일본군', title: '임진왜란(1592년)', text: '1592년 일본군이 조선에 쳐들어왔어요. 이순신의 수군과 각지의 의병, 백성들이 힘을 모아 나라를 지켜 냈어요.' }
};
const BLD = { rot: 0, mode: false, tool: 'build', sel: 'fence', hover: null, ev: { st: 'idle', t: 0, cd: 100, n: 0 }, fx: [], sig: '', camp: { id: -9, x: 0, y: 0, foes: [], cleared: true, claimed: true, fac: 'bandit' }, fid: 9000, shotT: 0, tip: 0 };
function bld(p) { if (!p.base) p.base = { parts: [], n: 0, lost: 0 }; return p.base; }
function bldPartAt(b, tx, ty) { for (let i = 0; i < b.parts.length; i++) if (b.parts[i].tx === tx && b.parts[i].ty === ty) return b.parts[i]; return null; }
function bldScore(b) { let s = 0; b.parts.forEach(function (q) { if (q.hp > 0) s += BPART[q.k].val; }); return s; }
function bldLevel(b) { const s = bldScore(b); let L = 0; for (let i = 0; i < BLEVEL.length; i++) if (s >= BLEVEL[i][0]) L = i; return L; }
function bldStone(p) { return (p.gather && p.gather.stone) || 0; }
function bldWood(p) { return woodGet(p); }
function bldPay(p, w, s) { woodAdd(p, -w); if (s) { p.gather = p.gather || {}; p.gather.stone = bldStone(p) - s; } UI.emit('hud'); }
function bldGive(p, w, s) { woodAdd(p, w); if (s) { p.gather = p.gather || {}; p.gather.stone = bldStone(p) + s; } UI.emit('hud'); }
function bldBlk(q) { const id = q.ty * GW + q.tx; if (id >= 0 && id < blk.length) blk[id] = (q.hp > 0 && q.k !== 'gate') ? 1 : 0; }
function bldMsg(t) { UI.toast(t); }

/* ---------- 재료 모으기: 가까운 나무는 두 번 베면 쓰러지고(목재), 산은 돌을 네 번 캘 수 있어요 ---------- */
function bldGather(p, c) {
  const ax = c.aim.x, ay = c.aim.y; let best = null, bd = 1e9;
  for (let i = 0; i < WOBJ.length; i++) {
    const o = WOBJ[i]; if (o.k !== 'tree' && o.k !== 'mtn') continue; const dx = o.x - p.x, dy = (o.y - (o.k === 'tree' ? 12 : 0)) - p.y, d = Math.hypot(dx, dy), R = o.k === 'tree' ? 62 : 104;
    if (d > R || d >= bd) continue; if (o.k === 'tree' && o.cutT > S.t) continue; if (d > 28 && (dx * ax + dy * ay) / d < -0.2) continue; best = o; bd = d;
  }
  if (!best) return false; const o = best;
  if (o.k === 'tree') {
    o.hits = (o.hits || 0) + 1; o.shk = S.t + 0.3; CB.fx.push({ k: 'dust', x: o.x, y: o.y - 6, t: 0 }); CB.fx.push({ k: 'dust', x: o.x - 10, y: o.y - 30, t: 0 }); CB.fx.push({ k: 'dust', x: o.x + 10, y: o.y - 36, t: 0 }); CB.shake = Math.max(CB.shake, 3);
    if (o.hits < 2) { fxNum(o.x, o.y - 50, '툭!', '#e8d9a8'); return true; }
    o.hits = 0; o.cutT = S.t + 150; const n = ((c.wp && c.wp.axe > 0) ? 3 : 2) + skLv(p, 'haul'); dropSpawn(o.x, o.y - 16, 'wood', n, p); xpGive(p, XPV.tree, 'tree', o.x, o.y - 76); fxNum(o.x, o.y - 56, '🌳 쿵!', '#ffe9a0'); DR.tipW = (DR.tipW || 0) + 1; if (DR.tipW <= 2) UI.toast('🪵 나무를 베었어요! 떨어진 나무토막 ' + n + '개에 다가가면 주워져요'); return true;
  }
  if (o.stk === undefined || (o.stk <= 0 && S.t > o.stkT)) o.stk = 4;
  if (o.stk <= 0) { fxNum(o.x, o.y - 70, '돌이 다 떨어졌어요', '#ddd'); return true; }
  o.stk--; if (o.stk <= 0) o.stkT = S.t + 120; const sn = 1 + skLv(p, 'haul'); dropSpawn(p.x + ax * 34, p.y + ay * 34 - 6, 'stone', sn, p); xpGive(p, XPV.stone); CB.fx.push({ k: 'dust', x: p.x + ax * 30, y: p.y + ay * 30, t: 0 }); fxNum(o.x, o.y - 70, '⛏️ 깡!', '#e6e6e6'); if (!DR.tip) { DR.tip = 1; UI.toast('🪨 돌조각이 튀었어요! 다가가면 주워져요'); } return true;
}

/* ---------- 짓기 · 고치기 · 허물기 ---------- */
function bldCost(p, k) { const P = BPART[k], m = Math.max(0.4, 1 - 0.12 * skLv(p, 'thrift')); return { w: Math.max(P.wood ? 1 : 0, Math.round(P.wood * m)), s: P.stone ? Math.max(1, Math.round(P.stone * m)) : 0 }; }
function bldHpNew(p, k) { return Math.round(BPART[k].hp * (1 + 0.2 * skLv(p, 'sturdy'))); }
function bldMax(q) { return q.mx || BPART[q.k].hp; }
function bldCheck(p, b, k, tx, ty) {
  if (tx < 1 || ty < 1 || tx >= GW - 1 || ty >= GH - 1) return '여기엔 지을 수 없어요';
  const id = ty * GW + tx, t = terr[id]; if (t !== T.GRASS && t !== T.SAND && t !== T.ROAD) return '물가·산·다리 위에는 지을 수 없어요';
  if (blk[id] || bldPartAt(b, tx, ty)) return '이미 무언가 있어요';
  const cx = (tx + 0.5) * TS, cy = (ty + 0.5) * TS; if (Math.hypot(cx - p.x, cy - p.y) > 210) return '너무 멀어요. 더 가까이 가서 눌러요';
  if (Math.abs(cx - p.x) < 22 && Math.abs(cy - p.y) < 26) return '내가 서 있는 자리예요. 한 칸 비켜서 지어요';
  if (nearNode({ x: cx, y: cy }, 150) !== null) return '이미 있는 마을 안에는 지을 수 없어요';
  const P = BPART[k]; if (P.one && b.parts.some(function (q) { return q.k === k; })) return '본영 깃발은 하나만 세울 수 있어요';
  if (k !== 'banner' && !b.parts.some(function (q) { return q.k === 'banner'; })) return '먼저 🚩 본영 깃발부터 세워요';
  if (b.parts.length >= 140) return '더 지을 수 없어요 (최대 140칸)';
  const CO = bldCost(p, k); if (bldWood(p) < CO.w || bldStone(p) < CO.s) return '재료가 모자라요 (🪵' + CO.w + (CO.s ? ' 🪨' + CO.s : '') + ')';
  return '';
}
function bldTap(cx, cy) {
  const p = human(), b = bld(p), wx = cam.x + (cx - vw / 2) / cam.z, wy = cam.y + (cy - vh / 2) / cam.z, tx = Math.floor(wx / TS), ty = Math.floor(wy / TS);
  BLD.hover = { tx: tx, ty: ty }; const part = bldPartAt(b, tx, ty);
  if (BLD.tool === 'remove') {
    if (!part) { bldMsg('허물 건물을 눌러요'); return; } const P = BPART[part.k], rf = part.hp > 0;
    if (part.k === 'banner' && b.parts.length > 1) { bldMsg('다른 건물을 먼저 허물어야 깃발을 거둘 수 있어요'); return; }
    b.parts.splice(b.parts.indexOf(part), 1); blk[ty * GW + tx] = 0; if (rf) { bldGive(p, Math.floor(P.wood / 2), Math.floor(P.stone / 2)); bldMsg('🔨 허물었어요 (재료 절반 돌려받음)'); } else bldMsg('무너진 터를 치웠어요'); CB.fx.push({ k: 'dust', x: (tx + 0.5) * TS, y: (ty + 0.7) * TS, t: 0 }); return;
  }
  if (BLD.tool === 'rotate') {
    if (!part) { bldMsg('돌릴 건물을 눌러요 (울타리·성벽·대문·집)'); return; } if (part.k === 'banner' || part.k === 'tower') { bldMsg('이 건물은 돌릴 필요가 없어요'); return; }
    part.r = ((part.r | 0) + 1) % 4; GSM.saveNow(); CB.fx.push({ k: 'dust', x: (tx + 0.5) * TS, y: (ty + 0.7) * TS, t: 0 }); return;
  }
  if (BLD.tool === 'fix') {
    if (!part) { bldMsg('고칠 건물을 눌러요'); return; } const P = BPART[part.k]; if (part.hp >= bldMax(part)) { bldMsg('멀쩡해요'); return; }
    const fm = Math.max(0.1, 1 - 0.3 * skLv(p, 'fixer')), w = Math.ceil(P.wood / 2 * fm), s = Math.ceil(P.stone / 2 * fm); if (bldWood(p) < w || bldStone(p) < s) { bldMsg('수리 재료가 모자라요 (🪵' + w + (s ? ' 🪨' + s : '') + ')'); return; }
    bldPay(p, w, s); xpGive(p, XPV.fix); part.hp = bldMax(part); bldBlk(part); fxNum((tx + 0.5) * TS, ty * TS, '🔨 수리!', '#9be37a'); return;
  }
  const k = BLD.sel, why = bldCheck(p, b, k, tx, ty); if (why) { bldMsg('🚫 ' + why); return; }
  const P = BPART[k], CO = bldCost(p, k); bldPay(p, CO.w, CO.s); b.xpd = b.xpd || {}; if (!b.xpd[ty * GW + tx]) { b.xpd[ty * GW + tx] = 1; xpGive(p, XPV.build * P.val); } /* 같은 칸은 한 번만(짓고 허물기 반복 방지) */ const q = { k: k, tx: tx, ty: ty, hp: bldHpNew(p, k), mx: bldHpNew(p, k), r: BLD.rot | 0 }; b.parts.push(q); bldBlk(q);
  CB.fx.push({ k: 'dust', x: (tx + 0.5) * TS, y: (ty + 0.8) * TS, t: 0 }); fxNum((tx + 0.5) * TS, ty * TS - 8, P.ic + ' 완성!', '#ffe9a0');
  if (k === 'banner') bldMsg('🚩 내 마을의 시작이에요! 이제 목책·성벽·망루·집을 지어 키워 봐요. 일정 시간이 지나면 적이 쳐들어와요.');
  bldRefresh();
}

/* ---------- 침입 이벤트 ---------- */
function bldFoes() { return CB.foes.filter(function (f) { return f.siege && !f.dead; }); }
function bldSpawn(p, b, lvl) {
  const bn = b.parts.filter(function (q) { return q.k === 'banner'; })[0]; if (!bn) return 0; const cx = (bn.tx + 0.5) * TS, cy = (bn.ty + 0.5) * TS, I = BINV[S.era] || BINV[2];
  let sx = 0, sy = 0, ok = false; const a0 = Math.random() * 6.283;
  for (let r = 640; r >= 300 && !ok; r -= 60) for (let i = 0; i < 24 && !ok; i++) { const a = a0 + i * 0.26; sx = cx + Math.cos(a) * r; sy = cy + Math.sin(a) * r; if (isLand(sx, sy) && walkable(sx, sy) && nearNode({ x: sx, y: sy }, 200) === null) ok = true; }
  if (!ok) return 0;
  const lay = []; for (let i = 0; i < 2 + lvl; i++) lay.push('melee'); for (let i = 0; i < 1 + (lvl >> 1); i++) lay.push('archer'); if (lvl % 3 === 0) lay.push('brute'); lay.length = Math.min(lay.length, 13);
  BLD.camp.fac = I.fk; let n = 0;
  lay.forEach(function (tp) {
    for (let a = 0; a < 25; a++) { const x = sx + (Math.random() - 0.5) * 120, y = sy + (Math.random() - 0.5) * 120; if (!walkable(x, y) || !isLand(x, y)) continue; const T0 = FTYPE[tp], hp = T0.hp + (lvl >= 4 ? 1 : 0);
      const f = { id: ++BLD.fid, type: tp, fk: I.fk, x: x, y: y, hx: cx, hy: cy, hp: hp, hpMax: hp, st: 'chase', t: 0, wob: 0, flash: 0, camp: BLD.camp, face: 1, dead: 0, cd: 1.5 + Math.random(), idleT: 1, aim: { x: 0, y: 1 }, stag: 0, bang: 0, vx: 0, vy: 0, siege: true }; CB.foes.push(f); n++; break; }
  });
  return n;
}
function bldFoeTick(f, dt, p) {   /* 침입군: 내가 가까이 있으면 나와 싸우고(기존 AI), 아니면 가장 가까운 건물을 부숴요. true면 여기서 처리 끝 */
  if (!f.siege || f.dead || f.stag > 0) return false; const b = bld(p);
  if (!p.boat && nearNode(p, 250) === null && Math.hypot(p.x - f.x, p.y - f.y) < 210) return false;
  if (!f.tp || f.tp.hp <= 0 || (f.tpT = (f.tpT || 0) - dt) <= 0) { f.tpT = 0.7; let bd = 1e9, bp = null; b.parts.forEach(function (q) { if (q.hp <= 0) return; const d = Math.hypot((q.tx + 0.5) * TS - f.x, (q.ty + 0.5) * TS - f.y); if (d < bd) { bd = d; bp = q; } }); f.tp = bp; }
  if (!f.tp) return true;
  const T0 = FTYPE[f.type], q = f.tp, qx = (q.tx + 0.5) * TS, qy = (q.ty + 0.5) * TS, dx = qx - f.x, dy = qy - f.y, d = Math.hypot(dx, dy) || 1, reach = f.type === 'archer' ? 190 : 38;
  if (f.st === 'wind' || f.st === 'rec') f.st = 'chase';
  if (d > reach) {
    f.sT = (f.sT || 0) + dt; if (f.sT > 1.2) { /* 끼임 감지: 1.2초 동안 6px도 못 움직였으면 길찾기, 길이 없으면 목표 근처로 순간 이동 */
      if (Math.hypot(f.x - (f.sx || 0), f.y - (f.sy || 0)) < 6) { f.way = findPath(f.x, f.y, qx, qy); if (!f.way || !f.way.length) { for (let a = 0; a < 40; a++) { const ang = Math.random() * 6.283, rr = 110 + Math.random() * 90, tx2 = qx + Math.cos(ang) * rr, ty2 = qy + Math.sin(ang) * rr; if (walkable(tx2, ty2) && isLand(tx2, ty2)) { f.x = tx2; f.y = ty2; break; } } } }
      f.sx = f.x; f.sy = f.y; f.sT = 0;
    }
    let gx = qx, gy = qy, gd = d; if (f.way && f.way.length) { const w = f.way[0]; gx = w.x; gy = w.y; gd = Math.hypot(gx - f.x, gy - f.y) || 1; if (gd < 14) { f.way.shift(); gd = 1; } } if (d < 60) f.way = null;
    const ddx = gx - f.x, ddy = gy - f.y; const nx = f.x + ddx / gd * T0.sp * dt, ny = f.y + ddy / gd * T0.sp * dt; if (walkable(nx, f.y) && isLand(nx, f.y)) f.x = nx; if (walkable(f.x, ny) && isLand(f.x, ny)) f.y = ny; if (Math.abs(dx) > 1) f.face = dx > 0 ? 1 : -1; }
  else if (f.cd <= 0) {
    f.cd = f.type === 'archer' ? 1.8 : 1.2; const dm = T0.dmg + (f.dm || 0); q.hp = Math.max(0, q.hp - dm); q.flash = 0.25; fxNum(qx, q.ty * TS - 4, '-' + dm, '#ff8a6a'); CB.shake = Math.max(CB.shake, 2);
    if (f.type === 'archer') BLD.fx.push({ x1: f.x, y1: f.y - 18, x2: qx, y2: qy - 10, t: 0, c: '#d9c08a' }); else CB.fx.push({ k: 'dust', x: qx, y: qy, t: 0 });
    if (q.hp <= 0) { bldBlk(q); fxNum(qx, q.ty * TS - 20, '💥 무너졌다!', '#ffb04a'); CB.fx.push({ k: 'boom', x: qx, y: qy, t: 0 }); }
  }
  return true;
}
function bldEvent(dt, p, b) {
  const ev = BLD.ev, I = BINV[S.era] || BINV[2], bn = b.parts.filter(function (q) { return q.k === 'banner'; })[0];
  if (ev.st === 'idle') {
    if (!bn || b.parts.length < 5) return; ev.cd -= dt; if (ev.cd > 0 || M.open) return;
    ev.st = 'warn'; ev.t = 45; UI.toast('📯 ' + I.who + '이(가) 몰려와요! 45초 안에 성벽·망루를 점검해요'); return;
  }
  if (ev.st === 'warn') { ev.t -= dt; if (ev.t > 0 || M.open) return; if (!bn) { ev.st = 'idle'; ev.cd = 120; return; } const lvl = Math.min(6, 1 + b.n + (bldScore(b) / 16 | 0)); ev.lvl = lvl; const n = bldSpawn(p, b, lvl); if (!n) { ev.cd = 40; ev.st = 'idle'; return; } ev.st = 'war'; ev.t = 0; UI.toast('⚔️ ' + I.who + ' ' + n + '명이 쳐들어왔어요!'); return; }
  if (ev.st === 'war') {
    ev.t += dt; if (ev.t > 150) { CB.foes.forEach(function (f) { if (f.siege && !f.dead) { fxNum(f.x, f.y - 30, '후퇴!', '#ddd'); } }); CB.foes = CB.foes.filter(function (f) { return !f.siege; }); } /* 안전장치: 150초가 지나면 남은 적은 물러나요 */ const alive = bldFoes(); let own = b.parts.some(function (q) { return q.k === 'banner' && q.hp > 0; });
    if (!own) { CB.foes = CB.foes.filter(function (f) { return !f.siege; }); b.lost++; ev.st = 'idle'; ev.cd = 150; showModal(card('🔥 본영이 무너졌어요', I.title, '<div class="say">적이 물러갔지만 건물이 무너졌어요. 괜찮아요, 역사 속에서도 사람들은 다시 일어섰어요! 🔨 수리 도구로 무너진 터를 고칠 수 있어요.</div><div class="row"><button class="btn pri" data-act="close">다시 일어서기</button></div>')); return; }
    if (!alive.length) { b.n++; ev.st = 'idle'; ev.cd = 160; const coin = Math.round(30 * ev.lvl * (1 + 0.3 * skLv(p, 'spoils'))), wd = 2 + ev.lvl; p.coin += coin; xpGive(p, XPV.defend * ev.lvl); { const gg = gearGrant(p); if (gg && p === human()) UI.toast('🎁 새 장비: ' + gg.ic + ' ' + gg.n + ' (Lv ' + gg.lv + ' 부터 · 왼쪽 위 레벨 → 장비)'); } bldGive(p, wd, ev.lvl >> 1); UI.emit('hud'); GSM.saveNow();
      showModal(card('🏆 침입을 막아냈어요!', I.title, '<div class="say">' + I.text + '</div><div class="note">게임 속 이야기는 실제 역사를 쉽게 풀어 쓴 거예요.</div><div class="rw">엽전 +' + coin + ' · 목재 +' + wd + (ev.lvl >> 1 ? ' · 돌 +' + (ev.lvl >> 1) : '') + '</div><div class="row"><button class="btn pri" data-act="close">확인</button></div>')); }
  }
}
function bldUpdate(dt) {
  if (S.view === 'teacher') return; const p = human(), b = bld(p);
  const sig = p.id + ':' + b.parts.length + ':' + b.parts.filter(function (q) { return q.hp > 0; }).length; if (sig !== BLD.sig) { BLD.sig = sig; b.parts.forEach(bldBlk); }
  b.parts.forEach(function (q) { if (q.flash > 0) q.flash -= dt; });
  BLD.fx = BLD.fx.filter(function (f) { f.t += dt; return f.t < 0.18; });
  BLD.shotT -= dt; if (BLD.shotT <= 0) {   /* 망루가 가까운 침입군을 쏴요 */
    BLD.shotT = 1.4; const foes = bldFoes();
    if (foes.length) b.parts.forEach(function (q) { if (q.k !== 'tower' || q.hp <= 0) return; const qx = (q.tx + 0.5) * TS, qy = (q.ty + 0.5) * TS; let bf = null, bd = 270 + skLv(p, 'tower') * 40; foes.forEach(function (f) { const d = Math.hypot(f.x - qx, f.y - qy); if (d < bd) { bd = d; bf = f; } });
      if (bf) { bf.hp -= 1; bf.flash = 0.18; bf.wob = 0.25; BLD.fx.push({ x1: qx, y1: qy - 34, x2: bf.x, y2: bf.y - 18, t: 0, c: '#fff3c0' }); fxNum(bf.x, bf.y - 40, '🗼1', '#fff3c0'); if (bf.hp <= 0 && !bf.dead) cbFoeDown(p, bf); } });
  }
  bldEvent(dt, p, b);
}

/* ---------- 그리기 ---------- */
const BLINK = { fence: 1, wall: 1, gate: 1, tower: 1, banner: 1 };
function bldNb(b, tx, ty) {      /* 이어질 이웃 {n,e,s,w} (멀쩡한 울타리·성벽·대문·망루·깃발) */
  const g = function (dx, dy) { const o = bldPartAt(b, tx + dx, ty + dy); return !!(o && o.hp > 0 && BLINK[o.k]); };
  return { n: g(0, -1), e: g(1, 0), s: g(0, 1), w: g(-1, 0) };
}
function bldDrawPart(q, t, ghost) {
  const P = BPART[q.k], x = q.tx * TS, y = (q.ty + 1) * TS, R = function (c, a, b2, w, h) { ctx.fillStyle = c; ctx.fillRect(x + a, y + b2, w, h); }, hurt = q.hp < bldMax(q) * 0.5;
  const K = '#14181b', RO = function (c, a, b2, w, h) { R(K, a - 2, b2 - 2, w + 4, h + 4); R(c, a, b2, w, h); }, r = (q.r | 0);
  if (q.hp <= 0) { R('rgba(30,30,20,.22)', 2, -6, 28, 6); RO('#a39a8c', 4, -8, 8, 6); RO('#6e655a', 14, -6, 9, 5); RO('#cfc9bc', 22, -9, 6, 6); RO('#96533f', 8, -3, 14, 3); return; }
  ctx.fillStyle = 'rgba(20,30,15,.30)'; ctx.beginPath(); ctx.ellipse(x + 16, y - 2, 15, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(20,30,15,.18)'; ctx.beginPath(); ctx.ellipse(x + 16, y - 2, 11, 3, 0, 0, 7); ctx.fill();
  if (q.flash > 0) ctx.globalAlpha = 0.6; if (ghost) ctx.globalAlpha = 0.6;
  const nb = (q.k === 'fence' || q.k === 'wall' || q.k === 'gate') ? bldNb(bld(human()), q.tx, q.ty) : null;
  let hasH = false, hasV = false; if (nb) { hasH = nb.e || nb.w; hasV = nb.n || nb.s; if (!hasH && !hasV) { hasH = (r & 1) === 0; hasV = !hasH; } }
  const LI = hurt ? '#e0955f' : '#ffad5d', MI = hurt ? '#b5562f' : '#e66a3a', DK = '#96533f';
  if (q.k === 'fence') {
    if (hasH) { const x0 = nb.w ? 0 : (hasV ? 12 : 4), x1 = nb.e ? 32 : (hasV ? 20 : 28); RO(MI, x0, -15, x1 - x0, 3); RO(MI, x0, -8, x1 - x0, 3); R(LI, x0, -15, x1 - x0, 1); R(LI, x0, -8, x1 - x0, 1); }
    if (hasV) { const y0 = nb.n ? -46 : (hasH ? -26 : -32), y1 = nb.s ? -2 : -12; RO(MI, 13, y0, 3, y1 - y0 - 2); RO(MI, 18, y0 + 4, 3, y1 - y0 - 6); R(LI, 13, y0, 1, y1 - y0 - 2); }
    RO(DK, 12, -22, 8, 22); R(LI, 12, -22, 8, 4); R(MI, 12, -18, 3, 18);
    if (hurt) R('#14181b', 14, -12, 4, 8);
  } else if (q.k === 'wall') {
    const S1 = '#cfc9bc', S2 = '#a39a8c', S3 = '#6e655a';
    if (hasH) { const x0 = nb.w ? 0 : (hasV ? 8 : 2), x1 = nb.e ? 32 : (hasV ? 24 : 30); RO(S2, x0, -22, x1 - x0, 22); R(S1, x0, -22, x1 - x0, 4); R(S3, x0, -8, x1 - x0, 2); R(S3, x0, -15, x1 - x0, 2); for (let bx = x0 + 6; bx < x1 - 2; bx += 10) { R(S3, bx, -22 + 4, 2, 9); R(S3, bx + 5, -8, 2, 6); } }
    if (hasV) { const y0 = nb.n ? -44 : (hasH ? -30 : -36), y1 = nb.s ? -2 : -4; RO(S2, 10, y0, 12, y1 - y0); R(S1, 10, y0, 12, 4); R(S3, 10, y0 + 8, 12, 2); }
    RO(S2, 8, -30, 16, 30); R(S1, 8, -30, 16, 5); R(S3, 8, -14, 16, 2); R(S3, 15, -24, 2, 10);
    if (hurt) { R('#3a352e', 12, -22, 3, 14); R('#3a352e', 18, -14, 5, 3); }
  } else if (q.k === 'gate') {
    const front = hasH || (!hasV && (r & 1) === 0);
    if (front) {
      if (nb.w) { RO(MI, 0, -15, 6, 3); RO(MI, 0, -8, 6, 3); } if (nb.e) { RO(MI, 26, -15, 6, 3); RO(MI, 26, -8, 6, 3); }
      RO(DK, 3, -34, 6, 34); RO(DK, 23, -34, 6, 34); R(LI, 3, -34, 2, 34); R(LI, 23, -34, 2, 34); RO('#c0392b', -2, -44, 36, 8); R('#ff8a7a', -2, -44, 36, 2); RO(DK, 4, -38, 24, 3);
      R('rgba(20,15,10,.55)', 9, -30, 14, 30);
    } else {
      if (nb.n) RO(MI, 14, -46, 4, 14); if (nb.s) RO(MI, 14, -8, 4, 10);
      RO(DK, 11, -34, 10, 34); R(LI, 11, -34, 3, 34); RO('#c0392b', 7, -44, 18, 8); R('#ff8a7a', 7, -44, 18, 2); R('rgba(20,15,10,.55)', 15, -28, 2, 28);
    }
    if (hurt) R('#14181b', 14, -20, 4, 10);
  } else if (q.k === 'tower') { RO('#a39a8c', 4, -16, 24, 16); R('#6e655a', 4, -8, 24, 2); RO(MI, 12, -44, 8, 28); RO(LI, 4, -50, 24, 7); RO(DK, 6, -56, 3, 7); RO(DK, 23, -56, 3, 7); RO('#c0392b', 8, -62, 16, 6); RO('#8a1a14', 12, -66, 8, 4); if (hurt) R('#3a2a1a', 8, -30, 5, 10); }
  else if (q.k === 'house') {
    RO('#f1e3bd', 3, -18, 26, 18); R('#cdb98a', 3, -4, 26, 4); RO(MI, 2, -26, 28, 9); RO('#e6b45a', 5, -33, 22, 8); RO('#c98a3a', 9, -38, 14, 6);
    if (r === 0) RO('#5c3b2a', 13, -13, 7, 13);                                   /* 앞: 문 */
    else if (r === 1) { RO('#8fb7d9', 7, -14, 6, 6); RO('#8fb7d9', 19, -14, 6, 6); }  /* 뒤: 문 없이 창 */
    else if (r === 2) { RO('#5c3b2a', 4, -13, 6, 13); RO('#8fb7d9', 17, -14, 7, 6); }  /* 왼쪽 문 */
    else { RO('#5c3b2a', 22, -13, 6, 13); RO('#8fb7d9', 8, -14, 7, 6); }              /* 오른쪽 문 */
    if (hurt) { R('#3a2a1a', 20, -24, 5, 10); }
  }
  else if (q.k === 'banner') { RO('#96533f', 14, -50, 4, 50); RO('#c0392b', 18, -50, 20, 14); R('#ffd24a', 22, -46, 8, 6); RO('#a39a8c', 10, -4, 12, 4); }
  ctx.globalAlpha = 1;
  if (!ghost && q.hp < bldMax(q)) { const w = 26 * q.hp / bldMax(q); R('rgba(0,0,0,.55)', 3, -(q.k === 'tower' ? 70 : q.k === 'banner' ? 58 : 46), 26, 5); R(q.hp / bldMax(q) > 0.5 ? '#5ec96a' : '#e5584a', 4, -(q.k === 'tower' ? 69 : q.k === 'banner' ? 57 : 45), w - 2, 3); }
}
function bldItems(items, x0, y0, x1, y1) {
  if (S.view === 'teacher') return; const b = bld(human());
  b.parts.forEach(function (q) { const x = q.tx * TS, y = q.ty * TS; if (x < x0 - 60 || x > x1 + 40 || y < y0 - 40 || y > y1 + 100) return; items.push({ k: 'x', y: (q.ty + 1) * TS - 1, draw: function (t) { bldDrawPart(q, t); } }); });
  BLD.fx.forEach(function (f) { items.push({ k: 'x', y: Math.max(f.y1, f.y2) + 30, draw: function () { ctx.strokeStyle = f.c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x1, f.y1); ctx.lineTo(f.x2, f.y2); ctx.stroke(); } }); });
  if (BLD.mode && BLD.hover) { const h = BLD.hover; items.push({ k: 'x', y: 1e9, draw: function () { const p = human(), b2 = bld(p); let ok; if (BLD.tool === 'build') ok = !bldCheck(p, b2, BLD.sel, h.tx, h.ty); else ok = !!bldPartAt(b2, h.tx, h.ty); ctx.fillStyle = ok ? 'rgba(90,220,110,.38)' : 'rgba(230,70,60,.38)'; ctx.fillRect(h.tx * TS, h.ty * TS, TS, TS); ctx.strokeStyle = ok ? '#7dff8c' : '#ff7a6a'; ctx.lineWidth = 2; ctx.strokeRect(h.tx * TS + 1, h.ty * TS + 1, TS - 2, TS - 2); if (BLD.tool === 'build') bldDrawPart({ k: BLD.sel, tx: h.tx, ty: h.ty, hp: 99, mx: 99, r: BLD.rot | 0 }, 0, true); } }); }
}
function bldScreen() {
  if (S.view === 'teacher' || M.open) return; const ev = BLD.ev, I = BINV[S.era] || BINV[2], p = human(), b = bld(p); let line = '', col = '';
  if (ev.st === 'warn') { line = '📯 ' + I.who + '이(가) 몰려와요! 준비 ' + Math.ceil(ev.t) + '초'; col = 'rgba(180,90,20,.94)'; }
  else if (ev.st === 'war') { const bn = b.parts.filter(function (q) { return q.k === 'banner'; })[0]; line = '⚔️ 침입! 남은 적 ' + bldFoes().length + (bn ? ' · 🚩 ' + Math.max(0, Math.ceil(bn.hp)) + '/' + BPART.banner.hp : ''); col = 'rgba(170,40,30,.94)'; }
  else if (BLD.mode) { line = '🏗️ 건축 모드 — 땅을 눌러 지어요 · ' + BLEVEL[bldLevel(b)][1]; col = 'rgba(40,90,60,.92)'; }
  if (!line) return; ctx.font = 'bold 15px "Malgun Gothic",sans-serif'; const w = ctx.measureText(line).width + 28, X = vw / 2 - w / 2, Y = 62;
  ctx.fillStyle = col; roundRect(ctx, X, Y, w, 30, 14); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(line, vw / 2, Y + 15);
}

/* ---------- 건축 막대 (화면 아래 가운데) ---------- */
(function () {
  const st = document.createElement('style');
  st.textContent = '#bldbar{position:fixed;bottom:92px;left:calc(var(--joy,120px) + 26px);right:calc(var(--badgeW,90px) + 18px);z-index:62;display:flex;justify-content:center;flex-wrap:wrap;gap:5px;pointer-events:none}#bldbar[hidden]{display:none}#bldbar>*{pointer-events:auto}' +
    '.bb{min-width:54px;height:54px;border-radius:12px;border:3px solid #5a3c1a;background:rgba(255,244,214,.95);color:#3b2a14;font-size:11px;font-weight:700;line-height:1.1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 4px;touch-action:manipulation}.bb span{font-size:20px}.bb.on{background:#ffd24a;border-color:#a3600a;box-shadow:0 0 0 2px #fff inset}.bb.no{opacity:.5}.bb.res{background:rgba(30,40,30,.88);color:#fff;border-color:#2a3a2a;font-size:12px;min-width:60px}' +
    '@media (max-height:480px){#bldbar{bottom:84px}.bb{min-width:46px;height:46px;font-size:10px}.bb span{font-size:17px}}';
  document.head.appendChild(st);
  const bar = document.createElement('div'); bar.id = 'bldbar'; bar.hidden = true; document.body.appendChild(bar); BLD.bar = bar;
  bar.addEventListener('click', function (e) { const bt = e.target.closest('button'); if (!bt) return; const a = bt.dataset.b; if (a === 'close') { bldMode(false); return; } if (BPART[a]) { BLD.tool = 'build'; BLD.sel = a; } else if (a === 'rot') { BLD.rot = ((BLD.rot | 0) + 1) % 4; if (BLD.tool !== 'build') BLD.tool = 'rotate'; } else if (a === 'turn') BLD.tool = 'rotate'; else if (a === 'fix' || a === 'remove') BLD.tool = a; bldRefresh(); });
  const cv2 = document.getElementById('cv'); cv2.addEventListener('pointermove', function (e) { if (!BLD.mode) return; BLD.hover = { tx: Math.floor((cam.x + (e.clientX - vw / 2) / cam.z) / TS), ty: Math.floor((cam.y + (e.clientY - vh / 2) / cam.z) / TS) }; });
})();
function bldRefresh() { try { const bt = document.getElementById('bottom'), r = bt ? bt.getBoundingClientRect() : null, bb = (r && r.height > 0 && getComputedStyle(bt).display !== 'none') ? Math.ceil(innerHeight - r.top + 6) : 0; BLD.bar.style.bottom = '92px'; BLD.bar.style.visibility = bb ? 'hidden' : 'visible'; } catch (e) { } /* 아래 메뉴줄이 보이면 그 위로 */
  const p = human(), b = bld(p), w = bldWood(p), s = bldStone(p);
  BLD.bar.innerHTML = '<div class="bb res"><span>🎒</span>🪵' + w + ' 🪨' + s + '</div>' + BORDER.map(function (k) { const P = BPART[k], CO = bldCost(p, k), ok = w >= CO.w && s >= CO.s; return '<button class="bb' + (BLD.tool === 'build' && BLD.sel === k ? ' on' : '') + (ok ? '' : ' no') + '" data-b="' + k + '" title="' + P.tip + '"><span>' + P.ic + '</span>' + P.n + '<small>🪵' + P.wood + (P.stone ? ' 🪨' + P.stone : '') + '</small></button>'; }).join('') +
    '<button class="bb" data-b="rot" title="새로 지을 건물의 방향을 돌려요"><span>' + ['↔', '↕', '↔', '↕'][BLD.rot | 0] + '</span>방향 ' + ((BLD.rot | 0) + 1) + '</button><button class="bb' + (BLD.tool === 'rotate' ? ' on' : '') + '" data-b="turn" title="이미 지은 건물을 눌러 돌려요"><span>🔄</span>돌리기</button><button class="bb' + (BLD.tool === 'fix' ? ' on' : '') + '" data-b="fix"><span>🔨</span>수리</button><button class="bb' + (BLD.tool === 'remove' ? ' on' : '') + '" data-b="remove"><span>🗑️</span>허물기</button><button class="bb" data-b="close"><span>✖</span>닫기</button>';
}
function bldMode(on) {
  if (S.view === 'teacher') return; if (on && nearNode(human(), 250) !== null) { UI.toast('🏗️ 마을 밖으로 나가서 지어요 (마을 안에서는 건축할 수 없어요)'); return; } BLD.mode = on; BLD.bar.hidden = !on; if (on) { bldRefresh(); if (!BLD.tip) { BLD.tip = 1; const p = human(); UI.toast('🏗️ 나무는 두 번 베면 목재, 산 가까이서 공격하면 돌! 모은 재료로 먼저 🚩 본영 깃발을 세워요.'); } } else BLD.hover = null;
}
(function () { const b = document.getElementById('bBuild'); if (b) b.addEventListener('click', function () { bldMode(!BLD.mode); }); })();
setInterval(function () { if (BLD.mode && !M.open) bldRefresh(); }, 700);
window.__BLD = { BLD: BLD, bld: bld, force: function () { BLD.ev.cd = 0; BLD.ev.t = 0; }, mode: bldMode, tap: bldTap, gather: bldGather, cam: cam, GW: GW, GH: GH, terr: terr, blk: blk, vwh: function () { return [vw, vh]; } };
