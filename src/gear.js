/* gear.js — 장비 3칸(투구·갑옷·장식) + 겹쳐 그리기 (성장 1c)
   수치·이름은 GEAR 표에서만 바꿔요. 저장: p.gear = { own:[id…], eq:{head,body,orn}, auto:bool }
   장식(orn)은 얻는 게 아니라 칭호 개수로 열려요. 그림은 pSpr(p, dir, fr) 하나로 겹쳐 그려요(NA 그림 전용, 나머지는 원래 그림). */
const GEAR = {
  head: [
    { id: 'h1', ic: '🎀', n: '무명 머리띠', lv: 1, c: ['#f3e6c8', '#d9c79c', '#a89466'], k: 'band' },
    { id: 'h2', ic: '⛑️', n: '청동 투구', lv: 5, c: ['#f0c27a', '#c98a3a', '#7a4a1c'], k: 'cap' },
    { id: 'h3', ic: '🪖', n: '철 투구', lv: 9, c: ['#e4e9ee', '#9aa6b3', '#566170'], k: 'cap', ridge: 1 },
    { id: 'h4', ic: '👑', n: '장군 투구', lv: 14, c: ['#ffe58a', '#e2b030', '#9a6a10'], k: 'cap', ridge: 1, plume: '#d62d2d' }
  ],
  body: [
    { id: 'b1', ic: '👘', n: '무명 옷', lv: 1, c: ['#efe2c0', '#cdb98a', '#8f7d55'] },
    { id: 'b2', ic: '🥋', n: '가죽 갑옷', lv: 5, c: ['#d9a066', '#a8683a', '#5e3a1e'] },
    { id: 'b3', ic: '🛡️', n: '철갑', lv: 9, c: ['#e4e9ee', '#9aa6b3', '#566170'], pad: '#c9d3de' },
    { id: 'b4', ic: '🏯', n: '장군 갑옷', lv: 14, c: ['#ff8a7a', '#c0392b', '#6e1c14'], pad: '#ffd24a' }
  ],
  orn: [
    { id: 'o1', ic: '🧣', n: '갈래 목도리', need: 2, k: 'scarf' },
    { id: 'o2', ic: '🪶', n: '영웅 깃털', need: 5, k: 'feather' }
  ]
};
const GEAR_ORDER = ['h1', 'b1', 'h2', 'b2', 'h3', 'b3', 'h4', 'b4'];     /* 침입을 막을 때마다 이 순서로 한 개씩 */
const GEAR_SLOT = { head: '투구', body: '갑옷', orn: '장식' };
const BRANCH_COL = { mu: ['#ff7b7b', '#d62d2d', '#7a1010'], ji: ['#8fc4ff', '#3b78d8', '#1c3f84'], jeong: ['#9be58f', '#3fa24a', '#1b5a22'], mae: ['#ffe58a', '#e2b030', '#8a5e10'] };
function gearById(id) { for (const s in GEAR) for (let i = 0; i < GEAR[s].length; i++) if (GEAR[s][i].id === id) return GEAR[s][i]; return null; }
function gearSlotOf(id) { for (const s in GEAR) if (GEAR[s].some(function (g) { return g.id === id; })) return s; return null; }
function gearInit(p) { if (!p.gear) p.gear = { own: ['h1', 'b1'], eq: { head: null, body: null, orn: null }, auto: true }; return p.gear; }
function gearHas(p, g) { return g.need ? (p.titles || []).length >= g.need : gearInit(p).own.indexOf(g.id) >= 0; }
function gearUsable(p, g) { return gearHas(p, g) && (g.lv || 0) <= lvOf(p); }
function gearBest(p, slot) { let b = null; GEAR[slot].forEach(function (g) { if (gearUsable(p, g)) b = g; }); return b; }
function gearEq(p) {           /* 지금 입고 있는 것 {head, body, orn} (자동이면 가장 좋은 것) */
  const G = gearInit(p), out = {};
  for (const s in GEAR) { let g = G.auto ? gearBest(p, s) : (G.eq[s] ? gearById(G.eq[s]) : null); if (g && !gearUsable(p, g)) g = null; out[s] = g; }
  return out;
}
function gearGrant(p) {          /* 침입 방어 보상: 아직 없는 다음 장비 한 개 */
  const G = gearInit(p); for (let i = 0; i < GEAR_ORDER.length; i++) if (G.own.indexOf(GEAR_ORDER[i]) < 0) { G.own.push(GEAR_ORDER[i]); return gearById(GEAR_ORDER[i]); }
  return null;
}
function gearTop(p) { let b = 'mu', v = -1; ['mu', 'ji', 'jeong', 'mae'].forEach(function (k) { if ((p.stats[k] || 0) > v) { v = p.stats[k] || 0; b = k; } }); return b; }

const GCH = {};
function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
function shadeRegion(d, W, x0, x1, y0, y1, pal) {      /* 어두운 윤곽은 두고, 밝기에 따라 3색으로 칠해요 */
  const P = pal.map(hex);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = (y * W + x) * 4; if (d[i + 3] < 200) continue; const l = (d[i] + d[i + 1] + d[i + 2]) / 3; if (l < 60) continue;
    const c = l > 190 ? P[0] : l > 120 ? P[1] : P[2]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
  }
}
function putPx(d, W, x, y, col) { if (x < 0 || y < 0 || x >= W || y >= 24) return; const c = hex(col), i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
function pSpr(p, dir, fr) {
  const base = charSpr(p.color, p.job, dir, fr);
  if (!NA.ready) return base; gearInit(p);
  const eq = gearEq(p), top = gearTop(p), key = 'g' + p.color + p.job + dir + fr + (eq.head ? eq.head.id : '-') + (eq.body ? eq.body.id : '-') + (eq.orn ? eq.orn.id + top : '-');
  if (GCH[key]) return GCH[key];
  const c = mkc(16, 24), g = c.getContext('2d'); g.drawImage(base, 0, 0);
  const im = g.getImageData(0, 0, 16, 24), d = im.data, W = 16;
  /* 머리: 그림에서 머리는 12~19째 줄(밑에서 8줄 아래로 내려 그려 둔 그림) */
  if (eq.body) { shadeRegion(d, W, 0, 15, 20, 23, eq.body.c); if (eq.body.pad && dir < 2) { [20, 21].forEach(function (y) { [0, 1, 14, 15].forEach(function (x) { putPx(d, W, x, y, eq.body.pad); }); }); [0, 15].forEach(function (x) { putPx(d, W, x, 22, '#1b1b1b'); }); } if (eq.body.id === 'b2') for (let x = 3; x < 13; x++) putPx(d, W, x, 22, '#3d2412'); }
  if (eq.head) {
    const h = eq.head;
    if (h.k === 'band') shadeRegion(d, W, 0, 15, 13, 13, h.c);
    else { shadeRegion(d, W, 0, 15, 9, 12, h.c); if (h.ridge) for (let y = 9; y <= 12; y++) putPx(d, W, 7, y, h.c[0]), putPx(d, W, 8, y, h.c[0]); shadeRegion(d, W, 0, 15, 13, 13, [h.c[1], h.c[2], h.c[2]]); }
    if (h.plume) { [[7, 7], [8, 6], [8, 7], [9, 7], [7, 8], [8, 8], [9, 8]].forEach(function (q) { putPx(d, W, q[0], q[1], h.plume); }); }
  }
  if (eq.orn) {
    if (eq.orn.k === 'scarf') { const sc = BRANCH_COL[top].map(hex); for (let x = 3; x <= 12; x++) { const i = (20 * W + x) * 4; if (d[i + 3] < 200) continue; const cc = x % 3 === 0 ? sc[0] : sc[1]; d[i] = cc[0]; d[i + 1] = cc[1]; d[i + 2] = cc[2]; } }
    else { const col = BRANCH_COL[top][1]; [[12, 9], [13, 8], [13, 9], [12, 10], [13, 10]].forEach(function (q) { putPx(d, W, q[0], q[1], col); }); }
  }
  g.putImageData(im, 0, 0); return GCH[key] = c;
}

function gearPanelHtml(p) {
  const G = gearInit(p), eq = gearEq(p), lv = lvOf(p);
  const prev = '<img alt="내 모습" style="width:96px;height:144px;image-rendering:pixelated;float:right;background:#8a9a50;border-radius:8px" src="' + pSpr(p, 0, 0).toDataURL() + '">';
  let b = prev + '<div class="note">침입을 막으면 장비를 하나씩 얻어요. 장비마다 쓸 수 있는 <b>레벨</b>이 있어요. 장식은 <b>칭호</b>를 모으면 열려요(칭호 ' + (p.titles || []).length + '개).</div>';
  b += '<div class="chips"><button class="btn' + (G.auto ? ' pri' : '') + '" data-act="gauto">' + (G.auto ? '✅ 자동으로 가장 좋은 장비' : '직접 고르는 중 (눌러서 자동으로)') + '</button></div><div style="clear:both"></div>';
  for (const s in GEAR) {
    b += '<h4>' + GEAR_SLOT[s] + '</h4><div class="skrow">' + GEAR[s].map(function (g) {
      const has = gearHas(p, g), ok = gearUsable(p, g), on = eq[s] && eq[s].id === g.id;
      const need = g.need ? '칭호 ' + g.need + '개' : 'Lv ' + g.lv;
      const lab = on ? '입는 중' : !has ? (g.need ? '🔒 칭호 모으기' : '🔒 침입 방어 보상') : !ok ? '🔒 Lv ' + g.lv + ' 필요' : '입기';
      return '<div class="skc' + (on ? ' on' : '') + (has ? '' : ' lock') + '"><div class="skn">' + g.ic + ' <b>' + (has ? g.n : '???') + '</b></div><div class="skd"><small>' + need + '</small></div><button class="btn' + (ok && !on ? ' pri' : ' dis') + '" data-act="gwear" data-s="' + s + '" data-g="' + g.id + '"' + (ok && !on ? '' : ' disabled') + '>' + lab + '</button></div>';
    }).join('') + '</div>';
  }
  return b;
}
function gearWear(p, slot, id) { const G = gearInit(p), g = gearById(id); if (!g || !gearUsable(p, g)) return; G.auto = false; G.eq = Object.assign({ head: null, body: null, orn: null }, gearEq(p) && { head: gearEq(p).head && gearEq(p).head.id, body: gearEq(p).body && gearEq(p).body.id, orn: gearEq(p).orn && gearEq(p).orn.id }); G.eq[slot] = id; GSM.saveNow(); }
function gearAutoToggle(p) { const G = gearInit(p); G.auto = !G.auto; if (!G.auto) { const e = gearEq({ gear: Object.assign({}, G, { auto: true }), lv: p.lv, titles: p.titles }); G.eq = { head: e.head && e.head.id, body: e.body && e.body.id, orn: e.orn && e.orn.id }; } GSM.saveNow(); }
window.__GEAR = { GEAR: GEAR, gearGrant: gearGrant, gearEq: gearEq, gearInit: gearInit, gearUsable: gearUsable, pSpr: pSpr };
