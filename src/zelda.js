/* ===================== 젤다 느낌 패치: 전투 손맛 + 열린 세계 안내 =====================
   전투: 저스트 회피(슬로모션+돌진) · 히트스톱 · 화약통 · 활 · 풀 베기(사과) · 스태미나 바퀴
   열린 세계: 봉수대(안개 확 밝히기·지도 표시) · 야영지 연기 · 유적/봉수대 빛기둥
   저장되는 것은 p.beacons(불 붙인 봉수대 id)뿐이고, 나머지는 전부 일시 상태예요. */
const ZB = { list: null, flash: 0, tipT: 0 };
const BEACON_R = 45;   // 타일 반지름

/* ---------- 봉수대 놓기(지역마다 2곳, 마을에서 멀리) ---------- */
function zeldaBeacons() {
  if (ZB.list) return ZB.list; const rng = mkRng(7777), list = []; ZB.list = list;
  ['kr', 'cn', 'jp'].forEach(function (reg) {
    const towns = NODES.filter(function (n) { return n.reg === reg && n.t === 'town'; }); if (!towns.length) return;
    for (let k = 0, tries = 0; k < 2 && tries < 4000; tries++) {
      const n = towns[(rng() * towns.length) | 0], ang = rng() * 6.283, d = (tries < 2500 ? 900 : 600) + rng() * 1100, x = Math.round(n.x + Math.cos(ang) * d), y = Math.round(n.y + Math.sin(ang) * d);
      if (!walkable(x, y) || !walkable(x - 22, y) || !walkable(x + 22, y) || !walkable(x, y - 24) || terrAt(x, y) !== T.GRASS) continue;
      let bad = false; NODES.forEach(function (m) { if (Math.hypot(m.x - x, m.y - y) < (tries < 2500 ? 900 : 600)) bad = true; }); list.forEach(function (b) { if (Math.hypot(b.x - x, b.y - y) < 1800) bad = true; });
      WOBJ.forEach(function (o) { if (o.k === 'ruin' && Math.hypot(o.x - x, o.y - y) < 200) bad = true; }); if (bad) continue;
      list.push({ id: 'bk' + list.length, x: x, y: y, reg: reg }); k++;
    }
  });
  return list;
}
function zeldaBeaconNear(x, y, r) { return zeldaBeacons().some(function (b) { return Math.hypot(b.x - x, b.y - y) < r; }); }
function beaconPOI(p) {
  let best = null, bd = 1e9; zeldaBeacons().forEach(function (b) { if (p.beacons.indexOf(b.id) >= 0) return; const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < 80 && d < bd) { bd = d; best = { k: 'beacon', o: b, label: '🔥 봉수대에 불 피우기', key: 'beacon' + b.id }; } });
  return best;
}
function beaconLight(b) {
  const p = human(), r = GSM.dispatch('BEACON', { slot: p.id, id: b.id }); if (!r) { UI.toast('이미 불이 켜져 있어요.'); return; }
  ZB.flash = 0.5; CB.shake = 6; for (let i = 0; i < 14; i++) fxSpark(b.x, b.y - 50, i % 2 ? '#ffd24a' : '#ff8a3a'); CB.fx.push({ k: 'ring', x: b.x, y: b.y, t: 0 });
  UI.toast('🔥 봉수대에 불을 피웠어요! 멀리까지 환하게 보여요. 근처에 야영지 ' + r.camps + '곳, 유적 ' + r.ruins + '곳이 지도에 반짝여요. 엽전 +' + r.coin + (r.title ? ' · 칭호 「' + r.title + '」' : ''));
}
function lightBeacon(p, id) {
  const b = zeldaBeacons().filter(function (q) { return q.id === id; })[0]; if (!b || p.beacons.indexOf(id) >= 0) return null;
  p.beacons.push(id); const coin = GSM.gain(p, { coin: 20 }); fogBurst(p, b.x, b.y, BEACON_R);
  const near = zeldaNear(p, b); let title = null; const T2 = [[1, '봉수대 지킴이'], [6, '봉화의 영웅']];
  T2.forEach(function (t) { if (p.beacons.length === t[0]) { title = t[1]; p.titles.push({ era: S.era, name: t[1] }); p.stats.mu += 1; p.deeds.push({ era: S.era, text: '「' + t[1] + '」이(가) 됐어요 (봉수대 ' + t[0] + '곳)' }); GSM.logAdd(p.fam + '가문이 봉수대 ' + p.beacons.length + '곳에 불을 피웠어요'); } });
  GSM.saveNow(); UI.emit('hud'); return { coin: coin, camps: near.camps.length, ruins: near.ruins.length, title: title };
}
function zeldaNear(p, b) {
  const R = BEACON_R * TS; return { camps: CB.camps.filter(function (c) { return !c.cleared && Math.hypot(c.x - b.x, c.y - b.y) < R; }), ruins: ruinList().filter(function (r) { return p.ruins.indexOf(S.era + r.id) < 0 && Math.hypot(r.x - b.x, r.y - b.y) < R; }) };
}
/* 지도 표시: 불 붙인 봉수대 근처의 야영지(빨강)·유적(하늘색)이 반짝여요. mode 1 미니맵 / 2 큰 지도 */
function zeldaMarks(g, m, w, hh, mode) {
  if (S.view === 'teacher' || !S.players.length) return; const p = human(), t = S.t, f = fogOf(p), sz = mode === 1 ? 2.2 : 4, pul = 0.6 + 0.4 * Math.sin(t * 5);
  const inb = function (q) { return q[0] > -6 && q[1] > -6 && q[0] < w + 6 && q[1] < hh + 6; };
  zeldaBeacons().forEach(function (b) {
    const lit = p.beacons.indexOf(b.id) >= 0, seen = f[Math.floor(b.y / TS / FC) * FGW + Math.floor(b.x / TS / FC)]; if (!lit && !seen) return;
    const q = m(b.x, b.y); if (!inb(q)) return; g.fillStyle = lit ? '#ff9a2a' : '#8a8a8a'; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(q[0], q[1] - sz * 1.6); g.lineTo(q[0] + sz * 1.3, q[1] + sz); g.lineTo(q[0] - sz * 1.3, q[1] + sz); g.closePath(); g.fill(); g.stroke();
    if (!lit) return; const nr = zeldaNear(p, b);
    nr.camps.forEach(function (c) { const z = m(c.x, c.y); if (!inb(z)) return; g.globalAlpha = pul; g.fillStyle = '#ff4a3a'; g.beginPath(); g.arc(z[0], z[1], sz, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); });
    nr.ruins.forEach(function (r) { const z = m(r.x, r.y); if (!inb(z)) return; g.globalAlpha = pul; g.fillStyle = '#6fe0ff'; g.beginPath(); g.moveTo(z[0], z[1] - sz * 1.4); g.lineTo(z[0] + sz, z[1]); g.lineTo(z[0], z[1] + sz * 1.4); g.lineTo(z[0] - sz, z[1]); g.closePath(); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); });
  });
}

/* ---------- 화약통 · 캠프 화덕 ---------- */
function zeldaBarrels(camp) {
  CB.barrels = CB.barrels.filter(function (b) { return b.camp !== camp; }); const n = 1 + (camp.id % 2);
  for (let k = 0; k < n; k++) for (let a = 0; a < 20; a++) {
    const ang = Math.random() * 6.283, d = 58 + Math.random() * 30, x = camp.x + Math.cos(ang) * d, y = camp.y + Math.sin(ang) * d;
    if (!walkable(x, y) || CB.barrels.some(function (q) { return Math.hypot(q.x - x, q.y - y) < 34; })) continue; CB.barrels.push({ x: x, y: y, camp: camp, fuse: -1, gone: false }); break;
  }
}
function barrelLight(b) { if (!b.gone && b.fuse < 0) b.fuse = 0.15; }
function zeldaBarrelsSwing(p, c, pd) {
  CB.barrels.forEach(function (b) {
    if (b.gone || b.fuse >= 0) return; const dx = b.x - p.x, dy = b.y - 12 - p.y, d = Math.hypot(dx, dy); if (d > pd.range + 14) return;
    const da0 = Math.abs(Math.atan2(dy, dx) - Math.atan2(c.aim.y, c.aim.x)), da = da0 > Math.PI ? 6.283 - da0 : da0; if (da > pd.half && d > 26) return; barrelLight(b);
  });
}
function zeldaFoeBarrel(f, T0) {
  CB.barrels.forEach(function (b) { if (b.gone || b.fuse >= 0) return; const dx = b.x - f.x, dy = b.y - f.y, d = Math.hypot(dx, dy); if (d > T0.rng + 14) return; if (f.type !== 'brute') { const da0 = Math.abs(Math.atan2(dy, dx) - Math.atan2(f.aim.y, f.aim.x)), da = da0 > Math.PI ? 6.283 - da0 : da0; if (da > T0.cone + 0.2) return; } barrelLight(b); });
}
function zeldaBoom(f) {
  const a = Math.min(1, f.t / 0.5), r = 20 + 110 * a; ctx.globalAlpha = Math.max(0, 1 - a); ctx.fillStyle = '#ffb02a'; ctx.beginPath(); ctx.ellipse(f.x, f.y - 10, r, r * 0.75, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.ellipse(f.x, f.y - 10, r * 0.55, r * 0.4, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
}
function barrelBoom(p, b) {
  b.gone = true; CB.fx.push({ k: 'boom', x: b.x, y: b.y, t: 0 }); CB.shake = 12; for (let i = 0; i < 10; i++) fxSpark(b.x, b.y - 10, i % 2 ? '#ffb02a' : '#fff3b0');
  CB.foes.forEach(function (f) {
    if (f.dead || f.dead < 0 || Math.hypot(f.x - b.x, f.y - b.y) > 130) return;
    if (f.type === 'dummy') { f.wob = 0.6; f.flash = 0.2; return; }
    const dx = f.x - b.x, dy = f.y - b.y, d = Math.hypot(dx, dy) || 1; f.hp -= 4; f.flash = 0.25; f.wob = 0.4; f.stag = Math.max(f.stag, 0.9); f.kvx = dx / d * 360; f.kvy = dy / d * 360; f.kt = 0.3; f.zfire = true; fxNum(f.x, f.y - 44, '4', '#ffb02a');
    if (f.hp <= 0) cbFoeDown(p, f);
  });
  CB.barrels.forEach(function (q) { if (!q.gone && q.fuse < 0 && Math.hypot(q.x - b.x, q.y - b.y) < 130) q.fuse = 0.15; });
  const c = cbOf(p), dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy); if (d < 130) { const n = d || 1; c.kvx = dx / n * 300; c.kvy = dy / n * 300; c.kt = 0.25; }   // 나에게는 밀려나기만(피해 없음)
}
/* 적 한 마리의 매 프레임: 미끄러지는 넉백 + 불 붙기 */
function zeldaFoeTick(f, dt, p) {
  if (f.kt > 0) {
    f.kt -= dt; const nx = f.x + f.kvx * dt, ny = f.y + f.kvy * dt; if (walkable(nx, f.y)) f.x = nx; else f.kvx = 0; if (walkable(f.x, ny)) f.y = ny; else f.kvy = 0;
    if (!(f.burn > 0)) CB.camps.forEach(function (cm) { if (!cm.cleared && Math.hypot(f.x - cm.x, f.y - cm.y) < 28) { f.burn = 3; f.burnT = 0; fxNum(f.x, f.y - 52, '🔥 불붙었다!', '#ff8a3a'); } });
  }
  if (f.burn > 0) {
    f.burn -= dt; f.burnT = (f.burnT || 0) + dt;
    if (f.burnT >= 1) { f.burnT -= 1; f.hp -= 1; f.flash = 0.15; fxNum(f.x, f.y - 44, '1', '#ff8a3a'); if (f.hp <= 0) { f.burn = 0; cbFoeDown(p, f); } }
  }
}

/* ---------- 활 · 사과 · 풀 베기 ---------- */
function zeldaBow(p) {
  const c = cbOf(p); if (p.boat || c.stunT > 0 || c.rollT > 0 || c.guard || c.bowCd > 0 || M.open || HM.open || S.view === 'teacher') return;
  if (c.ammo <= 0) { fxNum(p.x, p.y - 56, '화살이 없어요', '#fff'); c.bowCd = 0.4; return; }
  let ax = c.aim.x, ay = c.aim.y, best = 0.38, bf = null;   // 처음 해도 쉽게: 보는 방향 가까이의 적으로 살짝 조준을 맞춰 줘요
  CB.foes.forEach(function (f) { if (f.dead || f.dead < 0 && true) return; const dx = f.x - p.x, dy = f.y - 14 - p.y, d = Math.hypot(dx, dy); if (d > 460 || d < 30) return; const da0 = Math.abs(Math.atan2(dy, dx) - Math.atan2(ay, ax)), da = da0 > Math.PI ? 6.283 - da0 : da0; if (da < best) { best = da; bf = { x: dx / d, y: dy / d }; } });
  if (bf) { ax = bf.x; ay = bf.y; }
  c.ammo--; c.bowCd = 0.6; c.fight = 7; c.menu = 0; CB.parrows.push({ x: p.x + ax * 16, y: p.y - 16 + ay * 16, vx: ax * 520, vy: ay * 520, t: 0 });
}
function zeldaAmmo(p, n) { const c = cbOf(p); c.ammo = Math.min(20, c.ammo + n); }
function zeldaGrass(p, c) {
  if (c.appleCd > 0 || nearNode(p, 250)) return; const x = p.x + c.aim.x * 40, y = p.y + c.aim.y * 40; if (terrAt(x, y) !== T.GRASS) return;
  for (let i = 0; i < 5; i++) CB.fx.push({ k: 'sp', x: x + (Math.random() - 0.5) * 30, y: y - 6, vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 60, col: i % 2 ? '#7bd04a' : '#4a9a2a', t: 0 });
  if (Math.random() < 0.15 && CB.apples.length < 8) { c.appleCd = 1.5; CB.apples.push({ x: x, y: y, t: 0 }); fxNum(x, y - 20, '🍎', '#fff'); }
}
/* ---------- 저스트 회피 · 돌진 ---------- */
function zeldaJust(p, c, f) {
  c.jdCd = 2.4; CB.slowT = 1.8; c.rush = 1.8; CB.jdFoe = f; fxNum(p.x, p.y - 62, '저스트 회피!', '#8fe3ff'); for (let i = 0; i < 8; i++) fxSpark(p.x, p.y - 18, '#8fe3ff'); CB.shake = 3;
}
function zeldaRush(p, c) {
  if (!(c.rush > 0)) return; let tf = null, bd = 480;
  CB.foes.forEach(function (f) { if (f.type === 'dummy' || f.dead || f.dead < 0) return; const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < bd) { bd = d; tf = f; } }); if (!tf) return;
  const d = Math.hypot(tf.x - p.x, tf.y - p.y) || 1; c.aim = { x: (tf.x - p.x) / d, y: (tf.y - p.y) / d }; c.rushT = 0.14; c.rtx = tf.x; c.rty = tf.y; c.inv = Math.max(c.inv, 0.4); c.rush = 0;
  c.pend = { t: 0.15, dmg: c.pend.dmg + 2, range: 100, half: 1.8, c3: true }; c.atkT = 0.4; c.swing = 0.4; CB.fx.push({ k: 'dust', x: p.x, y: p.y, t: 0 });
}
function zeldaStaFail(p, c) { c.staFlash = 0.6; if (!(c.sfT > 0)) { c.sfT = 1.2; fxNum(p.x, p.y - 56, '숨이 차요!', '#ff8a8a'); } }

/* ---------- 매 프레임 ---------- */
function zeldaUpdate(dt0) {
  if (S.view === 'teacher') return; const dt = Math.min(dt0, 0.05), p = human(), c = cbOf(p);
  ZB.flash = Math.max(0, ZB.flash - dt);
  if (CB.frozen) return;
  const fdt = CB.slowT > 0 ? dt * 0.25 : dt;
  c.rush = Math.max(0, c.rush - dt); c.jdCd = Math.max(0, c.jdCd - dt); c.bowCd = Math.max(0, c.bowCd - dt); c.appleCd = Math.max(0, c.appleCd - dt); c.staFlash = Math.max(0, c.staFlash - dt); c.sfT = Math.max(0, (c.sfT || 0) - dt);
  const safe = nearNode(p, 250) !== null;
  // 스태미나
  if (c.guard) { c.sta -= 9 * dt; if (c.sta <= 0) { c.sta = 0; c.staLock = 2; c.guard = false; fxNum(p.x, p.y - 56, '숨이 차요!', '#ff8a8a'); } }
  else if (c.rollT <= 0 && !c.gliding && !c.sprint) c.sta = Math.min(100, c.sta + (p.moving ? 20 : 32) * dt);
  if (c.staLock > 0) c.staLock = Math.max(0, c.staLock - dt);
  // 돌진 · 밀려나기
  if (c.rushT > 0) { c.rushT -= dt; const d = Math.hypot(c.rtx - p.x, c.rty - p.y); if (d > 44) { const st = Math.min(d - 40, 3300 * dt), n = 4; for (let i = 0; i < n; i++) { const nx = p.x + (c.rtx - p.x) / d * st / n, ny = p.y + (c.rty - p.y) / d * st / n; if (walkable(nx, p.y)) p.x = nx; if (walkable(p.x, ny)) p.y = ny; } } p.moving = true; }
  if (c.kt > 0) { c.kt -= dt; const nx = p.x + c.kvx * dt, ny = p.y + c.kvy * dt; if (walkable(nx, p.y)) p.x = nx; if (walkable(p.x, ny)) p.y = ny; }
  // 화살 보충
  if (safe && c.ammo < 20) { c.ammoT += dt; if (c.ammoT >= 1.2) { c.ammoT = 0; c.ammo++; } }
  // 화약통
  CB.barrels.forEach(function (b) { if (b.gone) return; if (b.fuse >= 0) { b.fuse -= fdt; if (b.fuse <= 0) barrelBoom(p, b); } });
  CB.barrels = CB.barrels.filter(function (b) { return !b.gone; });
  // 적 화살이 통을 맞히면
  CB.arrows.forEach(function (a) { CB.barrels.forEach(function (b) { if (b.fuse < 0 && Math.hypot(a.x - b.x, a.y - (b.y - 13)) < 18) { barrelLight(b); a.t = 9; } }); });
  // 내 화살
  CB.parrows = CB.parrows.filter(function (a) {
    a.t += dt; a.x += a.vx * dt; a.y += a.vy * dt; if (a.t > 0.85 || blockedAt(a.x, a.y)) return false;
    for (let i = 0; i < CB.barrels.length; i++) { const b = CB.barrels[i]; if (!b.gone && Math.hypot(a.x - b.x, a.y - (b.y - 13)) < 18) { barrelLight(b); return false; } }
    for (let i = 0; i < CB.foes.length; i++) {
      const f = CB.foes[i]; if (f.dead || f.dead < 0) continue; if (Math.hypot(a.x - f.x, a.y - (f.y - 16)) > 20) continue;
      f.hp -= 1; f.flash = 0.18; f.wob = 0.3; fxNum(f.x, f.y - 44, '1', '#fff'); fxSpark(f.x, f.y - 20);
      if (f.type !== 'dummy') { f.kvx = a.vx / 520 * 120; f.kvy = a.vy / 520 * 120; f.kt = 0.12; f.stag = Math.max(f.stag, 0.2); if (f.st === 'idle' || f.st === 'return') { f.st = 'chase'; f.t = 0; f.bang = 0.5; } if (f.hp <= 0) cbFoeDown(p, f); }
      return false;
    }
    return true;
  });
  // 사과
  CB.apples = CB.apples.filter(function (a) { a.t += dt; if (a.t > 25) return false; const mx = pHpMax(p); if (c.hp > 0 && c.hp < mx && Math.hypot(a.x - p.x, a.y - p.y) < 26) { c.hp++; UI.emit('hud'); fxNum(p.x, p.y - 56, '🍎 +1', '#ff8a8a'); return false; } return true; });
  // 버튼 보이기: 마을 밖에서는 늘, 마을 안에서는 연습·싸움 때만. ☰ 를 누르면 가방·지도 줄이 잠깐(8초) 나와요
  if (M.open || HM.open) c.menu = 0; else c.menu = Math.max(0, c.menu - dt);
  const show = !M.open && !HM.open && !p.boat && (!safe || c.engaged) && c.menu <= 0;
  if (show !== CB.vis) { CB.vis = show; const cb = document.getElementById('cbtns'), bt = document.getElementById('bottom'); if (cb) cb.hidden = !show; if (bt) bt.classList.toggle('cb-hide', show); if (show && !safe && !(p.tz && p.tz.btn)) { p.tz = p.tz || {}; p.tz.btn = 1; UI.toast('🎮 마을 밖에서는 싸움 버튼이 늘 나와요. 🏹 활(I키) · ☰ 를 누르면 가방·지도 메뉴가 잠깐 나와요.'); } }
  const bow = document.getElementById('bBow'), bn = document.getElementById('bowN'); if (bn && bn.textContent !== '' + c.ammo) bn.textContent = c.ammo; if (bow) bow.classList.toggle('dim', c.ammo <= 0);
}
/* ---------- 그리기 ---------- */
const BKS = {};
function beaconSpr(lit) {
  if (BKS[lit]) return BKS[lit]; const c = mkc(44, 78), g = c.getContext('2d'), P = function (col, x, y, w, h) { g.fillStyle = col; g.fillRect(x, y, w, h); };
  P('#6e6a62', 8, 56, 28, 22); P('#8a857b', 10, 50, 24, 8); P('#7a766c', 12, 30, 20, 22); P('#9a958a', 14, 22, 16, 10); P('#55514a', 8, 56, 28, 3); P('#3a3832', 19, 64, 6, 14);
  for (let i = 0; i < 4; i++) P('#5a564e', 12 + (i % 2) * 8, 34 + i * 5, 6, 2);
  P('#4a3a2a', 10, 18, 24, 5); P('#2a2a2a', 12, 12, 20, 7); if (lit) { P('#ffb02a', 15, 6, 14, 8); P('#fff3b0', 19, 8, 6, 5); } else { P('#222', 15, 12, 14, 2); }
  return BKS[lit] = c;
}
function zeldaItems(items, x0, y0, x1, y1) {
  const t = S.t, p = human(), c = cbOf(p);
  zeldaBeacons().forEach(function (b) {
    const lit = p.beacons.indexOf(b.id) >= 0;
    if (b.x > x0 - 70 && b.x < x1 + 70 && b.y > y0 - 30 && b.y < y1 + 110) items.push({ k: 'x', y: b.y, draw: function () { ctx.fillStyle = 'rgba(30,30,20,.3)'; ctx.beginPath(); ctx.ellipse(b.x, b.y, 24, 7, 0, 0, 7); ctx.fill(); const im = beaconSpr(lit); ctx.drawImage(im, b.x - im.width, b.y - im.height * 2 + 4, im.width * 2, im.height * 2);
      if (lit) { const fl = 10 + Math.sin(t * 11 + b.x) * 3; ctx.fillStyle = 'rgba(255,190,70,.35)'; ctx.beginPath(); ctx.arc(b.x, b.y - 128, 30 + fl, 0, 7); ctx.fill(); ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.moveTo(b.x - 14, b.y - 118); ctx.quadraticCurveTo(b.x, b.y - 118 - fl * 3.4, b.x + 14, b.y - 118); ctx.fill(); ctx.fillStyle = '#ffe07a'; ctx.beginPath(); ctx.moveTo(b.x - 7, b.y - 118); ctx.quadraticCurveTo(b.x, b.y - 118 - fl * 2.2, b.x + 7, b.y - 118); ctx.fill(); } } });
    if (lit) zeldaSmoke(items, b.x, b.y - 130, b.y, x0, y0, x1, y1, '#c9c2b4', 0.55);
    else zeldaPillar(items, b.x, b.y, y0, y1, x0, x1, '255,190,80');
  });
  CB.camps.forEach(function (cm) { if (!cm.cleared) zeldaSmoke(items, cm.x, cm.y - 24, cm.y, x0, y0, x1, y1, '#6e6e6e', 0.4); });
  ruinList().forEach(function (r) { if (p.ruins.indexOf(S.era + r.id) < 0) zeldaPillar(items, r.x, r.y, y0, y1, x0, x1, '120,220,255'); });
  CB.barrels.forEach(function (b) { if (b.x < x0 - 30 || b.x > x1 + 30 || b.y < y0 - 40 || b.y > y1 + 40) return; items.push({ k: 'x', y: b.y, draw: function () { drawBarrel(b, t); } }); });
  CB.apples.forEach(function (a) { items.push({ k: 'x', y: a.y, draw: function () { const bob = Math.sin(t * 6 + a.x) * 2; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 7, 3, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#d6322a'; ctx.beginPath(); ctx.arc(a.x, a.y - 8 + bob, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#7bd04a'; ctx.fillRect(a.x, a.y - 17 + bob, 5, 3); } }); });
  CB.parrows.forEach(function (a) { items.push({ k: 'x', y: a.y + 16, draw: function () { ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(Math.atan2(a.vy, a.vx)); ctx.fillStyle = '#8a5a2a'; ctx.fillRect(-12, -1, 22, 3); ctx.fillStyle = '#eee'; ctx.fillRect(9, -3, 6, 7); ctx.fillStyle = '#e8e0c8'; ctx.fillRect(-14, -3, 5, 7); ctx.restore(); } }); });
  if (c.sta < 99.5 || c.staLock > 0) items.push({ k: 'x', y: p.y + 60, draw: function () {   // 초록 스태미나 바퀴
    const cx = p.x, cy = p.y - 18, r = 30, red = c.staLock > 0 || c.staFlash > 0, blink = red && ((t * 10) | 0) % 2; ctx.lineWidth = 6; ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = red ? (blink ? '#ff3a3a' : '#c02a2a') : '#5fe05a'; ctx.beginPath(); ctx.arc(cx, cy, r, -1.5708, -1.5708 + 6.283 * Math.max(0.02, c.sta / 100)); ctx.stroke(); } });
}
function drawBarrel(b, t) {
  const blink = b.fuse >= 0 && ((t * 24) | 0) % 2; ctx.fillStyle = 'rgba(30,20,10,.3)'; ctx.beginPath(); ctx.ellipse(b.x, b.y, 13, 5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = blink ? '#ffe9a0' : '#b8321e'; ctx.fillRect(b.x - 11, b.y - 26, 22, 26); ctx.fillStyle = blink ? '#fff' : '#8a2414'; ctx.fillRect(b.x - 11, b.y - 20, 22, 3); ctx.fillRect(b.x - 11, b.y - 8, 22, 3); ctx.fillStyle = '#2a1a10'; ctx.fillRect(b.x - 3, b.y - 32, 6, 6);
  ctx.fillStyle = '#ffd24a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('火', b.x, b.y - 9);
}
function zeldaSmoke(items, x, y, base, x0, y0, x1, y1, col, a0) {
  if (x < x0 - 80 || x > x1 + 80 || y > y1 + 340 || y < y0 - 20) return; const t = S.t, rgb = col === '#6e6e6e' ? '110,110,110' : '215,208,195';
  items.push({ k: 'x', y: base + 700, draw: function () { for (let i = 0; i < 9; i++) { const ph = (t * 0.32 + i / 9) % 1, yy = y - ph * 320, xx = x + Math.sin(t * 0.8 + i * 1.7) * 12 * ph + ph * 34, r = 5 + ph * 17; ctx.fillStyle = 'rgba(' + rgb + ',' + (a0 * (1 - ph) * Math.min(1, ph * 6)).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(xx, yy, r, 0, 7); ctx.fill(); } } });
}
function zeldaPillar(items, x, y, y0, y1, x0, x1, rgb) {
  if (x < x0 - 40 || x > x1 + 40 || y < y0 - 20 || y > y1 + 420) return; const t = S.t;
  items.push({ k: 'x', y: y + 700, draw: function () { const h = 420, g = ctx.createLinearGradient(0, y - h, 0, y), a = 0.3 + 0.12 * Math.sin(t * 3 + x); g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(1, 'rgba(' + rgb + ',' + a.toFixed(2) + ')'); ctx.fillStyle = g; ctx.fillRect(x - 9, y - h, 18, h); ctx.fillStyle = 'rgba(' + rgb + ',' + (a * 0.6).toFixed(2) + ')'; ctx.fillRect(x - 3, y - h, 6, h); } });
}
function zeldaScreen() {
  if (S.view === 'teacher') return; const c = human().cb;
  if (CB.slowT > 0) { const a = 0.55 * Math.min(1, CB.slowT / 0.3), g = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.28, vw / 2, vh / 2, Math.max(vw, vh) * 0.65); g.addColorStop(0, 'rgba(60,140,255,0)'); g.addColorStop(1, 'rgba(60,140,255,' + a.toFixed(2) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh); if (c && c.rush > 0) { ctx.fillStyle = '#bfe8ff'; ctx.strokeStyle = 'rgba(0,40,90,.8)'; ctx.lineWidth = 4; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.strokeText('지금 ⚔️ 공격하면 돌진!', vw / 2, vh * 0.2); ctx.fillText('지금 ⚔️ 공격하면 돌진!', vw / 2, vh * 0.2); } }
  if (ZB.flash > 0) { ctx.fillStyle = 'rgba(255,240,200,' + (ZB.flash * 0.7).toFixed(2) + ')'; ctx.fillRect(0, 0, vw, vh); }
}
/* 입력 연결 */
(function () {
  function bind(id, fn) { const b = document.getElementById(id); if (!b) return; b.addEventListener('pointerdown', function (e) { e.preventDefault(); fn(); }); b.addEventListener('contextmenu', function (e) { e.preventDefault(); }); }
  bind('bBow', function () { if (S.view !== 'teacher') zeldaBow(human()); });
  bind('bMenu', function () { if (S.view !== 'teacher') { if (window.__menu3d) openMainMenu(); else { cbOf(human()).menu = 8; CB.vis = null; } } });
})();
