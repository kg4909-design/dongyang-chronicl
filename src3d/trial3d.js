/* ===================== 짧은 수수께끼 도전 터 (BotW 시련의 '컨셉'만 가져옴, 이름은 쓰지 않아요) =====================
   멀리서도 보이는 보랏빛 기둥 → 가서 풀면 보상. 두 가지:
   - 석등 밝히기: 돌 석등 3개를 40초 안에 모두 켜요
   - 돌 수수께끼: 옛이야기 문제를 풀어요 (기존 퀴즈 엔진 사용)
   푼 곳은 기둥이 꺼져요. 푼 기록은 플레이어 저장(p.trialH)에 남아요. */
const TRIAL = { sites: [], beams: [] }, TR_TIME = 40;
(function trialBuild() {
  if (!DY) return; const rng = mkRng(9001), M_ST = new THREE.MeshToonMaterial({ color: 0x9a9688, gradientMap: TG }), M_DK = new THREE.MeshToonMaterial({ color: 0x6f6b60, gradientMap: TG });
  const bm = new THREE.MeshBasicMaterial({ color: 0xc9a0ff, transparent: true, opacity: 0.3, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const bg = new THREE.CylinderGeometry(0.3, 0.9, 55, 8, 1, true); bg.translate(0, 27, 0);
  for (let t = 0; t < 6000 && TRIAL.sites.length < 14; t++) {
    const x = 20 + rng() * (GW - 40), z = 20 + rng() * (GH - 40), tx = Math.floor(x), tz = Math.floor(z); if (tileT(tx, tz) !== T.GRASS || !walkable(x * TS, z * TS) || hgt(x, z) < 0.15) continue;
    let ok = true; for (let i = -3; i <= 3 && ok; i++) for (let j = -3; j <= 3; j++) if (!walkable((x + i) * TS, (z + j) * TS)) { ok = false; break; } if (!ok) continue;
    let near = 1e9; NODES.forEach(function (n) { near = Math.min(near, Math.hypot(n.x / TS - x, n.y / TS - z)); }); if (near < 40) continue;
    if (TRIAL.sites.some(function (s) { return Math.hypot(s.x - x, s.z - z) < 40; })) continue;
    const i = TRIAL.sites.length, kind = i % 2 ? 'lantern' : 'quiz', S0 = { i: i, id: 'tr' + i, kind: kind, x: x, z: z, g: new THREE.Group(), lit: [0, 0, 0], t0: -1, lan: [] }, h = hgt(x, z);
    S0.g.position.set(x, h, z);
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, st = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.8 + (k % 2) * 0.5, 0.4), M_ST); st.position.set(Math.cos(a) * 3.6, 0.9, Math.sin(a) * 3.6); st.rotation.y = -a; S0.g.add(st); }
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.5, 8), M_DK); sl.position.y = 0.25; S0.g.add(sl);
    if (kind === 'quiz') { const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 1), new THREE.MeshBasicMaterial({ color: 0xd9b8ff })); orb.position.y = 1.5; S0.g.add(orb); S0.orb = orb; }
    else for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283 + 0.5, lg = new THREE.Group(); lg.position.set(Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2); const pd = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 1.0, 6), M_ST); pd.position.y = 0.5; const bx = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.55), M_DK); bx.position.y = 1.2; const fl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff9a2a })); fl.position.y = 1.2; fl.visible = false; lg.add(pd, bx, fl); S0.g.add(lg); S0.lan.push({ x: x + Math.cos(a) * 2.2, z: z + Math.sin(a) * 2.2, fl: fl }); }
    const bmm = new THREE.Mesh(bg, bm.clone()); bmm.position.set(x, h, z); bmm.frustumCulled = false; scene.add(bmm); S0.beam = bmm; scene.add(S0.g); TRIAL.sites.push(S0);
  }
})();
function trialDone(s) { const p = DY.human(); return (p.trialH || []).indexOf(DY.S.era + s.id) >= 0; }
function trialReward(s, txt) {
  const p = DY.human(), c = DY.CBT.cbOf(p); p.trialH = p.trialH || []; p.trialH.push(DY.S.era + s.id);
  const coin = DY.GSM.gain(p, { coin: 40 }); DY.GSM.saveNow(); DY.UI.emit('hud'); DY.CBT.wpOf(c); c.wood += 3; c.hp = Math.min(DY.CBT.pHpMax(p), c.hp + 2);
  DY.CBT.CB.apples.push({ x: p.x + 20, y: p.y, t: 0 }, { x: p.x - 20, y: p.y + 10, t: 0 });
  fxTxt(p.x, p.y - 100, '✨ ' + txt, '#d9b8ff'); fxTxt(p.x, p.y - 124, '엽전 +' + coin + ' 🪵+3 🍎🍎', '#ffe9a0'); DY.UI.toast('✨ 도전 성공! 엽전 ' + coin + ', 목재 3, 사과 2개를 얻었어요.');
}
function trialQuiz(s) {
  const p = DY.human(), era = DY.S.era, L = DY.QUIZ[era] || [], ok = []; L.forEach(function (q, i) { if (p.seen['t:' + era + ':' + q.s + ':' + i] !== 'done') ok.push(i); });
  if (!ok.length) { DY.UI.toast('이 시대의 수수께끼를 모두 풀었어요!'); p.trialH = p.trialH || []; p.trialH.push(era + s.id); return; }
  const i = ok[(Math.random() * ok.length) | 0], q = L[i]; s.pending = { era: era, key: 't:' + era + ':' + q.s + ':' + i };
  let nid = null, nd = 1e9; NODES.forEach(function (n) { const d = Math.hypot(n.x / TS - s.x, n.y / TS - s.z); if (d < nd) { nd = d; nid = n.id; } });
  DY.UI.openNode(nid, 'train'); DY.startQuiz('train', q, s.pending.key, q.s);
}
function trialPrompt() {
  if (!DY || INS.on || DLG.on || INS.busy || G3.dead || DY.M.open) return null; let best = null, bd = 3.6;
  TRIAL.sites.forEach(function (s) {
    if (trialDone(s)) return;
    if (s.kind === 'quiz') { const d = Math.hypot(s.x - G3.x, s.z - G3.z); if (d < bd) { bd = d; best = { label: '🔮 돌 수수께끼 풀기', fn: function () { trialQuiz(s); } }; } }
    else s.lan.forEach(function (l, k) { const d = Math.hypot(l.x - G3.x, l.z - G3.z); if (!s.lit[k] && d < Math.min(bd, 2.4)) { bd = d; best = { label: '🏮 석등 불 켜기 (' + (s.lit[0] + s.lit[1] + s.lit[2]) + '/3)', fn: function () { lightLantern(s, k); } }; } });
  });
  return best;
}
function lightLantern(s, k) {
  const now = G3.t; if (s.t0 < 0) { s.t0 = now; DY.UI.toast('🏮 ' + TR_TIME + '초 안에 석등 3개를 모두 밝혀요!'); }
  s.lit[k] = 1; s.lan[k].fl.visible = true; fxTxt(DY.human().x, DY.human().y - 70, '🔥', '#ffb04a');
  if (s.lit[0] + s.lit[1] + s.lit[2] === 3) { s.t0 = -1; trialReward(s, '석등을 모두 밝혔어요!'); }
}
function trialUpdate(dt) {
  if (!DY || !TRIAL.sites.length) return; const p = DY.human(), era = DY.S.era, T = G3.t;
  TRIAL.sites.forEach(function (s) {
    const done = (p.trialH || []).indexOf(era + s.id) >= 0, near = Math.hypot(s.x - G3.x, s.z - G3.z) < 120; s.g.visible = near; s.beam.visible = !done;
    if (!done) s.beam.material.opacity = 0.22 + 0.08 * Math.sin(T * 1.8 + s.i); if (s.orb) { s.orb.visible = !done; s.orb.position.y = 1.5 + Math.sin(T * 2 + s.i) * 0.15; s.orb.rotation.y += dt; }
    if (s.kind === 'lantern') { if (s.t0 >= 0 && T - s.t0 > TR_TIME) { s.t0 = -1; s.lit = [0, 0, 0]; DY.UI.toast('불이 꺼졌어요. 다시 해 봐요!'); } s.lan.forEach(function (l, k) { l.fl.visible = done || !!s.lit[k]; }); }
  });
}
function trialQuizDone() {   // 훈련 퀴즈 창이 닫히면, 방금 푼 문제인지 보고 보상
  TRIAL.sites.forEach(function (s) { if (!s.pending) return; const p = DY.human(); if (p.seen[s.pending.key] === 'done') { const e = s.pending.era; s.pending = null; if (e === DY.S.era) trialReward(s, '수수께끼를 풀었어요!'); } else if (!DY.M.open) s.pending = null; });
}
