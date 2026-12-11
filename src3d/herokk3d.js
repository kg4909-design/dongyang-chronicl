/* ===================== 주인공을 KayKit 몸(마네킹, CC0)으로 =====================
   - 예전 주인공의 보이지 않는 뼈(HJ)는 그대로 두고, 걷기·전투·수영 동작 코드가 그 뼈를 계속 움직여요.
   - 매 프레임 끝에서 그 뼈의 회전을 KayKit 뼈에 복사해 줘요(팔을 내린 기준 자세로 보정).
   - 옷 색·머리·피부색은 캐릭터 만들기(char3d.js)의 charApply → kkHeroStyle 이 입혀요.
   - 주소 뒤에 ?oldhero=1 을 붙이면 예전 몸을 써요(비교·문제 확인용). */
const KH = { on: false, tried: false, g: null, root: null, L: [], mats: {}, hairG: null, eyeG: null, S: 0.42, hairKey: '' };
const KH_MAP = { hips: 'hips', spine: 'spine', head: 'head', armL: 'upperarml', elbowL: 'lowerarml', legL: 'upperlegl', kneeL: 'lowerlegl', ankleL: 'footl', armR: 'upperarmr', elbowR: 'lowerarmr', legR: 'upperlegr', kneeR: 'lowerlegr', ankleR: 'footr' };
const CLOTH_COLS = [0xf4f0e6, 0xe8a0ae, 0x7c9bd0, 0x8fc08a, 0xe0b45c, 0xb06ab0];
const KH_Q = new THREE.Quaternion(), KH_Q2 = new THREE.Quaternion(), KH_V = new THREE.Vector3();
function kkHeroOld(on) {   /* 예전 몸을 그리기에서 뺐다 넣었다(복제할 때만 잠깐 켬) */
  HMESH.forEach(function (m) { m.layers.set(on ? 0 : 1); m.children.forEach(function (c) { c.layers.set(on ? 0 : 1); }); });
}
function kkHeroBuild() {
  KH.tried = true; const tpl = KK.tpl.mannequin; if (!tpl || !HM.glb || !HJ.hips || !HJ.ankleR) return false;
  const root = THREE.SkeletonUtils.clone(tpl), S = KH.S, bones = {}, outs = [];
  root.scale.setScalar(S);
  root.traverse(function (o) {
    if (o.isBone) bones[o.name] = o;
    if (o.isSkinnedMesh) { o.frustumCulled = false; outs.push(o); }
  });
  outs.forEach(function (o) {
    const n = o.name.toLowerCase(), k = n.indexOf('head') >= 0 ? 'skin' : n.indexOf('leg') >= 0 ? 'bottom' : n.indexOf('arm') >= 0 ? 'top' : 'top';
    const m = KH.mats[k] || (KH.mats[k] = new THREE.MeshToonMaterial({ gradientMap: TG, color: 0xffffff, emissive: 0x2a2622 })); o.material = m;
    const om = new THREE.SkinnedMesh(o.geometry, kkOlMat()); om.bind(o.skeleton, o.bindMatrix); om.frustumCulled = false; o.parent.add(om);
  });
  /* 기준 자세: 두 팔을 아래로 내림 */
  const rz = function (b, a) { KH_Q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), a); b.quaternion.premultiply(KH_Q); };
  rz(bones.upperarml, -1.43); rz(bones.upperarmr, 1.43);
  root.updateMatrixWorld(true);
  const L = []; root.traverse(function (o) { if (!o.isBone) return; const w = o.getWorldQuaternion(new THREE.Quaternion()); w.premultiply(KH_Q2.set(0, 0, 0, 1)); L.push({ b: o, par: o.parent && o.parent.isBone ? o.parent : null, rw: w, wd: new THREE.Quaternion(), px: null, rp: o.position.clone() }); });
  const byB = {}; L.forEach(function (e) { byB[e.b.name] = e; }); L.forEach(function (e) { e.pe = e.par ? byB[e.par.name] : null; });
  Object.keys(KH_MAP).forEach(function (pn) { const e = byB[KH_MAP[pn]]; if (e) e.px = HJ[pn]; });
  /* 예전 뼈를 KayKit 관절 위치로 옮겨요(무기·방패가 손 위치를 따라가도록) */
  const mdl = HM.model, sv = {}; Object.keys(HJ).forEach(function (k) { sv[k] = HJ[k].rotation.clone(); HJ[k].rotation.set(0, 0, 0); });
  const order = ['hips', 'spine', 'head', 'armL', 'armR', 'elbowL', 'elbowR', 'legL', 'legR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'], inv = new THREE.Matrix4();
  order.forEach(function (pn) {
    const J = HJ[pn], e = byB[KH_MAP[pn]]; if (!J || !e) return; hero.updateMatrixWorld(true); inv.copy(mdl.matrixWorld).invert();
    const cur = J.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv), tg = e.b.getWorldPosition(new THREE.Vector3()), s = mdl.scale.x || 1;
    /* 모델의 1.18배 크기 안에서의 좌표: KayKit 쪽은 모델 크기를 나눠서 같은 좌표계로 */
    J.position.add(tg.sub(cur));
  });
  Object.keys(HJ).forEach(function (k) { HJ[k].rotation.copy(sv[k]); });
  HJ.hips.userData.y0 = HJ.hips.position.y;
  const hp = byB.hips; hp.hp0 = hp.b.position.clone(); hp.px0 = HJ.hips.position.clone();
  const g = new THREE.Group(); g.add(root); hero.add(g); KH.g = g; KH.root = root; KH.L = L; KH.by = byB; KH.on = true;
  kkHeroOld(false); kkHeroStyle(null); if (window.__charApply) window.__charApply(true);
  return true;
}
function kkHeroSync() {
  const g = KH.g, mdl = HM.model; g.position.copy(mdl.position); g.rotation.copy(mdl.rotation); g.scale.copy(mdl.scale);
  const L = KH.L;
  for (let i = 0; i < L.length; i++) {
    const e = L[i], b = e.b;
    if (e.px) {
      /* 예전 뼈의 회전(모델 기준) */
      KH_Q.copy(e.px.quaternion); let p = e.px.parent; while (p && p !== mdl) { KH_Q.premultiply(p.quaternion); p = p.parent; }
      e.wd.copy(KH_Q).multiply(e.rw);
    } else if (e.pe) { e.wd.copy(e.pe.wd).multiply(KH_Q2.copy(e.pe.rw).invert()).multiply(e.rw); }
    else e.wd.copy(e.rw);
    if (e.pe) b.quaternion.copy(KH_Q2.copy(e.pe.wd).invert()).multiply(e.wd); else b.quaternion.copy(e.wd);
  }
  const h = KH.by.hips, J = HJ.hips; h.b.position.set(h.hp0.x + (J.position.x - h.px0.x) / KH.S, h.hp0.y + (J.position.y - h.px0.y) / KH.S, h.hp0.z + (J.position.z - h.px0.z) / KH.S);
}
/* ---- KayKit 동작(애니메이션)을 겹쳐 쓰기: 클립 → 뼈 → 예전 뼈(HJ) 회전으로 거꾸로 옮긴 뒤 보통 복사 ---- */
const KH_ORDER = ['hips', 'spine', 'head', 'armL', 'armR', 'elbowL', 'elbowR', 'legL', 'legR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'];
function kkChainQ(b, out) { out.copy(b.quaternion); let p = b.parent; while (p && p !== KH.root.parent) { out.premultiply(p.quaternion); p = p.parent; } return out; }
function kkHeroPlay(name, dur) {   /* dur: 이 동작을 보여 줄 시간(초) */
  if (!KH.on || !KK.clips[name] || (KH.cur && KH.cur.pri && KH.cur.name !== name && KH.cur.t < KH.cur.dur * 0.5 && name !== 'Hit_B')) return; if (!KH.mixer) { KH.mixer = new THREE.AnimationMixer(KH.root); KH.acts = {}; }
  if (KH.cur) KH.cur.a.stop(); if (!KH.clips) KH.clips = {}; if (!KH.clips[name]) { const cl = KK.clips[name].clone(); cl.tracks = cl.tracks.filter(function (t) { return !!KH.root.getObjectByName(t.name.split('.')[0]); }); KH.clips[name] = cl; }   /* 마네킹엔 손 슬롯 뼈가 없어서 그 트랙은 뺀다(콘솔 경고 방지) */
  const a = KH.acts[name] || (KH.acts[name] = KH.mixer.clipAction(KH.clips[name])); a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.setEffectiveTimeScale(KK.clips[name].duration / dur); a.play();
  KH.cur = { a: a, name: name, t: 0, dur: dur, pri: name === 'Hit_B' };
}
const KH_REL = {}, KH_QA = new THREE.Quaternion(), KH_QB = new THREE.Quaternion();
function kkHeroClip(dt) {
  const k = KH.cur; k.t += dt; if (k.t >= k.dur) { k.a.stop(); KH.cur = null; return; }
  KH.mixer.update(dt); const w = Math.max(0, Math.min(1, k.t / 0.07, (k.dur - k.t) / 0.12));
  for (let n = 0; n < KH_ORDER.length; n++) {
    const pn = KH_ORDER[n], J = HJ[pn], e = KH.by[KH_MAP[pn]]; if (!J || !e) continue;
    const rel = KH_REL[pn] || (KH_REL[pn] = new THREE.Quaternion()); kkChainQ(e.b, rel).multiply(KH_QA.copy(e.rw).invert());
    const par = J.parent && J.parent !== HM.model ? Object.keys(KH_MAP).find(function (q) { return HJ[q] === J.parent; }) : null;
    KH_QB.copy(par ? KH_REL[par] : KH_QA.set(0, 0, 0, 1)).invert().multiply(rel);
    J.quaternion.slerp(KH_QB, w);
  }
  const h = KH.by.hips, bp = h.b.position, J = HJ.hips; J.position.x += (h.px0.x + (bp.x - h.hp0.x) * KH.S - J.position.x) * w; J.position.y += (h.px0.y + (bp.y - h.hp0.y) * KH.S - J.position.y) * w; J.position.z += (h.px0.z + (bp.z - h.hp0.z) * KH.S - J.position.z) * w;
}
let khSw = 0, khHurt = 0;
function kkHeroEvents() {
  const c = typeof cbc === 'function' ? cbc() : null; if (!c || !DY) return;
  const hurt = DY.CBT.CB.hurt; if (hurt > 0.3 && khHurt <= 0.3 && c.stunT <= 0 && c.rollT <= 0) { kkHeroPlay('Hit_B', 0.55); if (window.__sfx) window.__sfx('hit'); } khHurt = hurt;
  const sw = c.swing > 0 ? 1 : 0; if (sw && !khSw && !c.guard && c.rollT <= 0) {
    const p = DY.human(), foe = DY.CBT.CB.foes.some(function (f) { return !f.dead && f.type !== 'dummy' && Math.hypot(f.x - p.x, f.y - p.y) < 96; });
    const work = !foe && (nearestTree(2.2) || nearestRock(1.7));
    kkHeroPlay(work ? 'Melee_1H_Attack_Chop' : (['Melee_1H_Attack_Slice_Diagonal', 'Melee_1H_Attack_Slice_Horizontal', 'Melee_1H_Attack_Chop'][(c.combo || 1) - 1] || 'Melee_1H_Attack_Slice_Diagonal'), c.combo === 3 ? 0.46 : 0.38);
  } khSw = sw;
}
function kkHeroUpdate(dt) {
  if (!KH.on) { if (!KH.tried && KK.tpl.mannequin && HM.glb && !/oldhero/.test(location.search)) kkHeroBuild(); return; }
  if (!/noclip/.test(location.search)) { kkHeroEvents(); if (KH.cur) kkHeroClip(dt || 0.016); }
  KH.g.visible = HM.model.visible; kkHeroSync();
}
/* 옷·머리·피부 색 (a: charApply의 모습 정보, 없으면 기본) */
function kkHeroStyle(a) {
  if (!KH.on) return; a = a || { g: 'm', hair: 'sangtu_black', hc: 0, sc: 1 };
  const f = a.g === 'f', cl = a.cl != null ? a.cl : (f ? 1 : 0), hat = a.hat || 'none', bear = a.bear ? 1 : 0, bd = a.bd != null ? a.bd : 1, hc = new THREE.Color(HAIR_COLS[a.hc] || HAIR_COLS[0]).multiplyScalar(1.15), sc = new THREE.Color(SKIN_COLS[a.sc] || SKIN_COLS[1]).multiplyScalar(1.1);
  KH.mats.skin.color.copy(sc); KH.mats.top.color.set(CLOTH_COLS[cl] || CLOTH_COLS[0]); KH.mats.bottom.color.set(f ? 0x7c9bd0 : 0xe9e4d6);
  if (HM.model) { const bs = [0.8, 1, 1.12][bd] || 1; HM.model.scale.setScalar(1.18 * bs); }
  const key = a.hair + '|' + a.hc + '|' + hat + '|' + bear + '|' + cl; if (key !== KH.hairKey) {
    KH.hairKey = key; const head = KH.by.head.b; if (KH.hairG) { head.remove(KH.hairG); KH.hairG.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); }
    const G = new THREE.Group(), hm = new THREE.MeshToonMaterial({ gradientMap: TG, color: hc, emissive: 0x1a1612 }), Y = 1.241;
    const bx = function (w, h, d, x, y, z, m) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || hm); o.position.set(x, y - Y, z); G.add(o); return o; };
    const sp = function (r, x, y, z) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), hm); o.position.set(x, y - Y, z); G.add(o); return o; };
    bx(0.92, 0.2, 1.02, 0, 2.15, 0.02); bx(0.9, 0.42, 0.12, 0, 2.0, -0.47); bx(0.06, 0.34, 0.6, 0.44, 2.04, -0.12); bx(0.06, 0.34, 0.6, -0.44, 2.04, -0.12);
    const fr = function () { bx(0.9, 0.1, 0.08, 0, 2.08, 0.52); };
    switch (a.hair) {
      case 'short': fr(); break;
      case 'tied': bx(0.2, 0.62, 0.2, 0, 1.78, -0.62); break;
      case 'braid': fr(); bx(0.22, 0.95, 0.18, 0, 1.45, -0.6); break;
      case 'bun': sp(0.22, 0, 2.28, -0.4); break;
      case 'twin': fr(); bx(0.2, 0.6, 0.2, 0.55, 1.62, -0.1); bx(0.2, 0.6, 0.2, -0.55, 1.62, -0.1); break;
      default: sp(0.17, 0, 2.42, 0); bx(0.5, 0.06, 0.5, 0, 2.28, 0, new THREE.MeshToonMaterial({ gradientMap: TG, color: 0xc0392b }));   /* 상투 */
    }
    const tm = function (c) { return new THREE.MeshToonMaterial({ gradientMap: TG, color: c, emissive: 0x15110d }); };
    if (hat !== 'none') {
      G.children.slice().forEach(function (o) { if (hat !== 'band' && hat !== 'duru' && o.position.y + Y > 2.25) G.remove(o); });   /* 상투·쪽머리는 모자 아래로 */
      if (hat === 'gat') { const m = tm(0x1f1a24), br = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.04, 14), m); br.position.set(0, 2.27 - Y, 0); const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.5, 10), m); cr.position.set(0, 2.52 - Y, 0); G.add(br, cr); }
      else if (hat === 'satgat') { const co = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.42, 14), tm(0xcdb27a)); co.position.set(0, 2.42 - Y, 0); G.add(co); }
      else if (hat === 'band') bx(1.0, 0.11, 1.1, 0, 2.12, 0.02, tm(0xc0392b));
      else if (hat === 'duru') { bx(1.0, 0.34, 1.1, 0, 2.2, 0.02, tm(0xe9e4d6)); bx(0.18, 0.4, 0.14, 0, 1.98, -0.62, tm(0xe9e4d6)); }
      else if (hat === 'gwanmo') { bx(0.62, 0.42, 0.6, 0, 2.46, -0.02, tm(0x1f1a24)); bx(0.1, 0.2, 0.34, 0.4, 2.58, -0.1, tm(0x1f1a24)); bx(0.1, 0.2, 0.34, -0.4, 2.58, -0.1, tm(0x1f1a24)); }
    }
    if (bear) { bx(0.56, 0.16, 0.1, 0, 1.2, 0.52, hm); bx(0.34, 0.26, 0.1, 0, 1.03, 0.5, hm); }
    const em = new THREE.MeshBasicMaterial({ color: 0x2a1a14 }); [-1, 1].forEach(function (s) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.15, 0.04), em); o.position.set(s * 0.19, 1.67 - Y, 0.545); G.add(o); });
    head.add(G); KH.hairG = G;
  } else KH.hairG.children.forEach(function (o) { if (o.material && o.material.emissive && o.material.emissive.r === 0x1a / 255) o.material.color.copy(hc); });
}
window.__KH = KH;
