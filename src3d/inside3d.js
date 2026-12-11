/* ===================== 건물 안 · NPC 대화 (BotW풍) =====================
   문 앞에서 「들어가기」를 누르면 화면이 어두워졌다 밝아지며 건물 안 장면으로 들어가요(밖 세계는 그대로 두고 따로 그려요).
   안에는 NPC가 있고, 가까이 가면 「대화」 버튼 → 하단 둥근 대화창(이름표·한 글자씩·▼) → 선택지로 기존 마을 창(의뢰·단련·시장)을 열어요.
   문으로 걸어 나가면 밖으로 돌아와요. 마을 안 거리에도 마을 사람(NPC)이 서 있어요. */
const INS = { on: false, scene: new THREE.Scene(), g: null, npc: null, role: null, b: null, saved: null, room: null, cols: [], flick: [], door: null, busy: 0 };
INS.scene.background = new THREE.Color(0x2a1f18);
const NPCN = ['순이', '복동', '막쇠', '달이', '봉선', '돌쇠', '길동', '칠성', '옥분', '덕수', '말순', '귀동', '정이', '삼돌'];
const ROLEDEF = {
  tavern: { room: [10, 7], title: '주막', npc: '주모', body: '#c9503f', hat: '#e8dcc0', hk: 'band', bg: 0xe9c88c },
  train: { room: [9, 7.5], title: '서당·무예청', npc: '훈장', body: '#3d4f6b', hat: '#222222', hk: 'cap', bg: 0xd8c9a8 },
  market: { room: [9, 6.5], title: '장터 가게', npc: '상인', body: '#6a8a4a', hat: '#8a6a3a', hk: 'fur', bg: 0xe0c98a },
  office: { room: [12, 8.5], title: '관아', npc: '이방', body: '#2e5a8a', hat: '#1c1c1c', hk: 'cap', bg: 0xd9d0b8 },
  home: { room: [7, 5.5], title: '민가', npc: '마을 사람', body: '#d8c9a0', hat: '#6a4a2a', hk: 'cloth', bg: 0xe6d3a8 }
};
const VLINES = ['올해는 비가 알맞게 와서 농사가 잘될 것 같아요.', '요즘 길에 도적이 늘었다더군요. 밤길은 조심하세요.', '저 멀리 산 너머에는 어떤 나라가 있을까요? 언젠가 가 보고 싶어요.', '여기 물맛이 참 좋아요. 한 모금 마시고 가세요.', '장터에 가면 먼 나라 물건도 구경할 수 있답니다.', '아이들이 서당에서 글을 배우는 소리가 들리면 마음이 놓여요.'];
function hashN(b) { return Math.abs(Math.floor(b.x * 7 + b.y * 13)); }
function roleOf(b) { if (b.k === 'main') return 'office'; return ['tavern', 'train', 'market'][(b.slot | 0) - 1] || 'home'; }
const ROLETAB = { tavern: 'tavern', office: 'tavern', train: 'train', market: 'market' };

/* ---------- 재료 ---------- */
const PLANK = (function () { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#b98a54'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c49660' : '#ae7f4a'; g.fillRect(0, i * 16, 128, 15); g.fillStyle = 'rgba(70,40,15,.45)'; g.fillRect(0, i * 16 + 15, 128, 1.5); for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(80,50,20,.18)'; g.fillRect(((i * 37 + k * 53) % 120), i * 16 + 3 + k * 4, 40 + k * 12, 1); } } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace || t.colorSpace; return t; })();
const PLASTER = (function () { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#efe3c6'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(150,120,80,' + (Math.random() * 0.08) + ')'; g.fillRect(Math.random() * 64, Math.random() * 64, 2 + Math.random() * 6, 2 + Math.random() * 4); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
function iMat(col, em, map) { const m = new THREE.MeshToonMaterial({ color: col, gradientMap: TG, emissive: em || 0x000000 }); if (map) m.map = map; return m; }
function iBox(w, h, d, mat, x, y, z, par, collide) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); (par || INS.g).add(m); if (collide) INS.cols.push([x - w / 2 - 0.2, z - d / 2 - 0.2, x + w / 2 + 0.2, z + d / 2 + 0.2]); return m; }
function iCyl(r1, r2, h, mat, x, y, z, seg, par) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 10), mat); m.position.set(x, y, z); (par || INS.g).add(m); return m; }
function iSph(r, mat, x, y, z, sx, sy, sz, par) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), mat); m.position.set(x, y, z); m.scale.set(sx || 1, sy || 1, sz || 1); (par || INS.g).add(m); return m; }
function jar(x, z, s) { const m = iMat(0x8a5a36); iSph(0.34 * s, m, x, 0.4 * s, z, 1, 1.2, 1); iCyl(0.2 * s, 0.26 * s, 0.14 * s, m, x, 0.86 * s, z); iCyl(0.23 * s, 0.23 * s, 0.05 * s, iMat(0xd8c9a0), x, 0.95 * s, z); INS.cols.push([x - 0.4 * s, z - 0.4 * s, x + 0.4 * s, z + 0.4 * s]); }
function lantern(x, y, z, light) { const g = new THREE.Group(); g.position.set(x, y, z); INS.g.add(g); iCyl(0.01, 0.01, 0.5, iMat(0x2a1a10), 0, 0.3, 0, 4, g); const sh = iCyl(0.2, 0.2, 0.42, new THREE.MeshBasicMaterial({ color: 0xffc46a }), 0, -0.1, 0, 10, g); iCyl(0.22, 0.12, 0.08, iMat(0x7a2a1a), 0, 0.14, 0, 10, g); iCyl(0.12, 0.2, 0.08, iMat(0x7a2a1a), 0, -0.34, 0, 10, g); if (light) { const pl = new THREE.PointLight(0xffb060, 1.4, 11, 1.6); pl.position.set(x, y - 0.1, z); INS.g.add(pl); INS.flick.push(pl); } return g; }
function table(x, z, w, d, cushions) { const wd = iMat(0x7a4f2a); iBox(w, 0.1, d, wd, x, 0.5, z, null, true); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { iBox(0.1, 0.5, 0.1, wd, x + q[0] * (w / 2 - 0.1), 0.25, z + q[1] * (d / 2 - 0.1)); }); if (cushions) for (let i = 0; i < cushions; i++) { const cx = x + (i % 2 ? 1 : -1) * (w / 2 + 0.5), cz = z + (i < 2 ? -0.35 : 0.35); iBox(0.6, 0.1, 0.6, iMat(i % 2 ? 0xb3472f : 0x3d6a8a), cx, 0.06, cz); } }
function hearth(x, z) { const st = iMat(0x77706a); iCyl(0.7, 0.8, 0.25, st, x, 0.12, z, 12); const pot = iSph(0.5, iMat(0x2a2a2e), x, 0.62, z, 1, 0.8, 1); INS.cols.push([x - 0.9, z - 0.9, x + 0.9, z + 0.9]); const fire = new THREE.Group(); fire.position.set(x, 0.3, z); INS.g.add(fire); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff7a2a : 0xffc24a })); f.position.set(Math.cos(i * 1.6) * 0.22, 0.05, Math.sin(i * 1.6) * 0.22); fire.add(f); } INS.fire = fire; const pl = new THREE.PointLight(0xff8a3a, 1.6, 9, 1.5); pl.position.set(x, 1.2, z); INS.g.add(pl); INS.flick.push(pl); }
function shelf(x, z, w, rot, goods) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; INS.g.add(g); const wd = iMat(0x6a4426); iBox(w, 2.0, 0.5, wd, 0, 1.0, 0, g); for (let i = 0; i < 3; i++) { iBox(w - 0.1, 0.06, 0.55, iMat(0x8a5a30), 0, 0.5 + i * 0.6, 0.02, g); for (let k = 0; k < Math.floor(w / 0.55); k++) { const c = [0xc9503f, 0xd8b04a, 0x6a8a4a, 0x3d6a8a, 0xe0d4b0][(i * 3 + k + goods) % 5]; if ((k + i + goods) % 3 === 0) iCyl(0.14, 0.17, 0.26, iMat(c), -w / 2 + 0.4 + k * 0.55, 0.69 + i * 0.6, 0.12, 8, g); else iBox(0.3, 0.2, 0.26, iMat(c), -w / 2 + 0.4 + k * 0.55, 0.64 + i * 0.6, 0.12, g); } } const wy = Math.abs(Math.cos(rot)) > 0.5; INS.cols.push(wy ? [x - w / 2 - 0.2, z - 0.5, x + w / 2 + 0.2, z + 0.5] : [x - 0.5, z - w / 2 - 0.2, x + 0.5, z + w / 2 + 0.2]); }

/* ---------- 방 만들기 ---------- */
function buildRoom(role, seed) {
  if (INS.g) { INS.scene.remove(INS.g); INS.g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); }
  INS.g = new THREE.Group(); INS.scene.add(INS.g); INS.cols = []; INS.flick = []; INS.fire = null;
  INS.scene.children.slice().forEach(function (o) { if (o.isLight) INS.scene.remove(o); });
  const D = ROLEDEF[role], W = D.room[0], H = D.room[1], hw = W / 2, hh = H / 2, CH = 3.4;
  INS.scene.add(new THREE.HemisphereLight(0xffe6c0, 0x5a4028, 0.95)); const dl = new THREE.DirectionalLight(0xffe0b0, 0.55); dl.position.set(-3, 6, 4); INS.scene.add(dl);
  const fl = PLANK.clone(); fl.needsUpdate = true; fl.repeat.set(W / 2.2, H / 2.2); const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, H), iMat(0xffffff, 0, fl)); floor.rotation.x = -Math.PI / 2; INS.g.add(floor);
  const pl = PLASTER.clone(); pl.needsUpdate = true; pl.repeat.set(W / 3, 1); const wallM = iMat(0xffffff, 0x1a1612, pl), beamM = iMat(0x5a3820), darkM = iMat(0x3a2414);
  // 벽(뒤·좌·우) + 앞벽(문 구멍)
  const wh = CH; iBox(W, wh, 0.25, wallM, 0, wh / 2, -hh - 0.12); iBox(0.25, wh, H, wallM, -hw - 0.12, wh / 2, 0); iBox(0.25, wh, H, wallM, hw + 0.12, wh / 2, 0);
  const dw = 1.9; iBox(hw - dw / 2, wh, 0.25, wallM, -(hw + dw / 2) / 2 - 0.0, wh / 2, hh + 0.12); iBox(hw - dw / 2, wh, 0.25, wallM, (hw + dw / 2) / 2, wh / 2, hh + 0.12); iBox(dw, wh - 2.3, 0.25, wallM, 0, 2.3 + (wh - 2.3) / 2, hh + 0.12);
  INS.cols.push([-hw - 1, -hh - 1, hw + 1, -hh + 0.1], [-hw - 1, -hh - 1, -hw + 0.1, hh + 1], [hw - 0.1, -hh - 1, hw + 1, hh + 1], [-hw - 1, hh - 0.1, -dw / 2, hh + 1], [dw / 2, hh - 0.1, hw + 1, hh + 1]);
  // 문 밖의 환한 빛 + 문틀
  iBox(0.16, 2.4, 0.3, beamM, -dw / 2, 1.2, hh + 0.12); iBox(0.16, 2.4, 0.3, beamM, dw / 2, 1.2, hh + 0.12); iBox(dw + 0.3, 0.2, 0.3, beamM, 0, 2.35, hh + 0.12);
  const out = new THREE.Mesh(new THREE.PlaneGeometry(dw, 2.3), new THREE.MeshBasicMaterial({ color: 0xfff3d0 })); out.position.set(0, 1.15, hh + 0.4); INS.g.add(out);
  const ray = new THREE.Mesh(new THREE.PlaneGeometry(dw * 1.2, 4), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); ray.rotation.x = -Math.PI / 2 + 0.0; ray.position.set(0, 0.03, hh - 1.4); INS.g.add(ray);
  // 천장·서까래·기둥·인방
  iBox(W + 0.6, 0.2, H + 0.6, darkM, 0, CH + 0.1, 0); for (let i = -Math.floor(hw); i <= Math.floor(hw); i += 1.2) iBox(0.16, 0.22, H, beamM, i, CH - 0.15, 0); for (let k = -1; k <= 1; k++) iBox(W, 0.3, 0.26, beamM, 0, CH - 0.35, k * hh * 0.75);
  [[-hw + 0.2, -hh + 0.2], [hw - 0.2, -hh + 0.2], [-hw + 0.2, hh - 0.2], [hw - 0.2, hh - 0.2], [0, -hh + 0.2]].forEach(function (p) { iCyl(0.16, 0.18, CH, beamM, p[0], CH / 2, p[1], 8); }); iBox(W, 0.2, 0.2, beamM, 0, 2.2, -hh + 0.05); iBox(0.2, 0.2, H, beamM, -hw + 0.05, 2.2, 0); iBox(0.2, 0.2, H, beamM, hw - 0.05, 2.2, 0);
  // 창(창호지, 빛)
  [[-1, -hh * 0.3], [1, -hh * 0.3]].forEach(function (s) { const wx = s[0] * (hw - 0.02), g = new THREE.Group(); g.position.set(wx, 1.7, s[1]); g.rotation.y = -s[0] * Math.PI / 2; INS.g.add(g); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.1), new THREE.MeshBasicMaterial({ color: 0xfff1c8 })); g.add(gl); for (let i = -1; i <= 1; i++) { iBox(0.04, 1.1, 0.04, beamM, i * 0.57, 0, 0.02, g); } for (let i = -1; i <= 1; i++) iBox(1.7, 0.04, 0.04, beamM, 0, i * 0.37, 0.02, g); iBox(1.9, 0.1, 0.08, beamM, 0, 0.62, 0.04, g); iBox(1.9, 0.1, 0.08, beamM, 0, -0.62, 0.04, g); });
  iBox(W - 0.4, 0.12, 0.05, beamM, 0, 0.1, -hh + 0.02);   // 걸레받이
  // 등불
  lantern(-hw * 0.45, CH - 0.9, -hh * 0.2, true); lantern(hw * 0.45, CH - 0.9, hh * 0.1, true);
  // 역할별 가구
  const rg = iMat(0x9a2e2a); const rug = iBox(2.6, 0.04, 1.8, rg, 0, 0.03, hh * 0.2); iBox(2.3, 0.045, 1.5, iMat(0xd8b04a), 0, 0.035, hh * 0.2);
  if (role === 'tavern') { hearth(-hw + 1.6, -hh + 1.5); table(1.2, -0.6, 1.6, 0.9, 4); table(hw - 2.0, 1.0, 1.6, 0.9, 2); table(-hw + 2.2, 1.2, 1.4, 0.8, 2); for (let i = 0; i < 4; i++) jar(hw - 0.9, -hh + 0.8 + i * 0.75, 0.9 + (i % 2) * 0.2); shelf(0.5, -hh + 0.45, 3.2, 0, 1); iBox(2.8, 0.95, 0.7, iMat(0x7a4f2a), 2.4, 0.48, -hh + 1.6, null, true); }
  else if (role === 'train') { shelf(-hw + 0.45, -1.2, 3, Math.PI / 2, 2); for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(hw - 1.2, 0, -hh + 1.3 + i * 1.5); INS.g.add(g); iCyl(0.04, 0.04, 1.9, iMat(0x6a4a2a), 0, 0.95, 0, 6, g); const bd = iCyl(0.4, 0.4, 0.06, iMat(i % 2 ? 0xf0e4c0 : 0xd8b04a), 0, 1.5, 0.05, 14, g); bd.rotation.x = Math.PI / 2; iCyl(0.14, 0.14, 0.08, iMat(0xc0392b), 0, 1.5, 0.08, 10, g).rotation.x = Math.PI / 2; INS.cols.push([hw - 1.5, -hh + 1 + i * 1.5, hw, -hh + 1.6 + i * 1.5]); } table(0, -hh + 1.6, 1.4, 0.8, 2); table(-2, 0.2, 1.4, 0.8, 2); table(2.0, 0.6, 1.4, 0.8, 2); iBox(0.9, 1.6, 0.5, iMat(0x6a4a2a), -hw + 1.3, 0.8, hh - 1.3, null, true); }
  else if (role === 'market') { shelf(-hw + 0.45, -0.6, 4, Math.PI / 2, 0); shelf(0.8, -hh + 0.45, 4.4, 0, 3); shelf(hw - 0.45, 0.0, 3.4, -Math.PI / 2, 4); iBox(2.6, 0.95, 0.8, iMat(0x7a4f2a), 0, 0.48, -0.2, null, true); iBox(2.4, 0.06, 0.7, iMat(0xc9a066), 0, 0.98, -0.2); for (let i = 0; i < 3; i++) jar(-hw + 1.0 + i * 0.9, hh - 0.9, 0.85); iBox(0.9, 0.7, 0.9, iMat(0x8a5a30), hw - 1.2, 0.36, hh - 1.2, null, true); }
  else if (role === 'office') { iBox(W - 3, 0.5, 2.6, iMat(0x6a4a30), 0, 0.25, -hh + 1.5); iBox(2.6, 0.75, 1.0, iMat(0x7a4f2a), 0, 0.88, -hh + 1.5, null, true); iBox(1.4, 1.9, 0.08, iMat(0xe9dcc0), 0, 2.0, -hh + 0.2); iBox(1.5, 0.1, 0.12, beamM, 0, 2.95, -hh + 0.2); iBox(1.5, 0.1, 0.12, beamM, 0, 1.05, -hh + 0.2); table(-hw + 2.0, 1.2, 1.6, 0.9, 2); table(hw - 2.0, 1.2, 1.6, 0.9, 2); shelf(-hw + 0.45, -0.8, 3.2, Math.PI / 2, 5); shelf(hw - 0.45, -0.8, 3.2, -Math.PI / 2, 6); for (let k = -1; k <= 1; k += 2) iBox(0.04, 2.6, 0.04, iMat(0x2a2a2a), k * 2.6, 1.8, hh * 0.3); }
  else { hearth(-hw + 1.3, -hh + 1.3); table(1.0, -0.2, 1.4, 0.8, 2); iBox(1.8, 0.35, 1.1, iMat(0xd9c8a0), hw - 1.6, 0.18, -hh + 1.2, null, true); iBox(1.6, 0.22, 0.8, iMat(0x8a5a4a), hw - 1.6, 0.46, -hh + 1.2); jar(hw - 0.8, hh - 0.9, 1); iBox(0.9, 1.0, 0.6, iMat(0x6a4a2a), -hw + 0.8, 0.5, hh - 1.0, null, true); }
  INS.room = { W: W, H: H, hw: hw, hh: hh, CH: CH, dw: dw };
}

/* ---------- NPC 만들기 ---------- */
function mkNPC(key, body, hat, hk, hatless) {
  if (KK.ready) { const k = mkNpcKK(key, body); if (k) return k; }
  FACS3[key] = { n: '', body: body, hat: hat, acc: '#c9a24a', hk: hk };
  const o = mkFoeHuman({ fk: key, type: 'npc', x: 0, y: 0 }); if (!o) return null;
  const el = o.J.elbowR; if (el && el.children.length) { const last = el.children[el.children.length - 1]; if (last.isGroup) el.remove(last); }   // 칼 없음
  o.idle = Math.random() * 6; return o;
}
function npcIdle(o, dt, tx, tz, px, pz) {
  if (o.kind === 'kk') { kkNpcIdle(o, dt, tx, tz, px, pz); return; }
  o.idle += dt; const J = o.J, s = Math.sin(o.idle * 1.6);
  if (J.armL) { J.armL.rotation.x = 0.04 + 0.03 * s; J.armR.rotation.x = 0.04 - 0.03 * s; J.elbowL.rotation.x = -0.25; J.elbowR.rotation.x = -0.25; J.spine.rotation.x = 0.02 * s; }
  if (J.hips) J.hips.position.y = o.y0 + 0.008 * s;
  const dx = px - tx, dz = pz - tz, d = Math.hypot(dx, dz); if (d < 5) { const tf = Math.atan2(dx, dz); let df = tf - o.g.rotation.y; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; o.g.rotation.y += df * Math.min(1, dt * 4); if (J.head) J.head.rotation.y = 0; }
}
/* 이름표(머리 위 · 이름 + ▼) */
const NTAG = document.createElement('div'); NTAG.id = 'ntag'; NTAG.innerHTML = '<b></b><i>▼</i>'; NTAG.style.display = 'none'; document.body.appendChild(NTAG);
const NV = new THREE.Vector3();
function showTag(wx, wy, wz, name) { NV.set(wx, wy, wz).project(camera); if (NV.z > 1) { NTAG.style.display = 'none'; return; } NTAG.style.display = 'block'; NTAG.firstChild.textContent = name; NTAG.style.left = ((NV.x * 0.5 + 0.5) * innerWidth) + 'px'; NTAG.style.top = ((-NV.y * 0.5 + 0.5) * innerHeight) + 'px'; }

/* ---------- 대화창 ---------- */
const DLG = { on: false, pages: [], i: 0, ch: 0, who: '', opts: [], full: false };
const dlgEl = document.createElement('div'); dlgEl.id = 'dlg'; dlgEl.hidden = true; dlgEl.innerHTML = '<div class="dn"></div><div class="dt"></div><div class="dopt"></div><div class="dnext">▼</div>'; document.body.appendChild(dlgEl);
const promptEl = document.createElement('button'); promptEl.id = 'prompt3'; promptEl.hidden = true; promptEl.innerHTML = '<span class="pa">A</span><b></b>'; document.body.appendChild(promptEl);
let promptFn = null;
promptEl.addEventListener('click', function () { if (promptFn) promptFn(); });
function openDialog(who, pages, opts) { DLG.on = true; DLG.who = who; DLG.pages = pages; DLG.opts = opts || []; DLG.i = 0; DLG.ch = 0; DLG.full = false; dlgEl.hidden = false; dlgEl.querySelector('.dn').textContent = who; dlgEl.querySelector('.dopt').innerHTML = ''; document.body.classList.add('talk'); G3.jx = G3.jz = 0; }
function closeDialog() { DLG.on = false; dlgEl.hidden = true; document.body.classList.remove('talk'); }
function dlgAdvance() {
  if (!DLG.on) return; const txt = DLG.pages[DLG.i];
  if (!DLG.full) { DLG.ch = txt.length; DLG.full = true; dlgRender(); return; }
  if (DLG.i < DLG.pages.length - 1) { DLG.i++; DLG.ch = 0; DLG.full = false; dlgEl.querySelector('.dopt').innerHTML = ''; return; }
  if (!DLG.opts.length) closeDialog();
}
function dlgRender() {
  const txt = DLG.pages[DLG.i]; dlgEl.querySelector('.dt').textContent = txt.slice(0, DLG.ch); const last = DLG.i === DLG.pages.length - 1, done = DLG.ch >= txt.length;
  dlgEl.querySelector('.dnext').style.visibility = done && !(last && DLG.opts.length) ? 'visible' : 'hidden';
  const od = dlgEl.querySelector('.dopt'); if (done && last && DLG.opts.length && !od.firstChild) { DLG.opts.forEach(function (op) { const b = document.createElement('button'); b.textContent = op.t; b.addEventListener('click', function (e) { e.stopPropagation(); closeDialog(); if (op.fn) op.fn(); }); od.appendChild(b); }); }
}
dlgEl.addEventListener('click', dlgAdvance);
addEventListener('keydown', function (e) { if (DLG.on && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); dlgAdvance(); } });
function dlgTick(dt) { if (!DLG.on) return; const txt = DLG.pages[DLG.i]; if (DLG.ch < txt.length) { DLG.ch = Math.min(txt.length, DLG.ch + dt * 40); if (DLG.ch >= txt.length) DLG.full = true; } dlgRender(); }

function talkTo(role, name, node, lore) {
  const D = ROLEDEF[role]; const tab = ROLETAB[role]; const nid = node ? node.id : null; let pages, opts = [];
  if (role === 'tavern') { pages = ['어서 오세요, 나그네님! 먼 길 오셨지요? 뜨끈한 국밥 한 그릇 하고 가세요.', '요즘 이 고을에는 도와줄 사람을 찾는 일이 많답니다. 의뢰를 한번 살펴보시겠어요?']; opts = [{ t: '📜 의뢰 보기', fn: function () { DY.UI.openNode(nid, 'tavern'); } }, { t: '그냥 둘러볼게요', fn: null }]; }
  else if (role === 'train') { pages = ['몸과 마음을 닦는 데는 하루도 쉴 수 없다네.', '힘, 지혜, 기예… 무엇을 단련해 보겠는가?']; opts = [{ t: '📚 단련하기', fn: function () { DY.UI.openNode(nid, 'train'); } }, { t: '다음에 올게요', fn: null }]; }
  else if (role === 'market') { pages = ['어서 옵쇼! 좋은 물건이 많습니다.', '구경만 하셔도 좋으니 편히 둘러보세요.']; opts = [{ t: '💰 시장 보기', fn: function () { DY.UI.openNode(nid, 'market'); } }, { t: '그냥 구경만 할게요', fn: null }]; }
  else if (role === 'office') { pages = ['이곳은 고을을 다스리는 관아입니다. 무슨 일로 오셨소?', '백성들의 어려운 일을 해결해 줄 용사를 기다리고 있었소.']; opts = [{ t: '📜 의뢰 보기', fn: function () { DY.UI.openNode(nid, 'tavern'); } }, { t: '그냥 지나가는 길이에요', fn: null }]; }
  else { pages = ['안녕하세요, 손님! ' + VLINES[hashN({ x: name.length * 91, y: (node ? node.x : 3) }) % VLINES.length]]; if (lore) pages.push(lore); opts = [{ t: '마을 이야기 잘 들었어요', fn: null }]; }
  openDialog(name, pages, opts);
}

/* ---------- 들어가기 / 나가기 ---------- */
function fadeSwap(fn) {
  const f = $('fade'); INS.busy = 1; f.style.transition = 'opacity .3s'; f.style.opacity = 1; setTimeout(function () { fn(); setTimeout(function () { f.style.transition = 'opacity .45s'; f.style.opacity = 0; INS.busy = 0; }, 120); }, 330);
}
function enterBuilding(b) {
  if (INS.busy || INS.on) return; const role = roleOf(b), D = ROLEDEF[role], node = NODEMAP[b.node];
  fadeSwap(function () {
    INS.saved = { x: G3.x, z: G3.z, yaw: G3.yaw, face: G3.face }; INS.b = b; INS.role = role; buildRoom(role, hashN(b));
    scene.remove(hero); INS.scene.add(hero); INS.on = true; document.body.classList.add('ins');
    const R = INS.room; G3.x = 0; G3.z = R.hh - 1.1; G3.y = 0; G3.vx = G3.vz = 0; G3.yaw = 0; G3.face = Math.PI; G3.pitch = 0.42;
    if (INS.npc) { INS.scene.remove(INS.npc.g); }
    const nm = (role === 'home' ? NPCN[hashN(b) % NPCN.length] + ' ' : '') + D.npc + (role === 'home' ? '' : ' ' + NPCN[hashN(b) % NPCN.length]);
    INS.npc = mkNPC('npc_' + role, D.body, D.hat, D.hk); INS.npcName = nm; INS.node = node;
    if (INS.npc) { const nx = role === 'tavern' ? 3.0 : role === 'market' ? 0.1 : role === 'office' ? 0 : role === 'train' ? -1.0 : 1.0, nz = role === 'tavern' ? -R.hh + 2.4 : role === 'market' ? -1.0 : role === 'office' ? -R.hh + 2.9 : role === 'train' ? -R.hh + 2.3 : -0.9; INS.npc.g.position.set(nx, 0, nz); INS.npc.g.rotation.y = 0; INS.scene.add(INS.npc.g); INS.npcPos = [nx, nz]; if (role === 'office') INS.npc.g.position.y = 0.5; }
    G3.insNpc = INS.npcPos;
    UIplace(D.title + (node ? ' · ' + node.n[DY.S.era - 1] : ''));
  });
}
function UIplace(t) { const pl = $('place'); pl.textContent = '🏠 ' + t; pl.style.opacity = 1; setTimeout(function () { pl.style.opacity = 0; }, 3000); }
function leaveBuilding() {
  if (INS.busy || !INS.on) return; closeDialog();
  fadeSwap(function () { INS.scene.remove(hero); scene.add(hero); INS.on = false; document.body.classList.remove('ins'); const S0 = INS.saved, b = INS.b; G3.x = b.x / TS; G3.z = b.y / TS + (b.k === 'main' ? 3.3 : 2.3); G3.yaw = S0.yaw; G3.face = 0; G3.y = hgt(G3.x, G3.z); G3.vx = G3.vz = 0; G3.pitch = 0.3; if (CBT) { const p = DY.human(); p.x = G3.x * TS; p.y = G3.z * TS; } });
}
function insideCollide(x, z) { for (let i = 0; i < INS.cols.length; i++) { const c = INS.cols[i]; if (x > c[0] && x < c[2] && z > c[1] && z < c[3]) return true; } return false; }

/* ---------- 안에서의 한 프레임 ---------- */
function insideFrame(dt) {
  G3.t += dt; const R = INS.room, k = G3.kd; let jx = (G3.jx || 0), jz = (G3.jz || 0);
  if (DLG.on || (DY && DY.M.open) || INS.busy) { jx = 0; jz = 0; }
  if (k.w || k.arrowup) jz -= 1; if (k.s || k.arrowdown) jz += 1; if (k.a || k.arrowleft) jx -= 1; if (k.d || k.arrowright) jx += 1; if (DLG.on || (DY && DY.M.open)) { jx = 0; jz = 0; }
  let m = Math.hypot(jx, jz); if (m > 1) { jx /= m; jz /= m; m = 1; }
  const s = Math.sin(G3.yaw), c = Math.cos(G3.yaw), wx = (-s) * (-jz) + c * jx, wz = (-c) * (-jz) + (-s) * jx, sp = 3.6 * (m > 0.6 ? 1 : m / 0.6);
  const tvx = m > 0.05 ? wx * sp : 0, tvz = m > 0.05 ? wz * sp : 0, ac = Math.min(1, dt * 9); G3.vx += (tvx - G3.vx) * ac; G3.vz += (tvz - G3.vz) * ac; G3.spd = Math.hypot(G3.vx, G3.vz); G3.walk += dt * G3.spd * 2.8;
  let nx = G3.x + G3.vx * dt, nz = G3.z + G3.vz * dt; const doorX = Math.abs(nx) < R.dw / 2 - 0.25, limZ = doorX ? R.hh + 0.9 : R.hh - 0.45;
  nx = Math.max(-R.hw + 0.45, Math.min(R.hw - 0.45, nx)); nz = Math.max(-R.hh + 0.45, Math.min(limZ, nz));
  if (!insideCollide(nx, G3.z)) G3.x = nx; else G3.vx = 0; if (!insideCollide(G3.x, nz)) G3.z = nz; else G3.vz = 0;
  if (m > 0.05) { const tf = Math.atan2(wx, wz); let df = tf - G3.face; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; G3.face += df * Math.min(1, dt * 12); G3.moving = Math.min(1, m); } else G3.moving = Math.max(0, G3.spd / 3.6);
  G3.y = 0; hero.position.set(G3.x, 0, G3.z); hero.rotation.y = G3.face; if (HM.glb) { G3.swim = 0; G3.wade = 0; poseHero(dt); heroCombatPose(dt); }
  // 문 밖으로 걸어 나가면 나가기
  if (G3.z > R.hh + 0.55 && !INS.busy) leaveBuilding();
  // 카메라: 방 안에 가둔다
  const dist = 4.6, pit = Math.max(G3.pitch, 0.62), cp = Math.cos(pit), tx = G3.x, ty = 1.2, tz = G3.z; let cx = tx + Math.sin(G3.yaw) * cp * dist, cy = ty + Math.sin(pit) * dist, cz = tz + Math.cos(G3.yaw) * cp * dist;
  cx = Math.max(-R.hw + 0.5, Math.min(R.hw - 0.5, cx)); cz = Math.max(-R.hh + 0.5, Math.min(R.hh - 0.3, cz)); cy = Math.max(0.9, Math.min(R.CH - 0.35, cy));
  camera.position.set(cx, cy, cz); camera.lookAt(tx, ty - 0.1, tz); if (camera.fov !== 62) { camera.fov = 62; camera.updateProjectionMatrix(); }
  // NPC
  const nn = INS.npc, np = INS.npcPos; let near = false;
  if (nn) { npcIdle(nn, dt, np[0], np[1], G3.x, G3.z); const d = Math.hypot(G3.x - np[0], G3.z - np[1]); near = d < 2.6 && !DLG.on && !(DY && DY.M.open); showTag(np[0], (INS.role === 'office' ? 0.5 : 0) + 2.15, np[1], INS.npcName); if (INS.role === 'office') nn.g.position.y = 0.5; }
  if (!nn || DLG.on || (DY && DY.M.open)) NTAG.style.display = DLG.on ? 'none' : (nn && !(DY && DY.M.open) ? NTAG.style.display : 'none');
  setPrompt(near ? '대화' : '', near ? function () { talkTo(INS.role, INS.npcName, INS.node, INS.node ? INS.node.d : ''); } : null);
  INS.flick.forEach(function (l, i) { l.intensity = (i ? 1.5 : 1.3) + Math.sin(G3.t * 9 + i * 2) * 0.12 + Math.sin(G3.t * 23 + i) * 0.06; });
  if (INS.fire) INS.fire.children.forEach(function (f, i) { f.scale.y = 0.8 + 0.4 * Math.sin(G3.t * 11 + i * 1.7); f.scale.x = f.scale.z = 0.85 + 0.2 * Math.sin(G3.t * 8 + i); });
  dlgTick(dt); sayUpdate();
}
function setPrompt(label, fn) { promptFn = fn; if (!label) { promptEl.hidden = true; document.body.classList.remove('p3'); return; } if (promptEl.hidden || promptEl.lastChild.textContent !== label) promptEl.lastChild.textContent = label; promptEl.hidden = false; document.body.classList.add('p3'); }

/* ---------- 밖에서: 문 앞 「들어가기」 · 마을 사람 ---------- */
const TOWNNPC = new Map();   // node.id → [{o, x, z, name}]
function townNpcs(n) {
  if (TOWNNPC.has(n.id)) return TOWNNPC.get(n.id); const L = [], cx = n.x / TS, cz = n.y / TS; let seed = hashN({ x: n.x, y: n.y });
  const spots = [[3.2, 4.2], [-4.0, 5.0], [6.5, 2.0], [-6.5, 1.2], [0.8, 7.2]]; let made = 0;
  for (let i = 0; i < spots.length && made < 3; i++) { const x = cx + spots[i][0], z = cz + spots[i][1]; if (!walkable(x * TS, z * TS)) continue; const keys = [['#d8c9a0', '#6a4a2a', 'cloth'], ['#6a8a4a', '#8a6a3a', 'fur'], ['#c9503f', '#e8dcc0', 'band'], ['#3d4f6b', '#222222', 'cap']][(seed + i) % 4]; L.push({ o: null, x: x, z: z, name: NPCN[(seed + i * 5) % NPCN.length], keys: keys, i: i }); made++; }
  TOWNNPC.set(n.id, L); return L;
}
function outsideFrame(dt) {
  if (INS.busy || DLG.on) { if (DLG.on) dlgTick(dt); return; }
  // 가장 가까운 문
  let best = null, bd = 2.3;
  for (let i = 0; i < BUILD.length; i++) { const b = BUILD[i]; if (b.k === 'gate') continue; const bx = b.x / TS, bz = b.y / TS; if (Math.abs(bx - G3.x) > 5 || Math.abs(bz - G3.z) > 6) continue; const dz = bz + (b.k === 'main' ? 3.3 : 2.2), d = Math.hypot(G3.x - bx, G3.z - dz); if (d < bd) { bd = d; best = b; } }
  const nt = nearTown(), npcs = (nt.n && nt.d < 14) ? townNpcs(nt.n) : []; let tn = null, td = 2.4;
  npcs.forEach(function (q) { const d = Math.hypot(G3.x - q.x, G3.z - q.z); if (d < 22 && !q.o) { q.o = mkNPC('npc_v' + q.i + nt.n.id, q.keys[0], q.keys[1], q.keys[2]); if (q.o) { scene.add(q.o.g); q.o.g.rotation.y = Math.random() * 6; } } if (q.o) { q.o.g.visible = d < 40; q.o.g.position.set(q.x, hgt(q.x, q.z), q.z); if (d < 40) npcIdle(q.o, dt, q.x, q.z, G3.x, G3.z); } if (d < td) { td = d; tn = q; } });
  let label = '', fn = null;
  if (!best && tn && !(DY && DY.M.open) && !G3.dead) { label = '대화'; fn = function () { talkTo('home', tn.name, nt.n, nt.n.d); }; showTag(tn.x, hgt(tn.x, tn.z) + 2.15, tn.z, tn.name); }
  else if (best && !(DY && DY.M.open) && !G3.dead && G3.intro >= 1) { const rl = roleOf(best); label = ROLEDEF[rl].title + ' 들어가기'; fn = function () { enterBuilding(best); }; NTAG.style.display = 'none'; }
  else { const vt = vistaPrompt(); if (vt && !(DY && DY.M.open)) { label = '봉수대 불 피우기'; fn = function () { DY.ZEL.beaconLight(vt.b); }; } else { const tp = trialPrompt(); if (tp) { label = tp.label; fn = tp.fn; } else if (cookPrompt(nt)) { const ck = cookPrompt(nt); label = ck.label; fn = ck.fn; } else { const sm = smeltPrompt(); const hp = horsePrompt(); if (hp && !(DY && DY.M.open)) { label = hp.label; fn = hp.fn; } else if (sm && !(DY && DY.M.open)) { label = sm.label; fn = sm.fn; } else { const up = upgradePrompt(); if (up && !(DY && DY.M.open)) { label = up.label; fn = up.fn; } else { const rp = repairPrompt(nt); if (rp && !(DY && DY.M.open)) { label = '🔨 무기 수리 (목재 ' + rp.cost + ')'; fn = function () { DY.CBT.wpRepair(DY.human()); }; } } } } } NTAG.style.display = 'none'; }
  setPrompt(label, fn);
}
