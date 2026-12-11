/* ===================== 3D 본체: 장면·카메라·조작·성능 자동 조절 ===================== */
const $ = function (id) { return document.getElementById(id); };
const G3 = { hp: 5, maxHp: 5, drownT: 0, regenT: 0, inv: 0, dead: 0, wade: 0, swim: 0, homeNode: null, yaw: 0.6, pitch: 0.32, dist: 6.6, x: 0, z: 0, y: 0, vx: 0, vz: 0, spd: 0, face: 0, walk: 0, t: 0, ix: 0, iz: 0, pr: 1, q: 'auto', maxPr: 1, ms: 16, fpsN: 0, fpsT: 0, started: 0, kd: {}, intro: 0, tri: 0, calls: 0 };
const REGCOL = { kr: 0x3d6a8a, cn: 0xb8392e, jp: 0x4a4a56 };
const canvas = $('gl'); let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, powerPreference: 'high-performance' }); } catch (e) { const d = document.createElement('div'); d.id = 'nogl'; d.innerHTML = '<b style="font-size:20px">🏯 3D 화면을 켤 수 없어요</b><span>지금 보는 화면(미리보기 등)에서는 3D가 지원되지 않아요.<br>파일을 내려받아 <b>크롬</b>에서 열어 주세요.</span><a class="tb" href="classic.html" style="display:inline-block">🕹️ 2D 버전으로 하기</a>'; document.body.appendChild(d); throw e; }
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 1, 0.2, 400);
const FOGC = new THREE.Color(0xd9ecf7); scene.background = FOGC.clone(); scene.fog = new THREE.Fog(FOGC, 45, 175);

/* ---- 화면 오류 표시: 기기에서 안 보일 때 원인을 알 수 있게(눌러서 닫기) ---- */
const _dbg = document.createElement('div'); _dbg.id = 'dbg'; _dbg.style.cssText = 'position:fixed;left:6px;right:6px;top:6px;z-index:9999;background:rgba(160,20,20,.92);color:#fff;font:12px/1.4 monospace;padding:8px 10px;border-radius:8px;display:none;word-break:break-all;max-height:40vh;overflow:auto'; _dbg.addEventListener('click', function () { _dbg.style.display = 'none'; }); document.body.appendChild(_dbg);
(window.__EARLY || []).forEach(function (m) { window.__ERR = (window.__ERR || []).concat('초기: ' + m); });
let _dbgN = 0; function showErr(m) { m = String(m).slice(0, 300).replace(/https?:\/\/[^ )]+\//g, ''); if (_dbgN++ > 4) return; window.__ERR = (window.__ERR || []).concat(m); _dbg.style.display = 'block'; _dbg.textContent = (_dbg.textContent ? _dbg.textContent + '\n' : '⚠️ 오류(캡처해서 알려주세요) ') + m; }
if (!window.__DYC) showErr('2D 엔진이 시작되지 못했어요(아래가 원인)');
if (window.__EARLY && window.__EARLY.length) showErr('초기 오류: ' + window.__EARLY.slice(0, 3).join(' | '));
if (window.__MEMSTORE) console.log('메모리 저장소 사용: ' + window.__MEMSTORE);
window.addEventListener('error', function (e) { showErr((e.message || '오류') + ' @' + (e.lineno || '') + ':' + (e.colno || '')); }); window.addEventListener('unhandledrejection', function (e) { showErr('약속 오류: ' + (e.reason && e.reason.message || e.reason)); });
try { renderer.debug.onShaderError = function (gl, prog, vs, fs) { showErr('SHADER: ' + String(gl.getProgramInfoLog(prog)).slice(0, 300)); }; } catch (e) { }
const HEMI = new THREE.HemisphereLight(0xd6ecff, 0x8a8f50, 1.0); scene.add(HEMI); const sun = new THREE.DirectionalLight(0xffe0a8, 1.1); sun.position.set(-0.5, 0.85, 0.35); scene.add(sun);
const TG = (function () { const d = new Uint8Array([178, 222, 255]), t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat, THREE.UnsignedByteType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const GLN = 'vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h3(vec3(i,1.)).x,b=h3(vec3(i+vec2(1,0),1.)).x,c=h3(vec3(i+vec2(0,1),1.)).x,d=h3(vec3(i+vec2(1,1),1.)).x;return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}';
const mTerrain = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: TG });
mTerrain.onBeforeCompile = function (sh) {
  sh.uniforms.uT = WIND;   // 땅: 가파른 곳은 결이 있는 바위, 평지는 붓질 같은 풀빛 얼룩
  sh.vertexShader = 'varying vec3 vWP; varying vec3 vWN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = position; vWN = normal;');
  sh.fragmentShader = 'uniform float uT; varying vec3 vWP; varying vec3 vWN;\n' + GLN + '\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
   float sl = 1.0 - normalize(vWN).y; float nA = vn(vWP.xz * 0.35), nB = vn(vWP.xz * 1.6), nC = vn(vWP.xz * 5.0);
   float band = sin(vWP.y * 4.2 + nA * 5.0) * 0.5 + 0.5; vec3 rock = mix(vec3(0.62, 0.55, 0.46), vec3(0.42, 0.37, 0.34), band * 0.7 + nB * 0.3); rock = mix(rock, vec3(0.7, 0.66, 0.6), smoothstep(5.0, 9.0, vWP.y) * 0.5);
   float rm = smoothstep(0.26, 0.5, sl + (nB - 0.5) * 0.12); float snow = smoothstep(0.55, 0.9, diffuseColor.b + diffuseColor.g * 0.0);
   vec3 gcol = diffuseColor.rgb * (0.86 + 0.3 * nA) * (0.93 + 0.14 * nB) * (0.97 + 0.06 * nC);
   float streak = sin((vWP.x + vWP.z * 0.7) * 7.0 + nA * 6.0) * 0.025; gcol += streak;
   diffuseColor.rgb = mix(gcol, rock, rm * (1.0 - snow * 0.85));
   float wl = vWP.y + 0.18 - sin(uT * 0.9 + vWP.x * 0.4) * 0.05; float foam = smoothstep(0.2, 0.0, abs(wl - 0.1)) * (0.45 + 0.9 * vn(vWP.xz * 3.0 + uT * 0.3)); foam *= step(0.5, foam + 0.12); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.99, 1.0), clamp(foam, 0.0, 0.85));`);
};
const world = new THREE.Group(); scene.add(world);
/* ---- 하늘 · 구름 · 물 ---- */
const sky = (function () { const g = new THREE.SphereGeometry(300, 32, 16), p = g.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color(0xd9ecf7), b = new THREE.Color(0x4f9ee0), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { const t = Math.max(0, Math.min(1, p.getY(i) / 220)); c.copy(a).lerp(b, Math.pow(t, 0.6)); { const L = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)) || 1, d = (p.getX(i) * -0.5 + p.getY(i) * 0.85 + p.getZ(i) * 0.35) / L / 1.05, w = Math.pow(Math.max(0, d), 9); c.r += w * 0.5; c.g += w * 0.38; c.b += w * 0.1; const hz = Math.pow(1 - Math.min(1, Math.max(0, p.getY(i)) / 90), 3) * 0.1; c.r += hz * 0.5; c.g += hz * 0.3; } col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; scene.add(m); return m; })();
const clouds = new THREE.Group(); (function () { const g = new THREE.IcosahedronGeometry(1, 1), mt = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.94 }), mb = new THREE.MeshBasicMaterial({ color: 0xdfe9f4, fog: false, transparent: true, opacity: 0.94 }); for (let i = 0; i < 14; i++) { const grp = new THREE.Group(), a = i * 2.4, r = 70 + (i % 5) * 28; grp.position.set(Math.cos(a) * r, 55 + (i % 3) * 7, Math.sin(a) * r); grp.rotation.y = -a; for (let k = 0; k < 5; k++) { const bt = new THREE.Mesh(g, mb), up = new THREE.Mesh(g, mt), sx = 6 + ((i + k) % 3) * 2.5, ox = (k - 2) * 7 + (i % 2) * 2; bt.position.set(ox, -1, 0); bt.scale.set(sx * 1.05, sx * 0.4, sx * 0.7); up.position.set(ox, 0.7, 0); up.scale.set(sx, sx * 0.5 + (k === 2 ? 2 : 0), sx * 0.7); grp.add(bt, up); } clouds.add(grp); } scene.add(clouds); })();
const water = (function () { const m = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), (function () { const mm = new THREE.MeshBasicMaterial({ color: 0x4aa8d8, transparent: true, opacity: 0.82 }); mm.onBeforeCompile = function (sh) { sh.uniforms.uT = WIND; sh.vertexShader = 'varying vec2 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(position, 1.0)).xz;'); sh.fragmentShader = 'uniform float uT; varying vec2 vW;\n' + GLN + '\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float a1 = vn(vW * 0.5 + vec2(uT * 0.12, uT * 0.07)), a2 = vn(vW * 1.3 - vec2(uT * 0.17, uT * 0.1)); float sp = smoothstep(0.7, 0.8, a1 * 0.5 + a2 * 0.62); diffuseColor.rgb = mix(diffuseColor.rgb * (0.92 + 0.14 * a1), vec3(0.82, 0.95, 1.0), sp * 0.4);'); }; return mm; })()); m.rotation.x = -Math.PI / 2; m.position.y = -0.18; scene.add(m); return m; })();
/* ---- 나무 (인스턴싱) ---- */
const pineG = new THREE.ConeGeometry(0.95, 2.6, 6); pineG.translate(0, 2.4, 0); const roundG = new THREE.IcosahedronGeometry(1.15, 0); roundG.translate(0, 2.3, 0); const trunkG = new THREE.CylinderGeometry(0.16, 0.22, 1.5, 5); trunkG.translate(0, 0.75, 0);
const TMAX = 3200, pines = new THREE.InstancedMesh(pineG, new THREE.MeshToonMaterial({ gradientMap: TG,  color: 0xffffff }), TMAX), rounds = new THREE.InstancedMesh(roundG, new THREE.MeshToonMaterial({ gradientMap: TG,  color: 0xffffff }), TMAX), trunks = new THREE.InstancedMesh(trunkG, new THREE.MeshToonMaterial({ gradientMap: TG,  color: 0x7a5230 }), TMAX * 2);
[pines, rounds, trunks].forEach(function (m) { m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); world.add(m); });
const TCH = new Map(); TREES.forEach(function (o) { const k = Math.floor(o.x / TS / CS) + ',' + Math.floor(o.y / TS / CS); (TCH.get(k) || TCH.set(k, []).get(k)).push(o); });
const VCUL = { fx: 0, fz: 0, cx: 0, cz: 0 };
function viewUpdate() { VCUL.cx = camera.position.x; VCUL.cz = camera.position.z; const dx = G3.x - VCUL.cx, dz = G3.z - VCUL.cz, l = Math.hypot(dx, dz) || 1; VCUL.fx = dx / l; VCUL.fz = dz / l; }
function inView(x, z, near) {   // 카메라 뒤쪽·옆 멀리 있는 것은 그리지 않아요(태블릿 부담 줄이기). 뒤쪽 near 타일 안은 남겨요
  const dx = x - VCUL.cx, dz = z - VCUL.cz, d = Math.hypot(dx, dz); if (d < near) return true; return (dx * VCUL.fx + dz * VCUL.fz) / d > 0.3;
}
const dm = new THREE.Object3D(), tc = new THREE.Color(); let treeKey = '';
function refreshTrees(ccx, ccz, rad) {
  const DYX = window.__DYC; const SEAS = DYX && DYX.clockInfo ? DYX.clockInfo().season : 0; const key = ccx + ',' + ccz + ',' + rad + ',' + Math.round(G3.yaw * 5) + ',' + SEAS + ',' + Math.round(G3.x / 4) + ',' + Math.round(G3.z / 4); if (key === treeKey) return; viewUpdate(); treeKey = key; let np = 0, nr = 0, nt = 0, ns = 0, nm = 0; const LC = { pine: 0, pine_lo: 0, oak: 0, oak_lo: 0, sakura: 0, sakura_lo: 0, maple: 0, maple_lo: 0 }, LD2 = (G3.lod || 26) * (G3.lod || 26) * 0.15;   /* 정밀 나무는 가까운 곳(약 0.45배)만 */ const use = !!ST.on, MX = use ? Math.min(1799, G3.treeMax || 700) : TMAX - 1;
  const ord = []; for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) ord.push([dx, dz, dx * dx + dz * dz]); ord.sort(function (a, b) { return a[2] - b[2]; });
  for (let oi = 0; oi < ord.length; oi++) { const dx = ord[oi][0], dz = ord[oi][1]; const L = TCH.get((ccx + dx) + ',' + (ccz + dz)); if (!L) continue; for (let q = 0; q < L.length; q++) {
    const o = L[q], x = o.x / TS, z = o.y / TS - 0.25; if (!inView(x, z, 9)) continue; const h = hgt(x, z), r = hash2(o.x, o.y, 3), s = use ? 0.5 + r * 0.4 : 0.4 + r * 0.35;
    if (np + nr >= MX) break; dm.position.set(x, h - 0.05, z); dm.rotation.set(0, r * 6.28, 0); dm.scale.set(s, s * (0.9 + r * 0.4), s); dm.updateMatrix();
    if (use) { const L2 = ((x - G3.x) * (x - G3.x) + (z - G3.z) * (z - G3.z)) > LD2 ? '_lo' : '';
      if (o.v === 1) { const m = ST['pine' + L2], k = 'pine' + L2; m.setMatrixAt(LC[k], dm.matrix); tc.setRGB(0.85 + r * 0.3, 0.9 + r * 0.2, 0.85 + r * 0.25); m.setColorAt(LC[k]++, tc); np++; }
      else { const r2 = hash2(o.x, o.y, 17); tc.setRGB(0.9 + r * 0.2, 0.92 + r * 0.16, 0.9 + r * 0.18); let kk = 'oak'; if (SEAS === 0 && r2 < 0.08 && ns < 399) { kk = 'sakura'; ns++; } else if (SEAS === 2 && r2 < 0.12 && nm < 399) { kk = 'maple'; nm++; } else nr++; /* 계절에 맞는 나무만(봄=벚꽃, 가을=단풍) */ kk += L2; ST[kk].setMatrixAt(LC[kk], dm.matrix); ST[kk].setColorAt(LC[kk]++, tc); } continue; }
    trunks.setMatrixAt(nt++, dm.matrix);
    if (o.v === 1) { pines.setMatrixAt(np, dm.matrix); tc.setHSL(0.36 + r * 0.04, 0.45, 0.24 + r * 0.1); pines.setColorAt(np++, tc); } else { rounds.setMatrixAt(nr, dm.matrix); tc.setHSL(0.24 + r * 0.08, 0.5, 0.34 + r * 0.1); rounds.setColorAt(nr++, tc); } } }
  if (use) { const TL = ['pine', 'oak', 'sakura', 'maple', 'pine_lo', 'oak_lo', 'sakura_lo', 'maple_lo'].map(function (k) { ST[k].count = LC[k]; return ST[k]; }); TL.forEach(function (m) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }); return; }
  pines.count = np; rounds.count = nr; trunks.count = nt; [pines, rounds, trunks].forEach(function (m) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
}
/* ---- 마을 건물 (인스턴싱) ---- */
const oldBuild = (function () {
  const wallG = new THREE.BoxGeometry(1, 1, 1); wallG.translate(0, 0.5, 0); const roofG = new THREE.ConeGeometry(0.75, 1, 4); roofG.rotateY(Math.PI / 4); roofG.translate(0, 0.5, 0);
  const N = BUILD.length, walls = new THREE.InstancedMesh(wallG, new THREE.MeshToonMaterial({ gradientMap: TG,  color: 0xffffff }), N), roofs = new THREE.InstancedMesh(roofG, new THREE.MeshToonMaterial({ gradientMap: TG,  color: 0xffffff }), N), o3 = new THREE.Object3D(), col = new THREE.Color();
  BUILD.forEach(function (b, i) {
    const x = b.x / TS, z = b.y / TS, h = hgt(x, z), big = b.k === 'main', gate = b.k === 'gate', w = big ? 6 : gate ? 5 : 2.8, d = big ? 4.4 : gate ? 1.6 : 2.4, hh = big ? 2.8 : gate ? 3.2 : 1.8;
    o3.position.set(x, h, z); o3.rotation.set(0, 0, 0); o3.scale.set(w, hh, d); o3.updateMatrix(); walls.setMatrixAt(i, o3.matrix); col.setHex(gate ? 0x9a9a98 : 0xefe3c4); walls.setColorAt(i, col);
    o3.position.set(x, h + hh, z); o3.scale.set(w * 1.5, big ? 2.2 : gate ? 1.4 : 1.4, d * 1.55); o3.updateMatrix(); roofs.setMatrixAt(i, o3.matrix); col.setHex(gate ? 0x6a6a68 : (REGCOL[b.reg] || 0x6a4a2a)); roofs.setColorAt(i, col);
  });
  [walls, roofs].forEach(function (m) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; world.add(m); });
  return [walls, roofs];
})();
/* ---- 마을 이름표 ---- */
const labels = NODES.filter(function (n) { return n.t === 'town'; }).map(function (n) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(40,25,10,.85)'; const nm = n.n[0]; g.strokeText(nm, 128, 34); g.fillStyle = '#fff6d8'; g.fillText(nm, 128, 34);
  const t = new THREE.CanvasTexture(c), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(9, 2.25, 1); s.position.set(n.x / TS, hgt(n.x / TS, n.y / TS) + 7, n.y / TS); s.visible = false; scene.add(s); return { n: n, s: s };
});
/* ---- 풀 (플레이어 둘레) ---- */
const grassG = (function () { const pos = [], col = [], dark = [0.5, 0.62, 0.4], lite = [1.15, 1.38, 0.8]; for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.3, ca = Math.cos(a), sa = Math.sin(a), ox = ca * 0.07, oz = sa * 0.07, hh = 0.3 + (k % 2) * 0.17, w = 0.045, lean = 0.09 + (k % 3) * 0.03;
    const P = [[ox - sa * w, 0, oz + ca * w], [ox + sa * w, 0, oz - ca * w], [ox + ca * lean, hh, oz + sa * lean]]; for (let i = 0; i < 3; i++) { pos.push(P[i][0], P[i][1], P[i][2]); const c = i < 2 ? dark : lite; col.push(c[0], c[1], c[2]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; })();
const WIND = { value: 0 }, grassMat = new THREE.MeshToonMaterial({ gradientMap: TG, color: 0xffffff, vertexColors: true, side: THREE.DoubleSide });
grassMat.onBeforeCompile = function (sh) { sh.uniforms.uT = WIND; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float sw = transformed.y * 1.6; transformed.x += sin(uT * 2.2 + instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.5) * 0.28 * sw; transformed.z += cos(uT * 1.7 + instanceMatrix[3].z * 0.6) * 0.18 * sw;'); };
const GMAX = 9000, grass = new THREE.InstancedMesh(grassG, grassMat, GMAX); grass.count = 0; grass.frustumCulled = false; world.add(grass); let grassAt = [1e9, 1e9], grassYaw = 99;
const BU = { cut: new Map() };   /* 베어 낸 덤불(다시 자랄 때까지 숨김) */
const KG = { on: 0, m1: null, m2: null }, MU = { m: null, picked: new Map(), keys: [] };   /* 숲 버섯(줍는 재료) */
function mushAt(i, j) { const r = hash2(i, j, 71); if (r > 0.5 || r < 0.1 || hash2(i, j, 78) > 0.3) return null; const x = (i + hash2(i, j, 72)) * 1.3, z = (j + hash2(i, j, 73)) * 1.3, tx = Math.floor(x), tz = Math.floor(z); if (tileT(tx, tz) !== T.GRASS || !(TREEN[tz * GW + tx] > 0)) return null; const h = hgt(x, z); if (h < 0.04 || h > 6) return null; return [x, z, h]; }   /* 숲 팩(KayKit) 풀 */
function kgMat(geo) { const m = new THREE.MeshToonMaterial({ map: geo.userData.mats[0].map, gradientMap: TG, side: THREE.DoubleSide, emissive: 0x15130f }); m.onBeforeCompile = grassMat.onBeforeCompile; return m; }
function refreshGrass(px, pz, R) {
  const gy = Math.round(G3.yaw * 5); if (Math.hypot(px - grassAt[0], pz - grassAt[1]) < 3 && gy === grassYaw) return; grassAt = [px, pz]; grassYaw = gy; viewUpdate(); let n = 0, n2 = 0; const sp = 0.46, i0 = Math.floor((px - R) / sp), i1 = Math.floor((px + R) / sp), j0 = Math.floor((pz - R) / sp), j1 = Math.floor((pz + R) / sp);
  for (let j = j0; j <= j1 && n < GMAX; j++) for (let i = i0; i <= i1 && n < GMAX; i++) {
    const r = hash2(i, j, 41); if (r > (KG.on ? 0.45 : 0.7)) continue; const x = (i + hash2(i, j, 42)) * sp, z = (j + hash2(i, j, 43)) * sp; if (Math.hypot(x - px, z - pz) > R) continue;
    const tx = Math.floor(x), tz = Math.floor(z); if (tileT(tx, tz) !== T.GRASS || TREEN[tz * GW + tx] > 0 && hash2(i, j, 44) < 0.7) continue; const h = hgt(x, z); if (h > 3 || h < 0.04) continue;
    dm.position.set(x, h - 0.02, z); dm.rotation.set(0, hash2(i, j, 45) * 6.28, 0); const s = 0.8 + hash2(i, j, 46) * 0.7;
    if (KG.on) { const sk = s * 0.55; dm.scale.set(sk, sk * (0.85 + hash2(i, j, 49) * 0.4), sk); dm.updateMatrix(); tc.setHSL(0.21 + hash2(i, j, 47) * 0.07, 0.55, 0.78 + hash2(i, j, 48) * 0.18); const B = hash2(i, j, 50) < 0.5, M = B ? KG.m2 : KG.m1, k = B ? n2 : n - n2; M.setMatrixAt(k, dm.matrix); M.setColorAt(k, tc); if (B) n2++; n++; continue; }
    dm.scale.set(s, s, s); dm.updateMatrix(); grass.setMatrixAt(n, dm.matrix); tc.setHSL(0.2 + hash2(i, j, 47) * 0.09, 0.5, 0.4 + hash2(i, j, 48) * 0.12); grass.setColorAt(n++, tc);
  }
  if (!MU.m && KK.tp && KK.tp.mush1) { const tp = KK.tp.mush1; MU.m = new THREE.InstancedMesh(tp.geometry, new THREE.MeshToonMaterial({ map: tp.material.map, gradientMap: TG, emissive: 0x2a1a14 }), 400); MU.m.frustumCulled = false; MU.m.count = 0; world.add(MU.m); }
  if (ST.on) { let nf = 0, nk = 0, nk2 = 0, nkl = 0, nmu = 0; const nbu = [0, 0, 0]; const sp2 = 1.3, a0 = Math.floor((px - R) / sp2), a1 = Math.floor((px + R) / sp2), b0 = Math.floor((pz - R) / sp2), b1 = Math.floor((pz + R) / sp2);
    for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) { const r = hash2(i, j, 71); if (r > 0.5) continue; const x = (i + hash2(i, j, 72)) * sp2, z = (j + hash2(i, j, 73)) * sp2; if (Math.hypot(x - px, z - pz) > R || !inView(x, z, 6)) continue; const tx = Math.floor(x), tz = Math.floor(z); const tt = tileT(tx, tz); if (tt !== T.GRASS && tt !== T.SAND) continue; const h = hgt(x, z); if (h < 0.02 || h > 6) continue;
      if (MU.m && mushAt(i, j) && !(MU.picked.get(i + ',' + j) > G3.t) && nmu < 399) { dm.position.set(x, h - 0.02, z); dm.rotation.set(0, hash2(i, j, 79) * 6.28, 0); const ms = 0.7 + hash2(i, j, 80) * 0.5; dm.scale.set(ms, ms, ms); dm.updateMatrix(); MU.m.setMatrixAt(nmu++, dm.matrix); }
      if (r < 0.17 && roadClear(x, z)) continue; const big = r < 0.1; dm.position.set(x, h - 0.03, z); dm.rotation.set(0, hash2(i, j, 74) * 6.28, 0); const s = big ? 0.8 + hash2(i, j, 75) * 1.0 : 0.9 + hash2(i, j, 75) * 0.5; dm.scale.set(s, big ? s * 0.8 : s, s); dm.updateMatrix();
      if (big && nk < 699) { if (Math.hypot(x - px, z - pz) > (G3.lod || 26) * 0.4) ST.rock_lo.setMatrixAt(nkl++, dm.matrix); else ST.rock.setMatrixAt(nk2++, dm.matrix); nk++; } else if (!big && r < 0.17 && tt === T.GRASS && TREEN[tz * GW + tx] === 0 && ST.bush && !(BU.cut.get(i + ',' + j) > G3.t)) { const bk = Math.floor(hash2(i, j, 76) * 3), bs = s * 1.7; if (nbu[bk] < 499) { dm.scale.set(bs, bs * (0.9 + hash2(i, j, 77) * 0.3), bs); dm.updateMatrix(); ST.bush[bk].setMatrixAt(nbu[bk]++, dm.matrix); } } else if (!big && tt === T.GRASS && nf < 1499 && TREEN[tz * GW + tx] === 0) { ST.flowers.setMatrixAt(nf++, dm.matrix); } }
    ST.bush.forEach(function (m, q) { m.count = nbu[q]; m.instanceMatrix.needsUpdate = true; }); ST.rock.count = nk2; ST.rock_lo.count = nkl; ST.rock_lo.instanceMatrix.needsUpdate = true; ST.flowers.count = nf; if (MU.m) { MU.m.count = nmu; MU.m.instanceMatrix.needsUpdate = true; } ST.rock.instanceMatrix.needsUpdate = true; ST.flowers.instanceMatrix.needsUpdate = true; }
  if (KG.on) { KG.m1.count = n - n2; KG.m2.count = n2; [KG.m1, KG.m2].forEach(function (m) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }); } else { grass.count = n; grass.instanceMatrix.needsUpdate = true; if (grass.instanceColor) grass.instanceColor.needsUpdate = true; }
}
/* ---- 플레이어 ---- */
const hero = new THREE.Group(), HM = {}, OLM = new THREE.MeshBasicMaterial({ color: 0x4a3a3c, side: THREE.BackSide });
(function () {
  const mk = function (g, c) { return new THREE.Mesh(g, new THREE.MeshToonMaterial({ gradientMap: TG,  color: c })); }, box = function (w, h, d, c, x, y, z, par) { const m = mk(new THREE.BoxGeometry(w, h, d), c); m.position.set(x, y, z); const ol = new THREE.Mesh(m.geometry, OLM); ol.scale.setScalar(1.12); m.add(ol); (par || hero).add(m); return m; };
  HM.body = box(0.5, 0.55, 0.3, 0x2f6fb8, 0, 0.78, 0); HM.belt = box(0.52, 0.08, 0.32, 0x5a3a1a, 0, 0.52, 0); box(0.46, 0.2, 0.28, 0x3a5a8a, 0, 0.38, 0);
  HM.head = box(0.34, 0.34, 0.32, 0xf0c8a0, 0, 1.25, 0); box(0.38, 0.14, 0.36, 0x2a1a10, 0, 1.43, -0.01); box(0.1, 0.1, 0.06, 0x2a1a10, 0, 1.5, 0.12);
  const pv = function (x, c) { const g = new THREE.Group(); g.position.set(x, 1.02, 0); const m = box(0.14, 0.5, 0.16, c, 0, -0.25, 0, g); hero.add(g); return g; };
  HM.armL = pv(-0.34, 0x2f6fb8); HM.armR = pv(0.34, 0x2f6fb8); const lg = function (x) { const g = new THREE.Group(); g.position.set(x, 0.5, 0); box(0.17, 0.5, 0.18, 0x3a4a6a, 0, -0.25, 0, g); hero.add(g); return g; }; HM.legL = lg(-0.13); HM.legR = lg(0.13);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.42, 12), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; hero.add(sh); HM.sh = sh; scene.add(hero);
})();
/* 버섯 줍기: 가까이 가면 자동으로 주워요(가방 최대 9개, 2분 뒤 다시 자라요) */
let muAcc = 0;
function mushPick(dt) {
  muAcc += dt; if (muAcc < 0.2 || !MU.m || INS.on || G3.dead || !DY) return; muAcc = 0; const i0 = Math.floor((G3.x - 1.2) / 1.3), i1 = Math.floor((G3.x + 1.2) / 1.3), j0 = Math.floor((G3.z - 1.2) / 1.3), j1 = Math.floor((G3.z + 1.2) / 1.3);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = mushAt(i, j); if (!q || Math.hypot(q[0] - G3.x, q[1] - G3.z) > 1.15 || MU.picked.get(i + ',' + j) > G3.t) continue;
    const p = DY.human(); p.gather = p.gather || {}; if ((p.gather.mush || 0) >= 9) { if (!MU.full || G3.t > MU.full) { MU.full = G3.t + 4; if (DY.UI.toast) DY.UI.toast('🍄 버섯은 더 들 수 없어요 (최대 9개)'); } continue; }
    p.gather.mush = (p.gather.mush || 0) + 1; MU.picked.set(i + ',' + j, G3.t + 150); grassAt = [1e9, 1e9]; if (DY.UI.toast) DY.UI.toast('🍄 버섯 +1 (' + p.gather.mush + '개)'); DY.UI.emit('hud'); }
}
/* ---- 떠다니는 꽃가루 ---- */
const PN = 90, pPos = new Float32Array(PN * 3), pSeed = []; for (let i = 0; i < PN; i++) pSeed.push([Math.random() * 6.28, Math.random() * 6.28, 3 + Math.random() * 12, Math.random() * 5]);
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); const pollen = new THREE.Points(pGeo, (function () { const pm = new THREE.PointsMaterial({ color: 0xfff4b0, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false }); pm.onBeforeCompile = function (sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n vec2 pc = gl_PointCoord - 0.5; float pd = dot(pc, pc); if (pd > 0.25) discard;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= smoothstep(0.25, 0.04, pd);'); }; return pm; })()); pollen.frustumCulled = false; scene.add(pollen);
function pollenUpdate() { const t = G3.t; for (let i = 0; i < PN; i++) { const q = pSeed[i]; pPos[i * 3] = G3.x + Math.cos(q[0] + t * 0.12) * q[2]; pPos[i * 3 + 2] = G3.z + Math.sin(q[0] * 1.3 + t * 0.1) * q[2]; pPos[i * 3 + 1] = G3.y + 0.8 + q[3] * 0.7 + Math.sin(t * 0.8 + q[1]) * 0.6; } pGeo.attributes.position.needsUpdate = true; }
/* ---- 멀리서 보이는 목표: 마을 빛기둥 ---- */
const beacons = (function () { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffcf6a, transparent: true, opacity: 0.2, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }), cy = new THREE.CylinderGeometry(0.25, 0.7, 70, 8, 1, true); cy.translate(0, 35, 0); const sel = []; NODES.forEach(function (n) { if (n.t !== 'town') return; for (let i = 0; i < sel.length; i++) if (Math.hypot(sel[i].x - n.x, sel[i].y - n.y) < 26 * TS) return; sel.push(n); });
  sel.slice(0, 14).forEach(function (n) { const c = new THREE.Mesh(cy, m); c.position.set(n.x / TS, hgt(n.x / TS, n.y / TS), n.y / TS); g.add(c); }); scene.add(g); return g; })();

/* ---- 주인공 모델(.glb) 불러오기 + 옷 갈아입기 ----
   메시 이름 규칙: <슬롯>_<아이디>__<부위>  (슬롯 top/bottom/shoes/hair), skin__*, face__* 는 항상 보임.
   관절 노드: head, armL, armR, legL, legR */
const OUTFIT = { top: 'hanbok_white', bottom: 'hanbok_white', shoes: 'beoseon_white', hair: 'sangtu_black' };
const HJ = {}, HMESH = [];
function setOutfit(slot, id) { if (id) OUTFIT[slot] = id; else delete OUTFIT[slot]; HMESH.forEach(function (m) { if (m.userData.slot === slot) m.visible = (m.userData.id === OUTFIT[slot]); }); }
function olMat() { const m = new THREE.MeshBasicMaterial({ color: 0x4a3a3c, side: THREE.BackSide }); m.onBeforeCompile = function (sh) { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * 0.011;'); }; return m; }
function loadHero(buf) {
  new THREE.GLTFLoader().parse(buf, '', function (gltf) {
    const g = gltf.scene, OL = olMat(), groups = {};
    g.traverse(function (o) {
      if (['hips', 'spine', 'head', 'armL', 'armR', 'elbowL', 'elbowR', 'legL', 'legR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'].indexOf(o.name) >= 0) HJ[o.name] = o;
      if (!o.isMesh) return; const n = o.name, k = n.split('__')[0], i = k.indexOf('_'); o.userData.slot = i > 0 ? k.slice(0, i) : k; o.userData.id = i > 0 ? k.slice(i + 1) : '';
      const role = (o.material && (o.material.name === 'skin' || o.material.name === 'hair')) ? o.material.name : ''; const key = o.parent.uuid + '|' + o.userData.slot + '|' + o.userData.id + '|' + role; o.userData.role = role; (groups[key] || (groups[key] = { parent: o.parent, slot: o.userData.slot, id: o.userData.id, role: role, list: [] })).list.push(o);
    });
    // 같은 관절·같은 옷 부품끼리 한 덩어리로 합쳐 그리기 호출 수를 줄인다(색은 꼭짓점 색으로)
    Object.keys(groups).forEach(function (key) {
      const G = groups[key], tv = new THREE.Vector3(), pos = [], nor = [], col = [], idx = []; let off = 0;
      G.list.forEach(function (m) { m.updateMatrix(); const mx = m.matrix, gm = m.geometry, p = gm.attributes.position, nm = gm.attributes.normal, c = m.material.color, ix = gm.index; for (let v = 0; v < p.count; v++) { tv.set(p.getX(v), p.getY(v), p.getZ(v)).applyMatrix4(mx); pos.push(tv.x, tv.y, tv.z); tv.set(nm.getX(v), nm.getY(v), nm.getZ(v)).transformDirection(mx); nor.push(tv.x, tv.y, tv.z); col.push(c.r * 1.3, c.g * 1.3, c.b * 1.3); } if (ix) for (let q = 0; q < ix.count; q++) idx.push(ix.getX(q) + off); else for (let q = 0; q < p.count; q++) idx.push(q + off); off += p.count; G.parent.remove(m); });
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
      const mesh = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: TG, emissive: 0x2a2622 })); mesh.userData.slot = G.slot; mesh.userData.id = G.id; mesh.userData.role = G.role; G.parent.add(mesh); HMESH.push(mesh);
      const ol = new THREE.Mesh(geo, OL); ol.userData.slot = G.slot; ol.userData.id = G.id; ol.userData.olFor = mesh; mesh.add(ol);
    });
    hero.children.slice().forEach(function (c) { if (c !== HM.sh) hero.remove(c); });
    g.scale.setScalar(1.18); hero.add(g); HJ.hips.userData.y0 = HJ.hips.position.y; HM.model = g; HM.glb = 1; if (window.__charApply) window.__charApply(true); Object.keys(OUTFIT).forEach(function (sl) { setOutfit(sl, OUTFIT[sl]); });
  }, function (e) { console.error('hero glb', e); });
}
if (window.__HERO_GLB) { const bin = atob(window.__HERO_GLB), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); loadHero(u8.buffer); }

/* ---- 걷기·달리기·가만히 서 있기 동작 (모델 관절을 직접 움직임) ---- */
const POSE = { w: 0, run: 0, breath: 0 };
function poseHero(dt) {
  const J = HJ, p = G3.walk, spd = G3.spd, wt = Math.min(1, spd / 1.2), tw = Math.min(1, Math.max(0, (spd - 3.2) / 2.2));
  POSE.w += (wt - POSE.w) * Math.min(1, dt * 9); POSE.run += (tw - POSE.run) * Math.min(1, dt * 5);
  const W = POSE.w, R = POSE.run, A = 0.5 + 0.28 * R, bt = G3.t * 1.9;
  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? 'L' : 'R', ph = p + (i ? Math.PI : 0), sn = Math.sin(ph), cs = Math.cos(ph);
    const thigh = -A * sn * W + 0.04 * (1 - W);
    const swing = Math.max(0, cs), knee = (0.12 + (0.75 + 0.35 * R) * Math.pow(swing, 1.3)) * W + 0.05 * (1 - W);
    J['leg' + side].rotation.x = thigh; J['leg' + side].rotation.z = (i ? 1 : -1) * 0.02 * W; J['knee' + side].rotation.x = knee;
    J['ankle' + side].rotation.x = -(thigh + knee) * 0.55 + 0.1 * Math.max(0, -cs) * W;
    const arm = A * 0.85 * sn * W, fwd = Math.max(0, -arm);
    J['arm' + side].rotation.x = arm * (1 + 0.2 * R) + 0.03 * Math.sin(bt + i) * (1 - W); J['arm' + side].rotation.z = (i ? -1 : 1) * (0.06 + 0.02 * Math.sin(bt)) ;
    J['elbow' + side].rotation.x = -(0.16 + 0.35 * W + (0.5 * R + 0.5 * fwd) * W);
  }
  const bounce = Math.cos(2 * p) * (0.028 + 0.02 * R) * W, sway = Math.sin(p) * 0.022 * W, breath = Math.sin(bt) * 0.006 * (1 - W);
  J.hips.position.y = HJ.hips.userData.y0 + bounce + breath - 0.025 * R * W; J.hips.position.x = sway; J.hips.rotation.y = Math.sin(p) * 0.1 * W; J.hips.rotation.z = -Math.sin(p) * 0.035 * W;
  J.hips.rotation.x = 0.04 * W + 0.12 * R * W;
  J.spine.rotation.y = -Math.sin(p) * 0.16 * W; J.spine.rotation.z = Math.sin(p) * 0.03 * W; J.spine.rotation.x = 0.03 * Math.sin(bt) * (1 - W) + 0.03 * R * W;
  J.head.rotation.y = -J.spine.rotation.y - J.hips.rotation.y + 0.04 * Math.sin(G3.t * 0.7) * (1 - W); J.head.rotation.x = -0.05 * W - 0.1 * R * W + 0.015 * Math.sin(bt + 1) * (1 - W);
}

/* ---- 동물 (말·호랑이·늑대·멧돼지·곰): .glb 불러와 돌아다니게 ---- */
const SPEC = { horse: { sc: 1.0, spd: 1.6, run: 4.2, A: 0.5 }, tiger: { sc: 1.0, spd: 1.5, run: 4.6, A: 0.55 }, wolf: { sc: 1.0, spd: 1.7, run: 4.8, A: 0.6 }, boar: { sc: 1.0, spd: 1.3, run: 4.0, A: 0.6 }, bear: { sc: 1.05, spd: 1.2, run: 3.4, A: 0.45 } };
const ATPL = {}, ANI = [], AVMAT = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: TG, emissive: 0x1a1a1a });
function loadAnimal(name, b64) {
  const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  new THREE.GLTFLoader().parse(u8.buffer, '', function (g) { g.scene.traverse(function (o) { if (o.isMesh) { o.material = AVMAT; const at = o.geometry.attributes; if (at.color_1) { o.geometry.setAttribute('color', at.color_1); o.geometry.deleteAttribute('color_1'); } o.geometry.computeVertexNormals(); } }); ATPL[name] = g.scene; }, function (e) { console.error('animal', name, e); });
}
if (window.__MODELS) Object.keys(window.__MODELS).forEach(function (k) { if (SPEC[k]) loadAnimal(k, window.__MODELS[k]); });
function mkAnimal(sp) { const t = ATPL[sp]; if (!t) return null; const o = t.clone(true), J = {}; o.traverse(function (n) { J[n.name] = n; }); const w = new THREE.Group(); w.add(o); o.scale.setScalar(SPEC[sp].sc); scene.add(w); return { sp: sp, g: w, J: J, ph: Math.random() * 6, v: 0, tx: 0, tz: 0, pause: 1 + Math.random() * 3, face: Math.random() * 6.28, x: 0, z: 0, hx: 0, hz: 0, on: false }; }
function placeAnimals() {   // 월드 곳곳에 정해진 자리(같은 씨앗이면 늘 같은 자리)
  const rng = mkRng(4242); let n = 0;
  for (let t = 0; t < 4000 && n < 70; t++) {
    const x = 6 + rng() * (GW - 12), z = 6 + rng() * (GH - 12), tx = Math.floor(x), tz = Math.floor(z), tt = tileT(tx, tz); if (tt !== T.GRASS && tt !== T.SAND) continue; if (!walkable(x * TS, z * TS)) continue;
    let near = 99; for (let i = 0; i < NODES.length; i++) { const d = Math.hypot(NODES[i].x / TS - x, NODES[i].y / TS - z); if (d < near) near = d; } if (near < 12) continue;
    const h = hgt(x, z), f = TREEN[tz * GW + tx], r = rng(); let sp;
    if (h > 2.4) sp = r < 0.5 ? 'bear' : 'tiger'; else if (f >= 2) sp = r < 0.55 ? 'wolf' : r < 0.9 ? 'boar' : 'tiger'; else if (near < 40) sp = r < 0.6 ? 'horse' : 'boar'; else sp = r < 0.4 ? 'horse' : r < 0.7 ? 'wolf' : 'boar';
    ANI.push({ sp: sp, hx: x, z: z, x: x, hz: z, obj: null }); n++;
  }
}
placeAnimals(); let aT = 0;
function animalUpdate(dt) {
  aT -= dt; if (aT <= 0) {
    aT = 0.5; const arr = ANI.map(function (a) { return [Math.hypot(a.x - G3.x, a.z - G3.z), a]; }).filter(function (q) { return q[0] < 42; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, G3.aniMax || 6).map(function (q) { return q[1]; });
    ANI.forEach(function (a) { const want = arr.indexOf(a) >= 0; if (want && !a.obj) { a.obj = mkAnimal(a.sp); if (a.obj) { a.obj.x = a.x; a.obj.z = a.z; a.obj.face = Math.random() * 6.28; } } if (a.obj) a.obj.g.visible = want; });
  }
  ANI.forEach(function (a) {
    const o = a.obj; if (!o || !o.g.visible) return; const S = SPEC[a.sp];
    o.pause -= dt; if (o.pause <= 0 && o.v < 0.05 && !o.go) { o.tx = a.hx + (Math.random() - 0.5) * 16; o.tz = a.hz + (Math.random() - 0.5) * 16; o.go = true; o.sp2 = S.spd; }
    let tv = 0; if (o.go) { const dx = o.tx - a.x, dz = o.tz - a.z, d = Math.hypot(dx, dz); if (d < 0.6) { o.go = false; o.pause = 2 + Math.random() * 5; } else { const tf = Math.atan2(dx, dz); let df = tf - o.face; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; o.face += df * Math.min(1, dt * 3); tv = o.sp2 * (Math.abs(df) < 0.7 ? 1 : 0.2); } }
    o.v += (tv - o.v) * Math.min(1, dt * 4); const nx = a.x + Math.sin(o.face) * o.v * dt, nz = a.z + Math.cos(o.face) * o.v * dt;
    if (dry(nx, nz) && Math.hypot(nx - a.hx, nz - a.hz) < 30) { a.x = nx; a.z = nz; } else { o.v = 0; o.go = false; o.pause = 1; }
    const y = hgt(a.x, a.z); o.g.position.set(a.x, y, a.z); o.g.rotation.y = o.face; o.ph += dt * o.v * 3.1;
    const J = o.J, W = Math.min(1, o.v / 0.8), p = o.ph, A = S.A * (0.6 + 0.4 * Math.min(1, o.v / 3)), t = G3.t;
    [['FL', 0], ['BR', 0], ['FR', Math.PI], ['BL', Math.PI]].forEach(function (q) { const ph = p + q[1], sn = Math.sin(ph), cs = Math.cos(ph), L = J['leg' + q[0]], K = J['knee' + q[0]]; if (!L) return; L.rotation.x = -A * sn * W; K.rotation.x = (0.1 + 0.9 * Math.pow(Math.max(0, cs), 1.3)) * W * 0.9; });
    const body = J.body; if (body) { body.position.y = body.userData.y0 === undefined ? (body.userData.y0 = body.position.y) : body.userData.y0; body.position.y += Math.cos(2 * p) * 0.02 * W + Math.sin(t * 1.6 + a.hx) * 0.004 * (1 - W); body.rotation.z = Math.sin(p) * 0.03 * W; body.rotation.x = Math.sin(p) * 0.02 * W; }
    if (J.head) { J.head.rotation.x = Math.sin(p * 2) * 0.05 * W + (o.go ? 0 : 0.22 * Math.max(0, Math.sin(t * 0.3 + a.hx * 3))); J.head.rotation.y = Math.sin(t * 0.5 + a.hz) * 0.15 * (1 - W); }
    if (J.tail) { J.tail.rotation.y = Math.sin(t * 2 + a.hx) * (0.15 + 0.2 * W); J.tail.rotation.x = 0.1 * Math.sin(t * 1.3); }
  });
}

/* ---- 정적 모델(집·성문·나무): 같은 모델을 인스턴싱으로 한 번에 그린다 ---- */
const STPL = {}, STATIC_NAMES = ['giwa', 'main', 'choga', 'gate', 'pine', 'oak', 'sakura', 'maple', 'rock', 'flowers', 'pine_lo', 'oak_lo', 'sakura_lo', 'maple_lo', 'rock_lo', 'giwa_lo', 'choga_lo', 'main_lo', 'gate_lo', 'kf_g1', 'kf_g2', 'kf_b1', 'kf_b2', 'kf_b3'], ST = {};
/* 무늬(텍스처)가 있는 모델(쿼터니우스 나무): 여러 조각을 한 지오메트리(그룹)로 합치고, 잎은 구멍(alphaTest)으로 오려내요 */
function texModel(name, meshes) {
  const geos = [], mats = [], pmats = []; let nv = 0, ni = 0;
  meshes.forEach(function (o) { const gg = o.geometry; nv += gg.attributes.position.count; ni += gg.index ? gg.index.count : gg.attributes.position.count; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni), G = new THREE.BufferGeometry(); let vo = 0, io = 0;
  meshes.forEach(function (o, mi) { const gg = o.geometry, n = gg.attributes.position.count, ic = gg.index ? gg.index.count : n; o.updateMatrixWorld(true); const m4 = o.matrixWorld; const v = new THREE.Vector3();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(gg.attributes.position, i).applyMatrix4(m4); pos.set([v.x, v.y, v.z], (vo + i) * 3); if (gg.attributes.normal) { v.fromBufferAttribute(gg.attributes.normal, i).transformDirection(m4); nor.set([v.x, v.y, v.z], (vo + i) * 3); } if (gg.attributes.uv) uv.set([gg.attributes.uv.getX(i), gg.attributes.uv.getY(i)], (vo + i) * 2); }
    for (let i = 0; i < ic; i++) idx[io + i] = vo + (gg.index ? gg.index.getX(i) : i);
    G.addGroup(io, ic, mi); const mk = function (patch) { const m = new THREE.MeshToonMaterial({ map: o.material.map, gradientMap: TG, side: THREE.DoubleSide, emissive: 0x15130f, alphaTest: o.material.alphaTest || 0.4 }); if (patch) m.onBeforeCompile = DITHER; return m; };
    mats.push(mk(true)); pmats.push(mk(false)); vo += n; io += ic; });
  G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); G.setIndex(new THREE.BufferAttribute(idx, 1));
  G.userData.mats = mats; G.userData.pmats = pmats; STPL[name] = G;
}
function loadStatic(name, b64) {
  const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  /* 일부 환경(미리보기 창 등)은 fetch()로 data:/blob: 그림을 읽는 것을 막아요 → createImageBitmap을 잠깐 꺼서 로더가 일반 <img> 방식으로 그림을 읽게 해요 */
  const _cib = window.createImageBitmap; window.createImageBitmap = undefined;
  try { new THREE.GLTFLoader().parse(u8.buffer, '', function (g) { const tm = []; g.scene.traverse(function (o) { if (o.isMesh && o.material && o.material.map) tm.push(o); });
    if (tm.length) { texModel(name, tm); staticReady(); return; }
    g.scene.traverse(function (o) { if (o.isMesh && !STPL[name]) { const at = o.geometry.attributes; if (at.color_1) { o.geometry.setAttribute('color', at.color_1); o.geometry.deleteAttribute('color_1'); } o.geometry.computeVertexNormals(); STPL[name] = o.geometry; } }); staticReady(); }, function (e) { console.error('static', name, e); }); } finally { window.createImageBitmap = _cib; }
}
const SMAT = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: TG, side: THREE.DoubleSide, emissive: 0x15130f });
const CUT = { uHero: { value: new THREE.Vector3() }, uCam: { value: new THREE.Vector3() } };
function DITHER(sh) {   // 카메라와 주인공 사이를 가리는 나무·집은 디더링으로 뚫어 보이게(젤다식)
  sh.uniforms.uHero = CUT.uHero; sh.uniforms.uCam = CUT.uCam;
  sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = 'varying vec3 vWP; uniform vec3 uHero; uniform vec3 uCam;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
 { vec3 ab = uHero - uCam; float tt = clamp(dot(vWP - uCam, ab) / dot(ab, ab), 0.0, 1.0); float dd = distance(vWP, uCam + ab * tt); float dc = distance(vWP, uCam);
   float a = (tt < 0.9 ? smoothstep(1.5, 0.6, dd) : 0.0); a = max(a, smoothstep(1.3, 0.5, dc));
   vec2 fp = floor(mod(gl_FragCoord.xy, 4.0)); float th = (mod(fp.x * 5.0 + fp.y * 3.0, 16.0) + 0.5) / 16.0; if (a > th) discard; }`);
}
SMAT.onBeforeCompile = DITHER;
function mkInst(geo, max) { const m = new THREE.InstancedMesh(geo, geo.userData.mats || SMAT, max); m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); world.add(m); return m; }
let buildKey = '';
function buildCull() {   // 안개 너머·카메라 뒤쪽 건물은 그리지 않아요
  if (!ST.bl) return; const key = Math.round(G3.x / 3) + ',' + Math.round(G3.z / 3) + ',' + Math.round(G3.yaw * 5) + ',' + G3.q; if (key === buildKey) return; buildKey = key; viewUpdate(); const R = (scene.fog.far || 140) + 12;
  const LB = (G3.lod || 26) * 1.6;   // 이보다 멀리 있는 건물은 단순한 모델로
  ST.bl.forEach(function (e) { let n = 0, m = 0; const a = e.im.instanceMatrix.array, a2 = e.imLo.instanceMatrix.array; for (let i = 0; i < e.L.length; i++) { const b = e.L[i], x = b.x / TS, z = b.y / TS, d = Math.hypot(x - G3.x, z - G3.z); if (d > R || !inView(x, z, 22)) continue; if (d > LB) { a2.set(e.mats.subarray(i * 16, i * 16 + 16), m * 16); m++; } else { a.set(e.mats.subarray(i * 16, i * 16 + 16), n * 16); n++; } } e.im.count = n; e.imLo.count = m; e.im.instanceMatrix.needsUpdate = true; e.imLo.instanceMatrix.needsUpdate = true; });
}
function staticReady() {
  if (!STATIC_NAMES.every(function (n) { return STPL[n]; }) || ST.on) return; ST.on = 1;
  KG.on = 1; KG.m1 = new THREE.InstancedMesh(STPL.kf_g1, kgMat(STPL.kf_g1), GMAX); KG.m2 = new THREE.InstancedMesh(STPL.kf_g2, kgMat(STPL.kf_g2), GMAX); [KG.m1, KG.m2].forEach(function (m) { m.count = 0; m.frustumCulled = false; world.add(m); }); grass.visible = false; grassAt = [1e9, 1e9];
  ST.bush = [STPL.kf_b1, STPL.kf_b2, STPL.kf_b3].map(function (g) { return mkInst(g, 500); });
  ST.pine = mkInst(STPL.pine, 1800); ST.oak = mkInst(STPL.oak, 1800); ST.sakura = mkInst(STPL.sakura, 400); ST.maple = mkInst(STPL.maple, 400); ST.rock = mkInst(STPL.rock, 700); ST.pine_lo = mkInst(STPL.pine_lo, 1800); ST.oak_lo = mkInst(STPL.oak_lo, 1800); ST.sakura_lo = mkInst(STPL.sakura_lo, 400); ST.maple_lo = mkInst(STPL.maple_lo, 400); ST.rock_lo = mkInst(STPL.rock_lo, 700); ST.flowers = mkInst(STPL.flowers, 1500); [pines, rounds, trunks].forEach(function (m) { m.visible = false; }); treeKey = '';
  oldBuild.forEach(function (m) { m.visible = false; });
  const kinds = { giwa: [], choga: [], main: [], gate: [] }; BUILD.forEach(function (b) { const r = hash2(b.x, b.y, 9); const k = b.k === 'main' ? 'main' : b.k === 'gate' ? 'gate' : (b.reg === 'kr' ? (r < 0.5 ? 'giwa' : 'choga') : 'giwa'); kinds[k].push(b); });
  const SC = { giwa: 0.62, choga: 0.62, main: 0.72, gate: 0.85 }, o3 = new THREE.Object3D(); ST.build = []; ST.bl = [];
  Object.keys(kinds).forEach(function (k) { const L = kinds[k]; if (!L.length) return; const im = mkInst(STPL[k], L.length), imLo = mkInst(STPL[k + '_lo'], L.length); L.forEach(function (b, i) { const x = b.x / TS, z = b.y / TS, r = hash2(b.x, b.y, 11); o3.position.set(x, hgt(x, z) - 0.05, z); o3.rotation.set(0, (r - 0.5) * 0.35, 0); const sc = SC[k] * (0.92 + hash2(b.x, b.y, 12) * 0.2); o3.scale.set(sc, sc, sc); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); }); im.count = L.length; im.instanceMatrix.needsUpdate = true; ST.build.push(im); ST.bl.push({ im: im, imLo: imLo, L: L, mats: Float32Array.from(im.instanceMatrix.array.subarray(0, L.length * 16)) }); });
  buildKey = '';
  syncChunks(true);
}
if (window.__MODELS) STATIC_NAMES.forEach(function (k) { if (window.__MODELS[k]) loadStatic(k, window.__MODELS[k]); });

function swimPose() {   // 헤엄: 몸을 앞으로 눕히고 팔로 젓고 다리를 차요
  const w = G3.swim, t = G3.t * 5, J = HJ; J.hips.rotation.x = 1.0 * w; J.hips.position.y = J.hips.userData.y0 - 0.25 * w; J.spine.rotation.x = -0.45 * w;
  J.armL.rotation.x = (-2.2 + Math.sin(t) * 0.7) * w; J.armR.rotation.x = (-2.2 + Math.sin(t + Math.PI) * 0.7) * w; J.elbowL.rotation.x = -0.4 * w; J.elbowR.rotation.x = -0.4 * w;
  J.legL.rotation.x = Math.sin(t * 1.5) * 0.35 * w; J.legR.rotation.x = -Math.sin(t * 1.5) * 0.35 * w; J.head.rotation.x = -0.55 * w;
}
/* ---- 땅 조각 관리 ---- */
let curChunk = '';
function wantLod(dx, dz) { return Math.max(Math.abs(dx), Math.abs(dz)) <= 1 ? 0 : 1; }
function syncChunks(force) {
  const ccx = Math.floor(G3.x / CS), ccz = Math.floor(G3.z / CS), key = ccx + ',' + ccz + ',' + G3.rad; if (key === curChunk && !force) { refreshTrees(ccx, ccz, G3.treeRad); return; } curChunk = key; const need = new Set(), R = G3.rad;
  for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) { const cx = ccx + dx, cz = ccz + dz; if (cx < 0 || cz < 0 || cx >= NCX || cz >= NCZ) continue; need.add(cx + ',' + cz + ',' + wantLod(dx, dz)); }
  CHUNKS.forEach(function (m, k) { if (!need.has(k)) { world.remove(m); m.geometry.dispose(); CHUNKS.delete(k); } });
  need.forEach(function (k) { if (CHUNKS.has(k)) return; const a = k.split(','), m = new THREE.Mesh(buildChunk(+a[0], +a[1], +a[2]), mTerrain); world.add(m); CHUNKS.set(k, m); });
  refreshTrees(ccx, ccz, G3.treeRad);
}
/* ---- 화질 ---- */
const QUAL = { low: { lod: 16, rad: 2, treeRad: 1, far: 110, pr: 0.7, grass: 14, trees: 300, ani: 4 }, mid: { lod: 26, rad: 3, treeRad: 1, far: 145, pr: 1, grass: 20, trees: 520, ani: 6 }, high: { lod: 38, rad: 4, treeRad: 2, far: 175, pr: 1.5, grass: 26, trees: 1000, ani: 8 } };
function applyQ(name) {
  G3.q = name; const k = name === 'auto' ? G3.autoLvl : name, Q = QUAL[k]; G3.rad = Q.rad; G3.lod = Q.lod; G3.treeRad = Q.treeRad; G3.grassR = Q.grass; G3.treeMax = Q.trees; G3.aniMax = Q.ani; treeKey = ''; scene.fog.far = Q.far; G3.fogBase = Q.far; scene.fog.near = Q.far * 0.26; G3.maxPr = Math.min(Q.pr, window.devicePixelRatio || 1);
  if (name !== 'auto') G3.pr = G3.prFix || G3.maxPr; setPR(G3.pr); $('qBtn').textContent = '⚙️ 화질: ' + ({ auto: '자동', low: '낮음', mid: '보통', high: '높음' }[name]); syncChunks(true);
}
function setPR(p) { G3.pr = Math.max(0.75, Math.min(G3.maxPr, p)); renderer.setPixelRatio(G3.pr); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
G3.autoLvl = 'mid'; let slowT = 0, fastT = 0;
function autoAdjust(dt) {   // 느리면 해상도·먼 거리를 줄이고, 여유가 있으면 조금씩 올려요
  if (G3.q !== 'auto') return; G3.ms = G3.ms * 0.94 + dt * 1000 * 0.06;
  if (G3.ms > 27) { slowT += dt; fastT = 0; } else if (G3.ms < 15) { fastT += dt; slowT = 0; } else { slowT = fastT = 0; }
  if (slowT > 1.2) { slowT = 0; if (G3.autoLvl !== 'low') { G3.autoLvl = 'low'; applyQ('auto'); } else if (G3.pr > 0.75 && !G3.prFix) setPR(G3.pr - 0.1); } /* 먼 거리·풀을 먼저 줄이고, 해상도는 마지막에 조금만 */
  if (fastT > 4) { fastT = 0; if (G3.autoLvl === 'low') { G3.autoLvl = 'mid'; applyQ('auto'); } else if (G3.pr < G3.maxPr && !G3.prFix) setPR(G3.pr + 0.1); }
}
/* 🧭 길 안내: 가장 가까운 마을(이미 거기 있으면 그다음 마을)까지 길을 따라 자동 이동 */
let guideSkip = 0;
function guideToTown() {
  if (!DY || INS.on) return; const px = G3.x * TS, py = G3.z * TS, ts = NODES.filter(function (n) { return n.t === 'town'; }).sort(function (a, b) { return Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py); });
  if (!ts.length) return; let k = Math.hypot(ts[0].x - px, ts[0].y - py) < 8 * TS ? 1 : 0; k = Math.min(ts.length - 1, k + guideSkip % Math.max(1, ts.length - k)); guideSkip++;
  const n = ts[k], pts = findPath(px, py, n.x, n.y + 2 * TS); if (!pts || !pts.length) { DY.UI.toast('🧭 갈 수 있는 길을 못 찾았어요'); return; }
  G3.auto = { pts: pts, i: 0, st: 0 }; DY.UI.toast('🧭 ' + (n.n && n.n[DY.S.era] ? n.n[DY.S.era] : '마을') + '(으)로 길 안내 중 · 조이스틱을 움직이면 멈춰요');
}
window.__guide = guideToTown;
window.__menu3d = { apply: function (c) {
  G3.prFix = c.pr || 0; G3.sens = c.sens || 1; G3.snd = c.snd == null ? 1 : c.snd; if (c.cam != null && c.cam !== G3.camSet) { G3.camSet = c.cam; const P = [[0.46, 8], [0.32, 6.6], [0.2, 5.6]][c.cam] || [0.32, 6.6]; G3.pitch = P[0]; G3.dist = P[1]; } const f = $('fps'); if (f) f.style.visibility = c.fps ? '' : 'hidden';
  if (c.q !== G3.q) applyQ(c.q); else if (G3.prFix) setPR(G3.prFix); else if (G3.q !== 'auto') setPR(G3.maxPr);
  if (G3.prFix) { G3.pr = Math.min(G3.prFix, G3.maxPr); setPR(G3.pr); }
}, char: function () { if (window.__ccOpen) window.__ccOpen(); } };
$('mmw3').addEventListener('click', function () { const b = document.getElementById('bMap'); if (b) b.click(); });
$('qBtn').addEventListener('click', function () { const o = ['auto', 'low', 'mid', 'high'], n = o[(o.indexOf(G3.q) + 1) % 4]; applyQ(n); });
/* ---- 조작: 왼쪽 조이스틱 걷기 · 오른쪽(또는 마우스 드래그) 카메라 ---- */
(function () {
  const joy = $('joy'), knob = $('knob'); let jid = null, jc = null; const JRf = function () { return joy.offsetWidth * 0.38; };
  joy.addEventListener('pointerdown', function (e) { e.preventDefault(); joy.setPointerCapture(e.pointerId); jid = e.pointerId; const r = joy.getBoundingClientRect(); jc = [r.left + r.width / 2, r.top + r.height / 2]; mv(e); });
  function mv(e) { let dx = e.clientX - jc[0], dy = e.clientY - jc[1]; const JR = JRf(), d = Math.hypot(dx, dy); if (d > JR) { dx = dx / d * JR; dy = dy / d * JR; } knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; G3.jx = dx / JR; G3.jz = dy / JR; }
  joy.addEventListener('pointermove', function (e) { if (e.pointerId === jid) mv(e); });
  const up = function (e) { if (e.pointerId !== jid) return; jid = null; G3.jx = G3.jz = 0; knob.style.transform = ''; joy.style.left = joy.style.top = joy.style.bottom = ''; joy.classList.remove('fl'); }; joy.addEventListener('pointerup', up); joy.addEventListener('pointercancel', up);
  let cid = null, lx = 0, ly = 0; const rot = function (dx, dy) { G3.dragT = performance.now(); const sn = G3.sens || 1; G3.yaw -= dx * 0.0055 * sn; G3.pitch = Math.max(0.08, Math.min(1.1, G3.pitch + dy * 0.004 * sn)); };
  canvas.addEventListener('pointerdown', function (e) {   // 터치: 화면 왼쪽 절반을 누르면 그 자리에 조이스틱이 생겨요(태블릿에서 엄지 위치가 제각각이라)
    if (e.pointerType === 'touch' && jid === null && e.clientX < innerWidth * 0.5 && e.clientY > innerHeight * 0.18) { e.preventDefault(); const w = joy.offsetWidth; joy.style.left = Math.max(4, e.clientX - w / 2) + 'px'; joy.style.top = Math.max(4, Math.min(innerHeight - w - 4, e.clientY - w / 2)) + 'px'; joy.style.bottom = 'auto'; joy.classList.add('fl'); jid = e.pointerId; jc = [e.clientX, e.clientY]; try { canvas.setPointerCapture(e.pointerId); } catch (_) { } mv(e); $('hint').style.opacity = 0; return; }
    if (cid !== null) return; cid = e.pointerId; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); $('hint').style.opacity = 0; });
  canvas.addEventListener('pointermove', function (e) { if (e.pointerId === jid) { mv(e); return; } if (e.pointerId !== cid) return; rot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; });
  const cu = function (e) { if (e.pointerId === cid) cid = null; if (e.pointerId === jid) up(e); }; canvas.addEventListener('pointerup', cu); canvas.addEventListener('pointercancel', cu);
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); G3.glLost = true; });
  canvas.addEventListener('webglcontextrestored', function () { G3.glLost = false; try { applyQ('low'); } catch (er) { } });   /* 화면을 껐다 켜서 그림이 끊기면 복구하고 화질을 한 단계 낮춰요 */
  canvas.addEventListener('wheel', function (e) { G3.dist = Math.max(4, Math.min(14, G3.dist + e.deltaY * 0.01)); e.preventDefault(); }, { passive: false });
  /* 키 입력: 한글 입력 상태(ㅈㅁㄴㅇ)에서도 되도록 e.code(물리 키 위치)로 읽고, 창이 포커스를 잃거나 우클릭 메뉴가 뜨면 눌린 키를 모두 놓은 것으로 처리해요(안 그러면 계속 달려요) */
  const KC = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', KeyQ: 'q', KeyE: 'e', KeyZ: 'z', ArrowUp: 'arrowup', ArrowDown: 'arrowdown', ArrowLeft: 'arrowleft', ArrowRight: 'arrowright' };
  const kname = function (e) { return KC[e.code] || e.key.toLowerCase(); }, typing = function (e) { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable); };
  const clearKeys = function () { Object.keys(G3.kd).forEach(function (k) { G3.kd[k] = 0; }); };
  addEventListener('keydown', function (e) { if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return; G3.kd[kname(e)] = 1; }); addEventListener('keyup', function (e) { G3.kd[kname(e)] = 0; });
  addEventListener('blur', clearKeys); document.addEventListener('visibilitychange', clearKeys); addEventListener('contextmenu', function (e) { clearKeys(); if (e.target === canvas) e.preventDefault(); });
})();
/* ---- 미니맵 ---- */
const mmBase = (function () { const c = document.createElement('canvas'); c.width = GW; c.height = GH; const g = c.getContext('2d'), im = g.createImageData(GW, GH); for (let i = 0; i < GW * GH; i++) { const t = terr[i], k = TCOL[t] || TCOL[T.GRASS], w = isWater(t), o = i * 4, dk = TREEN[i] ? 0.8 : 1; im.data[o] = (w ? 0.29 : k[0] * dk) * 255; im.data[o + 1] = (w ? (t === T.DEEP ? 0.5 : 0.62) : k[1] * dk) * 255; im.data[o + 2] = (w ? 0.82 : k[2] * dk) * 255; im.data[o + 3] = 255; } g.putImageData(im, 0, 0); return c; })();
const mmc = $('mm3').getContext('2d');
function drawMini() {
  const W = 264, s = 3, g = mmc; g.fillStyle = '#4aa8d8'; g.fillRect(0, 0, W, W); g.save(); g.translate(W / 2, W / 2); g.rotate(G3.yaw); g.imageSmoothingEnabled = false; g.drawImage(mmBase, -G3.x * s, -G3.z * s, GW * s, GH * s);
  if (typeof VISTA !== 'undefined') { const H = DY.human(); function mk(x, z, f) { let dx = (x - G3.x) * s, dz = (z - G3.z) * s; const d = Math.hypot(dx, dz), R = 118; if (d > R) { dx = dx / d * R; dz = dz / d * R; } f(dx, dz, d > R); }
    VISTA.towers.forEach(function (t) { const lit = H.beacons.indexOf(t.b.id) >= 0; mk(t.x, t.z, function (dx, dz, edge) { g.save(); g.translate(dx, dz); g.rotate(-G3.yaw); g.fillStyle = lit ? '#ffd24a' : '#f59e0b'; g.strokeStyle = '#4a2a08'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -6); g.lineTo(5, 4); g.lineTo(-5, 4); g.closePath(); g.fill(); g.stroke(); g.restore(); }); });
    if (window.__G3 && window.__G3.smiths) window.__G3.smiths().forEach(function (m) { mk(m.x, m.z, function (dx, dz) { g.save(); g.translate(dx, dz); g.rotate(-G3.yaw); g.fillStyle = '#ff9a3c'; g.strokeStyle = '#4a2a08'; g.lineWidth = 1.5; g.fillRect(-4, -4, 8, 8); g.strokeRect(-4, -4, 8, 8); g.restore(); }); });
    if (window.__G3 && window.__G3.trialGet) { const T = window.__G3.trialGet(); if (T) T.sites.forEach(function (st) { if ((H.trialH || []).indexOf(DY.S.era + st.id) >= 0) return; mk(st.x, st.z, function (dx, dz) { g.save(); g.translate(dx, dz); g.rotate(-G3.yaw); g.fillStyle = '#c9a0ff'; g.strokeStyle = '#3d1a6b'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 4.5, 0, 7); g.fill(); g.stroke(); g.restore(); }); }); }
    VISTA.ruinBeams.forEach(function (b) { if (H.ruins.indexOf(DY.S.era + b.r.id) >= 0) return; mk(b.r.x / TS, b.r.y / TS, function (dx, dz) { g.save(); g.translate(dx, dz); g.rotate(-G3.yaw); g.fillStyle = '#9be8ff'; g.strokeStyle = '#0d4a5c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -6); g.lineTo(5, 0); g.lineTo(0, 6); g.lineTo(-5, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); }); }); }
  g.fillStyle = '#fff'; g.strokeStyle = '#7a3a10'; g.lineWidth = 1.5; NODES.forEach(function (n) { const x = (n.x / TS - G3.x) * s, z = (n.y / TS - G3.z) * s; if (x * x + z * z > 140 * 140) return; g.beginPath(); g.arc(x, z, 4, 0, 7); g.fill(); g.stroke(); }); g.restore();
}
/* ---- 매 프레임 ---- */
function dry(x, z) { return walkable(x * TS, z * TS) && (terrAt(x * TS, z * TS) === T.BRIDGE || hgt(x, z) > -0.05); }

const DY = window.__DYC || null;   // 2D 엔진(퀘스트·가방·마을 창)
if (DY && DY.blk && DY.blk.length === blk.length) DY.blk.set(blk);   // 3D에서 고친 막힘 지도를 엔진(구르기·적 이동)에도 똑같이
const WATER_Y = -0.18;
const SAYV = new THREE.Vector3();
function sayUpdate() {   // 이모티콘·말풍선: 주인공 머리 위에 띄워요
  const el = $('say'); if (!DY) return; const p = DY.human(), on = p && p.speech && DY.S.t < p.spUntil;
  if (!on) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
  SAYV.set(G3.x, G3.y + 1.9, G3.z).project(camera);
  if (SAYV.z > 1) { el.style.display = 'none'; return; }
  el.textContent = p.speech; el.style.display = 'block'; el.style.left = ((SAYV.x * 0.5 + 0.5) * innerWidth) + 'px'; el.style.top = ((-SAYV.y * 0.5 + 0.5) * innerHeight) + 'px';
}
let lastPX = null, lastPY = null;
function syncEngine() {   // 3D 위치 ↔ 2D 엔진. 엔진이 주인공을 밀면(구르기·밀려남·기절 후 마을) 3D에 반영
  if (!DY) return; const p = DY.human(); if (!p) return;
  if (lastPX !== null) { const ex = p.x - lastPX, ey = p.y - lastPY; if (Math.abs(ex) + Math.abs(ey) > 0.01) { G3.x += ex / TS; G3.z += ey / TS; if (Math.abs(ex) + Math.abs(ey) > 300) { G3.vx = G3.vz = 0; G3.y = hgt(G3.x, G3.z); $('fade').style.transition = 'none'; $('fade').style.opacity = 1; void $('fade').offsetWidth; $('fade').style.transition = 'opacity 1.2s'; $('fade').style.opacity = 0; } } }
  const nx = G3.x * TS, ny = G3.z * TS; p.moved += Math.hypot(nx - p.x, ny - p.y); p.x = nx; p.y = ny; p.dest = null; p.path = null; p.joy = null; p.moving = G3.spd > 0.4 || (p.cb && p.cb.rollT > 0);
  if (Math.abs(G3.vx) > 0.2) p.face = G3.vx > 0 ? 1 : -1;
  const c = p.cb; if (c && window.__DYC.CBT) {   // 조준: 보는 방향, 가까운 적이 앞에 있으면 그쪽(자동 조준)
    let ax = Math.sin(G3.face), az = Math.cos(G3.face), best = null, bd = 1e9; const fighting = c.atkT > 0 || c.pend || c.guard || c.fight > 5;
    window.__DYC.CBT.CB.foes.forEach(function (f) { if (f.dead) return; const dx = f.x - nx, dy = f.y - ny, d = Math.hypot(dx, dy); if (d > 150 || d < 1) return; const da = Math.abs(Math.atan2(ax * dy - az * dx, ax * dx + az * dy)); if (da < 1.2 && d < bd) { bd = d; best = [dx / d, dy / d]; } });
    const LK = G3.lock; if (LK && (LK.dead || Math.hypot(LK.x - nx, LK.y - ny) > 460)) G3.lock = null;
    if (G3.lock) { const dx = G3.lock.x - nx, dy = G3.lock.y - ny, d = Math.hypot(dx, dy) || 1; best = [dx / d, dy / d]; if (G3.spd < 3) { const tf = Math.atan2(best[0], best[1]); let df = tf - G3.face; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; G3.face += df * 0.25; } }
    if (best) { ax = best[0]; az = best[1]; if (fighting && G3.spd < 1) { const tf = Math.atan2(ax, az); let df = tf - G3.face; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; G3.face += df * 0.35; } }
    c.aim = { x: ax, y: az };
  }
  lastPX = p.x; lastPY = p.y;
}
/* ---- 적 고정(락온): Z 키 또는 🎯 버튼. 가까운 적을 고르고, 카메라가 천천히 그쪽을 본다 ---- */
function lockToggle() {
  if (G3.lock) { G3.lock = null; return; } const CBT = window.__DYC && window.__DYC.CBT; if (!CBT) return; const nx = G3.x * TS, ny = G3.z * TS; let best = null, bs = 1e9;
  const fx = -Math.sin(G3.yaw), fz = -Math.cos(G3.yaw);
  CBT.CB.foes.forEach(function (f) { if (f.dead) return; const dx = f.x - nx, dy = f.y - ny, d = Math.hypot(dx, dy); if (d > 420 || d < 1) return; const sc = d * (1.6 - Math.max(0, (dx * fx + dy * fz) / d)); if (sc < bs) { bs = sc; best = f; } });
  G3.lock = best;
}
const LKM = document.createElement('div'); LKM.id = 'lockm'; LKM.textContent = '🎯'; document.body.appendChild(LKM); const LKV = new THREE.Vector3();
function lockUpdate(dt) {
  const f = G3.lock; if (!f) { LKM.style.display = 'none'; return; }
  const dx = f.x / TS - G3.x, dz = f.y / TS - G3.z; if (performance.now() - (G3.dragT || 0) > 600) { const ty = Math.atan2(-dx, -dz); let dy = ty - G3.yaw; while (dy > Math.PI) dy -= 6.283; while (dy < -Math.PI) dy += 6.283; G3.yaw += dy * Math.min(1, dt * 3); }
  LKV.set(f.x / TS, hgt(f.x / TS, f.y / TS) + 2.4, f.y / TS).project(camera); if (LKV.z > 1) { LKM.style.display = 'none'; return; }
  LKM.style.display = 'block'; LKM.style.left = ((LKV.x * 0.5 + 0.5) * innerWidth) + 'px'; LKM.style.top = ((-LKV.y * 0.5 + 0.5) * innerHeight) + 'px';
}
addEventListener('keydown', function (e) { if ((e.code === 'KeyZ' || e.key.toLowerCase() === 'z') && !e.repeat && !(e.target && e.target.tagName === 'INPUT')) lockToggle(); });
(function () { const bar = document.getElementById('cbtns'); if (!bar) return; const b = document.createElement('button'); b.className = 'cbb'; b.id = 'bLock'; b.setAttribute('aria-label', '적 고정'); b.innerHTML = '<span>🎯</span>고정'; bar.insertBefore(b, document.getElementById('bBow') || null); b.addEventListener('pointerdown', function (e) { e.preventDefault(); lockToggle(); }); })();

function depthAt(x, z) { return Math.max(0, WATER_Y - hgt(x, z)); }
function setHearts() { }   // 하트 표시는 combat3d.hudCombat 이 엔진 체력으로 그려요
function flash(el, a) { G3.dmgA = a; }
function die() {
  G3.dead = 1; G3.jx = G3.jz = 0; $('knob').style.transform = '';
  const hn = G3.homeNode, sn = NODEMAP[ERAS[0].start]; $('dHome').textContent = '🏠 가문 마을로 (' + (hn || sn).n[0] + ')'; $('dStart').textContent = '🏯 처음 마을로 (' + sn.n[0] + ')'; $('dead').style.display = 'flex'; $('swimtint').style.opacity = 0;
}
function respawn(node) {
  const sp = findSpawn(node); G3.x = sp[0]; G3.z = sp[1]; G3.y = hgt(G3.x, G3.z); G3.vx = G3.vz = 0; { const cc = DY && DY.human().cb; if (cc) { cc.hp = DY.CBT.pHpMax(DY.human()); cc.inv = 4; cc.stunT = 0; } } G3.inv = 4; G3.dead = 0; G3.drownT = 0; G3.swim = G3.wade = 0; setHearts(); $('dead').style.display = 'none'; lastPlace = ''; placeT = 0;
  $('fade').style.transition = 'none'; $('fade').style.opacity = 1; void $('fade').offsetWidth; $('fade').style.transition = 'opacity 1.6s'; $('fade').style.opacity = 0; G3.intro = 0.6;
}
$('dStart').addEventListener('click', function () { respawn(NODEMAP[ERAS[0].start]); });
$('dHome').addEventListener('click', function () { respawn(G3.homeNode || NODEMAP[ERAS[0].start]); });
function nearTown() { let b = null, bd = 1e9; NODES.forEach(function (n) { if (n.t !== 'town') return; const d = Math.hypot(n.x / TS - G3.x, n.y / TS - G3.z); if (d < bd) { bd = d; b = n; } }); return { n: b, d: bd }; }
let lastPlace = '', placeT = 0;
/* 걷기 충돌: 축별 미끄러짐 + 모서리 살짝 밀어주기(나무·벽 모서리에 걸리지 않게) + 갇히면 가까운 빈 곳으로 꺼내기 */
function inBld(x, z) { for (let i = 0; i < BUILD.length; i++) { const b = BUILD[i], bx = b.x / TS, bz = b.y / TS; if (Math.abs(bx - x) > 5 || Math.abs(bz - z) > 5) continue; const hx = b.k === 'main' ? 3.4 : b.k === 'gate' ? 2.6 : 1.45, hz = b.k === 'main' ? 2.3 : b.k === 'gate' ? 0.8 : 1.15; if (Math.abs(bx - x) < hx && Math.abs(bz - z) < hz) return true; } return false; }
/* 큰 바위 충돌: 바위 그림이 쓰는 해시와 똑같이 계산해서(그림 유무·거리와 무관) 바위 안으로 못 들어가게 막는다 */
function rockHit(x, z, pad) {
  const sp2 = 1.3, i0 = Math.floor(x / sp2) - 2, i1 = Math.floor(x / sp2) + 1, j0 = Math.floor(z / sp2) - 2, j1 = Math.floor(z / sp2) + 1;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const r = hash2(i, j, 71); if (r >= 0.1) continue;
    const rx = (i + hash2(i, j, 72)) * sp2, rz = (j + hash2(i, j, 73)) * sp2, dx = x - rx, dz = z - rz; if (dx > 2.4 || dx < -2.4 || dz > 2.4 || dz < -2.4) continue;
    const tx = Math.floor(rx), tz = Math.floor(rz), tt = tileT(tx, tz); if (tt !== T.GRASS && tt !== T.SAND) continue; const h = hgt(rx, rz); if (h < 0.02 || h > 6) continue;
    const sc = 0.8 + hash2(i, j, 75) * 1.0; if (sc < 1.0 || roadClear(rx, rz)) continue; const rad = 0.58 * sc + (pad || 0); if (dx * dx + dz * dz < rad * rad) return true;   /* 작은 돌은 그냥 넘어 가요(걸려서 멈추지 않게) */
  }
  return false;
}
function walk3(x, z) { return walkable(x * TS, z * TS) && !inBld(x, z) && !rockHit(x, z, 0.28); }
function wk(x, z) { return (G3.air && G3.y > hgt(x, z) + 0.8) || walk3(x, z); }
function nearestWalk(x, z, R) { for (let r = 1; r <= R * 2; r++) for (let a = 0; a < 24; a++) { const qx = x + Math.cos(a * 0.2618) * r * 0.5, qz = z + Math.sin(a * 0.2618) * r * 0.5; if (walk3(qx, qz) && depthAt(qx, qz) < 0.9) return [qx, qz]; } return null; }
function moveHero(dt) {
  const px = G3.x * TS, pz = G3.z * TS;
  if (!wk(G3.x, G3.z)) { let bx = 0, bz = 0, bd = 1e9; for (let r = 1; r <= 6; r++) { for (let a = 0; a < 16; a++) { const qx = G3.x + Math.cos(a * 0.3927) * r * 0.5, qz = G3.z + Math.sin(a * 0.3927) * r * 0.5; if (wk(qx, qz)) { const d = r; if (d < bd) { bd = d; bx = qx; bz = qz; } } } if (bd < 1e9) break; } if (bd < 1e9) { G3.x += (bx - G3.x) * Math.min(1, dt * 8); G3.z += (bz - G3.z) * Math.min(1, dt * 8); } return; }
  if (G3.spd < 0.05) return;
  const nx = G3.x + G3.vx * dt, nz = G3.z + G3.vz * dt;
  if (wk(nx, nz)) { G3.x = nx; G3.z = nz; return; }
  /* 바위·벽에 정면으로 부딪히면, 속도 방향을 조금씩 돌려 가며 비는 쪽으로 미끄러져 돌아 나간다(제자리 뛰기 방지) */
  { const sp = Math.hypot(G3.vx, G3.vz), sg0 = G3.slideSg || 1, ang0 = Math.atan2(G3.vx, G3.vz);
    for (let k = 1; k <= 6; k++) { const a = k * 0.26; for (let t = 0; t < 2; t++) { const sg = t === 0 ? sg0 : -sg0, ar = ang0 + sg * a, sv = sp * Math.max(0.55, Math.cos(a)), qx = G3.x + Math.sin(ar) * sv * dt, qz = G3.z + Math.cos(ar) * sv * dt;
      if (wk(qx, qz) && wk(G3.x + Math.sin(ar) * 0.35, G3.z + Math.cos(ar) * 0.35)) { G3.x = qx; G3.z = qz; G3.slideSg = sg; return; } } } }
  let mx = false, mz = false;
  if (wk(nx, G3.z)) { G3.x = nx; mx = true; } else G3.vx *= 0.2;
  if (wk(G3.x, nz)) { G3.z = nz; mz = true; } else G3.vz *= 0.2;
  if (mx || mz) return;
  // 둘 다 막힘(모서리 정면): 가까운 빈 쪽으로 옆걸음
  const hx = Math.abs(G3.vx) > Math.abs(G3.vz);
  for (let d = 0.08; d <= 0.5; d += 0.08) for (let sg = -1; sg <= 1; sg += 2) {
    const ox = hx ? 0 : sg * d, oz = hx ? sg * d : 0;
    if (wk(G3.x + ox + G3.vx * dt, G3.z + oz + G3.vz * dt)) { const k = Math.min(1, dt * 9); G3.x += ox * k; G3.z += oz * k; return; }
  }
}

/* ===== 절벽 오르기: 자기보다 높이 솟은 바위벽(산)에 붙어 스태미나로 오른다. 걸을 수 있는 땅에 닿으면 끝 ===== */
function climbOK(x, z) { return x > 2 && z > 2 && x < GW - 2 && z < GH - 2 && depthAt(x, z) < 0.5 && !inBld(x, z); }
function tryClimb(wx, wz, m, ok, cc) {
  if (!ok || G3.air || m < 0.3 || G3.swim > 0.3 || !cc || cc.sta < 12 || cc.staLock > 0) return;
  const px = G3.x + wx * 0.9, pz = G3.z + wz * 0.9;
  if (!walk3(px, pz) && climbOK(px, pz) && hgt(px, pz) - G3.y > 0.9) { G3.climb = true; G3.climbT = 0; G3.face = Math.atan2(wx, wz); G3.vx = G3.vz = 0; }
}
function climbMove(dt, wx, wz, m, ok, cc) {
  G3.climbT += dt; const mv = m > 0.1 && ok, sp = mv ? 2.5 : 0;
  G3.vx = mv ? wx * sp : 0; G3.vz = mv ? wz * sp : 0; G3.spd = sp;
  if (mv) { const nx = G3.x + G3.vx * dt, nz = G3.z + G3.vz * dt; if (climbOK(nx, nz)) { G3.x = nx; G3.z = nz; } G3.face = Math.atan2(wx, wz); G3.moving = 0.7; if (cc) cc.sta -= 7 * dt * (cc.vigor > 0 ? 0.4 : 1); } else G3.moving = 0;
  G3.walk += dt * sp * 3.2;
  if (G3.climbT > 0.35 && walk3(G3.x, G3.z)) { G3.climb = false; G3.moving = 0; return; }   // 땅에 닿음(위로든 아래로든)
  if (cc && cc.sta <= 0) { cc.sta = 0; cc.staLock = 2; G3.climb = false; const q = nearestWalk(G3.x, G3.z, 24); if (q) G3.sl = { x0: G3.x, z0: G3.z, x1: q[0], z1: q[1], t: 0 }; else { G3.air = true; G3.vy = 0; } }
}
function slideMove(dt) {   // 힘이 빠져 미끄러져 내려옴
  const q = G3.sl; q.t += dt / 0.9; const k = Math.min(1, q.t), e = k * k * (3 - 2 * k); G3.x = q.x0 + (q.x1 - q.x0) * e; G3.z = q.z0 + (q.z1 - q.z0) * e; G3.vx = G3.vz = 0; G3.spd = 0; G3.moving = 0;
  if (k >= 1) { G3.sl = null; G3.y = hgt(G3.x, G3.z); }
}
function step(dt) {
  G3.t += dt; const k = G3.kd; let jx = (G3.dead || (DY && DY.M.open)) ? 0 : (G3.jx || 0), jz = G3.dead ? 0 : (G3.jz || 0);
  if (k.w || k.arrowup) jz -= 1; if (k.s || k.arrowdown) jz += 1; if (k.a || k.arrowleft) jx -= 1; if (k.d || k.arrowright) jx += 1; if (k.q) G3.yaw += dt * 1.6; if (k.e) G3.yaw -= dt * 1.6;
  let m = Math.hypot(jx, jz); if (m > 1) { jx /= m; jz /= m; m = 1; }
  const s = Math.sin(G3.yaw), c = Math.cos(G3.yaw); let wx = (-s) * (-jz) + c * jx, wz = (-c) * (-jz) + (-s) * jx;   // 앞=(-sin,-cos), 오른쪽=(cos,-sin)
  if (G3.auto) {   /* 🧭 길 안내: 조이스틱·키를 건드리면 멈추고, 아니면 길을 따라 자동으로 걷는다 */
    const A = G3.auto; if (m > 0.15 || G3.dead || INS.on || (DY && DY.M.open)) { if (m > 0.15) { G3.auto = null; if (DY) DY.UI.toast('🧭 길 안내를 멈췄어요'); } } else {
      const q = A.pts[A.i], ex = q.x / TS - G3.x, ez = q.y / TS - G3.z, ed = Math.hypot(ex, ez);
      if (ed < 0.9) { A.i++; if (A.i >= A.pts.length) { G3.auto = null; if (DY) DY.UI.toast('🧭 도착했어요!'); } }
      else { wx = ex / ed; wz = ez / ed; m = 1; A.st = (G3.stuck != null && G3.stuck < 0.3) ? (A.st || 0) + dt : 0; if (A.st > 1.6) { A.st = 0; A.i = Math.min(A.pts.length - 1, A.i + 1); } }
    }
  }
  const dep = depthAt(G3.x, G3.z), wadeNow = dep > 0.12, swimNow = dep > 1.0; G3.wade += ((wadeNow ? 1 : 0) - G3.wade) * Math.min(1, dt * 6); G3.swim += ((swimNow ? 1 : 0) - G3.swim) * Math.min(1, dt * 6);
  const ccg = DY && DY.human().cb, okJ = G3.intro >= 1 && !G3.dead && !(DY && DY.M.open) && G3.swim < 0.5;
  if (G3.jumpEdge) { G3.jumpEdge = false; if (okJ && G3.climb) { G3.climb = false; G3.air = true; G3.vy = 6.2; G3.glide = false; G3.vx = -Math.sin(G3.face) * 3.2; G3.vz = -Math.cos(G3.face) * 3.2; } else if (okJ) { if (!G3.air) { G3.air = true; G3.vy = 8.6; G3.glide = false; } else if (!G3.glide) { if (ccg && ccg.sta > 8 && !(ccg.staLock > 0)) { G3.glide = true; G3.vy = Math.max(G3.vy, 0); } else if (ccg) ccg.staFlash = 0.6; } else G3.glide = false; } }
  const jm = Math.hypot(G3.jx || 0, G3.jz || 0), spr = !!(ccg && jm > 0.92 && !G3.air && !G3.climb && !G3.glide && G3.swim < 0.3 && G3.wade < 0.5 && !G3.dead && G3.intro >= 1 && (G3.stuck == null || G3.stuck > 0.3) && ccg.sta > 4 && !(ccg.staLock > 0) && !ccg.guard && ccg.rollT <= 0);
  if (ccg) { ccg.sprint = spr; if (spr) { ccg.sta -= 14 * dt; if (ccg.sta <= 0) { ccg.sta = 0; ccg.staLock = 1.5; ccg.sprint = false; } } }   /* 조이스틱을 끝까지 밀면 전력 질주(스태미나 소모) */
  G3.sprint = spr && !G3.ride && !(ccg && ccg.sprint === false);
  const sp = 5.4 * (G3.ride ? 1.85 : G3.sprint ? 1.4 : 1) * (m > 0.6 ? 1 : m / 0.6) * (1 - 0.3 * G3.wade - 0.25 * G3.swim), ok = G3.intro >= 1 && !G3.dead && !(DY && DY.M.open);
  let tvx = (m > 0.05 && ok) ? wx * sp : 0, tvz = (m > 0.05 && ok) ? wz * sp : 0, ac = Math.min(1, dt * (m > 0.05 ? 7 : 10));
  if (G3.glide) { const hasIn = m > 0.05 && ok, gx = hasIn ? wx : Math.sin(G3.face), gz = hasIn ? wz : Math.cos(G3.face); tvx = gx * 7.6; tvz = gz * 7.6; ac = Math.min(1, dt * 2.2); } G3.vx += (tvx - G3.vx) * ac; G3.vz += (tvz - G3.vz) * ac; G3.spd = Math.hypot(G3.vx, G3.vz); const _x0 = G3.x, _z0 = G3.z, _v0 = G3.spd;
  if (G3.sl) slideMove(dt); else if (G3.climb) climbMove(dt, wx, wz, m, ok, ccg); else { moveHero(dt); tryClimb(wx, wz, m, ok, ccg); }
  { const real = Math.hypot(G3.x - _x0, G3.z - _z0) / Math.max(dt, 1e-4), ratio = _v0 < 0.3 ? 1 : Math.min(1, real / _v0 * 1.25); G3.stuck = ratio; G3.walk += dt * Math.min(G3.spd, real * 1.1 + 0.2) * 2.6; if (!G3.climb && !G3.sl && !G3.glide) G3.spd = Math.min(G3.spd, real + 0.3); }
  if (m > 0.05 && ok) { const tf = Math.atan2(wx, wz); let df = tf - G3.face; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; G3.face += df * Math.min(1, dt * 12);  G3.moving = Math.min(1, m) * (G3.stuck == null ? 1 : (G3.stuck < 0.3 ? 0 : G3.stuck)); } else { G3.moving = Math.max(0, G3.spd / 5.4); }
  const gh = Math.max(hgt(G3.x, G3.z), WATER_Y - 1.05);
  if (G3.climb || G3.sl) G3.y += (gh - G3.y) * Math.min(1, dt * 10);
  else if (!G3.air && G3.y - gh > 0.7) { G3.air = true; G3.vy = 0; G3.glide = false; }
  if (G3.air && !G3.climb) {
    G3.vy -= (G3.glide ? 4 : 22) * dt; if (G3.glide) G3.vy = Math.max(G3.vy, -2.4); G3.y += G3.vy * dt;
    if (G3.glide && ccg) { ccg.sta -= 12 * dt * (ccg.vigor > 0 ? 0.4 : 1); if (ccg.sta <= 0) { ccg.sta = 0; ccg.staLock = 2; G3.glide = false; } }
    if (G3.y <= gh && G3.vy <= 0) { if (G3.vy < -5 && window.__vfxLand) window.__vfxLand(G3.x, gh, G3.z, (-G3.vy - 5) / 8); G3.y = gh; G3.air = false; G3.glide = false; G3.vy = 0; if (!walk3(G3.x, G3.z)) { const q = nearestWalk(G3.x, G3.z, 12); if (q) { G3.x = q[0]; G3.z = q[1]; G3.y = hgt(G3.x, G3.z); } } }
  } else if (!G3.climb && !G3.sl) G3.y += (gh - G3.y) * Math.min(1, dt * 14);
  if (ccg) ccg.gliding = !!(G3.glide || G3.climb);
  syncEngine();
  // 깊은 물: 하트가 2초마다 하나씩 줄고, 땅에서는 천천히 회복
  if (!G3.dead) { if (G3.inv > 0) G3.inv -= dt; const cc = DY && DY.human().cb; if (swimNow && G3.inv <= 0 && cc && cc.stunT <= 0) { G3.drownT += dt; if (G3.drownT >= 2) { G3.drownT = 0; cc.hp = Math.max(0, cc.hp - 1); flash($('dmg'), 1); if (cc.hp <= 0) die(); } } else if (!swimNow) G3.drownT = Math.max(0, G3.drownT - dt); }
  if (CBT) { G3.dmgA = Math.max(0, (G3.dmgA || 0) - dt * 2); const ha = Math.max(G3.dmgA, CBT.CB.hurt * 2); $('dmg').style.opacity = Math.min(1, ha); }
  $('swimtint').style.opacity = G3.swim > 0.5 && !G3.dead ? 1 : 0;
  // 캐릭터 그리기
  hero.position.set(G3.x, G3.y, G3.z); hero.rotation.y = G3.face; const sw = Math.sin(G3.walk) * 0.8 * G3.moving;
  if (HM.glb) { poseHero(dt); if (G3.swim > 0.02) swimPose(); heroCombatPose(dt); }
  else { HM.legL.rotation.x = sw; HM.legR.rotation.x = -sw; HM.armL.rotation.x = -sw * 0.9; HM.armR.rotation.x = sw * 0.9; hero.children[0].position.y = 0.78 + Math.abs(Math.cos(G3.walk)) * 0.04 * G3.moving; }
  horseUpdate(dt); animalUpdate(dt); combatFrame(dt);
  // 카메라
  const intro = Math.min(1, G3.intro), ease = intro * intro * (3 - 2 * intro), dist = G3.dist * (1.6 - 0.6 * ease) * (1 + 0.14 * Math.min(1, G3.spd / 5.4)) + (G3.glide ? 2.6 : 0), pit = G3.pitch * (0.35 + 0.65 * ease), cp = Math.cos(pit);
  const tx = G3.x, ty = G3.y + 1.25, tz = G3.z; let cx = tx + Math.sin(G3.yaw) * cp * dist, cy = ty + Math.sin(pit) * dist, cz = tz + Math.cos(G3.yaw) * cp * dist;
  { const hx = cx - tx, hz = cz - tz, hl = Math.hypot(hx, hz) || 1; let lim = 1;   // 나무 줄기가 카메라 길을 막으면 그만큼 가까이 당겨요(점점이 깨지는 것 방지)
    for (let i = 0; i < TREES.length; i++) { const t = TREES[i], ox = t.x / TS - tx, oz = t.y / TS - tz; if (ox > hl + 1 || ox < -hl - 1 || oz > hl + 1 || oz < -hl - 1) continue; const u = (ox * hx + oz * hz) / (hl * hl); if (u < 0.15 || u > 1.02) continue; const pd = Math.hypot(ox - hx * u, oz - hz * u); if (pd < 0.38 && u < lim) lim = u; }
    const want = lim >= 1 ? 1 : Math.max(0.62, lim - 0.1); G3.boom = G3.boom == null ? 1 : G3.boom + (want - G3.boom) * Math.min(1, dt * (want < G3.boom ? 12 : 2.5));
    cx = tx + hx * G3.boom; cz = tz + hz * G3.boom; cy = ty + (cy - ty) * G3.boom; }
  { let okc = false; for (let f = 1; f > 0.2; f -= 0.08) { const qx = tx + (cx - tx) * f, qy = ty + (cy - ty) * f, qz = tz + (cz - tz) * f; if (!hitBuild(qx, qy, qz)) { cx = qx; cy = qy; cz = qz; okc = true; break; } } if (!okc) { cx = tx + (cx - tx) * 0.2; cy = ty + (cy - ty) * 0.2 + 0.3; cz = tz + (cz - tz) * 0.2; } }
  const gc = hgt(cx, cz) + 0.9; if (cy < gc) cy = gc; const fv = 58 + 7 * Math.min(1, G3.spd / 5.4) + (G3.glide ? 7 : 0); if (Math.abs(camera.fov - fv) > 0.05) { camera.fov += (fv - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
  if (camShake > 0) { const q = camShake * 0.012; cx += (Math.random() - 0.5) * q; cy += (Math.random() - 0.5) * q; } camera.position.set(cx, cy, cz); camera.lookAt(tx, ty - 0.1 * (1 - ease), tz); CUT.uCam.value.set(cx, cy, cz); CUT.uHero.value.set(G3.x, G3.y + 0.8, G3.z);
  sky.position.copy(camera.position); water.position.x = Math.round(camera.position.x / 8) * 8; water.position.z = Math.round(camera.position.z / 8) * 8; clouds.position.set(camera.position.x + G3.t * 0.8 % 400 - 200 * 0, 0, camera.position.z); clouds.children.forEach(function (c) { });
  clouds.rotation.y = G3.t * 0.004;
  syncChunks(); refreshGrass(G3.x, G3.z, G3.grassR); WIND.value = G3.t; pollenUpdate(); { const bd = nearTown().d; const bf = Math.min(1, Math.max(0, (bd - 20) / 25)); beacons.children.forEach(function (c) { c.material.opacity = (0.2 + 0.05 * Math.sin(G3.t * 1.5)) * bf; c.visible = bf > 0.02; }); } /* 마을 가까이에서는 빛기둥을 숨겨 햇빛과 헷갈리지 않게 */
  // 마을 이름표·장소 표시
  const nt = nearTown(); labels.forEach(function (L) { L.s.visible = Math.hypot(L.n.x / TS - G3.x, L.n.y / TS - G3.z) < 60; });
  if (nt.d < 14 && nt.n && G3.homeNode !== nt.n) { G3.homeNode = nt.n; try { localStorage.setItem('dyc3d_home', nt.n.id); } catch (e) { } }
  const pn = nt.d < 30 ? nt.n.n[0] : ''; if (pn !== lastPlace) { lastPlace = pn; if (pn) { $('place').textContent = '📍 ' + pn; $('place').style.opacity = 1; placeT = 4; } else $('place').style.opacity = 0; } if (placeT > 0) { placeT -= dt; if (placeT <= 0) $('place').style.opacity = 0; }
}
function hitBuild(x, y, z) { for (let i = 0; i < BUILD.length; i++) { const b = BUILD[i], bx = b.x / TS, bz = b.y / TS; if (Math.abs(bx - x) > 6 || Math.abs(bz - z) > 6) continue; const big = b.k === 'main', gate = b.k === 'gate', w = (big ? 6 : gate ? 5 : 2.8) * 0.85, d = (big ? 4.4 : gate ? 1.6 : 2.4) * 0.85, top = hgt(bx, bz) + (big ? 5 : gate ? 4.6 : 3.2) + 0.5; if (Math.abs(bx - x) < w && Math.abs(bz - z) < d && y < top) return true; } return false; }
let last = performance.now(), mmT = 0;
function frame(now) { try { frame0(now); } catch (e) { showErr('프레임 오류: ' + (e && e.message) + ' | ' + String(e && e.stack).split('\n').slice(0, 2).join(' / ').slice(0, 220)); requestAnimationFrame(frame); } }
function frame0(now) {
  const rd = Math.min(0.25, (now - last) / 1000), dt = Math.min(0.05, rd); last = now; if (G3.started) { if (G3.intro < 1) G3.intro = Math.min(1, G3.intro + dt / 4.5); if (INS.on) insideFrame(dt); else { const ns = Math.max(1, Math.ceil(rd / 0.04)); for (let i = 0; i < ns; i++) step(rd / ns); outsideFrame(dt); lockUpdate(dt); charUpdate(dt); buildCull(); vistaUpdate(dt); skyUpdate(dt); glideVisual(dt); chopUpdate(dt); trialUpdate(dt); trialQuizDone(); } autoAdjust(dt); mmT -= dt; if (mmT <= 0) { mmT = 0.1; drawMini(); const ck = $('clk3'); if (ck && DY.clockText) { const tx = DY.clockText(); if (ck.textContent !== tx) ck.textContent = tx; } } G3.fpsN++; G3.fpsT += dt; if (G3.fpsT > 1) { $('fps').textContent = Math.round(G3.fpsN / G3.fpsT) + ' FPS · 해상도 ' + G3.pr.toFixed(2); G3.fpsN = 0; G3.fpsT = 0; } }
  sayUpdate();
  kkHeroUpdate(dt); mushPick(dt); if (window.__camHook) window.__camHook(camera);
  renderer.render(INS.on ? INS.scene : scene, camera); G3.tri = renderer.info.render.triangles; G3.calls = renderer.info.render.calls; requestAnimationFrame(frame);
}
addEventListener('resize', function () { setPR(G3.pr); });
function findSpawn(st) {   // 마을 가까이에서 건물을 피해 마른 땅 찾기
  const sx = st.x / TS, sz = st.y / TS; let best = null, bd = -1;
  for (let a = 0; a < 6.28; a += 0.2) for (let r = 5; r <= 16; r += 1.5) { const x = sx + Math.cos(a) * r, z = sz + Math.sin(a) * r; if (!walkable(x * TS, z * TS) || terrAt(x * TS, z * TS) === T.BRIDGE || hgt(x, z) < 0.08) continue; let dmin = 99; for (let i = 0; i < BUILD.length; i++) { const d = Math.hypot(BUILD[i].x / TS - x, BUILD[i].y / TS - z); if (d < dmin) dmin = d; } if (dmin > bd) { bd = dmin; best = [x, z]; } }
  return best || [sx + 6, sz + 6];
}
function boot() {
  const st = NODEMAP[ERAS[0].start]; try { const hid = localStorage.getItem('dyc3d_home'); if (hid && NODEMAP[hid]) G3.homeNode = NODEMAP[hid]; } catch (e) { }
  const sp = findSpawn(st); G3.x = sp[0]; G3.z = sp[1]; G3.y = hgt(G3.x, G3.z); G3.yaw = 2.6; setHearts(); applyQ('auto'); setPR(Math.min(1, G3.maxPr)); if (window.__SET) window.__menu3d.apply(window.__SET); if (window.__setApply) window.__setApply();
  syncChunks(true); G3.started = 1; if (DY) { DY.S.view = 0; DY.UI.emit('view'); syncEngine(); } $('fade').style.opacity = 0; const l = $('load'); l.style.opacity = 0; setTimeout(function () { l.style.display = 'none'; }, 700);
  setTimeout(function () { $('hint').style.opacity = 0; }, 9000);
}
window.__G3 = { get terr() { return terr; }, get GW() { return GW; }, get GH() { return GH; }, get HJ() { return HJ; }, get MU() { return MU; }, get mushAt() { return mushAt; }, get mineRock() { return mineRock; }, get phSpawn() { return phSpawn; }, get PH() { return PH; }, get ROCKHP() { return ROCKHP; }, get ROCKCD() { return ROCKCD; }, nearestRock: nearestRock, rockHit: rockHit, walk3: walk3, HMESH: HMESH, OUTFIT: OUTFIT, setOutfit: setOutfit, HM: HM, STPL: STPL, scene: scene, renderer: renderer, applyQ: applyQ, NODES: NODES, TREES: TREES, trialGet: function () { return TRIAL; }, BRG: BRG, terrAt: terrAt, depthAt: depthAt, die: die, respawn: respawn, ANI: ANI, animalUpdate: animalUpdate, poseHero: poseHero, setOutfit: setOutfit, OUTFIT: OUTFIT, HM: HM, hero: hero, G3: G3, hgt: hgt, scene: scene, renderer: renderer, CHUNKS: CHUNKS, NODES: NODES, TS: TS, walkable: walkable, camera: camera, syncChunks: syncChunks };
$('load').querySelector('span').textContent = '세계를 만드는 중…'; requestAnimationFrame(function () { setTimeout(function () { boot(); requestAnimationFrame(frame); if (window.BWJ) { try { BWJ.init({ game: '동양사 연대기 3D', ver: 'v0.1' }); } catch (e) { console.error(e); } } }, 30); });

/* 폰 세로 안내(폰은 가로 전용) */
(function () { const el = $('rot3'); function chk() { let ok = 0; try { ok = sessionStorage.getItem('dyc_rot3') === '1'; } catch (e) { } el.hidden = !(window.innerWidth < 620 && window.innerHeight > window.innerWidth) || ok; }
  $('rot3ok').addEventListener('click', function () { try { sessionStorage.setItem('dyc_rot3', '1'); } catch (e) { } el.hidden = true; }); window.addEventListener('resize', chk); chk(); })();
