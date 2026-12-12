/* ---------- Ninja Adventure 그림 + HD-2D 빛 연출 (2026-12-12) ----------
   그림은 tools/make_na_atlas.py 가 만든 아틀라스(na_data.js)에서 꺼내 쓰고, 불러온 뒤에 기존 도트 그림(TILE·SPR·charSpr)을 갈아끼워요.
   불러오기 전·실패하면 기존 그림이 그대로 보여요. 빛 연출은 레벨 0(끔)·1(빛줄기)·2(빛줄기+반딧불)로 느린 기기에서 자동으로 낮춰요. */
const NA = { ready: false, img: null, lv: 2, auto: true, cache: {}, ms: 16, slow: 0, fireflies: [], ov: null, rays: null, glow: null };
(function () {
  const q = (location.search.match(/[?&]fx=(\d)/) || [])[1]; if (q != null) { NA.lv = +q; NA.auto = false; }
  try { const s = localStorage.getItem('dyc_fx'); if (s != null && q == null) { NA.lv = +s; NA.auto = false; } } catch (e) { }
  const im = new Image();
  im.onload = function () { NA.img = im; try { naBuild(); NA.ready = true; } catch (e) { console.error('NA build', e); } };
  im.onerror = function () { console.error('NA atlas load failed'); };
  im.src = NA_PNG;
  function cut(k, ax, ay) {
    const r = NA_POS[k], c = mkc(r[2], r[3]), g = c.getContext('2d'); g.drawImage(NA.img, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
    if (ax != null) { c.ax = ax === 'c' ? r[2] / 2 : ax; c.ay = ay; } return c;
  }
  function naBuild() {
    /* 바닥 풀: 기존 6개 자리(0이 제일 자주 나옴)를 새 풀 타일로 */
    const g = []; for (let i = 0; i < 7; i++) g.push(cut('t_grass' + i)); TILE.grass = [g[0], g[5], g[2], g[3], g[1], g[4]];
    SPR.inF = [cut('in_f0'), cut('in_f1'), cut('in_f2')];   /* 집 안 바닥 */
    /* 나무: 0=둥근, 1=소나무(밑동이 o.y 에 닿게) */
    const tr = function (k) { const c = cut(k); c.ax = c.width / 2; c.ay = c.height - 3; return c; };
    SPR.tree = [tr('round'), tr('pine')]; NA.treeX = { cherry_s: tr('cherry_s'), pinegrp: tr('pinegrp'), big: tr('big'), cherry: tr('cherry'), big2: tr('big2') };
    const bd = function (k) { const c = cut(k); c.ax = c.width / 2; c.ay = c.height - 2; return c; };
    SPR.hut = bd('dome');
    const hk = { kr: bd('h_kr'), cn: bd('h_cn'), jp: bd('h_jp') }, hs = { kr: bd('h_kc'), cn: bd('h_cn'), jp: bd('h_or') };
    SPR.hanok = hk; SPR.hanokS = hs; SPR.hall = { kr: bd('hall_kr'), cn: bd('hall_cn'), jp: bd('hall_jp') };
    const rk = bd('rock'); SPR.mtn = [rk, rk];
    SPR.gate = bd('torii'); SPR.gate.ay = SPR.gate.height - 6;
    HGT.hut = SPR.hut.height; HGT.hanok = hk.kr.height; HGT.hall = SPR.hall.kr.height;
    /* 바닥 물: NA 하늘색 한 톤 + 물결 표시(타일마다 4가지×2프레임으로 격자 무늬를 줄임) */
    const wt = function (base, mark, hi, f, v) { const c = mkc(16, 16), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 16, 16); const o = f ? 2 : 0, P = function (col, x, y, w) { g.fillStyle = col; g.fillRect(((x + o) % 14 + 14) % 14, y, w, 1); };
      P(mark, 2 + v * 3, 3 + v, 4); P(mark, 9 - v * 2, 9 + (v & 1), 3); P(hi, 5 + v, 12 - v, 3); P(hi, 11, 5 + v, 2); return c; };
    const wset = function (base, mark, hi) { const a = []; for (let v = 0; v < 4; v++) for (let f = 0; f < 2; f++) a.push(wt(base, mark, hi, f, v)); return a; };
    TILE.deep = wset('#65d0e8', '#4eb6d4', '#8fe6f4'); TILE.shal = wset('#71ddee', '#58c2dc', '#a6f0fa'); TILE.rivb = wset('#79dcec', '#5fc4da', '#b0f2fa'); TILE.rivy = wset('#dcc26e', '#c6aa56', '#efd98c');
    /* 나머지 옛 그림도 같은 팩으로 */
    const ic = function (k) { return cut('i_' + k); }; SPR.gather = { herb: ic('herb'), stone: ic('stone'), wood: ic('wood'), shell: ic('shell') };
    SPR.boat = cut('boat'); SPR.baekdu = bd('rock_snow');
    ['hare', 'crane', 'fox', 'monkey'].forEach(function (k) {
      const r = NA_POS['z_' + k], fw = r[2] >= r[3] * 1.7 ? r[2] / 2 : r[2], c = mkc(fw, r[3]), g = c.getContext('2d'); g.drawImage(NA.img, r[0], r[1], fw, r[3], 0, 0, fw, r[3]); LSPR.animal[k] = c;
    });
    const half = function (k, flip) { const r = NA_POS[k], fw = r[2] / 2, out = []; for (let f = 0; f < 2; f++) { const c = mkc(fw, r[3]), g = c.getContext('2d'); if (flip) { g.translate(fw, 0); g.scale(-1, 1); } g.drawImage(NA.img, r[0] + f * fw, r[1], fw, r[3], 0, 0, fw, r[3]); out.push(c); } return out; };
    LSPR.animal.tiger = half('z_tiger')[0]; LSPR.animal.deer = half('z_deer')[0]; LSPR.horse = half('z_horse'); SPR.stall = bd('stall');
    /* 유적: 돌 아치문 / 성벽: 벽돌 / 다리: 주황 널빤지 */
    SPR.ruin = bd('ruin'); TILE.wall = cut('t_wall');
    (function () { const c = mkc(16, 16), g = c.getContext('2d'); g.fillStyle = '#e6803a'; g.fillRect(0, 0, 16, 16); for (let y = 0; y < 16; y += 4) { g.fillStyle = '#ffad5d'; g.fillRect(0, y, 16, 2); g.fillStyle = '#96533f'; g.fillRect(0, y + 3, 16, 1); } g.fillStyle = '#96533f'; g.fillRect(0, 0, 16, 1); g.fillRect(0, 15, 16, 1); TILE.bridge = c; })();
    NA.deco = []; for (let i = 0; i < 6; i++) NA.deco.push(cut('t_deco' + i));
    NA.sheet = {}; Object.keys(NA_POS).forEach(function (k) { if (k.indexOf('c_') === 0) NA.sheet[k.slice(2)] = NA_POS[k]; });
    NA.cache = {}; CHARC_RESET(); for (const k in FSPR) delete FSPR[k];
    naFxInit();
  }
  function CHARC_RESET() { for (const k in CHARC) delete CHARC[k]; }
})();

/* ---- 길·모래 가장자리: 이웃 8칸으로 자동 타일 ---- */
const NA_ROAD_LIKE = function (c) { return c === T.ROAD || c === T.BRIDGE || c === T.WALL; };
const NA_SAND_LIKE = function (c) { return c === T.SAND || c <= T.SHAL || c === T.RIVY || c === T.RIVB || c === T.BRIDGE; };
function naSig(tx, ty, like) {
  const f = function (dx, dy) { const x = tx + dx, y = ty + dy; return !inB(x, y) || like(terr[y * GW + x]) ? 1 : 0; };
  const t = f(0, -1), r = f(1, 0), b = f(0, 1), l = f(-1, 0);
  const tr = t & r & f(1, -1), br = b & r & f(1, 1), bl = b & l & f(-1, 1), tl = t & l & f(-1, -1);
  return '' + t + tr + r + br + b + bl + l + tl;
}
function naPick(sig) {
  if (NA_LUT[sig]) return NA_LUT[sig];
  let best = null, bd = 99; for (const k in NA_LUT) { let d = 0; for (let i = 0; i < 8; i++) if (k[i] !== sig[i]) d++; if (d < bd) { bd = d; best = k; } } return NA_LUT[best];
}
function naGround(c, tx, ty) {   /* 길(T.ROAD)·모래(T.SAND) 한 칸의 그림 */
  const sand = c === T.SAND, sig = naSig(tx, ty, sand ? NA_SAND_LIKE : NA_ROAD_LIKE);
  let under = 0; if (!sand) { const n = [[0, -1], [1, 0], [0, 1], [-1, 0]]; for (let i = 0; i < 4; i++) { const x = tx + n[i][0], y = ty + n[i][1]; if (inB(x, y) && terr[y * GW + x] === T.SAND) under = 1; } }
  const key = (sand ? 's' : 'r') + sig + under, hit = NA.cache[key]; if (hit) return hit;
  const cv = mkc(16, 16), g = cv.getContext('2d'), p = naPick(sig), blk = NA_POS[sand ? 'b_sand' : 'b_dirt'];
  g.drawImage(TILE.grass[0], 0, 0);
  if (under) { const sp = NA_POS.b_sand, q2 = naPick('11111111'); g.drawImage(NA.img, sp[0] + q2[0] * 16, sp[1] + q2[1] * 16, 16, 16, 0, 0, 16, 16); }
  g.drawImage(NA.img, blk[0] + p[0] * 16, blk[1] + p[1] * 16, 16, 16, 0, 0, 16, 16);
  return NA.cache[key] = cv;
}

/* ---- 캐릭터: NA 16x16 4방향을 기존 16x24 칸 아래쪽에 놓아요 ---- */
const NA_NPC = ['npc1', 'npc2', 'npc3', 'npc4', 'npc5', 'npc6', 'npc7', 'npc8'];
const charSprOld = charSpr;
charSpr = function (color, job, dir, fr) {
  if (!NA.ready) return charSprOld(color, job, dir, fr);
  const key = 'n' + color + job + dir + fr; if (CHARC[key]) return CHARC[key];
  let nm = NA.sheet[job]; if (!nm) { let h = 0; const s = '' + color + job; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; nm = NA_NPC[Math.abs(h) % NA_NPC.length]; }
  const r = NA_POS['c_' + (NA.sheet[job] ? job : nm)], row = fr === 1 ? 1 : fr === 2 ? 3 : 0, c = mkc(16, 24), g = c.getContext('2d');
  g.drawImage(NA.img, r[0] + dir * 16, r[1] + row * 16, 16, 16, 0, 8, 16, 16);
  return CHARC[key] = c;
};

/* ---- 적·짐승: 같은 팩의 사람·동물 그림으로 (그리는 크기는 combat.js 가 정해요) ---- */
const NA_FOE = { bandit: 'NinjaGray', han: 'Samurai', tang: 'GladiatorBlue', xiongnu: 'Hunter', malgal: 'NinjaGreen', khitan: 'NinjaBlue', jurchen: 'NinjaYellow', huangjin: 'NinjaYellow', red: 'NinjaRed', waegu: 'NinjaDark' };
const foeSprOld = foeSpr, beastSprOld = beastSpr;
foeSpr = function (fk, type, fr) {
  if (!NA.ready) return foeSprOld(fk, type, fr);
  const key = 'nf' + fk + type + fr; if (FSPR[key]) return FSPR[key];
  const brute = type === 'brute', r = NA_POS['c_f_' + (brute ? 'Knight' : NA_FOE[fk] || 'NinjaGray')], z = brute ? 30 : 22, c = mkc(z, z), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(NA.img, r[0] + 48, r[1] + (fr ? 1 : 0) * 16, 16, 16, 0, 0, z, z); return FSPR[key] = c;
};
beastSpr = function (type, fr) {
  if (!NA.ready) return beastSprOld(type, fr);
  const key = 'nb' + type + fr; if (FSPR[key]) return FSPR[key];
  const r = NA_POS['a_' + type] || NA_POS.a_bear, k = 1.54; let sw, sh, sx, sy;
  if (type === 'bear' || !NA_POS['a_' + type]) { sw = sh = 16; sx = r[0] + 48; sy = r[1] + (fr ? 16 : 0); }   /* 곰: 오른쪽 보는 줄 */
  else { sh = r[3]; sw = r[2] / 2; sx = r[0] + (fr ? sw : 0); sy = r[1]; }                                      /* 늑대·멧돼지·호랑이: 가로로 2칸 */
  const c = mkc(Math.round(sw * k), Math.round(sh * k)), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(NA.img, sx, sy, sw, sh, 0, 0, c.width, c.height); return FSPR[key] = c;
};

/* ---- 빛 연출 ----
   비네트·아침 안개·빛줄기는 한 번 그려 둔 그림을 화면 위 DOM 으로 얹어요(GPU가 합성하므로 매 프레임 계산이 거의 없음).
   반딧불만 작은 캔버스(320x180)에 그려요. */
function naFxInit() {
  const W = 96, H = 54, ov = mkc(W, H), g = ov.getContext('2d'), im = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const vx = (x / (W - 1)) * 2 - 1, vy = (y / (H - 1)) * 2 - 1, v = Math.min(1, Math.max(0, vx * vx * 0.55 + vy * vy * 0.9 - 0.18)), o = (y * W + x) * 4;
    const haze = Math.max(0, 1 - (y / (H - 1)) / 0.28) * 0.20, cool = Math.max(0, (y / (H - 1) - 0.72) / 0.28) * 0.06;
    let a = v * 0.42, r = 18, gg = 14, b = 34;
    if (haze > a * 0.5) { const t = haze / (haze + a + 0.001); r = r * (1 - t) + 255 * t; gg = gg * (1 - t) + 236 * t; b = b * (1 - t) + 200 * t; a = Math.max(a, haze); }
    if (cool > 0) { b += 40 * cool * 10; a = Math.max(a, cool); }
    im.data[o] = r; im.data[o + 1] = gg; im.data[o + 2] = Math.min(255, b); im.data[o + 3] = Math.min(255, a * 255);
  }
  g.putImageData(im, 0, 0);
  const RW = 128, RH = 72, rc = mkc(RW, RH), rg = rc.getContext('2d'), rm = rg.createImageData(RW, RH);
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
    let s = 0; for (let k = 0; k < 6; k++) { const x0 = 6 + k * 24 + (k & 1) * 6, d = Math.abs(x - (x0 + y * 0.55)), w = 5 + (k % 3) * 2; s += Math.max(0, 1 - d / w) * (0.55 + 0.25 * ((k * 5) % 3)); }
    const fall = Math.max(0, 1 - y / RH * 1.05), o = (y * RW + x) * 4; rm.data[o] = 255; rm.data[o + 1] = 232; rm.data[o + 2] = 150; rm.data[o + 3] = Math.min(255, s * fall * 115);
  }
  rg.putImageData(rm, 0, 0);
  const gc = mkc(16, 16), gg2 = gc.getContext('2d'), rad = gg2.createRadialGradient(8, 8, 0, 8, 8, 8); rad.addColorStop(0, 'rgba(255,250,200,1)'); rad.addColorStop(0.25, 'rgba(255,238,150,.7)'); rad.addColorStop(1, 'rgba(255,230,120,0)'); gg2.fillStyle = rad; gg2.fillRect(0, 0, 16, 16); NA.glow = gc;
  NA.fireflies = []; for (let i = 0; i < 22; i++) NA.fireflies.push({ x: Math.random(), y: 0.25 + Math.random() * 0.7, ph: Math.random() * 6.28, sp: 0.15 + Math.random() * 0.25, r: 0.6 + Math.random() * 0.8 });
  const st = document.createElement('style'); st.textContent = '#nafx{position:fixed;inset:0;z-index:2;pointer-events:none;overflow:hidden}#nafx img,#nafx canvas{position:absolute;pointer-events:none}#nafx .v{left:0;top:0;width:100%;height:100%}#nafx .r{left:-5%;top:0;width:110%;height:100%;animation:naSway 18s ease-in-out infinite alternate;transition:opacity 2s}#nafx canvas{left:0;top:0;width:100%;height:100%}@keyframes naSway{from{transform:translateX(-2.5%)}to{transform:translateX(2.5%)}}@media (prefers-reduced-motion:reduce){#nafx .r{animation:none}}';
  document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'nafx'; const v = new Image(), r = new Image(); v.className = 'v'; r.className = 'r'; v.src = ov.toDataURL(); r.src = rc.toDataURL();
  const fc = document.createElement('canvas'); fc.width = 320; fc.height = 180; box.appendChild(v); box.appendChild(r); box.appendChild(fc); document.body.insertBefore(box, document.getElementById('cv').nextSibling);
  NA.box = box; NA.v = v; NA.r = r; NA.fc = fc; NA.fg = fc.getContext('2d'); NA.shown = -1;
}
let naLast = 0, naDimT = 0;
function naFx(t) {
  if (!NA.ready || !NA.box) return;
  /* 느리면 자동으로 낮춰요: 프레임 평균이 24ms(약 40fps)를 2초 넘게 넘으면 한 단계 */
  const now = performance.now(); if (naLast) { const d = Math.min(100, now - naLast); NA.ms += (d - NA.ms) * 0.05; if (NA.auto) { if (NA.ms > 24) NA.slow += d; else NA.slow = Math.max(0, NA.slow - d); if (NA.slow > 2000 && NA.lv > 0) { NA.lv--; NA.slow = 0; NA.ms = 16; } } } naLast = now;
  if (NA.shown !== NA.lv) { NA.shown = NA.lv; NA.box.style.display = NA.lv > 0 ? '' : 'none'; NA.r.style.display = NA.lv >= 1 ? '' : 'none'; NA.fc.style.display = NA.lv >= 2 ? '' : 'none'; }
  if (NA.lv <= 0) return;
  const ci = clockInfo(); if (now - naDimT > 1000) { naDimT = now; NA.r.style.opacity = ci.night ? 0.2 : 0.85; NA.v.style.opacity = ci.night ? 0.6 : 1; }
  if (NA.lv >= 2) {
    const g = NA.fg, W = 320, H = 180; g.clearRect(0, 0, W, H); const wk = ci.hr >= 17 || ci.hr < 6, base = ci.night ? 1 : wk ? 0.7 : 0.38;
    for (let i = 0; i < NA.fireflies.length; i++) { const f = NA.fireflies[i], x = ((f.x + Math.sin(t * f.sp + f.ph) * 0.05 + t * 0.004 * f.r) % 1 + 1) % 1 * W, y = (f.y + Math.cos(t * f.sp * 1.3 + f.ph) * 0.04) * H, a = base * (0.5 + 0.5 * Math.sin(t * 2 + f.ph * 3)), s = 5 * f.r + 3; g.globalAlpha = a; g.drawImage(NA.glow, x - s / 2, y - s / 2, s, s); }
    g.globalAlpha = 1;
  }
}
/* 부드러운 접지 그림자: 겹친 타원 3개(진한 가운데→옅은 가장자리) */
function naShadow(x, y, rx, ry) {
  ctx.fillStyle = 'rgba(20,34,18,.10)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(20,34,18,.12)'; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.78, ry * 0.78, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(20,34,18,.14)'; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.5, ry * 0.5, 0, 0, 7); ctx.fill();
}
function naRing(x, y, col) { ctx.strokeStyle = col; ctx.globalAlpha = 0.85; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + 2, 13, 5, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
window.__NA = NA; NA.dbg = function () { return { LSPR: LSPR, SPR: SPR }; };
