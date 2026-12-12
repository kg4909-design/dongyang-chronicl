/* ===================== 빈 땅 채우기: 야생 동물 · 채집 · 떠돌이 상인 · 폐가 이야기 =====================
   야생 동물은 전투 코어의 적(foe)과 같은 규칙으로 움직여요(예고 → 공격, 가죽끈 620px, 마을 안은 안전). 쓰러뜨리면 피 없이 "물러나요".
   저장되는 것: p.loot(가죽·고기) · p.gather(버섯·광석 포함) · p.ruinH(둘러본 폐가). 나머지(굴 위치·다시 나타나기)는 일시 상태. */
FACS.beast = { n: '', body: '#777', hat: '#555', acc: '#999' };
FTYPE.wolf = { n: '늑대', hp: 3, sp: 125, wind: 0.45, rng: 46, cone: 0.7, dmg: 1, notice: 300, coin: 7, size: 0.9, beast: 1 };
FTYPE.boar = { n: '멧돼지', hp: 4, sp: 105, wind: 0.65, rng: 50, cone: 0.8, dmg: 1, notice: 230, coin: 8, size: 1, beast: 1 };
FTYPE.tiger = { n: '호랑이', hp: 9, sp: 112, wind: 0.6, rng: 66, cone: 0.75, dmg: 2, notice: 330, coin: 24, size: 1.25, beast: 1 };
FTYPE.bear = { n: '곰', hp: 11, sp: 72, wind: 0.95, rng: 72, cone: 1.0, dmg: 2, notice: 260, coin: 24, size: 1.35, beast: 1 };
GKIND.mush = { n: '버섯', ic: '🍄' }; GKIND.fiber = { n: '풀섬유', ic: '🧵' }; GKIND.ingot = { n: '청동 덩이', ic: '🟫' }; GKIND.ore = { n: '광석', ic: '⛏️' };
const BEAST_IC = { wolf: '🐺', boar: '🐗', tiger: '🐯', bear: '🐻' };
const PRICE = { hide: 10, meat: 6, mush: 6, ore: 12 };
const FD = { era: -1, dens: [], gps: [], merch: [], relics: [], picked: {} };
const RELIC_STORY = [
  '무너진 담장 아래 녹슨 농기구가 묻혀 있어요. 누군가 이곳에서 밭을 일구며 살았나 봐요. (상상해 본 이야기예요)',
  '깨진 항아리 조각 사이로 곡식 낟알이 보여요. 겨울을 나려고 갈무리해 두었을까요? (상상해 본 이야기예요)',
  '아궁이 자리에 그을음이 남아 있어요. 이 집 가족은 어디로 떠났을까요? (상상해 본 이야기예요)',
  '낡은 우물 곁에 작은 신발 한 짝이 있어요. 아이가 뛰놀던 마당이었나 봐요. (상상해 본 이야기예요)',
  '허물어진 울타리 옆에 감나무 한 그루가 자라요. 집은 사라져도 나무는 남았네요. (상상해 본 이야기예요)',
  '부서진 수레바퀴가 풀 속에 누워 있어요. 길 위에서 장사하던 사람이 쉬어 갔을까요? (상상해 본 이야기예요)'
];
function beastSpr(type, fr) {
  const key = 'b' + type + fr; if (FSPR[key]) return FSPR[key]; const c = mkc(40, 26), g = c.getContext('2d'), P = function (col, x, y, w, h) { g.fillStyle = col; g.fillRect(x, y, w, h); }, o = fr ? 1 : 0;
  if (type === 'wolf') { P('#8a8f96', 6, 8, 22, 8); P('#6e737a', 6, 8, 22, 2); P('#8a8f96', 26, 5, 9, 8); P('#c9ced4', 33, 8, 4, 4); P('#6e737a', 27, 2, 3, 4); P('#6e737a', 31, 2, 3, 4); P('#d33', 30, 7, 2, 2); P('#111', 36, 9, 1, 2); P('#6e737a', 2, 6 - o, 5, 3); P('#5a5f66', 8 + o * 3, 16, 3, 6); P('#5a5f66', 14 - o * 3, 16, 3, 6); P('#5a5f66', 22 + o * 3, 16, 3, 6); P('#5a5f66', 26 - o * 3, 16, 3, 6); }
  else if (type === 'boar') { P('#6b4a3a', 5, 7, 24, 10); P('#3a2a20', 7, 5, 18, 3); P('#7b5a48', 28, 8, 8, 8); P('#f4ecd0', 33, 13, 4, 2); P('#111', 34, 10, 1, 2); P('#d33', 31, 9, 2, 2); P('#3a2a20', 27, 5, 4, 3); P('#3a2a20', 2, 8, 4, 2); P('#4a3226', 8 + o * 3, 17, 3, 5); P('#4a3226', 14 - o * 3, 17, 3, 5); P('#4a3226', 22 + o * 3, 17, 3, 5); P('#4a3226', 26 - o * 3, 17, 3, 5); }
  else if (type === 'tiger') { P('#d9822b', 4, 6, 27, 10); P('#2a1a0a', 9, 6, 2, 8); P('#2a1a0a', 15, 6, 2, 9); P('#2a1a0a', 21, 6, 2, 8); P('#fff3dc', 6, 14, 22, 2); P('#d9822b', 29, 4, 9, 9); P('#fff3dc', 34, 8, 4, 4); P('#2a1a0a', 31, 4, 1, 3); P('#d9822b', 29, 2, 3, 3); P('#d9822b', 35, 2, 3, 3); P('#d33', 33, 7, 2, 2); P('#111', 37, 9, 1, 2); P('#d9822b', 0, 5 - o, 6, 3); P('#2a1a0a', 2, 5 - o, 1, 3); P('#b8661c', 7 + o * 3, 16, 4, 6); P('#b8661c', 13 - o * 3, 16, 4, 6); P('#b8661c', 22 + o * 3, 16, 4, 6); P('#b8661c', 27 - o * 3, 16, 4, 6); }
  else { P('#4a3426', 3, 4, 27, 14); P('#3a281c', 3, 4, 27, 3); P('#5a4232', 28, 5, 10, 10); P('#c9a47a', 34, 9, 4, 5); P('#111', 36, 10, 2, 2); P('#d33', 32, 7, 2, 2); P('#3a281c', 29, 2, 3, 4); P('#3a281c', 35, 2, 3, 4); P('#3a281c', 6 + o * 3, 18, 5, 7); P('#3a281c', 13 - o * 3, 18, 5, 7); P('#3a281c', 21 + o * 3, 18, 5, 7); P('#3a281c', 26 - o * 3, 18, 5, 7); }
  return FSPR[key] = c;
}
function fieldNotice(f, T0) {   // 밤엔 더 멀리서 알아차리고, 겨울 늑대는 더 사나워요
  if (!T0.beast) return T0.notice; const ci = clockInfo(); let k = ci.night ? 1.25 : 1; if (f.type === 'wolf' && ci.season === 3) k *= 1.2; return T0.notice * k;
}
function regOf(x, y) { const n = nearNode({ x: x, y: y }, 1e6); return n ? n.reg : 'kr'; }
function fieldBuild() {
  FD.era = S.era; FD.dens = []; FD.gps = []; FD.merch = []; FD.relics = []; FD.picked = {};
  const rng = mkRng(9100), towns = NODES.filter(function (n) { return n.t === 'town'; }), beacons = zeldaBeacons();
  function spot(dmin, dmax, nodeMin, extra) {
    for (let a = 0; a < 80; a++) {
      const n = towns[(rng() * towns.length) | 0], ang = rng() * 6.283, d = dmin + rng() * (dmax - dmin), x = Math.round(n.x + Math.cos(ang) * d), y = Math.round(n.y + Math.sin(ang) * d);
      if (!walkable(x, y) || !walkable(x - 18, y) || !walkable(x + 18, y) || terrAt(x, y) !== T.GRASS) continue;
      let bad = false; NODES.forEach(function (m) { if (Math.hypot(m.x - x, m.y - y) < nodeMin) bad = true; }); if (bad) continue;
      if (CB.camps.some(function (c) { return Math.hypot(c.x - x, c.y - y) < 420; }) || beacons.some(function (b) { return Math.hypot(b.x - x, b.y - y) < 260; })) continue;
      if (extra && !extra(x, y)) continue; return { x: x, y: y };
    }
    return null;
  }
  [['wolf', 14], ['boar', 14], ['tiger', 6], ['bear', 6]].forEach(function (pr) {
    for (let i = 0; i < pr[1]; i++) {
      const deep = pr[0] === 'tiger' || pr[0] === 'bear', s = spot(deep ? 1500 : 650, deep ? 5200 : 3600, deep ? 1400 : 600, function (x, y) { return !(pr[0] === 'tiger' && regOf(x, y) === 'jp') && !FD.dens.some(function (d) { return Math.hypot(d.x - x, d.y - y) < 900; }); });
      if (s) { const den = { id: FD.dens.length, x: s.x, y: s.y, type: pr[0], foes: [], cleared: false, reAt: 0 }; FD.dens.push(den); denSpawn(den); }
    }
  });
  for (let i = 0; i < 40; i++) { const s = spot(350, 4200, 300); if (s) FD.gps.push({ id: 'm' + i, k: 'mush', x: s.x, y: s.y }); }
  for (let i = 0; i < 30; i++) { const s = spot(500, 4200, 400, function (x, y) { return blockedAt(x + 70, y) || blockedAt(x - 70, y) || blockedAt(x, y + 70) || blockedAt(x, y - 70); }); if (s) FD.gps.push({ id: 'o' + i, k: 'ore', x: s.x, y: s.y }); }
  for (let i = 0; i < 8; i++) { const s = spot(380, 900, 320); if (s) FD.merch.push({ id: 'sh' + i, x: s.x, y: s.y }); }
  for (let i = 0; i < 14; i++) { const s = spot(700, 3800, 500); if (s) FD.relics.push({ id: 'rh' + i, x: s.x, y: s.y, n: i }); }
}
function denSpawn(den) {
  den.foes.forEach(function (f) { const i = CB.foes.indexOf(f); if (i >= 0) CB.foes.splice(i, 1); }); den.foes = []; den.cleared = false;
  const winter = clockInfo().season === 3, n = den.type === 'wolf' ? (winter ? 4 : 3) : den.type === 'boar' ? 2 : 1, T0 = FTYPE[den.type];
  for (let k = 0; k < n; k++) for (let a = 0; a < 20; a++) {
    const ang = Math.random() * 6.283, d = 20 + Math.random() * 60, x = den.x + Math.cos(ang) * d, y = den.y + Math.sin(ang) * d; if (!walkable(x, y)) continue;
    const f = { id: 60000 + den.id * 10 + k, type: den.type, fk: 'beast', x: x, y: y, hx: den.x, hy: den.y, hp: T0.hp, hpMax: T0.hp, st: 'idle', t: 0, wob: 0, flash: 0, camp: null, den: den, face: 1, dead: 0, cd: 0, idleT: Math.random() * 2, aim: { x: 0, y: 1 }, stag: 0, bang: 0, vx: 0, vy: 0 };
    foeScale(f, false); CB.foes.push(f); den.foes.push(f); break;
  }
}
/* ---------- 상태 변경(GSM.dispatch 에서만) ---------- */
function lootAdd(p, kind) {   // 쓰러뜨린 동물: 가죽·고기
  p.loot = p.loot || { hide: 0, meat: 0 }; const hide = kind === 'tiger' || kind === 'bear' ? 2 : 1, meat = kind === 'wolf' ? 0 : 1; p.loot.hide += hide; p.loot.meat += meat; return { hide: hide, meat: meat };
}
function sellLoot(p) {
  p.loot = p.loot || { hide: 0, meat: 0 }; let sum = 0; const parts = [];
  [['hide', p.loot], ['meat', p.loot], ['mush', p.gather], ['ore', p.gather]].forEach(function (q) { const n = q[1][q[0]] || 0; if (n > 0) { sum += n * PRICE[q[0]]; parts.push(n); q[1][q[0]] = 0; } });
  if (!sum) return { coin: 0 }; const c = GSM.gain(p, { coin: sum }); GSM.saveNow(); UI.emit('hud'); return { coin: c };
}
function buySupply(p, what) {
  const c = cbOf(p), cost = what === 'arrow' ? 15 : 20; if (p.coin < cost) return { need: cost };
  if (what === 'arrow' && c.ammo >= 20) return { full: 1 }; if (what === 'heal' && c.hp >= pHpMax(p)) return { full: 1 };
  p.coin -= cost; if (what === 'arrow') c.ammo = Math.min(20, c.ammo + 10); else c.hp = Math.min(pHpMax(p), c.hp + 3); GSM.saveNow(); UI.emit('hud'); return { ok: 1 };
}
function relicTake(p, id) {
  p.ruinH = p.ruinH || []; if (p.ruinH.indexOf(id) >= 0) return null; const r = FD.relics.filter(function (q) { return q.id === id; })[0]; if (!r) return null;
  p.ruinH.push(id); const coin = GSM.gain(p, { coin: 10 + (r.n % 4) * 5 }); GSM.saveNow(); UI.emit('hud'); return { coin: coin, text: RELIC_STORY[(r.n + S.era) % RELIC_STORY.length] };
}
/* ---------- 상호작용 ---------- */
function fieldPOI(p) {
  let best = null, bd = 1e9;
  FD.merch.forEach(function (m) { const d = Math.hypot(m.x - p.x, m.y - p.y); if (d < 90 && d < bd) { bd = d; best = { k: 'merchant', o: m, label: '🛒 떠돌이 상인과 이야기하기', key: 'm' + m.id }; } });
  FD.relics.forEach(function (r) { if ((p.ruinH || []).indexOf(r.id) >= 0) return; const d = Math.hypot(r.x - p.x, r.y - p.y); if (d < 70 && d < bd) { bd = d; best = { k: 'relic', o: r, label: '🏚️ 옛 집터 둘러보기', key: 'r' + r.id }; } });
  return best;
}
function rumorText(p) {   // 진짜 굴 위치를 방향·걸음 수로 알려 줘요
  let best = null, bd = 1e9; FD.dens.forEach(function (d) { if ((d.type !== 'tiger' && d.type !== 'bear') || d.cleared) return; const dd = Math.hypot(d.x - p.x, d.y - p.y); if (dd < bd) { bd = dd; best = d; } });
  if (!best) return '요즘은 조용하다네. 그래도 늘 조심하게!';
  const a = Math.atan2(best.y - p.y, best.x - p.x), dirs = ['동', '남동', '남', '남서', '서', '북서', '북', '북동'], dir = dirs[((Math.round(a / 0.7854) % 8) + 8) % 8];
  return BEAST_IC[best.type] + ' ' + FTYPE[best.type].n + ' 굴이 ' + dir + '쪽으로 약 ' + Math.round(bd / TS) + '걸음 떨어진 곳에 있다더군. 가려거든 🏹와 💨를 챙기게!';
}
function openMerchant(m) {
  const p = pl(), c = cbOf(p); p.loot = p.loot || { hide: 0, meat: 0 };
  let tot = 0; ['hide', 'meat'].forEach(function (k) { tot += p.loot[k] * PRICE[k]; }); ['mush', 'ore'].forEach(function (k) { tot += (p.gather[k] || 0) * PRICE[k]; });
  const b = '<div class="qcard"><div class="face">🛒</div><div class="qb"><div class="qtt">떠돌이 상인</div><div class="say">' + esc(rumorText(p)) + '</div></div></div>' +
    '<div class="chips"><span class="chip">🟫 가죽 ×' + p.loot.hide + '</span><span class="chip">🥩 고기 ×' + p.loot.meat + '</span><span class="chip">🍄 버섯 ×' + (p.gather.mush || 0) + '</span><span class="chip">⛏️ 광석 ×' + (p.gather.ore || 0) + '</span></div>' +
    '<div class="note">가죽 10 · 고기 6 · 버섯 6 · 광석 12 엽전에 사요. 엽전 <b>' + p.coin + '</b></div>' +
    '<div class="row"><button class="btn pri" data-act="msell"' + (tot ? '' : ' disabled') + '>💰 전부 팔기 (+' + tot + ')</button></div>' +
    '<div class="row"><button class="btn" data-act="mbuy" data-w="arrow">🏹 화살 10발 · 15엽전 (지금 ' + c.ammo + '/20)</button><button class="btn" data-act="mbuy" data-w="heal">🍙 주먹밥 · 20엽전 (체력 3칸)</button></div><div class="row"><button class="btn" data-act="close">닫기</button></div>';
  showModal(card('🛒 떠돌이 상인', '길 위에서 장사해요', b));
}
function openRelic(r) {
  const p = pl(), res = GSM.dispatch('RELIC', { slot: p.id, id: r.id }); if (!res) { UI.toast('이미 둘러본 곳이에요.'); return; }
  showModal(card('🏚️ 옛 집터', '사람이 떠난 자리', '<div class="say">' + esc(res.text) + '</div><div class="rw">엽전 +' + res.coin + '</div><div class="row"><button class="btn pri" data-act="close">확인</button></div>'));
}
/* ---------- 매 프레임 ---------- */
function fieldUpdate(dt) {
  if (CB.era !== S.era) return; if (FD.era !== S.era) fieldBuild();
  if (S.view === 'teacher') return; const p = human(), px = p.x, py = p.y;
  FD.dens.forEach(function (d) {
    if (!d.cleared && d.foes.length && d.foes.every(function (f) { return f.dead || f.hp <= 0; })) { d.cleared = true; d.reAt = S.t + 300; }
    else if (d.cleared && S.t > d.reAt && Math.hypot(d.x - px, d.y - py) > 900) denSpawn(d);
    d.foes.forEach(function (f) { if (f.bang > 0.5 && !f.warned) { f.warned = 1; p.tz = p.tz || {}; if (!p.tz['b' + f.type]) { p.tz['b' + f.type] = 1; UI.toast(BEAST_IC[f.type] + ' ' + FTYPE[f.type].n + ' 출현! 달려와요. ' + (f.type === 'tiger' || f.type === 'bear' ? '아주 강해요! 💨로 피하고 🏹로 거리를 둬요.' : '💨로 피하고 ⚔️로 물리쳐요.')); } } });
  });
  FD.gps.forEach(function (g) {
    if ((FD.picked[g.id] || 0) > S.t || Math.abs(g.x - px) > 30 || Math.abs(g.y - py) > 30) return;
    if ((p.gather[g.k] || 0) >= 9) { if (!p.fullT || S.t > p.fullT) { p.fullT = S.t + 4; UI.toast(GKIND[g.k].ic + ' ' + GKIND[g.k].n + '은(는) 더 들 수 없어요 (최대 9개) · 떠돌이 상인에게 팔 수 있어요'); } return; }
    p.gather[g.k] = (p.gather[g.k] || 0) + 1; FD.picked[g.id] = S.t + 120; UI.toast(GKIND[g.k].ic + ' ' + GKIND[g.k].n + ' +1  (' + p.gather[g.k] + '개)'); UI.emit('hud');
  });
}
/* ---------- 그리기 ---------- */
function fieldItems(items, x0, y0, x1, y1) {
  const t = S.t, p = human();
  FD.gps.forEach(function (g) {
    if ((FD.picked[g.id] || 0) > S.t || g.x < x0 - 30 || g.x > x1 + 30 || g.y < y0 - 40 || g.y > y1 + 30) return;
    items.push({ k: 'x', y: g.y, draw: function () {
      ctx.fillStyle = 'rgba(30,50,20,.25)'; ctx.beginPath(); ctx.ellipse(g.x, g.y, 11, 4, 0, 0, 7); ctx.fill();
      if (g.k === 'mush') { ctx.fillStyle = '#f2ead2'; ctx.fillRect(g.x - 2, g.y - 7, 4, 7); ctx.fillStyle = '#d6453a'; ctx.beginPath(); ctx.arc(g.x, g.y - 8, 7, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(g.x - 4, g.y - 11, 2, 2); ctx.fillRect(g.x + 1, g.y - 12, 2, 2); }
      else { ctx.fillStyle = '#7a7e86'; ctx.fillRect(g.x - 9, g.y - 9, 14, 9); ctx.fillStyle = '#9aa0a8'; ctx.fillRect(g.x - 4, g.y - 15, 12, 9); ctx.fillStyle = '#6fd6ff'; const s = 1 + Math.sin(t * 5 + g.x) * 0.6; ctx.fillRect(g.x + 2, g.y - 13, 2 * s, 2 * s); ctx.fillRect(g.x - 6, g.y - 7, 2, 2); }
    } });
  });
  FD.merch.forEach(function (m) {
    if (m.x < x0 - 60 || m.x > x1 + 60 || m.y < y0 - 80 || m.y > y1 + 40) return;
    items.push({ k: 'x', y: m.y, draw: function () {
      if (NA.ready && SPR.stall) { shadow(m.x, m.y + 2, 40, 8); spr(SPR.stall, m.x - 14, m.y); ctx.drawImage(charSpr('#c9402a', 'merchant', 0, 0), m.x + 26, m.y - 44, 32, 48); ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💰', m.x - 14, m.y - SPR.stall.height * 2 - 6 + Math.sin(t * 3 + m.x) * 2); return; }
      ctx.fillStyle = 'rgba(30,30,20,.3)'; ctx.beginPath(); ctx.ellipse(m.x, m.y, 26, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#7a5230'; ctx.fillRect(m.x - 24, m.y - 22, 36, 18); ctx.fillStyle = '#5a3a1a'; ctx.fillRect(m.x - 24, m.y - 22, 36, 3); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(m.x - 14, m.y - 3, 6, 0, 7); ctx.arc(m.x + 4, m.y - 3, 6, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8c870'; ctx.fillRect(m.x - 20, m.y - 36, 28, 14); ctx.fillStyle = '#c9402a'; ctx.fillRect(m.x - 20, m.y - 36, 28, 4);   // 보따리와 차양
      ctx.fillStyle = '#3a5a8a'; ctx.fillRect(m.x + 16, m.y - 26, 10, 18); ctx.fillStyle = '#e8b98a'; ctx.fillRect(m.x + 18, m.y - 34, 7, 8); ctx.fillStyle = '#b3261e'; ctx.fillRect(m.x + 16, m.y - 36, 11, 3);
      ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💰', m.x, m.y - 44 + Math.sin(t * 3 + m.x) * 2);
    } });
  });
  FD.relics.forEach(function (r) {
    if ((p.ruinH || []).indexOf(r.id) >= 0 || r.x < x0 - 50 || r.x > x1 + 50 || r.y < y0 - 60 || r.y > y1 + 30) return;
    items.push({ k: 'x', y: r.y, draw: function () {
      ctx.fillStyle = 'rgba(30,30,20,.25)'; ctx.beginPath(); ctx.ellipse(r.x, r.y, 26, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8b7a62'; ctx.fillRect(r.x - 24, r.y - 12, 16, 12); ctx.fillRect(r.x - 6, r.y - 20, 10, 20); ctx.fillRect(r.x + 8, r.y - 8, 14, 8); ctx.fillStyle = '#6d5e4a'; ctx.fillRect(r.x - 6, r.y - 20, 10, 3); ctx.fillRect(r.x - 24, r.y - 12, 16, 3);
      ctx.fillStyle = '#4a7a3a'; ctx.fillRect(r.x - 20, r.y - 14, 6, 3); ctx.fillRect(r.x + 10, r.y - 10, 8, 3);
      ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('❔', r.x, r.y - 28 + Math.sin(t * 3 + r.x) * 2);
    } });
  });
}
