/* ===================== 3D 본체: 장면·카메라·조작·성능 자동 조절 ===================== */
const $ = function (id) { return document.getElementById(id); };
const G3 = { yaw: 0.6, pitch: 0.42, dist: 7.5, x: 0, z: 0, y: 0, vx: 0, vz: 0, spd: 0, face: 0, walk: 0, t: 0, ix: 0, iz: 0, pr: 1, q: 'auto', maxPr: 1, ms: 16, fpsN: 0, fpsT: 0, started: 0, kd: {}, intro: 0, tri: 0, calls: 0 };
const REGCOL = { kr: 0x3d6a8a, cn: 0xb8392e, jp: 0x4a4a56 };
const canvas = $('gl'), renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, powerPreference: 'high-performance' });
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 1, 0.2, 400);
const FOGC = new THREE.Color(0xd9ecf7); scene.background = FOGC.clone(); scene.fog = new THREE.Fog(FOGC, 45, 175);
scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x8a8a40, 1.0)); const sun = new THREE.DirectionalLight(0xffdfa0, 1.25); sun.position.set(-0.5, 0.85, 0.35); scene.add(sun);
const TG = (function () { const d = new Uint8Array([150, 205, 255]), t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat, THREE.UnsignedByteType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const mTerrain = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: TG });
const world = new THREE.Group(); scene.add(world);
/* ---- 하늘 · 구름 · 물 ---- */
const sky = (function () { const g = new THREE.SphereGeometry(300, 16, 10), p = g.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color(0xd9ecf7), b = new THREE.Color(0x4f9ee0), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { const t = Math.max(0, Math.min(1, p.getY(i) / 220)); c.copy(a).lerp(b, Math.pow(t, 0.6)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; scene.add(m); return m; })();
const clouds = new THREE.Group(); (function () { const g = new THREE.IcosahedronGeometry(1, 0), m = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.92 }); for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(g, m), a = i * 2.4, r = 70 + (i % 5) * 28; c.position.set(Math.cos(a) * r, 55 + (i % 3) * 7, Math.sin(a) * r); c.scale.set(10 + (i % 4) * 4, 3 + (i % 3), 6 + (i % 3) * 2); clouds.add(c); } scene.add(clouds); })();
const water = (function () { const m = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), new THREE.MeshBasicMaterial({ color: 0x4aa8d8, transparent: true, opacity: 0.8 })); m.rotation.x = -Math.PI / 2; m.position.y = -0.18; scene.add(m); return m; })();
/* ---- 나무 (인스턴싱) ---- */
const pineG = new THREE.ConeGeometry(0.95, 2.6, 6); pineG.translate(0, 2.4, 0); const roundG = new THREE.IcosahedronGeometry(1.15, 0); roundG.translate(0, 2.3, 0); const trunkG = new THREE.CylinderGeometry(0.16, 0.22, 1.5, 5); trunkG.translate(0, 0.75, 0);
const TMAX = 3200, pines = new THREE.InstancedMesh(pineG, new THREE.MeshToonMaterial({ gradientMap: TG,  color: 0xffffff }), TMAX), rounds = new THREE.InstancedMesh(roundG, new THREE.MeshToonMaterial({ gradientMap: TG,  color: 0xffffff }), TMAX), trunks = new THREE.InstancedMesh(trunkG, new THREE.MeshToonMaterial({ gradientMap: TG,  color: 0x7a5230 }), TMAX * 2);
[pines, rounds, trunks].forEach(function (m) { m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); world.add(m); });
const TCH = new Map(); TREES.forEach(function (o) { const k = Math.floor(o.x / TS / CS) + ',' + Math.floor(o.y / TS / CS); (TCH.get(k) || TCH.set(k, []).get(k)).push(o); });
const dm = new THREE.Object3D(), tc = new THREE.Color(); let treeKey = '';
function refreshTrees(ccx, ccz, rad) {
  const key = ccx + ',' + ccz + ',' + rad; if (key === treeKey) return; treeKey = key; let np = 0, nr = 0, nt = 0;
  for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) { const L = TCH.get((ccx + dx) + ',' + (ccz + dz)); if (!L) continue; for (let q = 0; q < L.length; q++) {
    const o = L[q], x = o.x / TS, z = o.y / TS - 0.25, h = hgt(x, z), r = hash2(o.x, o.y, 3), s = 0.4 + r * 0.35;
    if (np + nr >= TMAX - 1) break; dm.position.set(x, h - 0.05, z); dm.rotation.set(0, r * 6.28, 0); dm.scale.set(s, s * (0.9 + r * 0.4), s); dm.updateMatrix();
    trunks.setMatrixAt(nt++, dm.matrix);
    if (o.v === 1) { pines.setMatrixAt(np, dm.matrix); tc.setHSL(0.36 + r * 0.04, 0.45, 0.24 + r * 0.1); pines.setColorAt(np++, tc); } else { rounds.setMatrixAt(nr, dm.matrix); tc.setHSL(0.24 + r * 0.08, 0.5, 0.34 + r * 0.1); rounds.setColorAt(nr++, tc); } } }
  pines.count = np; rounds.count = nr; trunks.count = nt; [pines, rounds, trunks].forEach(function (m) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
}
/* ---- 마을 건물 (인스턴싱) ---- */
(function () {
  const wallG = new THREE.BoxGeometry(1, 1, 1); wallG.translate(0, 0.5, 0); const roofG = new THREE.ConeGeometry(0.75, 1, 4); roofG.rotateY(Math.PI / 4); roofG.translate(0, 0.5, 0);
  const N = BUILD.length, walls = new THREE.InstancedMesh(wallG, new THREE.MeshToonMaterial({ gradientMap: TG,  color: 0xffffff }), N), roofs = new THREE.InstancedMesh(roofG, new THREE.MeshToonMaterial({ gradientMap: TG,  color: 0xffffff }), N), o3 = new THREE.Object3D(), col = new THREE.Color();
  BUILD.forEach(function (b, i) {
    const x = b.x / TS, z = b.y / TS, h = hgt(x, z), big = b.k === 'main', gate = b.k === 'gate', w = big ? 6 : gate ? 5 : 2.8, d = big ? 4.4 : gate ? 1.6 : 2.4, hh = big ? 2.8 : gate ? 3.2 : 1.8;
    o3.position.set(x, h, z); o3.rotation.set(0, 0, 0); o3.scale.set(w, hh, d); o3.updateMatrix(); walls.setMatrixAt(i, o3.matrix); col.setHex(gate ? 0x9a9a98 : 0xefe3c4); walls.setColorAt(i, col);
    o3.position.set(x, h + hh, z); o3.scale.set(w * 1.5, big ? 2.2 : gate ? 1.4 : 1.4, d * 1.55); o3.updateMatrix(); roofs.setMatrixAt(i, o3.matrix); col.setHex(gate ? 0x6a6a68 : (REGCOL[b.reg] || 0x6a4a2a)); roofs.setColorAt(i, col);
  });
  [walls, roofs].forEach(function (m) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; world.add(m); });
})();
/* ---- 마을 이름표 ---- */
const labels = NODES.filter(function (n) { return n.t === 'town'; }).map(function (n) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(40,25,10,.85)'; const nm = n.n[0]; g.strokeText(nm, 128, 34); g.fillStyle = '#fff6d8'; g.fillText(nm, 128, 34);
  const t = new THREE.CanvasTexture(c), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(9, 2.25, 1); s.position.set(n.x / TS, hgt(n.x / TS, n.y / TS) + 7, n.y / TS); s.visible = false; scene.add(s); return { n: n, s: s };
});
/* ---- 풀 (플레이어 둘레) ---- */
const grassG = (function () { const pos = [], col = [], dark = [0.55, 0.62, 0.45], lite = [1.25, 1.2, 0.9]; for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.3, ca = Math.cos(a), sa = Math.sin(a), ox = ca * 0.07, oz = sa * 0.07, hh = 0.55 + (k % 2) * 0.3, w = 0.07, lean = 0.16 + (k % 3) * 0.05;
    const P = [[ox - sa * w, 0, oz + ca * w], [ox + sa * w, 0, oz - ca * w], [ox + ca * lean, hh, oz + sa * lean]]; for (let i = 0; i < 3; i++) { pos.push(P[i][0], P[i][1], P[i][2]); const c = i < 2 ? dark : lite; col.push(c[0], c[1], c[2]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; })();
const WIND = { value: 0 }, grassMat = new THREE.MeshToonMaterial({ gradientMap: TG, color: 0xffffff, vertexColors: true, side: THREE.DoubleSide });
grassMat.onBeforeCompile = function (sh) { sh.uniforms.uT = WIND; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float sw = transformed.y * 1.6; transformed.x += sin(uT * 2.2 + instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.5) * 0.28 * sw; transformed.z += cos(uT * 1.7 + instanceMatrix[3].z * 0.6) * 0.18 * sw;'); };
const GMAX = 5200, grass = new THREE.InstancedMesh(grassG, grassMat, GMAX); grass.count = 0; grass.frustumCulled = false; world.add(grass); let grassAt = [1e9, 1e9];
function refreshGrass(px, pz, R) {
  if (Math.hypot(px - grassAt[0], pz - grassAt[1]) < 3) return; grassAt = [px, pz]; let n = 0; const sp = 0.62, i0 = Math.floor((px - R) / sp), i1 = Math.floor((px + R) / sp), j0 = Math.floor((pz - R) / sp), j1 = Math.floor((pz + R) / sp);
  for (let j = j0; j <= j1 && n < GMAX; j++) for (let i = i0; i <= i1 && n < GMAX; i++) {
    const r = hash2(i, j, 41); if (r > 0.7) continue; const x = (i + hash2(i, j, 42)) * sp, z = (j + hash2(i, j, 43)) * sp; if (Math.hypot(x - px, z - pz) > R) continue;
    const tx = Math.floor(x), tz = Math.floor(z); if (tileT(tx, tz) !== T.GRASS || TREEN[tz * GW + tx] > 0 && hash2(i, j, 44) < 0.7) continue; const h = hgt(x, z); if (h > 3) continue;
    dm.position.set(x, h - 0.02, z); dm.rotation.set(0, hash2(i, j, 45) * 6.28, 0); const s = 0.9 + hash2(i, j, 46) * 0.8; dm.scale.set(s, s, s); dm.updateMatrix(); grass.setMatrixAt(n, dm.matrix); tc.setHSL(0.2 + hash2(i, j, 47) * 0.09, 0.5, 0.4 + hash2(i, j, 48) * 0.12); grass.setColorAt(n++, tc);
  }
  grass.count = n; grass.instanceMatrix.needsUpdate = true; if (grass.instanceColor) grass.instanceColor.needsUpdate = true;
}
/* ---- 플레이어 ---- */
const hero = new THREE.Group(), HM = {}, OLM = new THREE.MeshBasicMaterial({ color: 0x1c1a24, side: THREE.BackSide });
(function () {
  const mk = function (g, c) { return new THREE.Mesh(g, new THREE.MeshToonMaterial({ gradientMap: TG,  color: c })); }, box = function (w, h, d, c, x, y, z, par) { const m = mk(new THREE.BoxGeometry(w, h, d), c); m.position.set(x, y, z); const ol = new THREE.Mesh(m.geometry, OLM); ol.scale.setScalar(1.12); m.add(ol); (par || hero).add(m); return m; };
  HM.body = box(0.5, 0.55, 0.3, 0x2f6fb8, 0, 0.78, 0); HM.belt = box(0.52, 0.08, 0.32, 0x5a3a1a, 0, 0.52, 0); box(0.46, 0.2, 0.28, 0x3a5a8a, 0, 0.38, 0);
  HM.head = box(0.34, 0.34, 0.32, 0xf0c8a0, 0, 1.25, 0); box(0.38, 0.14, 0.36, 0x2a1a10, 0, 1.43, -0.01); box(0.1, 0.1, 0.06, 0x2a1a10, 0, 1.5, 0.12);
  const pv = function (x, c) { const g = new THREE.Group(); g.position.set(x, 1.02, 0); const m = box(0.14, 0.5, 0.16, c, 0, -0.25, 0, g); hero.add(g); return g; };
  HM.armL = pv(-0.34, 0x2f6fb8); HM.armR = pv(0.34, 0x2f6fb8); const lg = function (x) { const g = new THREE.Group(); g.position.set(x, 0.5, 0); box(0.17, 0.5, 0.18, 0x3a4a6a, 0, -0.25, 0, g); hero.add(g); return g; }; HM.legL = lg(-0.13); HM.legR = lg(0.13);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.42, 12), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; hero.add(sh); HM.sh = sh; scene.add(hero);
})();
/* ---- 떠다니는 꽃가루 ---- */
const PN = 90, pPos = new Float32Array(PN * 3), pSeed = []; for (let i = 0; i < PN; i++) pSeed.push([Math.random() * 6.28, Math.random() * 6.28, 3 + Math.random() * 12, Math.random() * 5]);
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); const pollen = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xfff4b0, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false })); pollen.frustumCulled = false; scene.add(pollen);
function pollenUpdate() { const t = G3.t; for (let i = 0; i < PN; i++) { const q = pSeed[i]; pPos[i * 3] = G3.x + Math.cos(q[0] + t * 0.12) * q[2]; pPos[i * 3 + 2] = G3.z + Math.sin(q[0] * 1.3 + t * 0.1) * q[2]; pPos[i * 3 + 1] = G3.y + 0.8 + q[3] * 0.7 + Math.sin(t * 0.8 + q[1]) * 0.6; } pGeo.attributes.position.needsUpdate = true; }
/* ---- 멀리서 보이는 목표: 마을 빛기둥 ---- */
const beacons = (function () { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.32, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }), cy = new THREE.CylinderGeometry(0.5, 1.4, 70, 8, 1, true); cy.translate(0, 35, 0); const sel = []; NODES.forEach(function (n) { if (n.t !== 'town') return; for (let i = 0; i < sel.length; i++) if (Math.hypot(sel[i].x - n.x, sel[i].y - n.y) < 26 * TS) return; sel.push(n); });
  sel.slice(0, 14).forEach(function (n) { const c = new THREE.Mesh(cy, m); c.position.set(n.x / TS, hgt(n.x / TS, n.y / TS), n.y / TS); g.add(c); }); scene.add(g); return g; })();

/* ---- 주인공 모델(.glb) 불러오기 + 옷 갈아입기 ----
   메시 이름 규칙: <슬롯>_<아이디>__<부위>  (슬롯 top/bottom/shoes/hair), skin__*, face__* 는 항상 보임.
   관절 노드: head, armL, armR, legL, legR */
const OUTFIT = { top: 'hanbok_white', bottom: 'hanbok_white', shoes: 'beoseon_white', hair: 'sangtu_black' };
const HJ = {}, HMESH = [];
function setOutfit(slot, id) { if (id) OUTFIT[slot] = id; else delete OUTFIT[slot]; HMESH.forEach(function (m) { if (m.userData.slot === slot) m.visible = (m.userData.id === OUTFIT[slot]); }); }
function olMat() { const m = new THREE.MeshBasicMaterial({ color: 0x1c1a24, side: THREE.BackSide }); m.onBeforeCompile = function (sh) { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * 0.011;'); }; return m; }
function loadHero(buf) {
  new THREE.GLTFLoader().parse(buf, '', function (gltf) {
    const g = gltf.scene, OL = olMat(), outs = [];
    g.traverse(function (o) {
      if (['head', 'armL', 'armR', 'legL', 'legR'].indexOf(o.name) >= 0) HJ[o.name] = o;
      if (!o.isMesh) return; const n = o.name, k = n.split('__')[0], i = k.indexOf('_'); o.userData.slot = i > 0 ? k.slice(0, i) : k; o.userData.id = i > 0 ? k.slice(i + 1) : '';
      const old = o.material; o.material = new THREE.MeshToonMaterial({ color: old.color.clone(), gradientMap: TG, emissive: old.color.clone().multiplyScalar(0.3) }); o.geometry.computeVertexNormals();
      const ol = new THREE.Mesh(o.geometry, OL); ol.userData.olFor = o; outs.push(ol); HMESH.push(o);
    });
    outs.forEach(function (ol) { const o = ol.userData.olFor; o.add(ol); ol.userData.slot = o.userData.slot; ol.userData.id = o.userData.id; });
    hero.children.slice().forEach(function (c) { if (c !== HM.sh) hero.remove(c); });
    g.scale.setScalar(0.92); hero.add(g); HM.model = g; HM.glb = 1; Object.keys(OUTFIT).forEach(function (sl) { setOutfit(sl, OUTFIT[sl]); });
  }, function (e) { console.error('hero glb', e); });
}
if (window.__HERO_GLB) { const bin = atob(window.__HERO_GLB), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); loadHero(u8.buffer); }
/* ---- 땅 조각 관리 ---- */
let curChunk = '';
function wantLod(dx, dz) { return Math.max(Math.abs(dx), Math.abs(dz)) <= 1 ? 0 : 1; }
function syncChunks(force) {
  const ccx = Math.floor(G3.x / CS), ccz = Math.floor(G3.z / CS), key = ccx + ',' + ccz + ',' + G3.rad; if (key === curChunk && !force) return; curChunk = key; const need = new Set(), R = G3.rad;
  for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) { const cx = ccx + dx, cz = ccz + dz; if (cx < 0 || cz < 0 || cx >= NCX || cz >= NCZ) continue; need.add(cx + ',' + cz + ',' + wantLod(dx, dz)); }
  CHUNKS.forEach(function (m, k) { if (!need.has(k)) { world.remove(m); m.geometry.dispose(); CHUNKS.delete(k); } });
  need.forEach(function (k) { if (CHUNKS.has(k)) return; const a = k.split(','), m = new THREE.Mesh(buildChunk(+a[0], +a[1], +a[2]), mTerrain); world.add(m); CHUNKS.set(k, m); });
  refreshTrees(ccx, ccz, G3.treeRad);
}
/* ---- 화질 ---- */
const QUAL = { low: { rad: 2, treeRad: 1, far: 110, pr: 0.7, grass: 14 }, mid: { rad: 3, treeRad: 2, far: 145, pr: 1, grass: 20 }, high: { rad: 4, treeRad: 2, far: 175, pr: 1.5, grass: 26 } };
function applyQ(name) {
  G3.q = name; const k = name === 'auto' ? G3.autoLvl : name, Q = QUAL[k]; G3.rad = Q.rad; G3.treeRad = Q.treeRad; G3.grassR = Q.grass; scene.fog.far = Q.far; scene.fog.near = Q.far * 0.26; G3.maxPr = Math.min(Q.pr, window.devicePixelRatio || 1);
  if (name !== 'auto') G3.pr = G3.maxPr; setPR(G3.pr); $('qBtn').textContent = '⚙️ 화질: ' + ({ auto: '자동', low: '낮음', mid: '보통', high: '높음' }[name]); syncChunks(true);
}
function setPR(p) { G3.pr = Math.max(0.5, Math.min(G3.maxPr, p)); renderer.setPixelRatio(G3.pr); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
G3.autoLvl = 'mid'; let slowT = 0, fastT = 0;
function autoAdjust(dt) {   // 느리면 해상도·먼 거리를 줄이고, 여유가 있으면 조금씩 올려요
  if (G3.q !== 'auto') return; G3.ms = G3.ms * 0.94 + dt * 1000 * 0.06;
  if (G3.ms > 27) { slowT += dt; fastT = 0; } else if (G3.ms < 15) { fastT += dt; slowT = 0; } else { slowT = fastT = 0; }
  if (slowT > 1.2) { slowT = 0; if (G3.pr > 0.62) setPR(G3.pr - 0.12); else if (G3.autoLvl !== 'low') { G3.autoLvl = 'low'; applyQ('auto'); } }
  if (fastT > 4) { fastT = 0; if (G3.autoLvl === 'low') { G3.autoLvl = 'mid'; applyQ('auto'); } else if (G3.pr < G3.maxPr) setPR(G3.pr + 0.1); }
}
$('qBtn').addEventListener('click', function () { const o = ['auto', 'low', 'mid', 'high'], n = o[(o.indexOf(G3.q) + 1) % 4]; applyQ(n); });
/* ---- 조작: 왼쪽 조이스틱 걷기 · 오른쪽(또는 마우스 드래그) 카메라 ---- */
(function () {
  const joy = $('joy'), knob = $('knob'); let jid = null, jc = null; const JR = 46;
  joy.addEventListener('pointerdown', function (e) { e.preventDefault(); joy.setPointerCapture(e.pointerId); jid = e.pointerId; const r = joy.getBoundingClientRect(); jc = [r.left + r.width / 2, r.top + r.height / 2]; mv(e); });
  function mv(e) { let dx = e.clientX - jc[0], dy = e.clientY - jc[1]; const d = Math.hypot(dx, dy); if (d > JR) { dx = dx / d * JR; dy = dy / d * JR; } knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; G3.jx = dx / JR; G3.jz = dy / JR; }
  joy.addEventListener('pointermove', function (e) { if (e.pointerId === jid) mv(e); });
  const up = function (e) { if (e.pointerId !== jid) return; jid = null; G3.jx = G3.jz = 0; knob.style.transform = ''; }; joy.addEventListener('pointerup', up); joy.addEventListener('pointercancel', up);
  let cid = null, lx = 0, ly = 0; const rot = function (dx, dy) { G3.yaw -= dx * 0.0055; G3.pitch = Math.max(0.08, Math.min(1.1, G3.pitch + dy * 0.004)); };
  canvas.addEventListener('pointerdown', function (e) { if (cid !== null) return; if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.3 && e.clientY > innerHeight * 0.4) return; cid = e.pointerId; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); $('hint').style.opacity = 0; });
  canvas.addEventListener('pointermove', function (e) { if (e.pointerId !== cid) return; rot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; });
  const cu = function (e) { if (e.pointerId === cid) cid = null; }; canvas.addEventListener('pointerup', cu); canvas.addEventListener('pointercancel', cu);
  canvas.addEventListener('wheel', function (e) { G3.dist = Math.max(4, Math.min(14, G3.dist + e.deltaY * 0.01)); e.preventDefault(); }, { passive: false });
  addEventListener('keydown', function (e) { G3.kd[e.key.toLowerCase()] = 1; }); addEventListener('keyup', function (e) { G3.kd[e.key.toLowerCase()] = 0; });
})();
/* ---- 미니맵 ---- */
const mmBase = (function () { const c = document.createElement('canvas'); c.width = GW; c.height = GH; const g = c.getContext('2d'), im = g.createImageData(GW, GH); for (let i = 0; i < GW * GH; i++) { const t = terr[i], k = TCOL[t] || TCOL[T.GRASS], w = isWater(t), o = i * 4, dk = TREEN[i] ? 0.8 : 1; im.data[o] = (w ? 0.29 : k[0] * dk) * 255; im.data[o + 1] = (w ? (t === T.DEEP ? 0.5 : 0.62) : k[1] * dk) * 255; im.data[o + 2] = (w ? 0.82 : k[2] * dk) * 255; im.data[o + 3] = 255; } g.putImageData(im, 0, 0); return c; })();
const mmc = $('mm').getContext('2d');
function drawMini() {
  const W = 264, s = 3, g = mmc; g.fillStyle = '#4aa8d8'; g.fillRect(0, 0, W, W); g.save(); g.translate(W / 2, W / 2); g.rotate(G3.yaw); g.imageSmoothingEnabled = false; g.drawImage(mmBase, -G3.x * s, -G3.z * s, GW * s, GH * s);
  g.fillStyle = '#fff'; g.strokeStyle = '#7a3a10'; g.lineWidth = 1.5; NODES.forEach(function (n) { const x = (n.x / TS - G3.x) * s, z = (n.y / TS - G3.z) * s; if (x * x + z * z > 140 * 140) return; g.beginPath(); g.arc(x, z, 4, 0, 7); g.fill(); g.stroke(); }); g.restore();
}
/* ---- 매 프레임 ---- */
function dry(x, z) { return walkable(x * TS, z * TS) && (terrAt(x * TS, z * TS) === T.BRIDGE || hgt(x, z) > -0.05); }
function nearTown() { let b = null, bd = 1e9; NODES.forEach(function (n) { if (n.t !== 'town') return; const d = Math.hypot(n.x / TS - G3.x, n.y / TS - G3.z); if (d < bd) { bd = d; b = n; } }); return { n: b, d: bd }; }
let lastPlace = '', placeT = 0;
function step(dt) {
  G3.t += dt; const k = G3.kd; let jx = G3.jx || 0, jz = G3.jz || 0;
  if (k.w || k.arrowup) jz -= 1; if (k.s || k.arrowdown) jz += 1; if (k.a || k.arrowleft) jx -= 1; if (k.d || k.arrowright) jx += 1; if (k.q) G3.yaw += dt * 1.6; if (k.e) G3.yaw -= dt * 1.6;
  let m = Math.hypot(jx, jz); if (m > 1) { jx /= m; jz /= m; m = 1; }
  const s = Math.sin(G3.yaw), c = Math.cos(G3.yaw); let wx = (-s) * (-jz) + c * jx, wz = (-c) * (-jz) + (-s) * jx;   // 앞=(-sin,-cos), 오른쪽=(cos,-sin)
  const sp = 5.4 * (m > 0.6 ? 1 : m / 0.6), ok = G3.intro >= 1;
  const tvx = (m > 0.05 && ok) ? wx * sp : 0, tvz = (m > 0.05 && ok) ? wz * sp : 0, ac = Math.min(1, dt * (m > 0.05 ? 7 : 10)); G3.vx += (tvx - G3.vx) * ac; G3.vz += (tvz - G3.vz) * ac; G3.spd = Math.hypot(G3.vx, G3.vz);
  if (m > 0.05 && ok) { let nx = G3.x + G3.vx * dt, nz = G3.z + G3.vz * dt; if (dry(nx, G3.z)) G3.x = nx; else G3.vx = 0; if (dry(G3.x, nz)) G3.z = nz; else G3.vz = 0; const tf = Math.atan2(wx, wz); let df = tf - G3.face; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; G3.face += df * Math.min(1, dt * 12); G3.walk += dt * sp * 2.1; G3.moving = Math.min(1, m); } else { G3.moving = Math.max(0, G3.spd / 5.4); if (G3.spd > 0.2) { let nx = G3.x + G3.vx * dt, nz = G3.z + G3.vz * dt; if (dry(nx, G3.z)) G3.x = nx; else G3.vx = 0; if (dry(G3.x, nz)) G3.z = nz; else G3.vz = 0; } }
  const gh = hgt(G3.x, G3.z); G3.y += (gh - G3.y) * Math.min(1, dt * 14);
  // 캐릭터 그리기
  hero.position.set(G3.x, G3.y, G3.z); hero.rotation.y = G3.face; const sw = Math.sin(G3.walk) * 0.8 * G3.moving;
  if (HM.glb) { HJ.legL.rotation.x = -sw; HJ.legR.rotation.x = sw; HJ.armL.rotation.x = sw * 0.9; HJ.armR.rotation.x = -sw * 0.9; HJ.head.rotation.x = Math.sin(G3.t * 1.6) * 0.02; HM.model.position.y = Math.abs(Math.cos(G3.walk)) * 0.05 * G3.moving + Math.sin(G3.t * 1.8) * 0.006; HM.model.rotation.z = Math.sin(G3.walk) * 0.04 * G3.moving; }
  else { HM.legL.rotation.x = sw; HM.legR.rotation.x = -sw; HM.armL.rotation.x = -sw * 0.9; HM.armR.rotation.x = sw * 0.9; hero.children[0].position.y = 0.78 + Math.abs(Math.cos(G3.walk)) * 0.04 * G3.moving; }
  // 카메라
  const intro = Math.min(1, G3.intro), ease = intro * intro * (3 - 2 * intro), dist = G3.dist * (1.6 - 0.6 * ease) * (1 + 0.14 * Math.min(1, G3.spd / 5.4)), pit = G3.pitch * (0.35 + 0.65 * ease), cp = Math.cos(pit);
  const tx = G3.x, ty = G3.y + 1.25, tz = G3.z; let cx = tx + Math.sin(G3.yaw) * cp * dist, cy = ty + Math.sin(pit) * dist, cz = tz + Math.cos(G3.yaw) * cp * dist;
  for (let f = 1; f > 0.25; f -= 0.1) { const qx = tx + (cx - tx) * f, qy = ty + (cy - ty) * f, qz = tz + (cz - tz) * f; if (!hitBuild(qx, qy, qz)) { cx = qx; cy = qy; cz = qz; break; } }
  const gc = hgt(cx, cz) + 0.9; if (cy < gc) cy = gc; const fv = 58 + 7 * Math.min(1, G3.spd / 5.4); if (Math.abs(camera.fov - fv) > 0.05) { camera.fov += (fv - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
  camera.position.set(cx, cy, cz); camera.lookAt(tx, ty - 0.1 * (1 - ease), tz);
  sky.position.copy(camera.position); water.position.x = Math.round(camera.position.x / 8) * 8; water.position.z = Math.round(camera.position.z / 8) * 8; clouds.position.set(camera.position.x + G3.t * 0.8 % 400 - 200 * 0, 0, camera.position.z); clouds.children.forEach(function (c) { });
  clouds.rotation.y = G3.t * 0.004;
  syncChunks(); refreshGrass(G3.x, G3.z, G3.grassR); WIND.value = G3.t; pollenUpdate(); beacons.children.forEach(function (c) { c.material.opacity = 0.28 + 0.06 * Math.sin(G3.t * 1.5); });
  // 마을 이름표·장소 표시
  const nt = nearTown(); labels.forEach(function (L) { L.s.visible = Math.hypot(L.n.x / TS - G3.x, L.n.y / TS - G3.z) < 60; });
  const pn = nt.d < 30 ? nt.n.n[0] : ''; if (pn !== lastPlace) { lastPlace = pn; if (pn) { $('place').textContent = '📍 ' + pn; $('place').style.opacity = 1; placeT = 4; } else $('place').style.opacity = 0; } if (placeT > 0) { placeT -= dt; if (placeT <= 0) $('place').style.opacity = 0; }
}
function hitBuild(x, y, z) { for (let i = 0; i < BUILD.length; i++) { const b = BUILD[i], bx = b.x / TS, bz = b.y / TS; if (Math.abs(bx - x) > 6 || Math.abs(bz - z) > 6) continue; const big = b.k === 'main', gate = b.k === 'gate', w = (big ? 6 : gate ? 5 : 2.8) * 0.85, d = (big ? 4.4 : gate ? 1.6 : 2.4) * 0.85, top = hgt(bx, bz) + (big ? 5 : gate ? 4.6 : 3.2) + 0.5; if (Math.abs(bx - x) < w && Math.abs(bz - z) < d && y < top) return true; } return false; }
let last = performance.now(), mmT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; if (G3.started) { if (G3.intro < 1) G3.intro = Math.min(1, G3.intro + dt / 4.5); step(dt); autoAdjust(dt); mmT -= dt; if (mmT <= 0) { mmT = 0.1; drawMini(); } G3.fpsN++; G3.fpsT += dt; if (G3.fpsT > 1) { $('fps').textContent = Math.round(G3.fpsN / G3.fpsT) + ' FPS · 해상도 ' + G3.pr.toFixed(2); G3.fpsN = 0; G3.fpsT = 0; } }
  renderer.render(scene, camera); G3.tri = renderer.info.render.triangles; G3.calls = renderer.info.render.calls; requestAnimationFrame(frame);
}
addEventListener('resize', function () { setPR(G3.pr); });
function boot() {
  const st = NODEMAP[ERAS[0].start], sx = st.x / TS, sz = st.y / TS; let best = null, bd = -1;
  for (let a = 0; a < 6.28; a += 0.2) for (let r = 5; r <= 16; r += 1.5) { const x = sx + Math.cos(a) * r, z = sz + Math.sin(a) * r; if (!walkable(x * TS, z * TS) || terrAt(x * TS, z * TS) === T.BRIDGE) continue; let dmin = 99; for (let i = 0; i < BUILD.length; i++) { const d = Math.hypot(BUILD[i].x / TS - x, BUILD[i].y / TS - z); if (d < dmin) dmin = d; } if (dmin > bd + 0.01 && dmin < 99 || (bd < 0)) { if (dmin > bd) { bd = dmin; best = [x, z]; } } }
  G3.x = best ? best[0] : sx + 6; G3.z = best ? best[1] : sz + 6; G3.y = hgt(G3.x, G3.z); G3.yaw = 2.6; applyQ('auto'); setPR(Math.min(1, G3.maxPr));
  syncChunks(true); G3.started = 1; $('fade').style.opacity = 0; const l = $('load'); l.style.opacity = 0; setTimeout(function () { l.style.display = 'none'; }, 700);
  setTimeout(function () { $('hint').style.opacity = 0; }, 9000);
}
window.__G3 = { setOutfit: setOutfit, OUTFIT: OUTFIT, HM: HM, hero: hero, G3: G3, hgt: hgt, scene: scene, renderer: renderer, CHUNKS: CHUNKS, NODES: NODES, TS: TS, walkable: walkable, camera: camera, syncChunks: syncChunks };
$('load').querySelector('span').textContent = '세계를 만드는 중…'; requestAnimationFrame(function () { setTimeout(function () { boot(); requestAnimationFrame(frame); if (window.BWJ) { try { BWJ.init({ game: '동양사 연대기 3D', ver: 'v0.1' }); } catch (e) { console.error(e); } } }, 30); });
