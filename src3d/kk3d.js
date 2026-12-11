/* ===================== KayKit 캐릭터(CC0)를 적 병사·NPC로 쓰기 =====================
   - 모델: public/models/kk_<이름>.glb (뼈대 포함), 동작은 kk_anims.glb 한 파일을 모두 같이 써요(같은 뼈대 이름)
   - 무기는 kk_w_*.glb 를 손 뼈(handslot.r / handslot.l)에 붙여요
   - 아직 못 불러왔거나 12명을 넘으면 예전 모델(주인공 복제)로 대신해요 */
const KK = { tpl: {}, wp: {}, tp: {}, clips: {}, ready: false, n: 0, need: 0, done: 0, MAXN: 8 };
function kkParse(b64, cb, key) {
  const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const _cib = window.createImageBitmap; window.createImageBitmap = undefined;   /* fetch가 막힌 환경에서도 그림을 읽도록 (나무와 같은 이유) */
  try { new THREE.GLTFLoader().parse(u8.buffer, '', cb, function (e) { console.error('kk', key, e && e.message); KK.done++; }); } finally { window.createImageBitmap = _cib; }
}
(function () {
  const M = window.__MODELS || {};
  Object.keys(M).forEach(function (k) {
    if (k.indexOf('kk_') !== 0 && k.indexOf('kt_') !== 0) return; KK.need++;
    kkParse(M[k], function (g) {
      if (k.indexOf('kt_') === 0) { g.scene.traverse(function (o) { if (o.isMesh && !KK.tp[k.slice(3)]) { kkTex(o.material.map); KK.tp[k.slice(3)] = o; } }); }
      else if (k.indexOf('kk_anims') === 0) g.animations.forEach(function (c) { KK.clips[c.name] = c; });
      else if (k.indexOf('kk_w_') === 0) { g.scene.traverse(function (o) { if (o.isMesh && !KK.wp[k.slice(5)]) { kkTex(o.material.map); KK.wp[k.slice(5)] = o; } }); }
      else { const sc = g.scene; sc.traverse(function (o) { if (o.isMesh && o.material && o.material.map) kkTex(o.material.map); }); KK.tpl[k.slice(3)] = sc; }
      KK.done++; if (KK.done >= KK.need) KK.ready = !!(KK.clips.Idle_A && Object.keys(KK.tpl).length);
    }, k);
  });
})();
function kkTex(t) { if (!t) return; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; }
const KK_FAC = { bandit: 'rogue_hooded', han: 'knight', tang: 'knight', xiongnu: 'barbarian', malgal: 'barbarian', khitan: 'knight', jurchen: 'barbarian', huangjin: 'barbarian', red: 'rogue_hooded', waegu: 'rogue_hooded' };
function kkOlMat() { if (!KK._ol) KK._ol = olMat(); return KK._ol; }
/* 캐릭터 한 명 만들기. opt: {tint: Color, weapon: 'sword'|'axe'|'bow'|'staff'|null, shield: bool, h: 키} */
function kkMake(name, opt) {
  const tpl = KK.tpl[name]; if (!tpl) return null;
  const root = THREE.SkeletonUtils.clone(tpl), mats = [], bones = {}, outs = [];
  root.traverse(function (o) {
    if (o.isBone) bones[o.name] = o;
    if (o.isSkinnedMesh) { const old = o.material; const m = new THREE.MeshToonMaterial({ map: old.map, gradientMap: TG, color: opt.tint || 0xffffff, emissive: 0x2a2622 }); o.material = m; mats.push(m); o.frustumCulled = false; outs.push(o); }
  });
  outs.forEach(function (o) { const om = new THREE.SkinnedMesh(o.geometry, kkOlMat()); om.bind(o.skeleton, o.bindMatrix); om.frustumCulled = false; o.parent.add(om); });
  const sc = (opt.h || 1.6) / 2.54; root.scale.setScalar(sc);
  const addW = function (wname, slot) { const w = KK.wp[wname], hs = bones[slot]; if (!w || !hs) return; const c = w.clone(); const m = new THREE.MeshToonMaterial({ map: w.material.map, gradientMap: TG, color: opt.tint || 0xffffff, emissive: 0x2a2622 }); c.material = m; mats.push(m); hs.add(c); const oc = new THREE.Mesh(c.geometry, kkOlMat()); c.add(oc); };
  if (opt.weapon) addW(opt.weapon, 'handslotr'); if (opt.shield) addW('shield', 'handslotl');
  const mixer = new THREE.AnimationMixer(root), acts = {};
  Object.keys(KK.clips).forEach(function (k) { acts[k] = mixer.clipAction(KK.clips[k]); });
  acts.Death_A.setLoop(THREE.LoopOnce, 1); acts.Death_A.clampWhenFinished = true; acts.Hit_A.setLoop(THREE.LoopOnce, 1); acts.Hit_A.clampWhenFinished = true;
  const g = new THREE.Group(); g.add(root);
  const o = { g: g, m: root, J: { head: bones.head, hips: bones.hips, spine: bones.spine }, B: bones, mats: mats, kind: 'kk', v: 0, ph: Math.random() * 6, face: 0, px: 0, pz: 0, y0: 0, mixer: mixer, acts: acts, cur: null, kkn: opt.npc ? 0 : 1 };
  kkPlay(o, 'Idle_A', 0); mixer.update(Math.random() * 1.0); if (!opt.npc) KK.n++; return o;
}
function kkPlay(o, nm, fade) {
  if (o.cur === nm) return; const a = o.acts[nm]; if (!a) return; const p = o.cur ? o.acts[o.cur] : null; a.reset().setEffectiveWeight(1).play(); if (p) p.crossFadeTo(a, fade === undefined ? 0.18 : fade, false); o.cur = nm;
}
function mkFoeKK(f) {
  const F = FACS3[f.fk] || FACS3.bandit || { body: '#6b4a2a' }, big = f.type === 'brute', arch = f.type === 'archer';
  const name = arch ? 'ranger' : big ? 'barbarian' : (KK_FAC[f.fk] || 'knight');
  const tint = new THREE.Color(1, 1, 1).lerp(new THREE.Color(F.body).multiplyScalar(1.5), 0.34);
  const o = kkMake(name, { tint: tint, weapon: arch ? 'bow' : big ? 'axe' : 'sword', shield: !arch && !big && name === 'knight', h: big ? 2.0 : 1.62 });
  return o;
}
const KK_NPC = { npc_tavern: 'rogue_hooded', npc_train: 'mage', npc_market: 'ranger', npc_office: 'knight', npc_home: 'rogue_hooded' };
function mkNpcKK(key, body) {
  let name = KK_NPC[key]; if (!name) { let h = 0; for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0; name = ['rogue_hooded', 'ranger', 'barbarian', 'mage'][h % 4]; }
  const tint = new THREE.Color(1, 1, 1).lerp(new THREE.Color(body || '#d8c9a0').multiplyScalar(1.5), 0.3);
  const o = kkMake(name, { tint: tint, weapon: key === 'npc_train' ? 'staff' : null, h: 1.55 + (((function () { let q = 0; for (let i = 0; i < key.length; i++) q = (q * 17 + key.charCodeAt(i)) >>> 0; return q % 7; })()) - 3) * 0.05, npc: true }); if (o) { o.idle = Math.random() * 6; kkNpcLook(o, key); } return o;
}
/* NPC 모습 다양화: 이름 해시로 머리 장식(갓·삿갓·두건·머리띠·없음)과 수염, 체형을 정한다. 뼈대는 그대로라 동작은 같다 */
function kkNpcLook(o, key) {
  const head = o.B && o.B.head; if (!head) return; let h = 7; for (let i = 0; i < key.length; i++) h = (h * 37 + key.charCodeAt(i)) >>> 0;
  const Y = 1.241, tm = function (col) { return new THREE.MeshToonMaterial({ gradientMap: TG, color: col, emissive: 0x15110d }); }, G = new THREE.Group();
  const bx = function (w, hh, d, x, y, z, m) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); q.position.set(x, y - Y, z); G.add(q); };
  /* 직업 모습: 주막=두건, 훈련소=머리띠+수염, 장터=삿갓+등짐, 관아=갓+흰 수염, 민가=두건 */
  const ARCH = { npc_tavern: ['duru', false, 0], npc_train: ['band', true, 0], npc_market: ['satgat', false, 1], npc_office: ['gat', true, 0], npc_home: ['duru', false, 0] }, ar = ARCH[key];
  const hat = ar ? ar[0] : ['gat', 'satgat', 'duru', 'band', 'none', 'gat', 'duru'][h % 7], beard = ar ? ar[1] : ((h >> 3) % 3) === 0;
  if (ar && ar[2] && o.B.chest) { const pk = tm(0x8a5a2e), cb = new THREE.Group(); const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.5), pk); b1.position.set(0, 0.15, -0.55); const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.4), tm(0xcdb27a)); b2.position.set(0, 0.7, -0.55); cb.add(b1, b2); o.B.chest.add(cb); }
  if (hat === 'gat') { const m = tm(0x1f1a24), br = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.04, 14), m); br.position.set(0, 2.27 - Y, 0); const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.5, 10), m); cr.position.set(0, 2.52 - Y, 0); G.add(br, cr); }
  else if (hat === 'satgat') { const co = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.42, 14), tm(0xcdb27a)); co.position.set(0, 2.42 - Y, 0); G.add(co); }
  else if (hat === 'duru') { bx(1.0, 0.34, 1.1, 0, 2.2, 0.02, tm(0xe9e4d6)); bx(0.18, 0.4, 0.14, 0, 1.98, -0.62, tm(0xe9e4d6)); }
  else if (hat === 'band') bx(1.0, 0.11, 1.1, 0, 2.12, 0.02, tm(0xc0392b));
  if (beard) { const m = tm(0xdcdcdc); bx(0.56, 0.16, 0.1, 0, 1.2, 0.52, m); bx(0.34, 0.26, 0.1, 0, 1.03, 0.5, m); }
  if (G.children.length) head.add(G);
}
const KK_UP = new THREE.Quaternion(), KK_E = new THREE.Euler();
function kkPose(o, f, dt) {
  const T0 = FTYPEv(f), st = window.__KKST || f.st, v = o.v; let want = v > 2.8 ? 'Running_A' : v > 0.35 ? 'Walking_A' : 'Idle_A';
  if (f.dead > 0) want = 'Death_A'; else if (st === 'stag') want = 'Hit_A';
  kkPlay(o, want, want === 'Hit_A' ? 0.05 : 0.18); if (want === 'Walking_A' || want === 'Running_A') o.acts[want].timeScale = Math.max(0.6, Math.min(1.5, v / (want === 'Running_A' ? 4.2 : 1.7)));
  o.mixer.update(dt);
  if (st === 'wind' && !(f.dead > 0)) {   /* 공격 준비: 오른팔을 번쩍 들고 몸을 젖혀요(뼈 회전을 동작 위에 덧입힘) */
    const k = window.__KKST ? 1 : Math.min(1, f.t / (T0.wind || 0.5)), b = o.B; if (b['upperarmr']) { KK_E.set(-2.4 * k, 0, 0); KK_UP.setFromEuler(KK_E); b['upperarmr'].quaternion.premultiply(KK_UP); }
    if (b.chest) { KK_E.set(-0.25 * k, 0, 0); KK_UP.setFromEuler(KK_E); b.chest.quaternion.multiply(KK_UP); }
  } else if (st === 'rec' && o.B.chest) { KK_E.set(0.25, 0, 0); KK_UP.setFromEuler(KK_E); o.B.chest.quaternion.multiply(KK_UP); }
}
function kkNpcIdle(o, dt, tx, tz, px, pz) {
  o.mixer.update(dt); const dx = px - tx, dz = pz - tz, d = Math.hypot(dx, dz);
  if (d < 5) { const tf = Math.atan2(dx, dz); let df = tf - o.g.rotation.y; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; o.g.rotation.y += df * Math.min(1, dt * 4); }
}
window.__KK = KK; KK.make = kkMake; KK.play = kkPlay;
