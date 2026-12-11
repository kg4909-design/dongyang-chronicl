/* ===================== 3D 전투 =====================
   전투 규칙(공격·구르기·막기·활·적 AI·보상)은 2D 엔진(combat.js/zelda.js)이 그대로 계산해요.
   여기서는 그 결과를 3D로 그려요: 적(사람·짐승·허수아비), 화살, 화약통, 야영지, 칼 휘두르기, 막기, 구르기, 숫자·체력 표시.
   좌표: 엔진 px → 3D (x/TS, 땅높이, y/TS). 엔진이 주인공을 밀면(구르기·밀려남·기절 후 마을) syncEngine 이 3D 위치에 반영해요. */
const CBT = DY ? DY.CBT : null, FACS3 = CBT ? CBT.FACS : {};
const cbRoot = new THREE.Group(); scene.add(cbRoot);
const FOE3 = new Map(), CAMP3 = new Map(), FXMAP = new Map();
const fxFloat = document.createElement('div'); fxFloat.id = 'fl3'; document.body.appendChild(fxFloat);
const bangTex = (function () { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#e53a2a'; g.strokeStyle = '#fff'; g.lineWidth = 6; g.font = 'bold 56px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('!', 32, 34); g.fillText('!', 32, 34); return new THREE.CanvasTexture(c); })();
const mkToon = function (col, em) { return new THREE.MeshToonMaterial({ color: col, gradientMap: TG, emissive: em || 0x000000 }); };
const M_WOOD = mkToon(0x8a5a2a), M_STRAW = mkToon(0xd9b64a), M_RED = mkToon(0xc0392b), M_GRAY = mkToon(0xd8dde6, 0x30343a);
const M_TELE = new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
function cbc() { return DY ? CBT.cbOf(DY.human()) : null; }

/* ---------- 허수아비 ---------- */
function mkDummy() {
  const g = new THREE.Group(), m = new THREE.Group(); g.add(m);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.7, 6), M_WOOD); post.position.y = 0.85; m.add(post);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.08), M_WOOD); bar.position.y = 1.25; m.add(bar);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.3), M_STRAW); body.position.y = 0.95; m.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), M_STRAW); head.position.y = 1.62; m.add(head);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.07, 10), M_RED); band.position.y = 1.7; m.add(band);
  return { g: g, m: m, kind: 'dummy', v: 0, ph: 0, face: 0, px: 0, pz: 0, mats: [] };
}
/* ---------- 사람 적: 주인공 모델을 복제해 옷 색을 입혀요 ---------- */
function mkFoeHuman(f, old) {
  if (!old && KK.ready && KK.n < KK.MAXN) { const k = mkFoeKK(f); if (k) return k; }
  if (!HM.model) return null;
  const F = FACS3[f.fk] || FACS3.bandit || { body: '#6b4a2a', hat: '#3a2a1a', acc: '#c0392b' }, big = f.type === 'brute';
  const sv = []; HM.model.traverse(function (o) { if (o.userData && o.userData.olFor) { sv.push([o, o.userData.olFor]); delete o.userData.olFor; } });   // 복제 시 순환 참조 방지
  const khOn = KH.on; if (khOn) kkHeroOld(true);
  const m = HM.model.clone(true); if (khOn) kkHeroOld(false); sv.forEach(function (q) { q[0].userData.olFor = q[1]; });
  const J = {}, mats = [], body = new THREE.Color(F.body).multiplyScalar(1.35), acc = new THREE.Color(F.acc);
  m.traverse(function (o) {
    J[o.name] = o; if (!o.isMesh || (o.material && o.material.side === THREE.BackSide)) return;
    const sl = o.userData.slot; o.material = o.material.clone(); mats.push(o.material);
    if (sl === 'top' || sl === 'bottom') o.material.color.copy(body); else if (sl === 'shoes') o.material.color.set(0x3a3228);
    o.visible = sl === 'top' || sl === 'bottom' || sl === 'shoes' || sl === 'skin' || sl === 'face' || sl === 'hair';
    if (o.visible === false) return;
  });
  const g = new THREE.Group(); g.add(m); const sc = big ? 1.35 : 1; g.scale.setScalar(sc);
  const hc = mkToon(new THREE.Color(F.hat)); let hat;
  if (F.hk === 'cone') { hat = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.26, 14), hc); hat.position.set(0, 0.42, 0); }   // 왜구: 삿갓
  else if (F.hk === 'band') { hat = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 6, 16), hc); hat.rotation.x = Math.PI / 2; hat.position.set(0, 0.3, 0); }   // 홍건·황건: 머리띠
  else if (F.hk === 'fur') { hat = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8, 0, 6.283, 0, 1.35), hc); hat.scale.set(1.12, 0.95, 1.12); hat.position.set(0, 0.32, 0); const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.1, 12), mkToon(0x5a4630)); fl.position.y = -0.08; hat.add(fl); }   // 북방: 털모자
  else { hat = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 8, 0, 6.283, 0, 1.3), hc); hat.position.set(0, 0.34, 0); }
  J.head && J.head.add(hat);
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.04, 6, 14), mkToon(acc)); sash.rotation.x = Math.PI / 2; sash.position.set(0, 0.38, 0); J.spine && J.spine.add(sash);
  if (f.type === 'archer') { const bow = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 5, 14, Math.PI), M_WOOD); bow.rotation.set(0, 0, Math.PI / 2); bow.position.set(0.0, -0.05, 0.1); J.elbowL && J.elbowL.add(bow); }
  else { const sw = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.02), M_GRAY); sw.position.y = -0.38; const gr = new THREE.Group(); gr.add(sw); gr.rotation.x = -1.2; gr.position.set(0, -0.12, 0); J.elbowR && J.elbowR.add(gr); }
  return { g: g, m: m, J: J, mats: mats, kind: 'human', v: 0, ph: Math.random() * 6, face: 0, px: f.x, pz: f.y, y0: J.hips ? J.hips.position.y : 0 };
}
function mkFoeBeast(f) {
  const o = mkAnimal(f.type); if (!o) return null; scene.remove(o.g); const g = o.g; g.scale.setScalar(FTYPEv(f).size * 1.0);
  const mats = []; g.traverse(function (n) { if (n.isMesh && n.material && n.material.side !== THREE.BackSide) { n.material = n.material.clone(); mats.push(n.material); } });
  return { g: g, J: o.J, mats: mats, kind: 'beast', sp: f.type, v: 0, ph: 0, face: 0, px: f.x, pz: f.y };
}
function mkFoeRider(f) {   // 북방 기마병: 말 + 위에 탄 병사
  const hs = mkAnimal('horse'); if (!hs) return null; scene.remove(hs.g); const hu = mkFoeHuman(f, true); if (!hu) return null;
  const g = hs.g; g.scale.setScalar(1.0); hu.g.scale.setScalar(0.72); hu.g.position.set(0, 1.0, -0.05); g.add(hu.g);
  const mats = []; g.traverse(function (n) { if (n.isMesh && n.material && n.material.side !== THREE.BackSide && hu.mats.indexOf(n.material) < 0) { n.material = n.material.clone(); mats.push(n.material); } });
  hu.J.legL && (hu.J.legL.rotation.x = -1.2, hu.J.legR.rotation.x = -1.2);
  return { g: g, J: hs.J, mats: mats.concat(hu.mats), kind: 'beast', sp: 'horse', v: 0, ph: 0, face: 0, px: f.x, pz: f.y, rider: hu };
}
function FTYPEv(f) { return CBT.FTYPE[f.type] || { size: 1, rng: 56, cone: 0.6, wind: 0.5 }; }
function mkTele(f, o) {
  const T0 = FTYPEv(f), grp = new THREE.Group(); let geo;
  if (f.type === 'archer') geo = new THREE.PlaneGeometry(1, 0.2); else if (f.type === 'brute') geo = new THREE.CircleGeometry(1, 28); else { const h = (T0.cone || 0.6) + 0.2; geo = new THREE.CircleGeometry(1, 18, -h, 2 * h); }
  const m = new THREE.Mesh(geo, M_TELE.clone()); m.rotation.x = -Math.PI / 2; m.position.y = 0.08; if (f.type === 'archer') m.position.x = 3; grp.add(m);
  const r = f.type === 'archer' ? 1 : (T0.rng + 12) / TS; if (f.type !== 'archer') m.scale.set(r, r, r); else m.scale.set(6, 1, 1);
  grp.visible = false; cbRoot.add(grp); o.tele = grp; o.teleM = m;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: bangTex, transparent: true, depthTest: false })); sp.scale.set(0.7, 0.7, 1); sp.visible = false; sp.renderOrder = 20; o.g.add(sp); o.bang = sp;
}
function disposeFoe(o) { if (o.kkn) KK.n--; cbRoot.remove(o.g); scene.remove(o.g); if (o.tele) cbRoot.remove(o.tele); o.mats.forEach(function (mt) { mt.dispose(); }); }
function foeFlash(o, on) { if (o.fl === on) return; o.fl = on; o.mats.forEach(function (mt) { if (mt.emissive) mt.emissive.setHex(on ? 0xffffff : (o.kind === 'human' ? 0x2a2622 : 0x1a1a1a)); }); }

function foePose(o, f, dt) {
  const T0 = FTYPEv(f), v = o.v, W = Math.min(1, v / 1.5), st = f.st;
  o.ph += dt * v * 2.4;
  if (o.kind === 'kk') { kkPose(o, f, dt); return; }
  if (o.kind === 'human') {
    const J = o.J, s = Math.sin(o.ph), c = Math.cos(o.ph);
    J.legL.rotation.x = -0.75 * s * W; J.legR.rotation.x = 0.75 * s * W; J.kneeL.rotation.x = (0.1 + 0.7 * Math.pow(Math.max(0, Math.cos(o.ph)), 1.3)) * W; J.kneeR.rotation.x = (0.1 + 0.7 * Math.pow(Math.max(0, -Math.cos(o.ph)), 1.3)) * W;
    J.armL.rotation.x = 0.5 * s * W; J.armR.rotation.x = -0.5 * s * W; J.elbowL.rotation.x = -0.3; J.elbowR.rotation.x = -0.3;
    J.hips.position.y = o.y0 + Math.abs(c) * 0.03 * W; J.spine.rotation.x = 0; J.spine.rotation.y = 0; J.head.rotation.x = 0;
    if (st === 'wind') { const k = Math.min(1, f.t / (T0.wind || 0.5)); J.armR.rotation.x = -0.4 - 2.3 * k; J.elbowR.rotation.x = -0.4; J.spine.rotation.x = -0.25 * k; if (f.type === 'archer') { J.armL.rotation.x = -1.5; J.armR.rotation.x = -1.2; } }
    else if (st === 'rec') { J.armR.rotation.x = -0.2; J.spine.rotation.x = 0.25; }
    else if (st === 'stag') { J.spine.rotation.x = -0.35; J.head.rotation.x = -0.3; J.armL.rotation.x = 0.8; J.armR.rotation.x = 0.8; }
  } else if (o.kind === 'beast') {
    const J = o.J, A = (SPEC[o.sp] || { A: 0.5 }).A, p = o.ph;
    [['FL', 0], ['BR', 0], ['FR', Math.PI], ['BL', Math.PI]].forEach(function (q) { const ph = p + q[1], L = J['leg' + q[0]], K = J['knee' + q[0]]; if (!L) return; L.rotation.x = -A * Math.sin(ph) * W; K.rotation.x = (0.1 + 0.9 * Math.pow(Math.max(0, Math.cos(ph)), 1.3)) * W * 0.9; });
    if (J.head) J.head.rotation.x = st === 'wind' ? -0.5 : (st === 'stag' ? 0.5 : 0.1); if (J.tail) J.tail.rotation.y = Math.sin(G3.t * 3) * 0.3;
    if (J.body) J.body.rotation.x = st === 'wind' ? 0.25 * Math.min(1, f.t / (T0.wind || 0.5)) : 0;
  }
}

function foesUpdate(dt) {
  const CB = CBT.CB; let cnt = FOE3.size; const seen = new Set();
  CB.foes.forEach(function (f) {
    if (f.dead < 0) return; const x = f.x / TS, z = f.y / TS, d = Math.hypot(x - G3.x, z - G3.z); if (d > 55) return;
    let o = FOE3.get(f);
    if (!o) { if (cnt >= 34) return; o = f.type === 'dummy' ? mkDummy() : f.type === 'rider' ? mkFoeRider(f) : (CBT.FTYPE[f.type] && CBT.FTYPE[f.type].beast ? mkFoeBeast(f) : mkFoeHuman(f)); if (!o) return; o.g.position.set(x, hgt(x, z), z); o.px = f.x; o.pz = f.y; cbRoot.add(o.g); if (o.kind !== 'dummy') mkTele(f, o); if (f.elite) { o.g.scale.multiplyScalar(1.3); if (o.J && o.J.head) { const cr = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 5, 10), mkToon(0xffc93a, 0x6a4a00)); cr.rotation.x = Math.PI / 2; cr.position.set(0, 0.46, 0); o.J.head.add(cr); } } FOE3.set(f, o); cnt++; }
    seen.add(f);
    const gy = Math.max(hgt(x, z), WATER_Y - 0.5), dx = f.x - o.px, dz = f.y - o.pz, mv = Math.hypot(dx, dz) / TS; o.px = f.x; o.pz = f.y;
    o.v += ((mv / Math.max(dt, 0.001)) - o.v) * Math.min(1, dt * 8); o.g.position.set(x, gy, z);
    let tf = o.face; if (mv > 0.0015) tf = Math.atan2(dx, dz); else if (f.st === 'chase' || f.st === 'wind' || f.st === 'rec') tf = Math.atan2(G3.x - x, G3.z - z);
    if (f.st === 'wind' && f.aim) tf = Math.atan2(f.aim.x, f.aim.y);
    let df = tf - o.face; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; o.face += df * Math.min(1, dt * 10); o.g.rotation.y = o.face;
    if (o.kind === 'dummy') { o.m.rotation.z = Math.sin(f.wob * 40) * f.wob * 0.9; foeFlash(o, false); return; }
    foePose(o, f, dt); foeFlash(o, f.flash > 0);
    if (o.rider) { const R = o.rider.J, k = f.st === 'wind' ? Math.min(1, f.t / (FTYPEv(f).wind || 0.5)) : 0; if (R.armR) { R.armR.rotation.x = -0.6 - 1.9 * k; R.elbowR.rotation.x = -0.5; R.armL.rotation.x = -0.5; R.spine.rotation.x = 0.12 + 0.2 * k; } }
    // 쓰러짐
    const body = o.kind === 'human' ? o.m : o.g; if (o.kind === 'kk') { body.rotation.x = 0; } else if (f.dead > 0) { const k = Math.min(1, (1.1 - f.dead) / 0.25); body.rotation.x = -1.45 * k; o.g.position.y = gy + (o.kind === 'human' ? 0.1 * k : 0); } else body.rotation.x = 0;
    // 예고 표시(빨간 부채꼴/원) · 느낌표
    if (o.tele) { const on = f.st === 'wind'; o.tele.visible = on; if (on) { o.tele.position.set(x, gy, z); o.tele.rotation.y = f.type === 'brute' ? 0 : -Math.atan2(f.aim.y, f.aim.x); o.teleM.material.opacity = 0.18 + 0.4 * Math.min(1, f.t / (FTYPEv(f).wind || 0.5)); } }
    if (o.bang) { o.bang.visible = f.bang > 0; o.bang.position.set(0, (o.kind === 'beast' ? 1.5 : 2.2), 0); }
  });
  FOE3.forEach(function (o, f) { if (!seen.has(f) || f.dead < 0) { disposeFoe(o); FOE3.delete(f); } });
}

/* ---------- 야영지(모닥불·천막·깃발) ---------- */
const campG = new THREE.ConeGeometry(0.8, 1.0, 5), flameG = new THREE.ConeGeometry(0.22, 0.6, 5), logG = new THREE.CylinderGeometry(0.05, 0.05, 0.6, 5);
function mkCamp(cm) {
  const g = new THREE.Group(), F = FACS3[cm.fac] || { acc: '#c0392b' };
  const tent = new THREE.Mesh(campG, mkToon(0xcdbb8a)); tent.position.set(1.6, 0.5, 0.3); g.add(tent);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 5), M_WOOD); pole.position.set(-1.4, 1.1, -0.4); g.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), new THREE.MeshBasicMaterial({ color: new THREE.Color(F.acc), side: THREE.DoubleSide })); flag.position.set(-1.05, 1.95, -0.4); g.add(flag);
  for (let i = 0; i < 3; i++) { const lg = new THREE.Mesh(logG, M_WOOD); lg.position.y = 0.08; lg.rotation.set(Math.PI / 2, 0, i * 1.05); g.add(lg); }
  const fl = new THREE.Mesh(flameG, new THREE.MeshBasicMaterial({ color: 0xff9a2a })); fl.position.y = 0.42; g.add(fl);
  const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.3, 6, 5), new THREE.MeshBasicMaterial({ color: 0xcfcfcf, transparent: true, opacity: 0.45, depthWrite: false })); g.add(smoke);
  return { g: g, fl: fl, smoke: smoke };
}
function campsUpdate(dt) {
  CBT.CB.camps.forEach(function (cm) {
    const x = cm.x / TS, z = cm.y / TS, d = Math.hypot(x - G3.x, z - G3.z); let o = CAMP3.get(cm);
    if (d > 70) { if (o) o.g.visible = false; return; }
    if (!o) { o = mkCamp(cm); o.g.position.set(x, hgt(x, z), z); cbRoot.add(o.g); CAMP3.set(cm, o); } o.g.visible = true;
    o.fl.scale.set(1 + 0.2 * Math.sin(G3.t * 14 + x), 1 + 0.3 * Math.sin(G3.t * 11), 1); o.fl.visible = true; o.smoke.position.set(0, 1.2 + ((G3.t * 0.5) % 2), 0); o.smoke.visible = !cm.cleared; o.smoke.material.opacity = 0.45 * (1 - ((G3.t * 0.5) % 2) / 2);
  });
}

/* ---------- 화살·화약통·사과 ---------- */
const arrG = new THREE.CylinderGeometry(0.025, 0.025, 0.8, 4); arrG.rotateX(Math.PI / 2);
const arrM = new THREE.MeshBasicMaterial({ color: 0xf2e2b0 }), parrM = new THREE.MeshBasicMaterial({ color: 0xfff6a0 });
const POOL = { ar: [], pa: [], bar: [], ap: [], sp: null };
function poolGet(list, i, make) { let o = list[i]; if (!o) { o = make(); list[i] = o; cbRoot.add(o); } o.visible = true; return o; }
const barG = new THREE.CylinderGeometry(0.34, 0.34, 0.7, 8), apG = new THREE.SphereGeometry(0.14, 7, 5), apM = new THREE.MeshToonMaterial({ color: 0xd8342a, gradientMap: TG });
function projUpdate() {
  const CB = CBT.CB; let n = 0;
  CB.arrows.forEach(function (a) { if (n >= 24) return; const o = poolGet(POOL.ar, n++, function () { return new THREE.Mesh(arrG, arrM); }); o.position.set(a.x / TS, hgt(a.x / TS, (a.y + 18) / TS) + 1.0, (a.y + 18) / TS); o.rotation.y = Math.atan2(a.vx, a.vy); });
  for (let i = n; i < POOL.ar.length; i++) POOL.ar[i].visible = false; n = 0;
  CB.parrows.forEach(function (a) { if (n >= 24) return; const o = poolGet(POOL.pa, n++, function () { return new THREE.Mesh(arrG, parrM); }); o.position.set(a.x / TS, hgt(a.x / TS, (a.y + 16) / TS) + 1.0, (a.y + 16) / TS); o.rotation.y = Math.atan2(a.vx, a.vy); });
  for (let i = n; i < POOL.pa.length; i++) POOL.pa[i].visible = false; n = 0;
  CB.barrels.forEach(function (b) { if (b.gone || n >= 40) return; const x = b.x / TS, z = b.y / TS; if (Math.hypot(x - G3.x, z - G3.z) > 50) return; const o = poolGet(POOL.bar, n++, function () { return new THREE.Mesh(barG, new THREE.MeshToonMaterial({ color: 0x9a5a2a, gradientMap: TG, emissive: 0x000000 })); }); o.position.set(x, hgt(x, z) + 0.35, z); const f = b.fuse >= 0; o.material.emissive.setHex(f && Math.sin(G3.t * 30) > 0 ? 0xff2a1a : 0x000000); o.scale.setScalar(f ? 1 + 0.1 * Math.sin(G3.t * 30) : 1); });
  for (let i = n; i < POOL.bar.length; i++) POOL.bar[i].visible = false; n = 0;
  CB.apples.forEach(function (a) { if (n >= 12) return; const x = a.x / TS, z = a.y / TS; const o = poolGet(POOL.ap, n++, function () { return new THREE.Mesh(apG, apM); }); o.position.set(x, hgt(x, z) + 0.15, z); });
  for (let i = n; i < POOL.ap.length; i++) POOL.ap[i].visible = false;
}

/* ---------- 효과: 베기 호·충격파·폭발·숫자 ---------- */
function fxUpdate(dt) {
  const CB = CBT.CB, live = new Set(); const pts = []; const cam = camera;
  CB.fx.forEach(function (fx) {
    live.add(fx); let o = FXMAP.get(fx);
    if (fx.k === 'num') {
      if (!o) { o = document.createElement('div'); o.className = 'fnum'; o.textContent = fx.txt; o.style.color = fx.col; fxFloat.appendChild(o); FXMAP.set(fx, o); }
      const wx = fx.x / TS, wz = (fx.y + 48) / TS; SAYV.set(wx, hgt(wx, wz) + 1.7 + fx.t * 1.3, wz).project(cam);
      if (SAYV.z > 1) o.style.display = 'none'; else { o.style.display = 'block'; o.style.left = ((SAYV.x * 0.5 + 0.5) * innerWidth) + 'px'; o.style.top = ((-SAYV.y * 0.5 + 0.5) * innerHeight) + 'px'; o.style.opacity = Math.max(0, 1 - fx.t / 0.9); }
    } else if (fx.k === 'slash') {
      if (!o) { const A = fx.a, h = fx.half, r = fx.r / TS; o = new THREE.Mesh(new THREE.RingGeometry(r * 0.8, r * 0.98, 24, 1, -A - h, 2 * h), new THREE.MeshBasicMaterial({ color: fx.big ? 0xffd45a : 0xeaf6ff, transparent: true, side: THREE.DoubleSide, depthWrite: false })); o.rotation.x = -Math.PI / 2 + 0.3; o.position.set(fx.x / TS, hgt(G3.x, G3.z) + 0.8, (fx.y + 16) / TS); cbRoot.add(o); FXMAP.set(fx, o); }
      o.material.opacity = Math.max(0, 0.7 * (1 - fx.t / 0.22)); o.position.set(G3.x, G3.y + 0.45, G3.z);
    } else if (fx.k === 'ring' || fx.k === 'boom') {
      if (!o) { o = fx.k === 'ring' ? new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 28), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, side: THREE.DoubleSide, depthWrite: false })) : new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, depthWrite: false })); if (fx.k === 'ring') o.rotation.x = -Math.PI / 2; o.position.set(fx.x / TS, hgt(fx.x / TS, fx.y / TS) + 0.15, fx.y / TS); cbRoot.add(o); FXMAP.set(fx, o); }
      const k = Math.min(1, fx.t / (fx.k === 'ring' ? 0.26 : 0.5)), R = (fx.k === 'ring' ? 90 : 95) / TS * (0.3 + 0.7 * k); o.scale.setScalar(R); o.material.opacity = 0.8 * (1 - k);
    } else if (fx.k === 'sp') { pts.push(fx.x / TS, hgt(fx.x / TS, fx.y / TS) + 0.9, fx.y / TS); }
  });
  FXMAP.forEach(function (o, fx) { if (live.has(fx)) return; if (o.parentNode) o.parentNode.removeChild(o); else { cbRoot.remove(o); o.geometry.dispose(); o.material.dispose(); } FXMAP.delete(fx); });
  if (!POOL.sp) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(96 * 3), 3)); POOL.sp = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff2a0, size: 0.16, depthWrite: false, map: DOTTEX, transparent: true, alphaTest: 0.3 })); POOL.sp.frustumCulled = false; cbRoot.add(POOL.sp); }
  const a = POOL.sp.geometry.attributes.position, n = Math.min(96, pts.length / 3); for (let i = 0; i < n * 3; i++) a.array[i] = pts[i]; POOL.sp.geometry.setDrawRange(0, n); a.needsUpdate = true;
}

/* ---------- 적 체력 표시 ---------- */
const tagEls = []; for (let i = 0; i < 6; i++) { const e = document.createElement('div'); e.className = 'ftag'; e.innerHTML = '<i></i>'; e.style.display = 'none'; fxFloat.appendChild(e); tagEls.push(e); }
function tagsUpdate() {
  let n = 0; FOE3.forEach(function (o, f) {
    if (n >= 6 || f.type === 'dummy' || f.dead || (f.hp >= f.hpMax && !f.elite)) return; const x = f.x / TS, z = f.y / TS; SAYV.set(x, hgt(x, z) + (o.kind === 'beast' ? 1.7 : 2.4) * (FTYPEv(f).size || 1), z).project(camera); if (SAYV.z > 1) return;
    const e = tagEls[n++]; e.style.display = 'block'; e.style.left = ((SAYV.x * 0.5 + 0.5) * innerWidth) + 'px'; e.style.top = ((-SAYV.y * 0.5 + 0.5) * innerHeight) + 'px'; e.firstChild.style.width = Math.max(0, f.hp / f.hpMax * 100) + '%'; if (f.elite) e.setAttribute('data-n', '⭐ ' + f.nm); else e.removeAttribute('data-n');
  });
  for (let i = n; i < 6; i++) tagEls[i].style.display = 'none';
}

/* ---------- 주인공: 칼·방패·구르기·기절 자세 ---------- */
let swordG = null, shieldG = null;
const DOTTEX = (function () { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 2, 16, 16, 15); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(16, 16, 15, 0, 6.283); g.fill(); return new THREE.CanvasTexture(c); })();
let swordHand = false, shT = 0;
function heroGear() {
  if (swordG || !HJ.elbowR || !HM.model) return;
  const steel = mkToon(0xe8edf5, 0x3a4048), gold = mkToon(0xd9b04a, 0x2a2210);
  swordG = new THREE.Group();
  const bl = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.62, 0.022), steel); bl.position.y = 0.4;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.0375, 0.12, 4), steel); tip.rotation.y = Math.PI / 4; tip.scale.set(1, 1, 0.3); tip.position.y = 0.77;
  const gd = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.06), gold); gd.position.y = 0.085;
  const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.16, 6), M_WOOD);
  const pm = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), gold); pm.position.y = -0.09;
  swordG.add(bl, tip, gd, gr, pm); swordG.visible = true; HM.model.add(swordG);
  // 방패: 평소엔 등에 걸고, 막기를 누르면 앞으로 든다
  shieldG = new THREE.Group();
  const fc = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 14), mkToon(0x9a6a2a)); fc.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.03, 5, 16), mkToon(0x5a3a18)); const boss = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), gold); boss.position.z = 0.045; boss.scale.z = 0.6;
  const cr = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.012), mkToon(0xc0392b)); cr.position.z = 0.03;
  shieldG.add(fc, rim, boss, cr); HM.model.add(shieldG);
}
function placeGear(c, dt) {
  const drawn = c.swing > 0 || c.fight > 0 || c.guard;
  if (drawn && !swordHand) { swordHand = true; HJ.elbowR.add(swordG); swordG.position.set(0.0, -0.15, 0.0); swordG.rotation.set(1.05, 0, 0); }
  else if (!drawn && swordHand) { swordHand = false; HJ.hips.add(swordG); swordG.position.set(0.2, 0.05, 0.03); swordG.rotation.set(-2.2, 0, 0.15); }
  if (!swordHand && swordG.parent !== HJ.hips) { HJ.hips.add(swordG); swordG.position.set(0.2, 0.05, 0.03); swordG.rotation.set(-2.2, 0, 0.15); }
  shT += ((c.guard ? 1 : 0) - shT) * Math.min(1, dt * 14);
  const k = shT, e = k * k * (3 - 2 * k);
  // 등(0) → 앞(1)
  shieldG.position.set(0.0 + 0.12 * e, 0.46 + 0.04 * e, -0.2 + 0.5 * e);
  shieldG.rotation.set(0.25 * (1 - e), Math.PI * (1 - e), 0.0);
  shieldG.scale.setScalar(0.7 + 0.3 * e);
}
function heroCombatPose(dt) {
  const c = cbc(); if (!c || !HM.model) return; heroGear(); if (!swordG) return; placeGear(c, dt); const J = HJ, mdl = HM.model;
  const swing = c.swing > 0, dur = c.combo === 3 ? 0.42 : 0.3, pr = swing ? 1 - c.swing / dur : 0;
  if (swing) { const e = pr * pr * (3 - 2 * pr); J.armR.rotation.x = -2.7 + 2.8 * e; J.armR.rotation.z = -0.2; J.elbowR.rotation.x = -0.35; J.spine.rotation.y = (c.combo === 2 ? -1 : 1) * 0.5 * (1 - e); J.armL.rotation.x = -0.4 + 0.5 * e; }
  if (c.guard) { J.armL.rotation.x = -1.25; J.elbowL.rotation.x = -1.1; J.armL.rotation.z = 0.15; J.armR.rotation.x = -0.55; J.elbowR.rotation.x = -0.9; J.armR.rotation.z = -0.15; }
  else if (!swing && c.fight > 0) { J.armR.rotation.x = -0.7; J.elbowR.rotation.x = -0.8; J.armR.rotation.z = -0.1; }
  else if (c.bowCd > 0.4) { J.armL.rotation.x = -1.55; J.elbowL.rotation.x = -0.1; J.armR.rotation.x = -1.0; J.elbowR.rotation.x = -1.6; }
  if (c.rollT > 0) { const pr2 = 1 - c.rollT / 0.34; mdl.rotation.x = pr2 * 6.283; mdl.position.y = 0.5 * Math.sin(pr2 * Math.PI); G3.rolling = 1; }
  else if (c.stunT > 0) { mdl.rotation.x += (-1.45 - mdl.rotation.x) * Math.min(1, dt * 10); mdl.position.y = 0.14; G3.rolling = 0; }
  else { mdl.rotation.x += (0 - mdl.rotation.x) * Math.min(1, dt * 14); if (Math.abs(mdl.rotation.x) < 0.02) mdl.rotation.x = 0; mdl.position.y += (0 - mdl.position.y) * Math.min(1, dt * 14); G3.rolling = 0; }
  if (c.inv > 0 && c.rollT <= 0 && c.stunT <= 0 && c.inv < 1.0 && CBT.CB.hurt > 0) { /* 맞은 직후 깜빡임 */ mdl.visible = Math.sin(G3.t * 40) > -0.3; } else mdl.visible = true;
}

/* ---------- 체력(하트)·스태미나 표시 ---------- */
let lastHeartStr = '';
function hudCombat() {
  const p = DY.human(), c = CBT.cbOf(p), mx = CBT.pHpMax(p); let s = ''; for (let i = 0; i < mx; i++) s += i < c.hp ? '❤️' : '🖤';
  if (s !== lastHeartStr) { lastHeartStr = s; $('hearts').textContent = s; }
  const sb = $('sta'), k = Math.max(0, Math.min(100, c.sta)); sb.style.display = (k < 99.5 || c.guard) ? 'block' : 'none'; sb.firstChild.style.width = k + '%'; sb.classList.toggle('low', c.staLock > 0 || k < 25);
}

/* ---------- 매 프레임 ---------- */
let camShake = 0;
/* ---- 칼 궤적·착지 먼지(가벼운 한 번짜리 효과; 재사용 없이 만들고 끝나면 정리) ---- */
const VFX = []; let vfxSwing = 0;
function vfxRing(x, y, z, o) {
  const m = new THREE.Mesh(new THREE.RingGeometry(o.r0, o.r1, 20, 1, o.a0 || 0, o.al || 6.2832), new THREE.MeshBasicMaterial({ color: o.col, transparent: true, opacity: o.op, side: THREE.DoubleSide, depthWrite: false, depthTest: !!o.flat, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  m.renderOrder = 20; const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = o.ry || 0; if (o.flat) m.rotation.x = -Math.PI / 2; else m.rotation.z = o.rz || 0; g.add(m); scene.add(g); VFX.push({ g: g, m: m, t: 0, life: o.life * (window.__vfxSlow || 1), op: o.op, s0: o.s0 || 1, s1: o.s1 || 1.2, rise: o.rise || 0 });
}
function vfxSlash(c) { const f = G3.face, k = c.combo || 1; vfxRing(G3.x + Math.sin(f) * 0.9, G3.y + 1.05, G3.z + Math.cos(f) * 0.9, { r0: 0.85, r1: 1.4, a0: 0.4, al: 2.4, col: k === 3 ? 0xffc24a : 0xffffff, op: 0.95, add: false, ry: f, rz: k === 2 ? 2.6 : (k === 3 ? 1.57 : 0.5), life: k === 3 ? 0.3 : 0.22, s0: 0.85, s1: 1.15 }); }
function vfxLand(x, y, z, p) { const k = Math.min(1, p); vfxRing(x, y + 0.08, z, { r0: 0.35, r1: 0.6, col: 0xd9c9a4, op: 0.6, flat: true, life: 0.45, s0: 0.6, s1: 2.4 + k }); vfxRing(x, y + 0.2, z, { r0: 0.2, r1: 0.34, col: 0xeee3c8, op: 0.45, flat: true, life: 0.55, s0: 0.5, s1: 1.8 + k, rise: 0.5 }); }
function vfxUpdate(dt) {
  for (let i = VFX.length - 1; i >= 0; i--) { const v = VFX[i]; v.t += dt; const u = v.t / v.life; if (u >= 1) { scene.remove(v.g); v.m.geometry.dispose(); v.m.material.dispose(); VFX.splice(i, 1); continue; } const s = v.s0 + (v.s1 - v.s0) * (1 - (1 - u) * (1 - u)); v.g.scale.setScalar(s); v.m.material.opacity = v.op * (1 - u); v.g.position.y += v.rise * dt; }
  const cc = cbc(); const sw = cc && cc.swing > 0 ? 1 : 0; if (sw && !vfxSwing && cc.wuse !== 'axe-none') { vfxSlash(cc); if (window.__sfx) window.__sfx('swing'); } vfxSwing = sw;
}
window.__vfxLand = function (x, y, z, p) { vfxLand(x, y, z, p); if (window.__sfx) window.__sfx('land'); }; window.__vfxSlash = function () { vfxSlash(cbc()); };
function combatFrame(dt) {
  if (!CBT) return;
  vfxUpdate(dt);
  foesUpdate(dt); campsUpdate(dt); projUpdate(); fxUpdate(dt); tagsUpdate(); hudCombat();
  camShake = CBT.CB.shake || 0;
}
