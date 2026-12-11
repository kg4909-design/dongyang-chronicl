/* ===================== 물리엔진(cannon-es): 바위 캐면 나오는 돌·광석 조각 =====================
   조각은 진짜 물리로 튀고 구르고 쌓이며, 주인공 몸(움직이는 구)에 밀려 굴러가요.
   땅(높이지도)은 엔진이 모르는 지형이라, 매 걸음 hgt()로 바닥 접촉을 직접 풀어 줘요.
   조각 근처의 큰 바위는 정지 구(球)로 잠깐 등록해서 조각이 바위를 뚫지 않게 해요. */
const PH = { w: null, hero: null, items: [], statics: [], mat: null, acc: 0, max: 24 };
function phInit() {
  if (PH.w || !window.CANNON) return !!PH.w; const C = window.CANNON;
  PH.w = new C.World({ gravity: new C.Vec3(0, -18, 0) }); PH.w.broadphase = new C.SAPBroadphase(PH.w); PH.w.allowSleep = true;
  PH.mat = new C.Material('item'); PH.w.addContactMaterial(new C.ContactMaterial(PH.mat, PH.mat, { friction: 0.5, restitution: 0.35 }));
  PH.hero = new C.Body({ mass: 0, type: C.Body.KINEMATIC, material: PH.mat }); PH.hero.addShape(new C.Sphere(0.5)); PH.w.addBody(PH.hero); return true;
}
const PH_GEO = {}, PH_MAT = {};
function phMesh(k) {
  if (!PH_GEO.stone) { PH_GEO.stone = new THREE.DodecahedronGeometry(0.2, 0); PH_GEO.ore = new THREE.OctahedronGeometry(0.22, 0); PH_MAT.stone = mkToon(0xa9aeb5, 0x15130f); PH_MAT.ore = mkToon(0xd89a52, 0x3a2208); }
  let m; const tp = KK.tp && KK.tp[k];
  if (tp) { m = new THREE.Mesh(tp.geometry, PH_MAT['k' + k] || (PH_MAT['k' + k] = new THREE.MeshToonMaterial({ map: tp.material.map, gradientMap: TG, emissive: 0x2a2622 }))); m.scale.setScalar(k === 'ore' ? 2.6 : 0.34); }
  else m = new THREE.Mesh(PH_GEO[k], PH_MAT[k]);
  world.add(m); return m;
}
function phStaticsAround(x, z) {   // 이 둘레의 큰 바위를 정지 구로 등록
  const C = window.CANNON, sp2 = 1.3, i0 = Math.floor(x / sp2) - 3, i1 = Math.floor(x / sp2) + 3, j0 = Math.floor(z / sp2) - 3, j1 = Math.floor(z / sp2) + 3;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    if (hash2(i, j, 71) >= 0.1) continue; const id = i + ',' + j; if (PH.statics.some(function (s) { return s.id === id; })) continue;
    const rx = (i + hash2(i, j, 72)) * sp2, rz = (j + hash2(i, j, 73)) * sp2, tt = tileT(Math.floor(rx), Math.floor(rz)); if (tt !== T.GRASS && tt !== T.SAND) continue; const h = hgt(rx, rz); if (h < 0.02 || h > 6) continue;
    const sc = 0.8 + hash2(i, j, 75) * 1.0, r = 0.62 * sc, b = new C.Body({ mass: 0, type: C.Body.STATIC, material: PH.mat }); b.addShape(new C.Sphere(r)); b.position.set(rx, h + r * 0.55, rz); PH.w.addBody(b); PH.statics.push({ id: id, b: b });
  }
}
function phSpawn(kind, x, z, ox, oz, sc) {   // (x,z) 바위 중심, (ox,oz) 튀어나갈 방향(단위)
  if (!phInit()) return false; const C = window.CANNON; if (PH.items.length >= PH.max) phRemove(PH.items[0]);
  phStaticsAround(x, z); const b = new C.Body({ mass: 0.3, material: PH.mat, linearDamping: 0.15, angularDamping: 0.3 }); b.addShape(new C.Sphere(0.2));
  const sp = 0.9 + Math.random() * 0.6, a = (Math.random() - 0.5) * 1.6, ca = Math.cos(a), sa = Math.sin(a), dx = ox * ca - oz * sa, dz = ox * sa + oz * ca;
  b.position.set(x + dx * 0.3, hgt(x, z) + 1.5 * (sc || 1), z + dz * 0.3); b.velocity.set(dx * (1.4 + sp), 2.8 + Math.random() * 1.2, dz * (1.4 + sp)); b.angularVelocity.set(Math.random() * 8, Math.random() * 8, Math.random() * 8);
  PH.w.addBody(b); PH.items.push({ k: kind, b: b, m: phMesh(kind), age: 0 }); return true;
}
function phRemove(it) { PH.w.removeBody(it.b); world.remove(it.m); const i = PH.items.indexOf(it); if (i >= 0) PH.items.splice(i, 1); }
function phPick(it) {
  const p = DY.human(); p.gather = p.gather || {}; const have = p.gather[it.k] || 0;
  if (have >= 9) { if (!it.full) { it.full = 1; fxTxt(G3.x * TS, G3.z * TS - 50, (it.k === 'ore' ? '광석' : '돌') + '은 더 들 수 없어요 (최대 9개)', '#ffb04a'); } return false; }
  p.gather[it.k] = have + 1; fxTxt(it.b.position.x * TS, it.b.position.z * TS - 40, (it.k === 'ore' ? '⛏️ 광석 +1' : '🪨 돌 +1'), '#ffe9b0'); DY.UI.emit('hud'); phRemove(it); return true;
}
function phUpdate(dt) {
  if (!PH.w || INS.on) return; const C = window.CANNON, H = PH.hero;
  H.position.set(G3.x, G3.y + 0.5, G3.z); H.velocity.set(G3.vx || 0, 0, G3.vz || 0);
  PH.w.step(1 / 60, dt, 3);
  for (let i = PH.items.length - 1; i >= 0; i--) {
    const it = PH.items[i], b = it.b; it.age += dt;
    const g = hgt(b.position.x, b.position.z) + 0.2, wet = depthAt(b.position.x, b.position.z) > 0.25;
    if (b.position.y < g) { b.position.y = g; if (b.velocity.y < 0) b.velocity.y = Math.abs(b.velocity.y) > 1.2 ? -b.velocity.y * 0.35 : 0; b.velocity.x *= wet ? 0.5 : 0.93; b.velocity.z *= wet ? 0.5 : 0.93; b.angularVelocity.scale(0.9, b.angularVelocity); }
    it.m.position.set(b.position.x, b.position.y, b.position.z); it.m.quaternion.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
    const d = Math.hypot(b.position.x - G3.x, b.position.z - G3.z);
    if (it.age > 0.8 && d < 1.25 && Math.abs(b.position.y - G3.y) < 1.6) { phPick(it); continue; }
    if (it.age > 120) phRemove(it);
  }
  if (!PH.items.length && PH.statics.length) { PH.statics.forEach(function (s) { PH.w.removeBody(s.b); }); PH.statics.length = 0; }
}
