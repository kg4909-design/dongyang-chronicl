/* horse.js — 말 12마리(4등급) · 야생마 길들이기 · 명마 사기 · 특수·전설마 조건 · 말 꾸미기 · 말 도감
   수치·이름·조건은 HRS 표와 HR_* 상수에서만 바꿔요. 저장: p.hs = { own:{id:1}, cur:id|null, sty:{sd,mn,dc}, mong:0|1 } (p.horse 는 타고 있는지 true/false로 같이 맞춰 둬요)
   그림: NA 말 한 장(LSPR.horse)의 색을 바꿔 칠해서 만들어요(안장·장식은 그 위에 덧그림). NA 그림이 없으면 원래 그림을 써요. */
const HR_TIER = [
  { n: '야생마', ic: '🌾', d: '들판에서 가만히 다가가 길들여요', spd: 1 },
  { n: '명마', ic: '🐎', d: '마구간에서 엽전으로 사요', spd: 1.08 },
  { n: '특수마', ic: '🏅', d: '조건을 이루면 얻어요', spd: 1.15 },
  { n: '전설마', ic: '🌟', d: '아주 드물게 만나요', spd: 1.2 }
];
const HRS = [
  { id: 'w1', t: 0, n: '밤색 야생마', body: [150, 92, 52], mane: [46, 30, 24] },
  { id: 'w2', t: 0, n: '회색 야생마', body: [140, 142, 150], mane: [64, 66, 74] },
  { id: 'w3', t: 0, n: '검은 야생마', body: [70, 62, 70], mane: [24, 20, 28] },
  { id: 'b1', t: 1, n: '백마', price: 150, body: [238, 234, 226], mane: [190, 186, 180] },
  { id: 'b2', t: 1, n: '붉은 명마', price: 300, body: [178, 72, 44], mane: [74, 30, 20] },
  { id: 'b3', t: 1, n: '황금 갈기마', price: 600, body: [216, 172, 96], mane: [250, 214, 74] },
  { id: 's1', t: 2, n: '용맹한 전마', cond: 'inv3', body: [96, 70, 52], mane: [200, 40, 36], how: '침입을 3번 막아내요', d: '침입을 막아낸 용사에게 어울리는 말이에요.' },
  { id: 's2', t: 2, n: '몽골 조랑말', cond: 'mong', body: [186, 150, 100], mane: [90, 60, 40], how: '3시대(고려) 침입 때 몽골 장수 살리타를 쓰러뜨려요', d: '몽골 장수를 물리치고 얻은 말이에요.' },
  { id: 's3', t: 2, n: '새벽 바람', cond: 'lv10', body: [232, 168, 150], mane: [255, 236, 200], how: '레벨 10에 도달해요', d: '새벽 노을색 털을 가진 말이에요.' },
  { id: 's4', t: 2, n: '명예 말', cond: 'ti3', body: [70, 96, 150], mane: [230, 230, 240], how: '칭호를 3개 모아요', d: '이름을 널리 알린 사람에게 어울리는 말이에요.' },
  { id: 'l1', t: 3, n: '눈빛 말', rare: 1, body: [246, 250, 255], mane: [170, 210, 255], how: '밤이나 비·눈 오는 날, 들판에 아주 가끔 나타나요', d: '눈처럼 하얀 털에 푸른 갈기를 가진 말이에요.' },
  { id: 'l2', t: 3, n: '천마', cond: 'cm', body: [250, 246, 236], mane: [255, 214, 90], wings: 1, how: '레벨 15와 칭호 6개를 모아요', d: '신라 천마총에서 나온 \'천마도\'에는 하늘을 나는 말이 그려져 있어요. 그 이야기에서 이름을 따왔어요. (1973년 출토, 국보)' }
];
const HR_SADDLE = [['빨강', '#c0392b', 0], ['청록', '#2c6b7a', 0], ['금빛', '#e2b030', 1], ['보라', '#6a4a9a', 2], ['먹색', '#2f2f2f', 0]];      /* [이름, 색, 필요 등급] */
const HR_MANE = [['원래대로', null, 0], ['은빛', '#f3e6c8', 0], ['금빛', '#ffd24a', 1], ['빨강', '#d62d2d', 0], ['초록', '#3fa24a', 2]];
const HR_DECO = [['없음', 0, 0], ['방울', 1, 0], ['꽃', 2, 1], ['깃발', 3, 2]];
const HR_WILD_MAX = 5, HR_TAME_T = 2.5, HR_TAME_R = 58;      /* 야생마 수 · 길들이는 시간(초) · 길들이는 거리(px) */
const HW = []; let hwT = 3;
function hrById(id) { for (let i = 0; i < HRS.length; i++) if (HRS[i].id === id) return HRS[i]; return null; }
function hrInit(p) {
  if (!p.hs) p.hs = { own: {}, cur: null, sty: { sd: 0, mn: 0, dc: 0 }, mong: 0 };
  const H = p.hs; if (!H.sty) H.sty = { sd: 0, mn: 0, dc: 0 };
  if (p.horse && !H.cur && !Object.keys(H.own).length) { H.own.b1 = 1; H.cur = 'b1'; }   /* 예전에 산 말은 백마로 */
  return H;
}
function hrCondOk(p, h) {
  switch (h.cond) {
    case 'inv3': return bld(p).n >= 3; case 'mong': return !!hrInit(p).mong; case 'lv10': return lvOf(p) >= 10;
    case 'ti3': return (p.titles || []).length >= 3; case 'cm': return lvOf(p) >= 15 && (p.titles || []).length >= 6;
  } return false;
}
function hrOwn(p, h) { return !!hrInit(p).own[h.id]; }
function hrTierMax(p) { let m = -1; HRS.forEach(function (h) { if (hrOwn(p, h) && h.t > m) m = h.t; }); return m; }
function hrEquip(p, id) { const H = hrInit(p); H.cur = id; p.horse = !!id; }
function hrGet(p, h, how) {
  const H = hrInit(p); if (H.own[h.id]) return false; H.own[h.id] = 1; if (!H.cur) hrEquip(p, h.id);
  p.deeds.push({ era: S.era, text: '말 「' + h.n + '」을(를) 얻었어요' }); GSM.saveNow(); UI.emit('hud');
  if (p === human()) UI.toast((h.t >= 2 ? '🌟 ' : '🐴 ') + HR_TIER[h.t].n + ' 「' + h.n + '」 ' + (how || '얻었어요') + '! (메뉴 → 말 도감)'); return true;
}
function hrBuy(p, id) { const h = hrById(id), H = hrInit(p); if (!h || !h.price || H.own[id] || p.coin < h.price) return false; p.coin -= h.price; return hrGet(p, h, '구매했어요'); }
function buyHorse(p) { return hrBuy(p, 'b1'); }
function hrSpeed(p) { const h = hrById(hrInit(p).cur); return 285 * (h ? HR_TIER[h.t].spd : 1); }
let hrCk = 0;
function hrCheck(p, dt) { hrCk -= dt; if (hrCk > 0) return; hrCk = 1.2; HRS.forEach(function (h) { if (h.cond && !hrOwn(p, h) && hrCondOk(p, h)) hrGet(p, h, '얻었어요'); }); }

/* ---------- 그림 ---------- */
const HRC = {};
function hrImg(h, fr, sty) {
  const base = LSPR.horse && LSPR.horse[fr]; if (!base) return null; const key = h.id + fr + (sty ? [sty.sd, sty.mn, sty.dc].join('') : 'w') + (NA.ready ? 1 : 0); if (HRC[key]) return HRC[key];
  const c = document.createElement('canvas'); c.width = base.width; c.height = base.height; const g = c.getContext('2d'); g.drawImage(base, 0, 0);
  if (NA.ready) {
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data, B = h.body, M = (sty && HR_MANE[sty.mn][1]) ? hrHex(HR_MANE[sty.mn][1]) : h.mane;
    const near = function (r, gg, b, t) { return Math.abs(r - t[0]) < 4 && Math.abs(gg - t[1]) < 4 && Math.abs(b - t[2]) < 4; };
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue; const r = d[i], gg = d[i + 1], b = d[i + 2]; let n = null;
      if (near(r, gg, b, [150, 92, 52])) n = B; else if (near(r, gg, b, [176, 118, 72])) n = [Math.min(255, B[0] * 1.12 + 8), Math.min(255, B[1] * 1.12 + 8), Math.min(255, B[2] * 1.12 + 8)]; else if (near(r, gg, b, [46, 30, 24])) n = M;
      if (n) { d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; }
    }
    g.putImageData(im, 0, 0);
    const R = function (col, x, y, w, hh) { g.fillStyle = col; g.fillRect(x, y, w, hh); };
    if (h.wings) { R('#14181b', 6, 2, 8, 1); R('#f4f8ff', 7, 3, 6, 4); R('#dbe6f5', 8, 7, 4, 1); R('#14181b', 5, 3, 1, 4); }
    if (sty) {
      R('#14181b', 6, 6, 8, 1); R(HR_SADDLE[sty.sd][1], 7, 7, 6, 3); R('#14181b', 7, 10, 6, 1);          /* 안장 */
      const dc = HR_DECO[sty.dc][1];
      if (dc === 1) { R('#14181b', 16, 9, 3, 4); R('#ffd24a', 17, 10, 1, 2); }                              /* 방울 */
      if (dc === 2) { R('#14181b', 20, 0, 4, 4); R('#ff8ac0', 21, 0, 2, 2); R('#ffe14a', 22, 1, 1, 1); }     /* 꽃 */
      if (dc === 3) { R('#e8d9b0', 3, 1, 1, 8); R('#d62d2d', 4, 1, 5, 3); R('#14181b', 9, 1, 1, 3); }        /* 깃발 */
    }
  }
  return HRC[key] = c;
}
function hrHex(s) { return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]; }
function hrDrawRider(p, t, x, y, dir) {
  const H = hrInit(p), h = hrById(H.cur) || HRS[0], hf = p.moving ? (((t * 10) | 0) & 1) : 0, fl = p.face < 0 ? -1 : 1, im = hrImg(h, hf, H.sty) || LSPR.horse[hf], hh = im.height * 2;
  shadow(x, y + 1, 22, 6); ctx.save(); ctx.translate(x, y + 2); ctx.scale(fl, 1); ctx.drawImage(im, -26, -hh, 52, hh); ctx.restore();
  const bottom = y + 2 - (im.height - (NA.ready ? 8 : 6)) * 2 + 4; ctx.drawImage(pSpr(p, dir, 0), x - 16, bottom - 48, 32, 48);
}

/* ---------- 야생마 ---------- */
function hwSpawn(p, rare) {
  const c = []; HRS.forEach(function (h) { if (rare ? h.rare : (h.t === 0 && !hrOwn(p, h))) c.push(h); });
  const pool = c.length ? c : (rare ? [] : HRS.filter(function (h) { return h.t === 0; })); if (!pool.length) return false; const h = pool[(Math.random() * pool.length) | 0];
  for (let a = 0; a < 24; a++) {
    const ang = Math.random() * 6.283, r = 380 + Math.random() * 520, x = p.x + Math.cos(ang) * r, y = p.y + Math.sin(ang) * r;
    if (!isLand(x, y) || !walkable(x, y) || nearNode({ x: x, y: y }, 160) !== null) continue;
    HW.push({ id: h.id, x: x, y: y, vx: 0, vy: 0, t: 1 + Math.random() * 2, prog: 0, rare: !!rare, face: 1 }); return true;
  } return false;
}
function hrUpdate(dt) {
  const p = human(); if (!p || S.view === 'teacher' || S.ended) return; hrInit(p); hrCheck(p, dt);
  hwT -= dt; if (hwT <= 0) { hwT = 4; if (HW.filter(function (w) { return !w.rare; }).length < HR_WILD_MAX) hwSpawn(p, false); }
  const ci = clockInfo(), wx = weatherOf(ci.day), rareOk = (ci.night || wx === 'rain' || wx === 'snow') && !hrInit(p).own.l1, ra = HW.filter(function (w) { return w.rare; })[0];
  if (!ra && rareOk && Math.random() < dt * 0.025) hwSpawn(p, true);
  for (let i = HW.length - 1; i >= 0; i--) {
    const w = HW[i], h = hrById(w.id), d = Math.hypot(p.x - w.x, p.y - w.y);
    if ((w.rare && !rareOk) || d > 1700) { HW.splice(i, 1); continue; }
    const scare = d < 130 && p.moving && !p.boat;
    if (scare) { const k = (w.rare ? 170 : 130) / (d || 1); w.vx = (w.x - p.x) * k; w.vy = (w.y - p.y) * k; w.t = 0.6; } else { w.t -= dt; if (w.t <= 0) { w.t = 1.5 + Math.random() * 3; if (Math.random() < 0.55) { const a = Math.random() * 6.283; w.vx = Math.cos(a) * 26; w.vy = Math.sin(a) * 26; } else { w.vx = 0; w.vy = 0; } } }
    const nx = w.x + w.vx * dt, ny = w.y + w.vy * dt; if (isLand(nx, ny) && walkable(nx, ny)) { w.x = nx; w.y = ny; } else { w.vx = 0; w.vy = 0; } if (w.vx) w.face = w.vx < 0 ? -1 : 1; w.mv = !!(w.vx || w.vy);
    if (d < HR_TAME_R && !p.moving && !p.boat) {
      w.prog += dt / (w.rare ? HR_TAME_T * 1.6 : HR_TAME_T); w.vx = 0; w.vy = 0;
      if (w.prog >= 1) { HW.splice(i, 1); hwT = 14; if (hrOwn(p, h)) UI.toast('🐴 이미 있는 말이에요. 말이 인사하고 떠났어요.'); else hrGet(p, h, '길들였어요'); }
    } else w.prog = Math.max(0, w.prog - dt * 1.5);
  }
}
function hrItems(items, x0, y0, x1, y1) {
  HW.forEach(function (w) {
    if (w.x < x0 - 60 || w.x > x1 + 60 || w.y < y0 - 60 || w.y > y1 + 60) return;
    items.push({ k: 'x', y: w.y, draw: function () {
      const h = hrById(w.id), im = hrImg(h, w.mv ? (((S.t * 6) | 0) & 1) : 0, null); if (!im) return; const hh = im.height * 2;
      shadow(w.x, w.y + 1, 22, 6); ctx.save(); ctx.translate(w.x, w.y + 2); ctx.scale(w.face, 1); ctx.drawImage(im, -26, -hh, 52, hh); ctx.restore();
      if (w.rare) { ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('✨', w.x + Math.sin(S.t * 4) * 6, w.y - hh - 4); }
      const p = human(); if (p && Math.hypot(p.x - w.x, p.y - w.y) < 170) {
        ctx.font = 'bold 12px "Malgun Gothic",sans-serif'; ctx.textAlign = 'center'; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 3; ctx.fillStyle = '#fff'; const ty = w.y - hh - (w.rare ? 18 : 6);
        ctx.strokeText(h.n, w.x, ty); ctx.fillText(h.n, w.x, ty);
        if (w.prog > 0) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(w.x - 20, ty + 5, 40, 6); ctx.fillStyle = '#ffd24a'; ctx.fillRect(w.x - 19, ty + 6, 38 * Math.min(1, w.prog), 4); }
        else if (Math.hypot(p.x - w.x, p.y - w.y) < 120) { ctx.font = '11px "Malgun Gothic",sans-serif'; ctx.strokeText('살금살금 다가가 가만히 서 보세요', w.x, ty + 14); ctx.fillText('살금살금 다가가 가만히 서 보세요', w.x, ty + 14); }
      }
    } });
  });
}

/* ---------- 도감 · 꾸미기 ---------- */
function hrCardHtml(p, h) {
  const own = hrOwn(p, h), im = hrImg(h, 0, null), src = im ? im.toDataURL() : '', cur = hrInit(p).cur === h.id;
  let how = '', btn = '';
  if (own) btn = '<button class="btn' + (cur ? '' : ' pri') + '" data-act="hride" data-h="' + h.id + '">' + (cur ? '🐴 내리기' : '🐴 타기') + '</button>';
  else if (h.price) { how = '마구간에서 ' + h.price + '냥'; btn = '<button class="btn pri" data-act="hbuy" data-h="' + h.id + '"' + (p.coin < h.price ? ' disabled' : '') + '>💰 ' + h.price + '냥 사기</button>'; }
  else if (h.cond) { how = '🔒 ' + h.how + (h.cond === 'inv3' ? ' (' + Math.min(3, bld(p).n) + '/3)' : h.cond === 'lv10' ? ' (Lv ' + lvOf(p) + ')' : h.cond === 'ti3' ? ' (' + (p.titles || []).length + '/3)' : h.cond === 'cm' ? ' (Lv ' + lvOf(p) + ', 칭호 ' + (p.titles || []).length + ')' : ''); }
  else how = '🔒 ' + (h.how || '들판에서 길들여요');
  return '<div class="skc' + (own ? ' on' : ' lock') + '"><div class="skn">' + (src ? '<img src="' + src + '" style="width:56px;image-rendering:pixelated;vertical-align:middle;' + (own ? '' : 'filter:brightness(0) opacity(.45);') + '"> ' : '🐴 ') + '<b>' + (own || h.t < 2 ? h.n : '???') + '</b></div><div class="skd">' + (own ? (h.d || HR_TIER[h.t].d) + '<br><small>속도 ×' + HR_TIER[h.t].spd + '</small>' : how) + '</div>' + btn + '</div>';
}
function hrStyleHtml(p) {
  const H = hrInit(p), tm = hrTierMax(p); if (tm < 0) return '';
  const row = function (title, k, list) { return '<h4>' + title + '</h4><div class="chips">' + list.map(function (a, i) { const ok = tm >= a[2]; return '<button class="btn' + (H.sty[k] === i ? ' pri' : '') + (ok ? '' : ' dis') + '" data-act="hsty" data-k="' + k + '" data-i="' + i + '"' + (ok ? '' : ' disabled') + '>' + (ok ? '' : '🔒 ') + a[0] + '</button>'; }).join('') + '</div>'; };
  return '<h3>🎨 말 꾸미기</h3><div class="note">타고 있는 말에 안장·갈기·장식을 골라요. 🔒는 더 높은 등급의 말(' + HR_TIER[1].n + '·' + HR_TIER[2].n + ')을 얻으면 열려요. 친구 화면에도 보여요!</div>' + row('안장', 'sd', HR_SADDLE) + row('갈기', 'mn', HR_MANE) + row('장식', 'dc', HR_DECO);
}
function hrStableHtml(p) { return '<h4>🐴 마구간</h4><div class="note">명마를 엽전으로 살 수 있어요. 들판에는 야생마도 있어요!</div><div class="skrow">' + HRS.filter(function (h) { return h.price; }).map(function (h) { return hrCardHtml(p, h); }).join('') + '</div><button class="btn" data-act="hrs">📖 말 도감 열기</button>'; }
function openHorses() {
  const p = human(); if (!p || S.view === 'teacher') return; const H = hrInit(p), n = HRS.filter(function (h) { return hrOwn(p, h); }).length;
  let b = '<div class="chips"><span class="chip gold">모은 말 ' + n + ' / ' + HRS.length + '</span>' + (H.cur ? '<span class="chip">🐴 ' + hrById(H.cur).n + ' 타는 중</span>' : '<span class="chip">걷는 중</span>') + '</div>';
  HR_TIER.forEach(function (T, ti) { b += '<h3>' + T.ic + ' ' + T.n + '</h3><div class="note">' + T.d + '</div><div class="skrow">' + HRS.filter(function (h) { return h.t === ti; }).map(function (h) { return hrCardHtml(p, h); }).join('') + '</div>'; });
  showModal(card('🐴 말 도감', '야생마 · 명마 · 특수마 · 전설마', b + hrStyleHtml(p)), false);
}
window.__HORSE = { HRS: HRS, HW: HW, hrInit: hrInit, hrGet: hrGet, hrBuy: hrBuy, hrEquip: hrEquip, hrCheck: hrCheck, hrImg: hrImg, hwSpawn: hwSpawn, openHorses: openHorses, hrSpeed: hrSpeed };
