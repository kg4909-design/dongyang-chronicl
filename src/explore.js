/* ===================== 탐험(B단계): 숨은 유적 · 채집 · 마을 사람 부탁 · 유적 퍼즐 =====================
   위치는 시대마다 정해진 씨앗(seed)으로 만들어서 모두에게 같아요. 진행 상태는 학생(가문)마다 따로 가져요.
   - p.found: 이번 시대에 판 유적 자리 / p.relics: 지금까지 모은 유물(도감) / p.gather: 채집품 / p.gt: 채집 후 다시 자라는 시간
   - p.npcs: 마을 사람 부탁 상태 / p.ruins: 이번 시대에 연 유적 문 */
const EXP = {};
function ruinList() { return WOBJ.filter(function (o) { return o.k === 'ruin'; }); }
function expEra(era) {
  if (EXP[era]) return EXP[era];
  const rng = mkRng(9000 + era * 131), out = { dig: [], gather: [], npc: [] };
  const trees = WOBJ.filter(function (o) { return o.k === 'tree'; }), mts = WOBJ.filter(function (o) { return o.k === 'mtn'; });
  function farFromTowns(x, y, d) { for (let i = 0; i < NODES.length; i++) if (Math.hypot(NODES[i].x - x, NODES[i].y - y) < d) return false; return true; }
  function freeSpot(x, y) { return walkable(x, y) && walkable(x - 10, y) && walkable(x + 10, y) && walkable(x, y - 10) && walkable(x, y + 10); }
  // 숨은 유적 자리: 지역마다 2곳
  ['cn', 'kr', 'jp'].forEach(function (reg) {
    const rn = NODES.filter(function (nn) { return nn.reg === reg && nn.t === 'town'; });
    let n = 0;
    for (let a = 0; a < 3000 && n < 2; a++) {
      const sn = rn[(rng() * rn.length) | 0], x = sn.x + (rng() - 0.5) * 2400, y = sn.y + (rng() - 0.5) * 2000;
      if (terrAt(x, y) !== T.GRASS || !freeSpot(x, y) || !farFromTowns(x, y, 9 * TS)) continue;
      let far = true; out.dig.forEach(function (d) { if (Math.hypot(d.x - x, d.y - y) < 14 * TS) far = false; }); if (!far) continue;
      let near = null, nd = 1e9; NODES.forEach(function (nn) { const d = Math.hypot(nn.x - x, nn.y - y); if (d < nd) { nd = d; near = nn; } });
      if (nd > 40 * TS || near.reg !== reg) continue;
      const c = tileOf(near); if (!pathTiles(c.cx, c.cy + 2, Math.floor(x / TS), Math.floor(y / TS), true)) continue;
      out.dig.push({ id: era + 'd' + out.dig.length, x: Math.round(x), y: Math.round(y), reg: reg, i: out.dig.length }); n++;
    }
  });
  // 채집물
  function scatter(kind, count, test) {
    let n = 0;
    for (let a = 0; a < 6000 && n < count; a++) {
      const x = 20 + rng() * (W - 40), y = 20 + rng() * (H - 40), c = terrAt(x, y);
      if (!test(x, y, c) || !freeSpot(x, y)) continue;
      let far = true; out.gather.forEach(function (g) { if (Math.hypot(g.x - x, g.y - y) < 90) far = false; }); if (!far) continue;
      out.gather.push({ k: kind, x: Math.round(x), y: Math.round(y), i: out.gather.length }); n++;
    }
  }
  const nearAny = function (list, x, y, r) { for (let i = 0; i < list.length; i++) if (Math.abs(list[i].x - x) < r && Math.abs(list[i].y - y) < r) return true; return false; };
  scatter('herb', 42, function (x, y, c) { return c === T.GRASS && nearAny(trees, x, y, 80) && farFromTowns(x, y, 5 * TS); });
  scatter('wood', 30, function (x, y, c) { return c === T.GRASS && nearAny(trees, x, y, 80) && farFromTowns(x, y, 5 * TS); });
  scatter('stone', 27, function (x, y, c) { return (c === T.GRASS || c === T.SAND) && nearAny(mts, x, y, 150) && farFromTowns(x, y, 5 * TS); });
  scatter('shell', 9, function (x, y, c) { return c === T.SAND && farFromTowns(x, y, 4 * TS); });
  // 마을 사람: 마을 광장 오른쪽 옆
  NPCDEF.forEach(function (d, i) { const n = NODEMAP[d.home], c = tileOf(n); out.npc.push({ id: d.id, i: i, x: (c.cx + 3) * TS + 16, y: (c.cy + 2) * TS - 4, def: d }); });
  EXP[era] = out; return out;
}

/* ---- 가까이 있는 것(상호작용 대상) ---- */
function nearPOI(p) {
  const E = expEra(S.era); let best = null, bd = 1e9;
  E.dig.forEach(function (d) { if (p.found.indexOf(d.id) >= 0) return; const dd = Math.hypot(d.x - p.x, d.y - p.y); if (dd < 50 && dd < bd) { bd = dd; best = { k: 'dig', o: d }; } });
  E.npc.forEach(function (n) { const dd = Math.hypot(n.x - p.x, n.y - p.y); if (dd < 80 && dd < bd) { bd = dd; best = { k: 'npc', o: n }; } });
  ruinList().forEach(function (r) { const dd = Math.hypot(r.x - p.x, r.y + 22 - p.y); if (dd < 90 && dd < bd) { bd = dd; best = { k: 'ruin', o: r }; } });
  return best || beaconPOI(p) || fieldPOI(p) || lifePOI(p);
}
function josaEul(w) { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c % 28 !== 0 ? '을' : '를'); }
function josaWa(w) { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c % 28 !== 0 ? '과' : '와'); }
function poiLabel(t) {
  if (t.k === 'dig') return '⛏️ 땅 파기';
  if (t.k === 'npc') return '💬 ' + josaWa(t.o.def.who[S.era - 1]) + ' 이야기하기';
  if (t.k === 'animal' || t.k === 'fish' || t.k === 'beacon' || t.k === 'merchant' || t.k === 'relic') return t.label;
  return '🧩 유적 문 살펴보기';
}
function digHint(p) {   // 가장 가까운 안 판 유적 자리까지 거리
  const E = expEra(S.era); let bd = 1e9; E.dig.forEach(function (d) { if (p.found.indexOf(d.id) < 0) bd = Math.min(bd, Math.hypot(d.x - p.x, d.y - p.y)); }); return bd;
}
function foundHere(p) { return p.found.filter(function (id) { return id.indexOf(S.era + 'd') === 0; }).length; }

/* ---- 행동(GSM 이 불러요) ---- */
function doDig(p, id) {
  const E = expEra(S.era), d = E.dig.filter(function (x) { return x.id === id; })[0]; if (!d || p.found.indexOf(id) >= 0) return null;
  if (Math.hypot(d.x - p.x, d.y - p.y) > 70) return null;
  p.found.push(id); const rel = RELICS[S.era][d.i]; const key = S.era + ':' + d.i;
  const first = p.relics.indexOf(key) < 0; if (first) p.relics.push(key); unMark(p, S.era, 'r' + d.i);
  const c = GSM.gain(p, { coin: first ? 12 : 4 }); p.deeds.push({ era: S.era, text: '유물 발견: ' + rel.n });
  let title = null;
  if (foundHere(p) >= E.dig.length) { title = DIG_TITLE[S.era - 1]; if (!p.titles.some(function (t) { return t.era === S.era && t.name === title; })) { p.titles.push({ era: S.era, name: title }); p.stats.ji += 1; } else title = null; }
  GSM.logAdd(p.fam + '가문이 ' + rel.n + '을(를) 발견!'); GSM.saveNow(); UI.emit('hud');
  return { rel: rel, coin: c, title: title, left: E.dig.length - foundHere(p) };
}
function gatherUpdate(p) {
  const E = expEra(S.era);
  for (let i = 0; i < E.gather.length; i++) {
    const g = E.gather[i]; if ((p.gt[i] || 0) > S.t) continue;
    if (Math.hypot(g.x - p.x, g.y - p.y) < 30) {
      if ((p.gather[g.k] || 0) >= 9) { if (!p.fullT || S.t > p.fullT) { p.fullT = S.t + 4; UI.toast(GKIND[g.k].ic + ' ' + GKIND[g.k].n + '은(는) 더 들 수 없어요 (최대 9개)'); } continue; }
      p.gather[g.k] = (p.gather[g.k] || 0) + 1; p.gt[i] = S.t + 90; UI.toast(GKIND[g.k].ic + ' ' + GKIND[g.k].n + ' +1  (' + p.gather[g.k] + '개)'); UI.emit('hud');
    }
  }
}
function npcState(p, id) { return p.npcs[S.era + id] || 'new'; }
function npcGive(p, id) {
  const n = expEra(S.era).npc.filter(function (x) { return x.id === id; })[0], d = n.def; if (npcState(p, id) === 'done') return false;
  if (d.kind === 'gather') { for (const k in d.need) if ((p.gather[k] || 0) < d.need[k]) return false; for (const k in d.need) p.gather[k] -= d.need[k]; }
  else if (npcState(p, id) !== 'active') return false;
  return npcReward(p, n);
}
function npcAccept(p, id) { if (npcState(p, id) === 'new') { p.npcs[S.era + id] = 'active'; UI.emit('hud'); } }
function npcReward(p, n) {
  const d = n.def; p.npcs[S.era + d.id] = 'done'; const c = GSM.gain(p, { coin: d.r.coin, stat: d.r.stat, amt: 1 });
  p.deeds.push({ era: S.era, text: d.who[S.era - 1] + '의 부탁을 들어줬어요' }); GSM.logAdd(p.fam + '가문이 ' + d.who[S.era - 1] + '의 부탁을 해결!'); GSM.saveNow(); UI.emit('hud');
  UI.toast('부탁 해결! 엽전 +' + c + ' · ' + STATS[d.r.stat].n + ' +1'); return true;
}
function deliverCheck(p) {
  const E = expEra(S.era);
  E.npc.forEach(function (n) { const d = n.def; if (d.kind !== 'deliver' || npcState(p, d.id) !== 'active') return; const t = NODEMAP[d.to]; if (Math.hypot(t.x - p.x, t.y + 60 - p.y) < 130) npcReward(p, n); });
}
function ruinClear(p, id) {
  if (p.ruins.indexOf(S.era + id) >= 0) return null; p.ruins.push(S.era + id);
  const stat = pick(SKEYS); const c = GSM.gain(p, { coin: 40, stat: stat, amt: 1 }); p.deeds.push({ era: S.era, text: '유적 퍼즐을 풀었어요' });
  const done = ruinList().every(function (r) { return p.ruins.indexOf(S.era + r.id) >= 0; }); let title = null;
  if (done) { title = ERAS[S.era - 1].short + ' 유적 탐험가'; p.titles.push({ era: S.era, name: title }); p.stats.jeong += 1; }
  GSM.logAdd(p.fam + '가문이 유적 퍼즐을 풀었어요'); GSM.saveNow(); UI.emit('hud');
  return { coin: c, stat: stat, title: title };
}
function exploreUpdate(dt) {
  const hs = humanSlot(); if (hs < 0 || S.view === 'teacher') return; const p = S.players[hs];
  gatherUpdate(p); deliverCheck(p);
}
/* ---- 그리기 ---- */
function exploreItems(items, x0, y0, x1, y1) {
  const p = human(), E = expEra(S.era), t = S.t;
  E.gather.forEach(function (g) { if (g.x < x0 - 30 || g.x > x1 + 30 || g.y < y0 - 30 || g.y > y1 + 30 || (p.gt[g.i] || 0) > t) return; items.push({ k: 'x', y: g.y, draw: function () { const im = SPR.gather[g.k]; ctx.fillStyle = 'rgba(30,50,20,.22)'; ctx.beginPath(); ctx.ellipse(g.x, g.y + 2, 11, 4, 0, 0, 7); ctx.fill(); const bob = Math.round(Math.sin(S.t * 3 + g.i) * 1) * 2; ctx.drawImage(im, g.x - 16, g.y - 28 + bob, 32, 32); } }); });
  E.dig.forEach(function (d) {
    if (p.found.indexOf(d.id) >= 0 || d.x < x0 - 30 || d.x > x1 + 30 || d.y < y0 - 30 || d.y > y1 + 30) return;
    const dd = Math.hypot(d.x - p.x, d.y - p.y); if (dd > 240) return;
    items.push({ k: 'x', y: d.y - 20, draw: function () { const a = 0.55 + 0.45 * Math.sin(S.t * 5 + d.i); ctx.fillStyle = 'rgba(255,240,140,' + a.toFixed(2) + ')'; const s = Math.round(a * 3) * 2; ctx.fillRect(d.x - 2, d.y - 10 - s, 4, 4 + s * 2); ctx.fillRect(d.x - 10 - s, d.y - 2, 4 + s * 2 + 12, 4); ctx.fillStyle = '#fff'; ctx.fillRect(d.x - 2, d.y - 2, 4, 4); ctx.fillStyle = 'rgba(120,80,30,.45)'; ctx.fillRect(d.x - 12, d.y + 6, 24, 4); } });
  });
  E.npc.forEach(function (n) {
    if (n.x < x0 - 40 || n.x > x1 + 40 || n.y < y0 - 60 || n.y > y1 + 40) return;
    const hat = ['none', 'mae', 'ji', 'jeong'][n.i], col = ['#b86fd8', '#d98b3a', '#3aa6a6', '#8a8a96'][n.i];
    items.push({ k: 'x', y: n.y, draw: function () { const bob = Math.round(Math.sin(S.t * 2 + n.i) * 0.5) * 2; ctx.fillStyle = 'rgba(30,50,20,.26)'; ctx.beginPath(); ctx.ellipse(n.x, n.y + 1, 12, 5, 0, 0, 7); ctx.fill(); ctx.drawImage(charSpr(col, hat, 0, 0), n.x - 16, n.y - 46 + bob, 32, 48); } });
  });
}
