/* ===================== 나무 베기 · 통나무 다리 · 무기 내구도 표시/수리 =====================
   - 공격이 나가면(c.swing 이 새로 생기면) 앞쪽 나무를 때려요. 도끼(🪓)는 한 번에 3, 칼은 1. 나무 체력 6.
   - 쓰러진 나무: 그 칸이 걸을 수 있게 열리고, 통나무가 앞쪽으로 눕고(물 위면 다리), 목재 2개. 일정 시간 뒤 다시 자라요.
   - 저장하지 않아요(새로고침하면 나무가 돌아와요) → 지도·저장 데이터가 꼬이지 않아요. */
const TREE_HP = 6, REGROW = 200, FELL = [], THP = new Map(), CH = { prev: 0, t: -1, shake: [] };
const M_LOG = new THREE.MeshToonMaterial({ color: 0x7a5230, gradientMap: TG }), M_STUMP = new THREE.MeshToonMaterial({ color: 0x9a6c3c, gradientMap: TG }), M_RING = new THREE.MeshToonMaterial({ color: 0xe0c48a, gradientMap: TG });
const LOG_G = new THREE.CylinderGeometry(0.26, 0.3, 3.6, 7), STUMP_G = new THREE.CylinderGeometry(0.24, 0.3, 0.34, 7), RING_G = new THREE.CircleGeometry(0.22, 7);

/* ---- 쓰러지는 나무 / 다시 자라는 나무 (실제 나무 모양 그대로) ---- */
const ANIM = [], M_TREE = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: TG, side: THREE.DoubleSide, emissive: 0x15130f });
function treeProp(o) {
  const k = o.v === 1 ? 'pine' : 'oak', geo = STPL[k]; if (!geo) return null;
  const x = o.x / TS, z = o.y / TS - 0.25, r = hash2(o.x, o.y, 3), sc = 0.5 + r * 0.4;
  const g = new THREE.Group(), m = new THREE.Mesh(geo, geo.userData.pmats || M_TREE); m.scale.set(sc, sc * (0.9 + r * 0.4), sc); m.rotation.y = r * 6.28; g.add(m);
  g.position.set(x, hgt(x, z) - 0.05, z); g.userData.tc = new THREE.Color(0.9 + r * 0.2, 0.92 + r * 0.16, 0.9 + r * 0.18); scene.add(g); return g;
}
function animUpdate(dt) {
  for (let i = ANIM.length - 1; i >= 0; i--) {
    const a = ANIM[i]; a.t += dt;
    if (a.k === 'fall') {
      const f = Math.min(1, a.t / 0.9), ang = (Math.PI / 2 - 0.1) * f * f + (a.t > 0.9 && a.t < 1.2 ? Math.sin((a.t - 0.9) / 0.3 * Math.PI) * 0.05 : 0);
      a.g.quaternion.setFromAxisAngle(a.ax, ang);
      if (a.t > a.life) { const f2 = Math.min(1, (a.t - a.life) / 2.5); a.g.scale.setScalar(1 - f2); a.g.position.y = a.y0 - f2 * 0.8; if (f2 >= 1) { scene.remove(a.g); ANIM.splice(i, 1); } }
    } else if (a.k === 'grow') {
      const f = Math.min(1, a.t / 4), e = 1 - Math.pow(1 - f, 3); a.g.scale.setScalar(0.08 + 0.92 * e);
      if (f >= 1) { scene.remove(a.g); ANIM.splice(i, 1); a.done(); }
    }
  }
}
function fxTxt(x, y, txt, col) { if (DY) DY.CBT.CB.fx.push({ k: 'num', x: x, y: y, txt: txt, col: col || '#fff', t: 0 }); }
function treeList() { return TREES; }
function nearestTree(R) {
  const cx = Math.floor(G3.x / CS), cz = Math.floor(G3.z / CS), fx = Math.sin(G3.face), fz = Math.cos(G3.face); let best = null, bd = R;
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const L = TCH.get((cx + dx) + ',' + (cz + dz)); if (!L) continue; for (let q = 0; q < L.length; q++) {
    const o = L[q], tx = o.x / TS, tz = o.y / TS - 0.25, ex = tx - G3.x, ez = tz - G3.z, d = Math.hypot(ex, ez);
    if (d < bd && (d < 0.8 || (ex * fx + ez * fz) / d > 0.3)) { bd = d; best = o; } } }
  return best;
}
/* ---- 바위 캐기: 큰 바위를 치면 돌이 나오고, 마을에서 멀수록 광석이 나와요 (바위는 쉬는 시간이 있어요) ---- */
const ROCKHP = new Map(), ROCKCD = new Map();
function nearestRock(R) {
  const sp2 = 1.3, fx = Math.sin(G3.face), fz = Math.cos(G3.face); let best = null, bd = R; const i0 = Math.floor((G3.x - R) / sp2) - 1, i1 = Math.floor((G3.x + R) / sp2) + 1, j0 = Math.floor((G3.z - R) / sp2) - 1, j1 = Math.floor((G3.z + R) / sp2) + 1;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    if (hash2(i, j, 71) >= 0.1) continue; const rx = (i + hash2(i, j, 72)) * sp2, rz = (j + hash2(i, j, 73)) * sp2, tt = tileT(Math.floor(rx), Math.floor(rz)); if (roadClear(rx, rz)) continue; if (tt !== T.GRASS && tt !== T.SAND) continue;
    const h = hgt(rx, rz); if (h < 0.02 || h > 6) continue; const sc = 0.8 + hash2(i, j, 75) * 1.0, ex = rx - G3.x, ez = rz - G3.z, d = Math.hypot(ex, ez) - 0.66 * sc;
    if (d < bd && (d < 0.5 || (ex * fx + ez * fz) / Math.hypot(ex, ez) > 0.3)) { bd = d; best = { i: i, j: j, x: rx, z: rz, sc: sc }; } }
  return best;
}
function mineRock(rk, c, p) {
  CH.mineT = 0.9; sfx('mine'); const CBt = DY.CBT, key = CBt.wpPick(c, true), px = rk.x * TS, py = rk.z * TS, id = rk.i + ',' + rk.j, now = G3.t;
  if (!key) { fxTxt(px, py - 70, '무기가 부러져서 못 캐요 · 나무를 쳐서 가지를 구해요', '#ffb04a'); return; }
  if ((ROCKCD.get(id) || 0) > now) { fxTxt(px, py - 70, '바위가 단단해요 · 잠시 뒤에', '#cfd6dc'); return; }
  const hp = (ROCKHP.has(id) ? ROCKHP.get(id) : 4) - (key === 'axe' ? 2 : 1); CBt.wpWear(p, c, key, 1); c.wuse = key; c.fight = Math.max(c.fight, 3);
  fxTxt(px, py - 60, key === 'axe' ? '⛏️ 깡!' : '🗡️ 챙', '#e6ecf2'); CBt.CB.fx.push({ k: 'dust', x: px, y: py - 8, t: 0 }); CBt.CB.shake = Math.max(CBt.CB.shake, 3);
  if (hp > 0) { ROCKHP.set(id, hp); return; }
  ROCKHP.delete(id); ROCKCD.set(id, now + 150);
  const tier = CBt.foeTier(px, py), oreP = [0.12, 0.3, 0.5][tier]; p.gather = p.gather || {};
  const st = 1 + (hash2(rk.i, rk.j, Math.floor(now)) < 0.4 ? 1 : 0), gotOre = Math.random() < oreP, add = function (k, n) { const have = p.gather[k] || 0, ok = Math.min(9 - have, n); if (ok > 0) p.gather[k] = have + ok; return ok; };
  /* 조각은 물리엔진으로 튀어 나가요. 엔진을 못 쓰면 바로 가방에 넣어요 */
  const dl = Math.hypot(G3.x - rk.x, G3.z - rk.z) || 1, ox = (G3.x - rk.x) / dl, oz = (G3.z - rk.z) / dl; let ok = true;
  for (let q = 0; q < st; q++) ok = phSpawn('stone', rk.x, rk.z, ox, oz, rk.sc) && ok; if (gotOre) ok = phSpawn('ore', rk.x, rk.z, ox, oz, rk.sc) && ok;
  if (!ok) { const a = add('stone', st), b = gotOre ? add('ore', 1) : 0; fxTxt(px, py - 76, (a ? '🪨 돌 +' + a + ' ' : '') + (b ? '⛏️ 광석 +1' : ''), '#ffe9b0'); DY.UI.emit('hud'); }
  else fxTxt(px, py - 76, '💥 와르르!', '#ffe9b0');
}
const BCD = 90;
function nearestBush(R) {
  const sp2 = 1.3, fx = Math.sin(G3.face), fz = Math.cos(G3.face); let best = null, bd = R; const i0 = Math.floor((G3.x - R) / sp2) - 1, i1 = Math.floor((G3.x + R) / sp2) + 1, j0 = Math.floor((G3.z - R) / sp2) - 1, j1 = Math.floor((G3.z + R) / sp2) + 1;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const r = hash2(i, j, 71); if (r < 0.1 || r >= 0.17 || BU.cut.get(i + ',' + j) > G3.t) continue; const rx = (i + hash2(i, j, 72)) * sp2, rz = (j + hash2(i, j, 73)) * sp2; if (roadClear(rx, rz)) continue; const  tx = Math.floor(rx), tz = Math.floor(rz); if (tileT(tx, tz) !== T.GRASS || TREEN[tz * GW + tx] !== 0) continue;
    const h = hgt(rx, rz); if (h < 0.02 || h > 6) continue; const ex = rx - G3.x, ez = rz - G3.z, d = Math.hypot(ex, ez) - 0.5;
    if (d < bd && (d < 0.5 || (ex * fx + ez * fz) / Math.hypot(ex, ez) > 0.3)) { bd = d; best = { i: i, j: j, x: rx, z: rz }; } }
  return best;
}
/* 덤불 베기: 약초(60%)·풀섬유(50%). 맨손이어도 되고, 90초 뒤 다시 자라요 */
function cutBush(b, c, p) {
  const px = b.x * TS, py = b.z * TS; BU.cut.set(b.i + ',' + b.j, G3.t + BCD); grassAt = [-1e9, -1e9]; p.gather = p.gather || {}; c.fight = Math.max(c.fight, 2);
  sfx('bush'); const got = []; if (Math.random() < 0.6) { if ((p.gather.herb || 0) < 9) { p.gather.herb = (p.gather.herb || 0) + 1; got.push('🌿 약초 +1'); } } if (Math.random() < 0.5) { if ((p.gather.fiber || 0) < 9) { p.gather.fiber = (p.gather.fiber || 0) + 1; got.push('🧵 풀섬유 +1'); } }
  fxTxt(px, py - 50, got.length ? got.join(' ') : '🍃 휘익', '#cfe8a0'); if (got.length) sfx('get'); DY.CBT.CB.fx.push({ k: 'dust', x: px, y: py - 6, t: 0 }); DY.UI.emit('hud');
}
/* 대장간에서 광석 2 + 목재 1 → 청동 덩이 1 */
function smeltPrompt() {
  const c = cbc(); if (!c || !DY || INS.on || !smithNear()) return null; const p = DY.human(); p.gather = p.gather || {};
  if ((p.gather.ore || 0) < 2 || (c.wood || 0) < 1 || (p.gather.ingot || 0) >= 9) return null;
  return { label: '🔥 청동 제련 (⛏️2 🪵1 → 🟫1)', fn: function () { if ((p.gather.ore || 0) < 2 || (c.wood || 0) < 1) return; p.gather.ore -= 2; c.wood -= 1; p.gather.ingot = (p.gather.ingot || 0) + 1; fxTxt(p.x, p.y - 70, '🟫 청동 덩이 완성!', '#ffb04a'); DY.UI.emit('hud'); DY.GSM.saveNow(); } };
}
function chopSwing() {
  const c = cbc(); if (!c || !DY) return; const p = DY.human(), CBt = DY.CBT;
  if (CBt.CB.foes.some(function (f) { return !f.dead && f.type !== 'dummy' && Math.hypot(f.x - p.x, f.y - p.y) < 96; })) return;   // 적이 가까우면 싸움이 먼저
  const t = nearestTree(2.2); if (!t) { const rk = nearestRock(1.7); if (rk) { mineRock(rk, c, p); return; } const bu = nearestBush(1.5); if (bu) cutBush(bu, c, p); return; }
  const key = CBt.wpPick(c, true); if (!key) { if (DY.stickGive(p, c)) { fxTxt(t.x, t.y - 70, '🌿 가지가 툭!', '#cfe8a0'); CH.shake.push({ o: t, t: 0 }); CBt.CB.fx.push({ k: 'dust', x: t.x, y: t.y - 8, t: 0 }); } return; }
  const k = t.x + ',' + t.y, hp = (THP.has(k) ? THP.get(k) : TREE_HP) - (key === 'axe' ? 3 : 1);
  CBt.wpWear(p, c, key, 1); c.wuse = key; c.fight = Math.max(c.fight, 3);
  sfx('chop'); fxTxt(t.x, t.y - 60, key === 'axe' ? '🪓 쿵!' : key === 'stick' ? '🌿 툭' : '🗡️ 탁', '#ffe9b0'); CBt.CB.fx.push({ k: 'dust', x: t.x, y: t.y - 8, t: 0 }); CBt.CB.shake = Math.max(CBt.CB.shake, 3);
  CH.shake.push({ o: t, t: 0 });
  if (hp <= 0) { THP.delete(k); fellTree(t, c, p); } else THP.set(k, hp);
}
function fellTree(o, c, p) {
  const id0 = Math.floor((o.y - 1) / TS) * GW + Math.floor(o.x / TS), tx = o.x / TS, tz = o.y / TS - 0.25;
  const L = TCH.get(Math.floor(o.x / TS / CS) + ',' + Math.floor(o.y / TS / CS)); if (L) { const i = L.indexOf(o); if (i >= 0) L.splice(i, 1); }
  const ti = TREES.indexOf(o); if (ti >= 0) TREES.splice(ti, 1); if (TREEN[id0] > 0) TREEN[id0]--;
  let dx = tx - G3.x, dz = tz - G3.z; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
  const rec = { o: o, id0: id0, freed: false, bridge: [], t: REGROW, g: new THREE.Group() };
  if (TREEN[id0] === 0 && blk[id0] && !inBld(Math.floor(id0 % GW) + 0.5, Math.floor(id0 / GW) + 0.5)) { rec.freed = true; blk[id0] = 0; if (DY && DY.blk) DY.blk[id0] = 0; }
  const wet = function (id) { const t = terr[id]; return t === T.DEEP || t === T.SHAL || t === T.RIVY || t === T.RIVB; };
  for (let s = 0.4; s <= 3.4; s += 0.4) for (let side = -1; side <= 1; side++) {
    const px = tx + dx * s - dz * side * 0.8, pz = tz + dz * s + dx * side * 0.8, ix = Math.floor(px), iz = Math.floor(pz); if (ix < 1 || iz < 1 || ix >= GW - 1 || iz >= GH - 1) continue;
    const id = iz * GW + ix; if (!wet(id) || BRG.has(id)) continue; rec.bridge.push([id, blk[id]]); BRG.set(id, 0.46); blk[id] = 0; if (DY && DY.blk) DY.blk[id] = 0;
  }
  const h0 = hgt(tx, tz), log = new THREE.Mesh(LOG_G, M_LOG), st = new THREE.Mesh(STUMP_G, M_STUMP), rg = new THREE.Mesh(RING_G, M_RING);
  log.rotation.set(Math.PI / 2, 0, 0); const lg = new THREE.Group(); lg.add(log); lg.rotation.y = Math.atan2(dx, dz); lg.position.set(tx + dx * 1.9, (rec.bridge.length ? 0.2 : h0 + 0.27), tz + dz * 1.9); if (!rec.bridge.length) lg.position.y = hgt(lg.position.x, lg.position.z) + 0.27;
  st.position.set(tx, h0 + 0.12, tz); rg.rotation.x = -Math.PI / 2; rg.position.set(tx, h0 + 0.3, tz);
  if (rec.bridge.length) rec.g.add(lg); rec.g.add(st, rg); scene.add(rec.g); FELL.push(rec); treeKey = '';
  if (!rec.bridge.length) { const tp = treeProp(o); if (tp) { ANIM.push({ k: 'fall', t: 0, g: tp, ax: new THREE.Vector3(dz, 0, -dx), life: 30, y0: tp.position.y }); } else rec.g.add(lg); }
  c.wood = (c.wood || 0) + 2; fxTxt(o.x, o.y - 80, '🪵 목재 +2', '#9be37a');
  if (Math.random() < 0.4 && DY.CBT.CB.apples.length < 8) { DY.CBT.CB.apples.push({ x: o.x + 18, y: o.y + 10, t: 0 }); fxTxt(o.x, o.y - 120, '🍎 사과가 툭!', '#ff8a7a'); }
  if (rec.bridge.length) fxTxt(o.x, o.y - 100, '🌉 통나무 다리!', '#9be3ff');
  if (FELL.length > 24) regrow(FELL[0], true);
}
function regrow(r, force) {
  if (r.growing) return false;
  const tx = r.o.x / TS, tz = r.o.y / TS;
  if (!force) { if (Math.hypot(G3.x - tx, G3.z - tz) < 3.5) return false; for (let i = 0; i < r.bridge.length; i++) { const id = r.bridge[i][0], bx = id % GW + 0.5, bz = Math.floor(id / GW) + 0.5; if (Math.hypot(G3.x - bx, G3.z - bz) < 2.2) return false; } }
  const fin = function () {
    const L = TCH.get(Math.floor(r.o.x / TS / CS) + ',' + Math.floor(r.o.y / TS / CS)); if (L && L.indexOf(r.o) < 0) L.push(r.o); if (TREES.indexOf(r.o) < 0) TREES.push(r.o); TREEN[r.id0]++;
    if (r.freed) { blk[r.id0] = 1; if (DY && DY.blk) DY.blk[r.id0] = 1; }
    r.bridge.forEach(function (b) { BRG.delete(b[0]); blk[b[0]] = b[1]; if (DY && DY.blk) DY.blk[b[0]] = b[1]; });
    scene.remove(r.g); const i = FELL.indexOf(r); if (i >= 0) FELL.splice(i, 1); treeKey = '';
  };
  const tp = force || r.bridge.length ? null : treeProp(r.o);
  if (tp) { r.growing = true; tp.scale.setScalar(0.08); scene.remove(r.g); r.g.visible = true; scene.add(r.g); ANIM.push({ k: 'grow', t: 0, g: tp, done: fin }); return true; }
  fin(); return true;
}
/* ---- 무기 손에 든 모양: 칼 / 도끼 / 부러짐 ---- */
let PICK = null, AXE = null, STICK = null;
function gearLook(c) {
  if (!swordG || !DY) return; if (!AXE) {
    AXE = new THREE.Group(); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.05), M_WOOD); hd.position.y = 0.4; hd.scale.y = 7;
    const hb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.05), mkToon(0xb9c0c8, 0x30343a)); hb.position.set(0.12, 0.66, 0); hb.scale.set(1, 1, 1);
    const hh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), M_WOOD); hh.position.y = 0.4; AXE.add(hh, hb); swordG.add(AXE);
  }
  const w = DY.CBT.wpOf(c), key = c.wuse === 'stick' && c.stick > 0 ? 'stick' : (c.wuse && w[c.wuse] > 0 ? c.wuse : (w.sword > 0 ? 'sword' : (w.axe > 0 ? 'axe' : (c.stick > 0 ? 'stick' : null)))), ch = swordG.children;
  if (!STICK) { STICK = new THREE.Group(); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.72, 6), M_WOOD); br.position.y = 0.34; const kn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), M_WOOD); kn.position.set(0.04, 0.5, 0); STICK.add(br, kn); swordG.add(STICK); STICK.visible = false; }
  { const fk = c.fz || ''; if (STICK.userData.fz !== fk) { STICK.userData.fz = fk; if (STICK.userData.tip) { STICK.remove(STICK.userData.tip); STICK.userData.tip = null; } const tp = fk && KK.tp[fk === 'stone' ? 'stone' : 'ore']; if (tp) { const m = new THREE.Mesh(tp.geometry, new THREE.MeshToonMaterial({ map: tp.material.map, gradientMap: TG, emissive: 0x2a2622 })); m.scale.setScalar(fk === 'stone' ? 0.3 : fk === 'ore' ? 3.2 : 4.2); if (fk === 'ingot') m.material.emissive.setHex(0x7a3a12); m.position.y = 0.74; STICK.add(m); STICK.userData.tip = m; } } STICK.visible = key === 'stick'; }
  if (KK.tp.axe && !AXE.userData.kt) { AXE.userData.kt = 1; while (AXE.children.length) AXE.remove(AXE.children[0]); const mk = function (nm, sc, y, ry) { const o = new THREE.Mesh(KK.tp[nm].geometry, new THREE.MeshToonMaterial({ map: KK.tp[nm].material.map, gradientMap: TG, emissive: 0x2a2622 })); o.scale.setScalar(sc); o.position.y = y; o.rotation.y = ry; return o; }; AXE.userData.tm = mk('axe', 0.62, 0.0, Math.PI); AXE.add(AXE.userData.tm); if (KK.tp.pickaxe) { PICK = new THREE.Group(); PICK.userData.tm = mk('pickaxe', 0.5, 0.05, 0); PICK.add(PICK.userData.tm); swordG.add(PICK); PICK.visible = false; } }
  const lv = key ? (DY.CBT.wlOf(c)[key] || 0) : 0; if (CH.lv !== lv + ':' + key) { CH.lv = lv + ':' + key; const col = DY.CBT.WCOL[lv]; try { ch[0].material.color.setHex(col); ch[1].material.color.setHex(col); if (AXE.userData.tm) { const cc = lv ? col : 0xffffff; AXE.userData.tm.material.color.setHex(cc); if (PICK) PICK.userData.tm.material.color.setHex(cc); } else AXE.children[1].material.color.setHex(col); } catch (e) { } }
  const mining = CH.mineT > 0 && PICK; if (PICK) PICK.visible = !!mining; AXE.visible = key === 'axe' && !mining; const bl = ch[0], tip = ch[1], gd = ch[2], gr = ch[3];
  const sw = key === 'sword'; bl.visible = true; tip.visible = sw; gd.visible = key !== 'axe'; gr.visible = key !== 'axe';
  bl.scale.y = sw ? 1 : (key === null ? 0.3 : 0.001); bl.position.y = sw ? 0.4 : 0.2; if (key === 'axe' || key === 'stick' || mining) bl.visible = false; if (key === 'stick' && !mining) { tip.visible = false; gd.visible = false; gr.visible = false; if (PICK) PICK.visible = false; } if (mining) { tip.visible = false; gd.visible = false; gr.visible = false; }
}
/* ---- HUD: 내구도 막대 + 목재 ---- */
let wEl = null, wAcc = 0;
function wBar(v, m) { const n = Math.ceil(5 * v / m); let s = ''; for (let i = 0; i < 5; i++) s += i < n ? '▮' : '▯'; return s; }

/* ---- 효과음(Web Audio 합성: 파일 없이 가볍게). 첫 터치 때 켜지고, 설정에서 끌 수 있어요 ---- */
let SFX_AC = null, SFX_NB = null, SFX_T = {};
function sfxCtx() {
  if (G3.snd === 0) return null; if (SFX_AC) { if (SFX_AC.state === 'suspended') SFX_AC.resume(); return SFX_AC; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; try { SFX_AC = new AC(); } catch (e) { return null; }
  SFX_NB = SFX_AC.createBuffer(1, SFX_AC.sampleRate * 0.5, SFX_AC.sampleRate); const d = SFX_NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return SFX_AC;
}
['pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { sfxCtx(); }, { passive: true }); });
function sfxNoise(ac, t0, dur, f0, f1, vol, q) { const s = ac.createBufferSource(); s.buffer = SFX_NB; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur); const g = ac.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur); s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t0, Math.random() * 0.2, dur + 0.02); }
function sfxTone(ac, t0, dur, hz, vol, type, hz1) { const o = ac.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(hz, t0); if (hz1) o.frequency.exponentialRampToValueAtTime(hz1, t0 + dur); const g = ac.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur); o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + dur + 0.02); }
function sfx(k) {
  const ac = sfxCtx(); if (!ac || document.hidden) return; const now = performance.now(); if (SFX_T[k] && now - SFX_T[k] < (k === 'step' ? 120 : 60)) return; SFX_T[k] = now; const t = ac.currentTime + 0.005, v = (G3.snd == null ? 1 : G3.snd) * 0.5;
  if (k === 'swing') sfxNoise(ac, t, 0.16, 1800, 500, 0.22 * v, 0.8);
  else if (k === 'chop') { sfxTone(ac, t, 0.12, 150, 0.35 * v, 'triangle', 70); sfxNoise(ac, t, 0.07, 900, 300, 0.22 * v, 1.2); }
  else if (k === 'mine') { sfxTone(ac, t, 0.08, 900, 0.18 * v, 'square', 500); sfxNoise(ac, t, 0.1, 2400, 800, 0.2 * v, 2); }
  else if (k === 'bush') sfxNoise(ac, t, 0.18, 3000, 1500, 0.14 * v, 0.6);
  else if (k === 'get') { sfxTone(ac, t, 0.16, 988, 0.2 * v, 'sine'); sfxTone(ac, t + 0.08, 0.22, 1319, 0.2 * v, 'sine'); }
  else if (k === 'land') { sfxTone(ac, t, 0.16, 110, 0.4 * v, 'sine', 50); sfxNoise(ac, t, 0.12, 700, 250, 0.2 * v, 0.8); }
  else if (k === 'step') sfxNoise(ac, t, 0.05, 1400 + Math.random() * 500, 500, 0.07 * v, 0.9);
  else if (k === 'hit') { sfxTone(ac, t, 0.1, 220, 0.3 * v, 'sawtooth', 90); sfxNoise(ac, t, 0.08, 1500, 500, 0.2 * v, 1); }
}
window.__sfx = sfx;
let stepPh = 0, ctxT = 0, ctxLbl = '';
/* 걸음 소리 + 공격 버튼 이름(나무·바위·덤불 앞에서는 베기/캐기로) */
function sfxCtxUpdate(dt) {
  if (G3.moving > 0.3 && !G3.air && !G3.climb && G3.swim < 0.3 && G3.spd > 1) { const ph = Math.floor(G3.walk / Math.PI); if (ph !== stepPh) { stepPh = ph; sfx('step'); } }
  ctxT -= dt; if (ctxT > 0) return; ctxT = 0.3; const b = document.getElementById('bAtk'); if (!b || !DY || INS.on) return; const CBt = DY.CBT, p = DY.human();
  let l = '⚔️|공격'; if (!CBt.CB.foes.some(function (f) { return !f.dead && f.type !== 'dummy' && Math.hypot(f.x - p.x, f.y - p.y) < 96; })) { if (nearestTree(2.2)) l = '🪓|베기'; else if (nearestRock(1.7)) l = '⛏️|캐기'; else if (nearestBush(1.5)) l = '🌿|베기'; }
  if (l !== ctxLbl) { ctxLbl = l; const a = l.split('|'); b.innerHTML = '<span>' + a[0] + '</span>' + a[1]; }
}
function chopUpdate(dt) { sfxCtxUpdate(dt);
  const c = cbc(); if (!c || !DY || INS.on || G3.dead) return;
  if (!wEl) { const tl = document.getElementById('tools'); if (tl) { wEl = document.createElement('div'); wEl.id = 'wdur'; wEl.className = 'tb'; wEl.style.cssText = 'font-size:12px;pointer-events:none;white-space:nowrap'; tl.insertBefore(wEl, document.getElementById('fps')); } }
  wAcc += dt; if (wEl && wAcc > 0.25) { wAcc = 0; const w = DY.CBT.wpOf(c), W = DY.CBT.WPN; wEl.innerHTML = '🗡️' + (DY.CBT.wlOf(c).sword ? '+' + DY.CBT.wlOf(c).sword : '') + wBar(w.sword, DY.CBT.wMax(c, 'sword')) + (w.sword <= 0 ? '💥' : '') + ' 🪓' + (DY.CBT.wlOf(c).axe ? '+' + DY.CBT.wlOf(c).axe : '') + wBar(w.axe, DY.CBT.wMax(c, 'axe')) + (w.axe <= 0 ? '💥' : '') + ' 🪵' + (c.wood || 0) + (c.stick > 0 ? ' 🌿' + wBar(c.stick, 18) + (c.fz ? '+' : '') : ''); wEl.style.color = (w.sword <= 6 || w.axe <= 6) ? '#b0392b' : ''; }
  if (CH.mineT > 0) CH.mineT -= dt; phUpdate(dt); gearLook(c); qkUpdate(dt, c); campfireTick(dt); smithUpdate(dt); animUpdate(dt);
  const sw = c.swing > 0 ? 1 : 0; if (sw && !CH.prev) CH.t = 0.13; CH.prev = sw;
  if (CH.t >= 0) { CH.t -= dt; if (CH.t < 0) { CH.t = -1; chopSwing(); } }
  FELL.slice().forEach(function (r) { r.t -= dt; if (r.t <= 0 && !regrow(r)) r.t = 15; });
}
/* ---- 마을 안 수리 프롬프트 ---- */
function repairPrompt(nt) {
  const c = cbc(); if (!c || !DY || INS.on) return null; const cost = DY.CBT.wpRepairCost(c); if (cost <= 0 || (c.wood || 0) < 1) return null;
  return smithNear() ? { cost: cost } : null;   // 무기 수리는 대장간 곁에서만
}
/* 무기 강화: 대장간 곁에서 재료가 되면 칼→도끼 순서로 제안 */
function upgradePrompt() {
  const c = cbc(); if (!c || !DY || INS.on || !smithNear()) return null; const CBt = DY.CBT, p = DY.human(); DY.CBT.wpOf(c);
  const ks = ['sword', 'axe']; for (let i = 0; i < ks.length; i++) { const k = ks[i], need = CBt.wUpNeed(c, k); if (need && CBt.wUpHave(p, c, need)) return { k: k, label: '⚒️ ' + CBt.WPN[k].ic + ' 강화 (' + Object.keys(need).map(function (r) { return (r === 'wood' ? '🪵' : DY.GKIND ? DY.GKIND[r].ic : r) + need[r]; }).join(' ') + ')', fn: function () { CBt.wpUpgrade(p, k); } }; }
  return null;
}
/* ---- 대장간: 마을마다 하나. 풀무·모루·굴뚝 연기. 곁(3.5타일)에서 무기를 고쳐요 ---- */
const SMITH = [], SM_REACH = 3.5; let smInit = false;
function smithSpot(n) {
  const cx = n.x / TS, cz = n.y / TS, a0 = hash2(n.x, n.y, 77) * 6.283;
  for (let k = 0; k < 60; k++) { const a = a0 + k * 0.7, r = 8 + (k % 5) * 1.2, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (!walk3(x, z) || depthAt(x, z) > 0.2) continue; let ok = true; for (let dx = -2; dx <= 2 && ok; dx += 2) for (let dz = -2; dz <= 2; dz += 2) if (!walk3(x + dx, z + dz) || inBld(x + dx, z + dz)) { ok = false; break; } if (ok) return [x, z]; }
  return null;
}
function smithMake(sp) {
  const g = new THREE.Group(), st = mkToon(0x8d8f93), wd = mkToon(0x7a4a22), rf = mkToon(0x3b3f4a), dk = mkToon(0x2a2a30);
  const base = new THREE.Mesh(new THREE.BoxGeometry(5, 0.3, 4), st); base.position.y = 0.15; g.add(base);
  [[-2.2, -1.7], [2.2, -1.7], [-2.2, 1.7], [2.2, 1.7]].forEach(function (q) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.6, 0.3), wd); pl.position.set(q[0], 1.6, q[1]); g.add(pl); });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.6, 4), rf); roof.rotation.y = Math.PI / 4; roof.position.y = 3.7; g.add(roof);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.4, 0.25), mkToon(0x6b5a48)); wall.position.set(0, 1.5, -1.85); g.add(wall);
  const forge = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.2), st); forge.position.set(-1.1, 0.75, -1.0); g.add(forge);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.6, 0.7), st); ch.position.set(-1.1, 2.4, -1.5); g.add(ch);
  const coal = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.8), new THREE.MeshBasicMaterial({ color: 0xff7a1c })); coal.position.set(-1.1, 1.24, -1.0); g.add(coal);
  const anv = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.45), dk); anv.position.set(1.1, 0.7, 0.2); g.add(anv); const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.45, 7), wd); stump.position.set(1.1, 0.4, 0.2); g.add(stump);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 0.1), mkToon(0xc89a4a)); sign.position.set(1.9, 2.7, 1.8); g.add(sign);
  const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 5), new THREE.MeshBasicMaterial({ color: 0xd0d0d0, transparent: true, opacity: 0.4, depthWrite: false })); g.add(smoke);
  g.position.set(sp[0], hgt(sp[0], sp[1]), sp[1]); g.rotation.y = Math.atan2(-(sp[0] - sp[2]), -(sp[1] - sp[3])) ; scene.add(g);
  return { g: g, coal: coal, smoke: smoke, x: sp[0], z: sp[1] };
}
function smithUpdate(dt) {
  if (!smInit) { smInit = true; NODES.forEach(function (n) { if (n.t !== 'town') return; const sp = smithSpot(n); if (sp) SMITH.push({ n: n, sp: [sp[0], sp[1], n.x / TS, n.y / TS], o: null, x: sp[0], z: sp[1] }); }); }
  SMITH.forEach(function (m) {
    const d = Math.hypot(m.x - G3.x, m.z - G3.z);
    if (d > 80) { if (m.o) m.o.g.visible = false; return; }
    if (!m.o) m.o = smithMake(m.sp); m.o.g.visible = true;
    m.o.coal.material.color.setHex(Math.sin(G3.t * 9 + m.x) > 0 ? 0xff8a2a : 0xff6a10); const ph = (G3.t * 0.4 + m.x) % 2; m.o.smoke.position.set(-1.1, 4 + ph * 1.5, -1.5); m.o.smoke.material.opacity = 0.4 * (1 - ph / 2);
  });
}
function smithNear() { for (let i = 0; i < SMITH.length; i++) if (Math.hypot(SMITH[i].x - G3.x, SMITH[i].z - G3.z) < SM_REACH + 1.5) return SMITH[i]; return null; }
window.__G3.nearestBush = nearestBush; window.__G3.cutBush = cutBush; window.__G3.smeltPrompt = smeltPrompt; window.__G3.BU = BU; window.__G3.FELL = FELL; window.__G3.smiths = function () { return SMITH; };

/* ---- 퀵 아이템 열(오른쪽 가운데): 구운 음식 먹기 ---- */
let qkEl = null, qkAcc = 0;
function qkBuild() {
  qkEl = document.createElement('div'); qkEl.id = 'qk'; document.body.appendChild(qkEl);
  ['roast', 'mush', 'stew'].forEach(function (k) { const b = document.createElement('button'); b.className = 'qkb'; b.dataset.k = k; b.innerHTML = DY.CBT.DISH[k].ic + '<b>0</b>'; b.setAttribute('aria-label', DY.CBT.DISH[k].n); b.addEventListener('pointerdown', function (e) { e.preventDefault(); eatQuick(k); }); qkEl.appendChild(b); });
}
function eatQuick(k) { if (!DY || INS.on || G3.dead || DY.M.open) return; DY.CBT.eatDish(DY.human(), k); }
function qkUpdate(dt, c) {
  if (!qkEl) qkBuild(); const w = c.vigor > 0; if (w) c.vigor = Math.max(0, c.vigor - dt);
  qkAcc += dt; if (qkAcc < 0.25) return; qkAcc = 0; const mm = document.getElementById('mmw3'); if (mm) qkEl.style.top = Math.round(mm.getBoundingClientRect().bottom + 8) + 'px'; const d = DY.CBT.dishOf(c); qkEl.classList.toggle('vig', w);
  Array.prototype.forEach.call(qkEl.children, function (b) { const n = d[b.dataset.k]; b.lastChild.textContent = n; b.classList.toggle('has', n > 0); });
}
addEventListener('keydown', function (e) { if (e.repeat) return; const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (i >= 0) eatQuick(['roast', 'mush', 'stew'][i]); });
/* ---- 요리는 불 곁에서만: 내가 피운 모닥불(목재 2, 150초) 또는 도적 야영지의 불 ---- */
const CF = { g: null, x: 0, z: 0, t: 0, fl: null };
const CF_REACH = 4;
function campfireBuild() {
  const c = cbc(); if (!c || G3.air || G3.swim > 0.3 || G3.climb) return;
  if ((c.wood || 0) < 2) { DY.UI.toast('🪵 모닥불을 피우려면 목재 2개가 필요해요. (나무를 베면 얻어요)'); return; }
  c.wood -= 2; if (CF.g) { scene.remove(CF.g); }
  const g = new THREE.Group(); for (let k = 0; k < 4; k++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 5), mkToon(0x8a5a2a)); lg.position.y = 0.1; lg.rotation.set(Math.PI / 2, 0, k * 0.8); g.add(lg); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.1, 5, 8), mkToon(0x8a8a8a)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.08; g.add(ring);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.8, 5), new THREE.MeshBasicMaterial({ color: 0xff9a2a })); fl.position.y = 0.55; g.add(fl);
  const fx = G3.x - Math.sin(G3.face) * 1.6, fz = G3.z - Math.cos(G3.face) * 1.6; g.position.set(fx, hgt(fx, fz), fz); scene.add(g); CF.g = g; CF.x = fx; CF.z = fz; CF.t = 150; CF.fl = fl;
  DY.UI.toast('🔥 모닥불을 피웠어요! 곁에서 요리할 수 있어요. (150초)');
}
function fireNear() {
  if (CF.g && Math.hypot(CF.x - G3.x, CF.z - G3.z) < CF_REACH) return true;
  let f = false; DY.CBT.CB.camps.forEach(function (cp) { if (Math.hypot(cp.x / TS - G3.x, cp.y / TS - G3.z) < CF_REACH + 1) f = true; }); return f;
}
function campfireTick(dt) {
  if (!CF.g) return; CF.t -= dt; CF.fl.scale.set(1 + 0.2 * Math.sin(G3.t * 14), 1 + 0.3 * Math.sin(G3.t * 11), 1);
  if (CF.t <= 0) { scene.remove(CF.g); CF.g = null; DY.UI.toast('모닥불이 꺼졌어요.'); }
}
function cookPrompt(nt) {
  if (!DY || INS.on || DY.M.open) return null; const p = DY.human(), k = DY.CBT.cookKind(p); if (!k) return null;
  if (fireNear()) return { label: '🍳 요리하기 (' + DY.CBT.DISH[k].n + ')', fn: function () { DY.CBT.cookIt(DY.human()); } };
  return { label: '🔥 모닥불 피우기 (목재 2)', fn: campfireBuild };
}
