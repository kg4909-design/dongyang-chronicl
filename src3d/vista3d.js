/* ===================== 시선 유도: 야영지 연기 · 유적 빛기둥 · 봉수대 =====================
   원경에서도 보이도록 fog:false. 드로우콜: 연기 1 + 빛기둥 3 + 봉수대(건물 몇 개) 정도로 제한 */
const VISTA = { smoke: null, ruinBeams: [], towers: [], lit: {}, fogT: 0 };
(function () {
  if (!DY || !CBT) return;
  // --- 연기 기둥(야영지): InstancedMesh 하나로 모든 야영지 ---
  const PUFF = 5, MAXC = 40;
  const sg = new THREE.IcosahedronGeometry(1, 1), sm = new THREE.MeshBasicMaterial({ color: 0x6a6258, transparent: true, opacity: 0.34, depthWrite: false, fog: false });
  VISTA.smoke = new THREE.InstancedMesh(sg, sm, PUFF * MAXC); VISTA.smoke.frustumCulled = false; VISTA.smoke.count = 0; scene.add(VISTA.smoke);
  // --- 유적 빛기둥: 푸른 흰빛(마을 금빛과 구분) ---
  const bm = new THREE.MeshBasicMaterial({ color: 0x9be8ff, transparent: true, opacity: 0.3, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const bg = new THREE.CylinderGeometry(0.35, 1.1, 60, 8, 1, true); bg.translate(0, 30, 0);
  DY.WOBJ.filter(function (o) { return o.k === 'ruin'; }).forEach(function (r) { const m = new THREE.Mesh(bg, bm.clone()); m.position.set(r.x / TS, hgt(r.x / TS, r.y / TS), r.y / TS); m.frustumCulled = false; scene.add(m); VISTA.ruinBeams.push({ m: m, r: r }); });
  // --- 봉수대: 엔진(zelda.js)이 정한 6곳을 그대로 3D로 세운다 ---
  const picks = DY.ZEL.zeldaBeacons().map(function (b) { return [b.x / TS, b.y / TS, hgt(b.x / TS, b.y / TS), b]; });
  const stone = new THREE.MeshToonMaterial({ color: 0x8e8a7c }), wood = new THREE.MeshToonMaterial({ color: 0x6a4a2a }), fire = new THREE.MeshBasicMaterial({ color: 0xff9a2a }), amb = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.26, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const ag = new THREE.CylinderGeometry(0.22, 0.7, 45, 6, 1, true); ag.translate(0, 22, 0);
  picks.forEach(function (c, i) {
    const g = new THREE.Group(); g.position.set(c[0], c[2], c[1]);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, 1.0, 8), stone); base.position.y = 0.5; g.add(base);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 0.22), wood); l.position.set(s[0] * 0.9, 2.6, s[1] * 0.9); l.rotation.z = -s[0] * 0.07; l.rotation.x = s[1] * 0.07; g.add(l); });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.2, 0.35, 8), stone); top.position.y = 4.5; g.add(top);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.4, 6), fire); fl.position.y = 5.4; fl.visible = false; g.add(fl);
    const beam = new THREE.Mesh(ag, amb); beam.position.y = 4.6; g.add(beam);
    scene.add(g); VISTA.towers.push({ g: g, fl: fl, beam: beam, x: c[0], z: c[1], i: i, b: c[3] });
  });
})();
const _vm = new THREE.Matrix4(), _vq = new THREE.Quaternion(), _vp = new THREE.Vector3(), _vs = new THREE.Vector3();
function isLit(t) { return DY.human().beacons.indexOf(t.b.id) >= 0; }
function vistaUpdate(dt) {
  if (!DY || !CBT || !VISTA.smoke) return;
  const T = G3.t; let n = 0, wx = 0.9 + Math.sin(T * 0.07) * 0.3, CAP = VISTA.smoke.instanceMatrix.count;
  function puffs(x, y, z, h, speed, grow) { for (let k = 0; k < 5 && n < CAP; k++) { const u = (T * speed + k / 5) % 1; _vp.set(x + wx * u * h * 0.35, y + u * h, z + 0.2 * u * h); const sc = grow * (0.5 + u * 1.9); _vs.set(sc, sc, sc); _vm.compose(_vp, _vq, _vs); VISTA.smoke.setMatrixAt(n++, _vm); } }
  CBT.CB.camps.forEach(function (cm) { if (cm.cleared) return; const x = cm.x / TS, z = cm.y / TS; if (Math.abs(x - G3.x) > 260 || Math.abs(z - G3.z) > 260) return; puffs(x, hgt(x, z) + 1.2, z, 22, 0.07, 0.9); });
  let fogF = 0;
  VISTA.towers.forEach(function (t) {
    const on = isLit(t); t.fl.visible = on; t.beam.visible = !on;
    if (on) { t.fl.scale.set(1 + 0.2 * Math.sin(T * 13 + t.i), 1 + 0.3 * Math.sin(T * 9), 1); if (Math.abs(t.x - G3.x) < 260 && Math.abs(t.z - G3.z) < 260) puffs(t.x, t.g.position.y + 5.8, t.z, 30, 0.05, 1.2); fogF = Math.max(fogF, Math.max(0, 1 - Math.hypot(t.x - G3.x, t.z - G3.z) / 130)); }
  });
  VISTA.smoke.count = n; VISTA.smoke.instanceMatrix.needsUpdate = true;
  const ru = DY.human().ruins || [];
  VISTA.ruinBeams.forEach(function (b) { const done = ru.indexOf(DY.S.era + b.r.id) >= 0; b.m.visible = !done; if (!done) b.m.material.opacity = 0.26 + 0.07 * Math.sin(T * 1.7 + b.r.x); });
  VISTA.fogT += (fogF - VISTA.fogT) * Math.min(1, dt * 1.5); const fb = G3.fogBase || 175; scene.fog.far = fb + 130 * VISTA.fogT; scene.fog.near = fb * 0.26 + 40 * VISTA.fogT;
}
function vistaPrompt() {
  if (!DY || !VISTA.smoke) return null;
  if (INS.on || DLG.on || INS.busy || G3.dead) return null; let nd = 3.4, near = null;
  VISTA.towers.forEach(function (t) { if (isLit(t)) return; const d = Math.hypot(t.x - G3.x, t.z - G3.z); if (d < nd) { nd = d; near = t; } });
  return near;
}

/* ---- 낮밤: 게임 시계(DY.clockInfo)에 따라 하늘·안개·빛 색을 바꾼다(밤도 어린이가 길을 볼 만큼만 어둡게) ---- */
const _tint = document.createElement('div'); _tint.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;mix-blend-mode:multiply;background:#fff'; document.body.appendChild(_tint);
const SKY = { k: [1, 1, 1], t: 0, sun0: sun.intensity, hemi0: HEMI.intensity };
function skyTint(hr) {   // 낮=흰색, 새벽·저녁=따뜻한 주황, 밤=푸른 어둠
  const day = [1, 1, 1], warm = [1, 0.8, 0.68], night = [0.42, 0.5, 0.78];
  function mix(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
  if (hr >= 8 && hr < 16.5) return [day, 1];
  if (hr >= 16.5 && hr < 18.5) return [mix(day, warm, (hr - 16.5) / 2), 1 - 0.1 * (hr - 16.5) / 2];
  if (hr >= 18.5 && hr < 20.5) return [mix(warm, night, (hr - 18.5) / 2), 0.9 - 0.4 * (hr - 18.5) / 2];
  if (hr >= 20.5 || hr < 4.5) return [night, 0.5];
  if (hr < 6.5) return [mix(night, warm, (hr - 4.5) / 2), 0.5 + 0.4 * (hr - 4.5) / 2];
  return [mix(warm, day, (hr - 6.5) / 1.5), 0.9 + 0.1 * (hr - 6.5) / 1.5];
}
function skyUpdate(dt) {
  SKY.t -= dt; if (SKY.t > 0) return; SKY.t = 0.5; if (!DY || !DY.clockInfo) return;
  const r = skyTint(DY.clockInfo().hr), c = r[0], L = r[1];
  sky.material.color.setRGB(c[0], c[1], c[2]);
  scene.background.setRGB(FOGC.r * c[0], FOGC.g * c[1], FOGC.b * c[2]); scene.fog.color.copy(scene.background);
  _tint.style.background = 'rgb(' + Math.round(255 * (0.25 + 0.75 * c[0])) + ',' + Math.round(255 * (0.25 + 0.75 * c[1])) + ',' + Math.round(255 * (0.25 + 0.75 * c[2])) + ')';
  HEMI.intensity = SKY.hemi0 * (0.55 + 0.45 * L); sun.intensity = SKY.sun0 * L; sun.color.setRGB(c[0], Math.min(1, c[1] * 0.95), c[2] * 0.9);
}


/* ---- 숲 빛줄기: 낮에 나무가 빽빽한 곳 위쪽에 연한 빛 기둥(눈 부담 없는 아주 옅은 색, 안개 영향 없음) ---- */
const SHAFT = { list: [], t: 0, inited: false };
function shaftUpdate(dt) {
  if (!SHAFT.inited) { SHAFT.inited = true; const gm = new THREE.CylinderGeometry(0.35, 1.3, 12, 7, 1, true); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); m.visible = false; m.frustumCulled = false; scene.add(m); SHAFT.list.push({ m: m, x: 0, z: 0, ph: i * 1.7, on: 0 }); } }
  const hr = DY && DY.clockInfo ? DY.clockInfo().hr : 12, day = hr >= 7 && hr <= 17 ? 1 : 0;
  SHAFT.t -= dt; if (SHAFT.t <= 0) {
    SHAFT.t = 2.5; let k = 0; const used = [];
    if (day && G3.q !== 0) for (let tries = 0; tries < 40 && k < SHAFT.list.length; tries++) {
      const a = Math.random() * 6.283, r = 6 + Math.random() * 16, x = G3.x + Math.cos(a) * r, z = G3.z + Math.sin(a) * r; let n = 0;
      for (let i = 0; i < TREES.length; i++) { const t = TREES[i]; if (Math.abs(t.x / TS - x) < 5 && Math.abs(t.y / TS - z) < 5) n++; if (n >= 7) break; }
      if (n >= 7 && used.every(function (u) { return Math.hypot(u[0] - x, u[1] - z) > 7; })) { used.push([x, z]); SHAFT.list[k].x = x; SHAFT.list[k].z = z; SHAFT.list[k].m.position.set(x + 2.5, hgt(x, z) + 5.5, z); SHAFT.list[k].m.rotation.set(0, 0, 0.35); SHAFT.list[k].on = 1; k++; }
    }
    for (; k < SHAFT.list.length; k++) SHAFT.list[k].on = 0;
  }
  SHAFT.list.forEach(function (s) { const want = s.on ? 0.09 + 0.03 * Math.sin(G3.t * 0.8 + s.ph) : 0, o = s.m.material.opacity + (want - s.m.material.opacity) * Math.min(1, dt * 1.5); s.m.material.opacity = o; s.m.visible = o > 0.004; });
}


/* ---- 수채화 화풍 통일: 부드러운 색(채도·대비 살짝 낮춤, 따뜻한 톤) + 종이 질감 + 가장자리 번짐(비네트). 모든 그림에 한꺼번에 적용 ---- */
(function () {
  const cv = document.getElementById('gl'); if (cv) cv.style.filter = 'saturate(0.95) contrast(0.97) brightness(1.03)';
  const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 160, 160);
  for (let i = 0; i < 260; i++) { const x = Math.random() * 160, y = Math.random() * 160, r = 6 + Math.random() * 18, a = 0.008 + Math.random() * 0.016; g.fillStyle = 'rgba(150,125,90,' + a + ')'; for (let ox = -160; ox <= 160; ox += 160) for (let oy = -160; oy <= 160; oy += 160) { g.beginPath(); g.arc(x + ox, y + oy, r, 0, 7); g.fill(); } }
  for (let i = 0; i < 1800; i++) { g.fillStyle = 'rgba(110,95,70,' + (0.015 + Math.random() * 0.03) + ')'; g.fillRect(Math.random() * 160, Math.random() * 160, 1, 1); }
  const d = document.createElement('div'); d.id = 'paper'; d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:3;mix-blend-mode:multiply;opacity:.4;background:url(' + c.toDataURL() + ') repeat;background-size:160px 160px'; document.body.appendChild(d);
  const v = document.createElement('div'); v.id = 'vig'; v.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:3;background:radial-gradient(ellipse at center, rgba(255,255,255,0) 62%, rgba(130,105,80,.14) 100%);mix-blend-mode:multiply'; document.body.appendChild(v);
})();
