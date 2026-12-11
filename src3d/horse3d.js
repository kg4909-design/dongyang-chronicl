/* ===================== 말: 야생 말 길들이기 · 마구간에서 사기 · 타고 달리기 =====================
   p.horse(가졌는지)는 2D와 같은 저장값을 써요. 타고 있는지(G3.ride)는 저장하지 않아요. */
const HR = { mount: null, tame: 0, tameT: 0, stables: new Map(), ph: 0, v: 0 };
function wildHorseNear(r) { let b = null, bd = r; ANI.forEach(function (a) { if (a.sp !== 'horse' || a.tamed || !a.obj || !a.obj.g.visible) return; const d = Math.hypot(a.x - G3.x, a.z - G3.z); if (d < bd) { bd = d; b = a; } }); return b; }
function mkStable(n) {
  const g = new THREE.Group(), bx = function (w, h, d, m, x, y, z) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  bx(4.2, 0.16, 3.0, M_WOOD, 0, 2.15, 0); bx(4.4, 0.1, 3.2, M_RED, 0, 2.28, 0);
  [[-2, -1.3], [2, -1.3], [-2, 1.3], [2, 1.3]].forEach(function (q) { bx(0.16, 2.1, 0.16, M_WOOD, q[0], 1.05, q[1]); });
  bx(4.0, 1.5, 0.12, M_WOOD, 0, 0.95, -1.4); bx(1.0, 0.45, 0.7, M_STRAW, 1.3, 0.25, -0.9);
  bx(4.2, 0.1, 0.1, M_WOOD, 0, 0.8, 1.6); bx(4.2, 0.1, 0.1, M_WOOD, 0, 0.45, 1.6);
  const h = mkAnimal('horse'); if (h) { g.add(h.g); h.g.position.set(-0.6, 0, -0.2); h.g.rotation.y = 0.5; g.userData.horse = h; }
  scene.add(g); return g;
}
function stableSpot(n) { const c = tileOf(n); return { x: c.cx + 8, z: c.cy + 7 }; }
function stableNear() { let best = null, bd = 3.4; HR.stables.forEach(function (q) { const d = Math.hypot(q.x - G3.x, q.z - G3.z); if (d < bd) { bd = d; best = q; } }); return best; }
function horsePrompt() {
  if (!DY || INS.on || G3.ride || G3.dead) return null; const p = DY.human();
  const st = stableNear(); if (st && !p.horse) { showTag(st.x, hgt(st.x, st.z) + 2.7, st.z, '마구간'); return { label: '🐴 말 사기 (150냥)', fn: function () { if (p.coin < 150) { DY.UI.toast('엽전이 모자라요 (150냥 필요)'); return; } if (DY.GSM.dispatch('BUY_HORSE', { slot: p.id })) { DY.UI.toast('🐴 말을 샀어요! 메뉴의 🐴 말 타기로 탈 수 있어요.'); } } }; }
  if (p.horse) return null;
  const w = wildHorseNear(2.7); if (!w) { HR.tame = 0; return null; }
  if (G3.spd > 3.2) { const o = w.obj; o.go = true; o.tx = w.x + (w.x - G3.x) * 6; o.tz = w.z + (w.z - G3.z) * 6; o.sp2 = SPEC.horse.run; o.pause = 0; HR.tame = 0; return null; }   /* 뛰어오면 놀라서 달아남 */
  if (G3.t - HR.tameT > 6) HR.tame = 0;
  return { label: '🐴 길들이기 (' + HR.tame + '/3) · 살금살금!', fn: function () {
    HR.tameT = G3.t; const o = w.obj;
    if (Math.random() < 0.2) { o.go = true; o.tx = w.x + (w.x - G3.x) * 8; o.tz = w.z + (w.z - G3.z) * 8; o.sp2 = SPEC.horse.run; o.pause = 0; HR.tame = 0; DY.UI.toast('🐴 말이 놀라 달아났어요! 천천히 다시 다가가 보세요'); return; }
    HR.tame++; sfx('get'); fxTxt(w.x * TS, w.z * TS - 60, '💗', '#ff9ab0');
    if (HR.tame >= 3) { p.horse = true; w.tamed = true; o.g.visible = false; HR.tame = 0; DY.GSM.saveNow && DY.GSM.saveNow(); DY.UI.emit && DY.UI.emit('hud'); DY.UI.toast('🐴 말을 길들였어요! 메뉴의 🐴 말 타기로 탈 수 있어요.'); }
  } };
}
function toggleRide() {
  if (!DY) return; const p = DY.human();
  if (G3.ride) { G3.ride = false; if (HR.mount) HR.mount.g.visible = false; DY.UI.toast('말에서 내렸어요'); return; }
  if (!p.horse) { DY.UI.toast('말이 없어요. 마을 마구간에서 사거나 들판의 말을 길들여 보세요'); return; }
  if (INS.on || G3.swim > 0.1 || G3.wade > 0.3 || G3.climb || G3.glide) { DY.UI.toast('여기서는 말을 탈 수 없어요'); return; }
  if (!HR.mount) HR.mount = mkAnimal('horse'); if (!HR.mount) { DY.UI.toast('말 모델을 아직 불러오는 중이에요'); return; }
  HR.mount.g.visible = true; HR.mount.face = G3.face; G3.ride = true; DY.UI.toast('🐴 말을 탔어요! 땅에서 훨씬 빨라요');
}
function horseUpdate(dt) {
  /* 마을 가까이 가면 마구간을 세운다 */
  NODES.forEach(function (n) { if (n.t !== 'town') return; const sp = stableSpot(n), d = Math.hypot(sp.x - G3.x, sp.z - G3.z); let q = HR.stables.get(n.id);
    if (d < 45 && !q && ATPL.horse) { q = { x: sp.x, z: sp.z, g: mkStable(n) }; q.g.position.set(sp.x, hgt(sp.x, sp.z), sp.z); HR.stables.set(n.id, q); }
    if (q) q.g.visible = d < 60; });
  HR.stables.forEach(function (q) { const h = q.g.userData.horse; if (h && q.g.visible && h.J.head) { h.J.head.rotation.x = 0.2 + Math.sin(G3.t * 0.8 + q.x) * 0.1; if (h.J.tail) h.J.tail.rotation.y = Math.sin(G3.t * 2 + q.x) * 0.25; } });
  if (!G3.ride) return;
  if (G3.dead || INS.on || G3.swim > 0.1 || G3.wade > 0.5 || G3.climb || G3.glide) { G3.ride = false; if (HR.mount) HR.mount.g.visible = false; return; }
  const o = HR.mount; if (!o) return; const J = o.J, S = SPEC.horse;
  o.g.position.set(G3.x, G3.y, G3.z); o.g.rotation.y = G3.face; o.v += (G3.spd - o.v) * Math.min(1, dt * 8); o.ph += dt * o.v * 2.4;
  const W = Math.min(1, o.v / 0.8), p = o.ph, A = S.A * (0.7 + 0.5 * Math.min(1, o.v / 6));
  [['FL', 0], ['BR', 0], ['FR', Math.PI], ['BL', Math.PI]].forEach(function (q) { const ph = p + q[1], sn = Math.sin(ph), cs = Math.cos(ph), L = J['leg' + q[0]], K = J['knee' + q[0]]; if (!L) return; L.rotation.x = -A * sn * W; K.rotation.x = (0.1 + 0.9 * Math.pow(Math.max(0, cs), 1.3)) * W * 0.9; });
  const body = J.body; if (body) { if (body.userData.y0 === undefined) body.userData.y0 = body.position.y; body.position.y = body.userData.y0 + Math.cos(2 * p) * 0.035 * W; }
  if (J.head) J.head.rotation.x = Math.sin(p * 2) * 0.08 * W; if (J.tail) J.tail.rotation.y = Math.sin(G3.t * 3) * 0.2 * W;
  /* 사람: 안장 위에 앉은 자세 */
  hero.position.y = G3.y + 0.78; const H = HJ; if (H.legL) { H.legL.rotation.x = -1.2; H.legR.rotation.x = -1.2; H.legL.rotation.z = -0.25; H.legR.rotation.z = 0.25; if (H.kneeL) { H.kneeL.rotation.x = 1.1; H.kneeR.rotation.x = 1.1; } if (H.armL) { H.armL.rotation.x = -0.7; H.armR.rotation.x = -0.7; } }
  if (H.hips) H.hips.position.y = H.hips.userData.y0 + Math.cos(2 * p) * 0.03 * W;
}
window.__ride = toggleRide; window.__G3.horse = HR; window.__G3.ANI = ANI; window.__G3.horsePrompt = horsePrompt;
