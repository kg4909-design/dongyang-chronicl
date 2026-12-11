/* ===================== 월드: 32px 타일 지도 + 코드로 그린 도트 그림 =====================
   - 좌표는 예전과 같은 '월드 단위'(3200x1900). 타일 1칸 = 32 단위, 도트 1개 = 2 단위.
   - 그림(스프라이트)은 전부 이 파일의 함수가 코드로 그려요. 나중에 이미지로 바꾸려면 SPR 에서 꺼내 쓰는 곳만 바꾸면 돼요. */
/* ===================== 월드: 실제 동아시아 지도(32px 타일) + 코드로 그린 도트 그림 =====================
   - 해안선·강은 Natural Earth 10m(퍼블릭 도메인)을 줄인 geo.js 를 써요. 도구: tools/make_geo.py
   - 경도·위도를 월드 단위로 바꿔요: 경도 1° = KX, 위도 1° = KY. 타일 1칸 = 32 단위, 도트 1개 = 2 단위.
   - 그림(스프라이트)은 전부 이 파일의 함수가 코드로 그려요. 나중에 이미지로 바꾸려면 SPR 에서 꺼내 쓰는 곳만 바꾸면 돼요. */
const KX = 632, KY = 800;      // 위도 38° 근처에서 가로:세로 = cos38° ≈ 0.79 가 되도록
const LON0 = GEO.box[0], LON1 = GEO.box[1], LAT0 = GEO.box[2], LAT1 = GEO.box[3];
const W = Math.round((LON1 - LON0) * KX), H = Math.round((LAT1 - LAT0) * KY), TS = 32, GW = Math.ceil(W / TS), GH = Math.ceil(H / TS);
function ll2xy(lon, lat) { return [(lon - LON0) * KX, (LAT1 - lat) * KY]; }
function xy2ll(x, y) { return [LON0 + x / KX, LAT1 - y / KY]; }
function geoDecode(a) { const out = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { if (i === 0) { x = a[0]; y = a[1]; } else { x += a[i]; y += a[i + 1]; } out.push(ll2xy(x / 100, y / 100)); } return out; }
/* 마을의 실제 위치(경도, 위도). 안시성·귀주·벽란도·만리장성(산해관)은 대략의 위치예요 */
const NODE_LL = {
  pyeongyang: [125.75, 39.02], anshi: [122.70, 40.85], guiju: [125.25, 39.98], baekdu: [128.08, 42.00], byeokran: [126.40, 37.88], gaegyeong: [126.55, 37.97],
  hanyang: [126.98, 37.57], gyeongju: [129.21, 35.84], ganghwa: [126.45, 37.70], cheonghae: [126.75, 34.31], hansan: [128.47, 34.77],
  changan: [108.94, 34.27], zhongyuan: [113.60, 34.75], beijing: [116.40, 39.90], shandong: [120.75, 37.82], greatwall: [119.77, 40.00],
  hakata: [130.40, 33.59], nara: [135.80, 34.69], kyoto: [135.77, 35.01], kamakura: [139.55, 35.32], edo: [139.77, 35.68]
};
/* 만리장성(명나라 때 길을 대략 따라가요) */
const WALL_LL = [[119.77, 40.0], [119.3, 40.4], [118.2, 40.65], [117.3, 40.7], [116.5, 40.5], [116.05, 40.35], [115.6, 40.5], [114.9, 40.8], [114.3, 40.7], [113.6, 40.55], [113.0, 40.4], [112.3, 40.3], [111.6, 40.0], [111.0, 39.5], [110.8, 39.0], [110.2, 38.6], [109.4, 38.3], [108.4, 37.8], [107.4, 37.6], [106.2, 37.9]];
/* 큰 산줄기(대략): 백두대간·낭림·일본 알프스·타이항·친링 등 */
const RIDGE_LL = [
  [[128.05, 42.0], [127.5, 41.0], [127.3, 40.0], [127.4, 39.3], [128.1, 38.6], [128.4, 38.2], [128.7, 37.8], [128.85, 37.0], [128.5, 36.5], [128.0, 36.0], [127.7, 35.4]],
  [[126.6, 41.3], [126.3, 40.3], [126.0, 39.7]], [[127.6, 37.5], [127.2, 36.7]],
  [[137.6, 36.7], [137.8, 36.0], [138.2, 35.5], [138.0, 35.0]], [[140.4, 40.2], [140.7, 39.0], [140.9, 37.8]], [[141.5, 43.2], [142.4, 42.5]],
  [[112.5, 40.5], [113.4, 39.0], [113.8, 37.5], [113.2, 36.0], [112.8, 35.3]], [[106.8, 34.2], [108.5, 33.9], [110.2, 34.0], [111.6, 33.9], [113.0, 33.6]],
  [[117.5, 40.6], [119.0, 40.6]], [[122.8, 40.9], [124.0, 40.6], [125.0, 40.4]], [[127.0, 43.2], [128.5, 44.0], [130.5, 44.6]], [[129.0, 47.8], [130.5, 48.8]],
  [[121.2, 49.5], [120.4, 47.5], [119.2, 45.5], [118.5, 43.8]], [[114.5, 45.0], [116.0, 44.0]], [[106.5, 36.5], [106.0, 35.5]], [[119.5, 36.0], [120.6, 36.2]]
];
const ISL = [];     // 섬 마을(강화·청해진·한산)이 있는 곳은 작은 섬 하나를 더 보태요
const RIVERS = GEO.rivers.map(function (r) { return { y: r.w, p: geoDecode(r.p) }; });
const WALL = WALL_LL.map(function (q) { return ll2xy(q[0], q[1]); });
const MIN_TOWN = 440, MIN_LM = 300;     // 마을끼리 너무 붙지 않게 하는 최소 간격(월드 단위)
(function placeNodes() {
  NODES.forEach(function (n) { const ll = NODE_LL[n.id], p = ll2xy(ll[0], ll[1]); n.x = p[0]; n.y = p[1]; n.lon = ll[0]; n.lat = ll[1]; });
  for (let it = 0; it < 120; it++) {   // 가까운 마을은 서로 조금씩 밀어 내요
    let moved = false;
    for (let i = 0; i < NODES.length; i++) for (let j = i + 1; j < NODES.length; j++) {
      const a = NODES[i], b = NODES[j], need = (a.t === 'town' && b.t === 'town') ? MIN_TOWN : MIN_LM; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= need) continue; if (d < 1) { dx = 1; dy = 0; d = 1; } const push = (need - d) / 2 + 0.5; a.x -= dx / d * push; a.y -= dy / d * push; b.x += dx / d * push; b.y += dy / d * push; moved = true;
    }
    if (!moved) break;
  }
  NODES.forEach(function (n) { n.x = Math.round(n.x); n.y = Math.round(n.y); if (n.island) ISL.push([n.x, n.y + 30, 130, 84]); });
})();
/* 타일 종류 */
const T = { DEEP: 0, SHAL: 1, GRASS: 2, SAND: 3, ROAD: 4, RIVY: 5, RIVB: 6, WALL: 7, BRIDGE: 8 };
const terr = new Uint8Array(GW * GH);   // 땅 종류
const blk = new Uint8Array(GW * GH);    // 1 = 지나갈 수 없음(나무·산·집·성벽)
const PF = { g: new Float32Array(GW * GH), par: new Int32Array(GW * GH), st: new Uint8Array(GW * GH), heap: [] };
const WOBJ = [];                        // 나무·산·집 같은 세워진 것들 {k,x,y(바닥),...}
function inB(tx, ty) { return tx >= 0 && ty >= 0 && tx < GW && ty < GH; }
function pip(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
function mkRng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y, s) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 982451653); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function vnoise(x, y, s) {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(x0, y0, s), b = hash2(x0 + 1, y0, s), c = hash2(x0, y0 + 1, s), d = hash2(x0 + 1, y0 + 1, s);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
const isLandT = function (c) { return c >= T.GRASS; };
function tileOf(n) { return { cx: Math.floor(n.x / TS), cy: Math.floor(n.y / TS) }; }

/* ---------- 지형 만들기 ---------- */
(function buildTerrain() {
  const rng = mkRng(20261210);
  // 땅: 실제 해안선을 1타일=1픽셀 캔버스에 그려서 바다/땅을 가려요(구멍=호수는 evenodd)
  {
    const cv = document.createElement('canvas'); cv.width = GW; cv.height = GH; const g = cv.getContext('2d', { willReadFrequently: true });
    const trace = function (poly) { poly.forEach(function (ring) { const pts = geoDecode(ring); g.moveTo(pts[0][0] / TS, pts[0][1] / TS); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0] / TS, pts[i][1] / TS); g.closePath(); }); };
    g.fillStyle = '#fff'; g.beginPath(); GEO.land.forEach(trace); g.fill('evenodd');
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); GEO.lakes.forEach(trace); g.fill('evenodd'); g.globalCompositeOperation = 'source-over';
    ISL.forEach(function (e) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(e[0] / TS, e[1] / TS, e[2] / TS, e[3] / TS, 0, 0, 7); g.fill(); });
    const px = g.getImageData(0, 0, GW, GH).data;
    for (let i = 0; i < GW * GH; i++) terr[i] = px[i * 4 + 3] >= 110 ? T.GRASS : T.DEEP;
  }
  // 마을이 바다 위에 있으면 가까운 땅으로 옮겨요
  NODES.forEach(function (n) {
    let c = tileOf(n); if (inB(c.cx, c.cy) && terr[c.cy * GW + c.cx] >= T.GRASS) return;
    for (let r = 1; r < 30; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const tx = c.cx + dx, ty = c.cy + dy; if (inB(tx, ty) && terr[ty * GW + tx] >= T.GRASS) { n.x = tx * TS + 16; n.y = ty * TS + 16; return; } }
  });
  /* 마을 광장은 항상 물 밖 육지: 둘레 물 칸을 모래 땅으로 메운다(NPC·허수아비·집이 물에 잠기지 않게) */
  NODES.forEach(function (n) {
    if (n.t !== 'town') return; const c = tileOf(n);
    for (let dy = -5; dy <= 7; dy++) for (let dx = -8; dx <= 8; dx++) { const tx = c.cx + dx, ty = c.cy + dy; if (inB(tx, ty) && terr[ty * GW + tx] < T.GRASS) terr[ty * GW + tx] = T.SAND; }
  });
  // 강
  RIVERS.forEach(function (r) {
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], b = r.p[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(len / 8);
      for (let k = 0; k <= n; k++) {
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n, tx = Math.floor(x / TS), ty = Math.floor(y / TS);
        const mark = function (ax, ay) { if (inB(ax, ay) && terr[ay * GW + ax] >= T.GRASS) terr[ay * GW + ax] = r.y ? T.RIVY : T.RIVB; };
        mark(tx, ty); if (r.y) { mark(tx, ty + 1); }
      }
    }
  });
  // 만리장성(26칸마다 4칸짜리 성문 틈)
  let wc = 0;
  for (let i = 0; i < WALL.length - 1; i++) {
    const a = WALL[i], b = WALL[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(len / 10);
    for (let k = 0; k <= n; k++) {
      const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n, tx = Math.floor(x / TS), ty = Math.floor(y / TS);
      if (!inB(tx, ty)) continue; const id = ty * GW + tx; if (terr[id] === T.WALL) continue;
      if (terr[id] >= T.GRASS && terr[id] !== T.RIVY && terr[id] !== T.RIVB) { wc++; if (wc % 26 < 4) continue; terr[id] = T.WALL; blk[id] = 1; }
    }
  }
  // 바닷가 모래 + 얕은 바다
  const t0 = terr.slice();
  for (let ty = 0; ty < GH; ty++) for (let tx = 0; tx < GW; tx++) {
    const id = ty * GW + tx, c = t0[id];
    if (c === T.GRASS) { let sea = false; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { const ax = tx + d[0], ay = ty + d[1]; if (!inB(ax, ay) || t0[ay * GW + ax] <= T.SHAL) sea = true; }); if (sea) terr[id] = T.SAND; }
    else if (c === T.DEEP) { let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) { const ax = tx + dx, ay = ty + dy; if (inB(ax, ay) && t0[ay * GW + ax] >= T.GRASS) { near = true; break; } } if (near) terr[id] = T.SHAL; }
  }
  // 마을 광장(5x5 흙길) — 땅인 칸만
  NODES.forEach(function (n) {
    const c = tileOf(n);
    for (let ty = c.cy - 1; ty <= c.cy + 3; ty++) for (let tx = c.cx - 2; tx <= c.cx + 2; tx++) { if (!inB(tx, ty)) continue; const id = ty * GW + tx; if (terr[id] >= T.GRASS) { terr[id] = T.ROAD; blk[id] = 0; } }
  });
  // 산줄기: 실제 큰 산맥을 따라 산을 놓아요(곳곳에 고갯길을 비워 둬요)
  const nearNodeT = function (tx, ty, rx, ry) { for (let i = 0; i < NODES.length; i++) { const c = tileOf(NODES[i]); if (Math.abs(c.cx - tx) < rx && Math.abs(c.cy - ty) < ry) return true; } return false; };
  const putMtn = function (tx, ty) {
    if (nearNodeT(tx + 1, ty, 9, 7)) return false;
    for (let dy = -1; dy <= 0; dy++) for (let dx = 0; dx < 3; dx++) { if (!inB(tx + dx, ty + dy)) return false; const c = terr[(ty + dy) * GW + tx + dx]; if ((c !== T.GRASS && c !== T.SAND) || blk[(ty + dy) * GW + tx + dx]) return false; }
    for (let dy = -1; dy <= 0; dy++) for (let dx = 0; dx < 3; dx++) blk[(ty + dy) * GW + tx + dx] = 1;
    WOBJ.push({ k: 'mtn', x: (tx + 1.5) * TS, y: (ty + 1) * TS, v: (tx + ty) & 1 }); return true;
  };
  RIDGE_LL.forEach(function (ridge) {
    const pts = ridge.map(function (q) { return ll2xy(q[0], q[1]); });
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / 150));
      for (let k = 0; k <= n; k++) {
        if (rng() < 0.22) continue;   // 고갯길
        const x = a[0] + (b[0] - a[0]) * k / n + (rng() - 0.5) * 110, y = a[1] + (b[1] - a[1]) * k / n + (rng() - 0.5) * 110;
        putMtn(Math.floor(x / TS) - 1, Math.floor(y / TS));
      }
    }
  });
  for (let a = 0; a < 6500; a++) {   // 나머지는 곳곳의 언덕(노이즈로 모여서)
    const tx = 2 + ((rng() * (GW - 8)) | 0), ty = 3 + ((rng() * (GH - 8)) | 0);
    if (vnoise(tx * 0.06, ty * 0.06, 11) < 0.62 || rng() < 0.55) continue; putMtn(tx, ty);
  }
  // 마을 건물 칸(시대마다 그림만 바뀌고 자리는 같아요)
  const SLOTS = [['main', -2, -2, 4], ['h', -5, 0, 2], ['h', 4, 0, 2], ['h', -5, 3, 2], ['h', 4, 3, 2]];
  NODES.forEach(function (n) {
    const c = tileOf(n);
    if (n.t === 'lm') {
      if (n.id === 'baekdu') {
        for (let dy = -3; dy <= -2; dy++) for (let dx = -2; dx <= 2; dx++) if (inB(c.cx + dx, c.cy + dy) && terr[(c.cy + dy) * GW + c.cx + dx] >= T.GRASS && terr[(c.cy + dy) * GW + c.cx + dx] !== T.WALL) blk[(c.cy + dy) * GW + c.cx + dx] = 1;
        WOBJ.push({ k: 'baekdu', x: (c.cx + 0.5) * TS, y: (c.cy - 1) * TS, node: n.id });
      } else WOBJ.push({ k: 'gate', x: (c.cx + 0.5) * TS, y: (c.cy - 1) * TS, node: n.id });
      return;
    }
    SLOTS.forEach(function (s, si) {
      let ok = true; const cells = [];
      for (let dx = 0; dx < s[3]; dx++) { const tx = c.cx + s[1] + dx, ty = c.cy + s[2]; if (!inB(tx, ty)) { ok = false; break; } const cc = terr[ty * GW + tx]; if ((cc !== T.GRASS && cc !== T.SAND && cc !== T.ROAD) || blk[ty * GW + tx]) { ok = false; break; } if (s[0] === 'h' && cc === T.ROAD && !(tx < c.cx - 2 || tx > c.cx + 2)) { ok = false; break; } cells.push(ty * GW + tx); }
      if (!ok) return;
      cells.forEach(function (id) { blk[id] = 1; });
      WOBJ.push({ k: s[0] === 'main' ? 'main' : 'house', x: (c.cx + s[1] + s[3] / 2) * TS, y: (c.cy + s[2] + 1) * TS, node: n.id, slot: si, reg: n.reg });
    });
  });
  // 유적 문(지역마다 하나): 마을에서 먼 들판에 세우고 길로 이어요
  const RUINZ = [];
  ['cn', 'kr', 'jp'].forEach(function (reg) {
    const rn = NODES.filter(function (n) { return n.reg === reg && n.t === 'town'; });
    for (let a = 0; a < 800; a++) {
      const sn = tileOf(rn[(rng() * rn.length) | 0]), tx = sn.cx + Math.round((rng() - 0.5) * 70), ty = sn.cy + Math.round((rng() - 0.5) * 60);
      if (!inB(tx - 2, ty - 1) || !inB(tx + 2, ty + 3)) continue;
      const px0 = tx * TS + 16, py0 = ty * TS + 16;
      let ok = true; for (let dy = -1; dy <= 3 && ok; dy++) for (let dx = -2; dx <= 2; dx++) { const id = (ty + dy) * GW + tx + dx; if (terr[id] !== T.GRASS || blk[id]) { ok = false; break; } }
      if (!ok) continue;
      let nd = 1e9, near = null; NODES.forEach(function (n) { const d = Math.hypot(n.x - px0, n.y - py0); if (d < nd) { nd = d; near = n; } });
      if (nd < 14 * TS || nd > 32 * TS || near.reg !== reg) continue;
      let far = true; RUINZ.forEach(function (r) { if (Math.hypot(r.x - px0, r.y - py0) < 40 * TS) far = false; }); if (!far) continue;
      const c = tileOf(near); if (!pathTiles(c.cx, c.cy + 2, tx, ty + 2, true)) continue;
      for (let dx = -1; dx <= 1; dx++) blk[ty * GW + tx + dx] = 1;
      const o = { k: 'ruin', x: (tx + 0.5) * TS, y: (ty + 1) * TS, id: 'ruin_' + reg, reg: reg, tx: tx, ty: ty, near: near.id };
      WOBJ.push(o); RUINZ.push(o); break;
    }
  });
  // 길: 가까운 마을끼리 이어요(걸어서 갈 수 있을 때만)
  const edges = {}; const pts = NODES.slice();
  const adj = {};
  function addRoad(a, b) {
    const key = a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id; if (edges[key]) return; edges[key] = 1;
    const ca = tileOf(a), cb = tileOf(b); const path = pathTiles(ca.cx, ca.cy + 2, cb.cx, cb.cy + 2, true); if (!path) return;
    (adj[a.id] = adj[a.id] || []).push(b.id); (adj[b.id] = adj[b.id] || []).push(a.id);
    path.forEach(function (id) { const c = terr[id]; if (c === T.GRASS || c === T.SAND) terr[id] = T.ROAD; else if (c === T.RIVY || c === T.RIVB) terr[id] = T.BRIDGE; });
  }
  pts.forEach(function (a) {
    const near = pts.filter(function (b) { return b !== a; }).sort(function (p, q) { return Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y); });
    let made = 0; for (let i = 0; i < near.length && made < 2; i++) { if (Math.hypot(near[i].x - a.x, near[i].y - a.y) > 3700) break; const before = Object.keys(edges).length; addRoad(a, near[i]); if (Object.keys(edges).length > before) made++; }
  });
  /* 어떤 마을에서 출발해도 모든 마을로 길이 이어지게: 떨어진 무리를 가장 가까운 쌍부터 이어 붙인다(걸어서 갈 수 있을 때만) */
  for (let guard = 0; guard < 60; guard++) {
    const comp = {}; let nc = 0; pts.forEach(function (n) { if (comp[n.id] != null) return; const st = [n.id]; comp[n.id] = nc; while (st.length) { const u = st.pop(); (adj[u] || []).forEach(function (v) { if (comp[v] == null) { comp[v] = nc; st.push(v); } }); } nc++; });
    if (nc <= 1) break; const pairs = [];
    pts.forEach(function (p) { pts.forEach(function (q) { if (comp[p.id] < comp[q.id]) pairs.push([Math.hypot(p.x - q.x, p.y - q.y), p, q]); }); });
    pairs.sort(function (u, v) { return u[0] - v[0]; }); let did = false;
    for (let i = 0; i < pairs.length && i < 40; i++) { const before = (adj[pairs[i][1].id] || []).length; addRoad(pairs[i][1], pairs[i][2]); if ((adj[pairs[i][1].id] || []).length > before) { did = true; break; } }
    if (!did) break;
  }
  RUINZ.forEach(function (r) { const nn = NODEMAP[r.near], c = tileOf(nn); const path = pathTiles(c.cx, c.cy + 2, r.tx, r.ty + 2, true); if (path) path.forEach(function (id) { const t = terr[id]; if (t === T.GRASS || t === T.SAND) terr[id] = T.ROAD; else if (t === T.RIVY || t === T.RIVB) terr[id] = T.BRIDGE; }); });
  /* 길을 2칸 폭으로: 오른쪽·아래 칸의 풀·모래도 길로(BotW처럼 한눈에 길이 보이게). 건물·막힌 칸은 건드리지 않아요 */
  { const add = []; for (let ty = 1; ty < GH - 1; ty++) for (let tx = 1; tx < GW - 1; tx++) { if (terr[ty * GW + tx] !== T.ROAD) continue; [[1, 0], [0, 1]].forEach(function (d) { const id = (ty + d[1]) * GW + tx + d[0], c = terr[id]; if ((c === T.GRASS || c === T.SAND) && !blk[id]) add.push(id); }); }
    add.forEach(function (id) { terr[id] = T.ROAD; }); }
  // 숲(길·마을 주변은 비워요)
  const nearRoad = function (tx, ty, r) { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (!inB(tx + dx, ty + dy)) continue; const c = terr[(ty + dy) * GW + tx + dx]; if (c === T.ROAD || c === T.BRIDGE) return true; } return false; };
  for (let ty = 1; ty < GH - 1; ty++) for (let tx = 1; tx < GW - 1; tx++) {
    const id = ty * GW + tx; if (terr[id] !== T.GRASS || blk[id]) continue;
    let tooNear = false; for (let i = 0; i < NODES.length; i++) { const c = tileOf(NODES[i]); if (Math.abs(c.cx - tx) < 8 && Math.abs(c.cy - ty) < 7) { tooNear = true; break; } } if (tooNear || nearRoad(tx, ty, 1)) continue;
    let nearRuin = false; for (let i = 0; i < RUINZ.length; i++) if (Math.abs(RUINZ[i].tx - tx) < 6 && Math.abs(RUINZ[i].ty - ty) < 6) { nearRuin = true; break; } if (nearRuin) continue;
    const nz = vnoise(tx * 0.16, ty * 0.16, 7), dense = nz > 0.6 && rng() < 0.4, lone = rng() < 0.012;
    if (dense || lone) { blk[id] = 1; const lonT = LON0 + tx * TS / KX, latT = LAT1 - ty * TS / KY, reg = (lonT > 124 || latT > 43) ? 'kr' : 'cn'; WOBJ.push({ k: 'tree', x: tx * TS + 16, y: (ty + 1) * TS, v: (reg === 'kr' || rng() < 0.3) ? 1 : 0 }); }
  }
  // 바다 쪽 가장자리·월드 경계
  for (let tx = 0; tx < GW; tx++) { blk[tx] = blk[tx] || 0; }
})();

/* ---------- 갇힘 방지: 나무·산으로 막힌 작은 빈터를 찾아 나무를 치워 큰 땅과 이어요 ---------- */
function openPockets() {
  const comp = new Int32Array(GW * GH), stack = new Int32Array(GW * GH); let removed = 0, left = 0;
  for (let round = 0; round < 12; round++) {
    comp.fill(0); const sizes = [0]; let nc = 0;
    for (let i = 0; i < GW * GH; i++) {
      if (blk[i] || comp[i]) continue; nc++; let sp = 0, n = 0; stack[sp++] = i; comp[i] = nc;
      while (sp) { const c = stack[--sp]; n++; const x = c % GW, y = (c / GW) | 0;
        if (x > 0 && !blk[c - 1] && !comp[c - 1]) { comp[c - 1] = nc; stack[sp++] = c - 1; }
        if (x < GW - 1 && !blk[c + 1] && !comp[c + 1]) { comp[c + 1] = nc; stack[sp++] = c + 1; }
        if (y > 0 && !blk[c - GW] && !comp[c - GW]) { comp[c - GW] = nc; stack[sp++] = c - GW; }
        if (y < GH - 1 && !blk[c + GW] && !comp[c + GW]) { comp[c + GW] = nc; stack[sp++] = c + GW; } }
      sizes.push(n);
    }
    let big = 1; for (let k = 1; k <= nc; k++) if (sizes[k] > sizes[big]) big = k;
    const byTile = new Map(); WOBJ.forEach(function (o, idx) { if (o.k === 'tree') byTile.set((Math.floor((o.y - 1) / TS)) * GW + Math.floor(o.x / TS), idx); });
    const kill = new Set(); left = 0;
    for (let i = 0; i < GW * GH; i++) {
      const c = comp[i]; if (!c || c === big || sizes[c] > 60000) continue; left++;
      const x = i % GW, y = (i / GW) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const ax = x + dx, ay = y + dy; if (!inB(ax, ay)) continue; const id = ay * GW + ax; if (byTile.has(id)) kill.add(id); }
    }
    if (!kill.size) break;
    const dead = new Set(); kill.forEach(function (id) { blk[id] = 0; dead.add(byTile.get(id)); removed++; });
    for (let i = WOBJ.length - 1; i >= 0; i--) if (dead.has(i)) WOBJ.splice(i, 1);
  }
  return { removed: removed, left: left };
}
const POCKET = openPockets();

/* ---------- 길찾기(A*) ---------- */
function costOf(c) { return c === T.ROAD || c === T.BRIDGE ? 0.6 : c === T.GRASS || c === T.SAND || c === T.WALL ? 1 : c === T.RIVY || c === T.RIVB ? 2 : 1.5; }
function heapPush(h, f, id) { h.push([f, id]); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; const t = h[p]; h[p] = h[i]; h[i] = t; i = p; } }
function heapPop(h) { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { let l = i * 2 + 1, r = l + 1, m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; const t = h[m]; h[m] = h[i]; h[i] = t; i = m; } } return top; }
/* 타일 번호 목록 반환. landOnly=true 면 바다 제외·4방향(길 만들기용). 못 가면 null */
function pathTiles(sx, sy, gx, gy, landOnly, cap) {
  if (!inB(sx, sy) || !inB(gx, gy)) return null;
  const g = PF.g, par = PF.par, st = PF.st, heap = PF.heap; g.fill(1e9); st.fill(0); heap.length = 0;
  const s = sy * GW + sx, goal = gy * GW + gx; g[s] = 0; par[s] = -1; heapPush(heap, 0, s);
  const D = landOnly ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  let best = s, bestH = 1e9, exp = 0; const lim = cap || 1e9;
  while (heap.length) {
    if (++exp > lim) break;
    const cur = heapPop(heap)[1]; if (st[cur]) continue; st[cur] = 1;
    const cx = cur % GW, cy = (cur / GW) | 0;
    const hh = Math.hypot(cx - gx, cy - gy); if (hh < bestH) { bestH = hh; best = cur; }
    if (cur === goal) break;
    for (let i = 0; i < D.length; i++) {
      const nx = cx + D[i][0], ny = cy + D[i][1]; if (!inB(nx, ny)) continue; const nid = ny * GW + nx; if (st[nid] || blk[nid]) continue;
      const c = terr[nid]; if (landOnly && c < T.GRASS) continue;
      if (D[i][0] && D[i][1] && (blk[cy * GW + nx] || blk[ny * GW + cx])) continue;
      const step = (D[i][0] && D[i][1] ? 1.414 : 1) * costOf(c) + (landOnly && par[cur] >= 0 && ((cur - par[cur]) !== (nid - cur)) ? 0.35 : 0);
      const ng = g[cur] + step; if (ng < g[nid]) { g[nid] = ng; par[nid] = cur; heapPush(heap, ng + Math.hypot(nx - gx, ny - gy) * 0.6, nid); }
    }
  }
  if (landOnly && !st[goal]) return null;
  const end = st[goal] ? goal : best, out = []; for (let c = end; c >= 0; c = par[c]) out.push(c); out.reverse(); return out;
}
function blockedAt(x, y) { const tx = Math.floor(x / TS), ty = Math.floor(y / TS); if (tx < 0 || ty < 0 || tx >= GW || ty >= GH) return true; return blk[ty * GW + tx] === 1; }
function walkable(x, y) { return !(blockedAt(x - 7, y - 4) || blockedAt(x + 7, y - 4) || blockedAt(x - 7, y + 3) || blockedAt(x + 7, y + 3)); }
function terrAt(x, y) { const tx = Math.floor(x / TS), ty = Math.floor(y / TS); return inB(tx, ty) ? terr[ty * GW + tx] : T.DEEP; }
function isLand(x, y) { return terrAt(x, y) >= T.GRASS; }
function clearLine(ax, ay, bx, by) { const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 6); for (let i = 1; i < n; i++) { if (!walkable(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false; } return true; }
/* 월드 좌표 → 걸어갈 점 목록(꺾이는 곳만). 목적지가 막혀 있으면 가장 가까운 갈 수 있는 곳까지 */
function findPath(x0, y0, x1, y1) {
  const sx = Math.floor(x0 / TS), sy = Math.floor(y0 / TS);
  let gx = Math.floor(x1 / TS), gy = Math.floor(y1 / TS);
  if (!inB(sx, sy)) return [];
  if (walkable(x0, y0) && walkable(x1, y1) && clearLine(x0, y0, x1, y1)) return [{ x: x1, y: y1 }];
  const ids = pathTiles(sx, sy, clamp(gx, 0, GW - 1), clamp(gy, 0, GH - 1), false, 90000); if (!ids || ids.length < 2) return [];
  let pts = ids.map(function (id) { return { x: (id % GW) * TS + 16, y: ((id / GW) | 0) * TS + 16 }; });
  const lastTile = ids[ids.length - 1], reached = (lastTile % GW === gx && ((lastTile / GW) | 0) === gy);
  pts[0] = { x: x0, y: y0 }; if (reached && walkable(x1, y1)) pts[pts.length - 1] = { x: x1, y: y1 };
  const out = []; let i = 0;
  while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !clearLine(pts[i].x, pts[i].y, pts[j].x, pts[j].y)) j--; out.push(pts[j]); i = j; }
  return out;
}

/* ===================== 도트 그림 ===================== */
function mkc(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function hexRGB(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
function shade(h, f) { const c = hexRGB(h), t = f < 0 ? 0 : 255, a = Math.abs(f); return '#' + c.map(function (v) { return ('0' + Math.round(v + (t - v) * a).toString(16)).slice(-2); }).join(''); }
function px(g, col, x, y, w, h) { g.fillStyle = col; g.fillRect(x, y, w || 1, h || 1); }
function ell(g, col, cx, cy, rx, ry) { g.fillStyle = col; for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) g.fillRect(x, y, 1, 1); } }
function outline(c, col) {
  const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), o = new Uint8ClampedArray(d.data), rgb = hexRGB(col);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (d.data[i + 3] > 0) continue;
    const nb = (x > 0 && d.data[i - 4 + 3] > 0) || (x < w - 1 && d.data[i + 4 + 3] > 0) || (y > 0 && d.data[i - w * 4 + 3] > 0) || (y < h - 1 && d.data[i + w * 4 + 3] > 0);
    if (nb) { o[i] = rgb[0]; o[i + 1] = rgb[1]; o[i + 2] = rgb[2]; o[i + 3] = 255; }
  }
  g.putImageData(new ImageData(o, w, h), 0, 0); return c;
}
const OUT = '#3a2616';

/* --- 타일 --- */
const TILE = { grass: [], sand: [], road: [], deep: [], shal: [], rivy: [], rivb: [], wall: null, bridge: null, foam: [] };
(function buildTiles() {
  function base(col) { const c = mkc(16, 16), g = c.getContext('2d'); px(g, col, 0, 0, 16, 16); return [c, g]; }
  function specks(g, rng, col, n) { for (let i = 0; i < n; i++) px(g, col, (rng() * 16) | 0, (rng() * 16) | 0, 1, 1); }
  for (let v = 0; v < 6; v++) {
    const r = mkRng(100 + v); let a = base('#7ab950'); specks(a[1], r, '#69a843', 9); specks(a[1], r, '#8fcc63', 5);
    if (v === 1) { const x = 3 + ((r() * 9) | 0), y = 3 + ((r() * 9) | 0); px(a[1], '#fff6d8', x, y); px(a[1], '#f2c94c', x, y - 1); px(a[1], '#fff6d8', x + 4 > 14 ? 2 : x + 4, y + 3 > 14 ? 2 : y + 3); }
    if (v === 2) { const x = 3 + ((r() * 9) | 0), y = 4 + ((r() * 8) | 0); px(a[1], '#4f9a3a', x, y); px(a[1], '#4f9a3a', x - 1, y - 1); px(a[1], '#4f9a3a', x + 1, y - 1); }
    if (v === 3) { const x = 2 + ((r() * 11) | 0), y = 2 + ((r() * 11) | 0); px(a[1], '#f08fb0', x, y); px(a[1], '#fff', x, y + 1, 1, 1); }
    TILE.grass.push(a[0]);
    a = base('#ecd8a2'); specks(a[1], r, '#d9c084', 10); specks(a[1], r, '#f7ebc4', 6); TILE.sand.push(a[0]);
    a = base('#cfa86a'); specks(a[1], r, '#b98f52', 9); specks(a[1], r, '#e2c48c', 6); if (v % 3 === 0) { const x = 2 + ((r() * 11) | 0), y = 2 + ((r() * 11) | 0); px(a[1], '#9a8a78', x, y, 2, 1); px(a[1], '#b6a692', x, y - 1, 1, 1); } TILE.road.push(a[0]);
  }
  for (let f = 0; f < 2; f++) {
    let a = base('#2c76b4'), r = mkRng(200 + f); specks(a[1], r, '#2468a2', 7);
    [[2, 4], [10, 2], [6, 10], [12, 13]].forEach(function (p) { const o = f ? 2 : 0; px(a[1], '#4b97d0', (p[0] + o) % 14, p[1], 3, 1); px(a[1], '#6db3e2', (p[0] + o) % 14 + 1, p[1] - 1, 1, 1); }); TILE.deep.push(a[0]);
    a = base('#46acd5'); [[1, 3], [9, 6], [5, 12], [13, 10]].forEach(function (p) { const o = f ? 3 : 0; px(a[1], '#8bdcee', (p[0] + o) % 14, p[1], 2, 1); px(a[1], '#2f94c2', (p[0] + o + 5) % 14, (p[1] + 5) % 15, 2, 1); }); TILE.shal.push(a[0]);
    a = base('#d3af58'); [[2, 5], [9, 11], [12, 3]].forEach(function (p) { const o = f ? 2 : 0; px(a[1], '#c29b44', (p[0] + o) % 13, p[1], 3, 1); px(a[1], '#e6c97a', (p[0] + o + 4) % 13, (p[1] + 6) % 15, 2, 1); }); TILE.rivy.push(a[0]);
    a = base('#58b4dd'); [[2, 5], [9, 11], [12, 3]].forEach(function (p) { const o = f ? 2 : 0; px(a[1], '#8dd8ee', (p[0] + o) % 13, p[1], 3, 1); px(a[1], '#3f9ccb', (p[0] + o + 4) % 13, (p[1] + 6) % 15, 2, 1); }); TILE.rivb.push(a[0]);
  }
  let a = base('#a39886'); px(a[1], '#c7bca9', 0, 0, 16, 3); px(a[1], '#8c8170', 0, 3, 16, 1);
  for (let y = 4; y < 16; y += 4) { px(a[1], '#82776a', 0, y + 3, 16, 1); const o = (y / 4) % 2 ? 0 : 5; px(a[1], '#82776a', o + 3, y, 1, 3); px(a[1], '#82776a', o + 11, y, 1, 3); }
  px(a[1], '#d6ccb9', 0, 0, 16, 1); TILE.wall = a[0];
  a = base('#a9763c'); for (let x = 0; x < 16; x += 4) { px(a[1], '#8a5c2c', x + 3, 0, 1, 16); px(a[1], '#c08a50', x, 0, 1, 16); } px(a[1], '#5c3b1a', 0, 0, 16, 1); px(a[1], '#5c3b1a', 0, 15, 16, 1); TILE.bridge = a[0];
  for (let m = 0; m < 16; m++) { const c = mkc(16, 16), g = c.getContext('2d'); g.fillStyle = 'rgba(238,250,252,.85)'; if (m & 1) for (let x = 0; x < 16; x++) if ((x & 3) !== 3) g.fillRect(x, 0, 1, 2); if (m & 2) for (let y = 0; y < 16; y++) if ((y & 3) !== 3) g.fillRect(14, y, 2, 1); if (m & 4) for (let x = 0; x < 16; x++) if (((x + 2) & 3) !== 3) g.fillRect(x, 14, 1, 2); if (m & 8) for (let y = 0; y < 16; y++) if (((y + 2) & 3) !== 3) g.fillRect(0, y, 2, 1); TILE.foam.push(c); }
})();
/* 타일마다 바다 가장자리 모양(물 칸 옆에 땅이 있으면 거품 선) */
const foamMask = new Uint8Array(GW * GH);
(function () { for (let ty = 0; ty < GH; ty++) for (let tx = 0; tx < GW; tx++) { const c = terr[ty * GW + tx]; if (c > T.SHAL) continue; let m = 0; const L = function (ax, ay) { return inB(ax, ay) && terr[ay * GW + ax] > T.SHAL; }; if (L(tx, ty - 1)) m |= 1; if (L(tx + 1, ty)) m |= 2; if (L(tx, ty + 1)) m |= 4; if (L(tx - 1, ty)) m |= 8; foamMask[ty * GW + tx] = m; } })();

/* --- 세워진 것들 --- */
const SPR = {};
function tree(v) {
  const c = mkc(18, 26), g = c.getContext('2d');
  px(g, '#6b4423', 8, 18, 3, 5); px(g, '#4e3018', 10, 18, 1, 5); px(g, '#8a5a30', 8, 18, 1, 5);
  if (v === 0) { ell(g, '#2f6b2e', 9, 11, 7.5, 8); ell(g, '#3f8a3a', 8, 9.5, 7, 7); ell(g, '#58a84a', 6.5, 7.5, 4.5, 4.5); px(g, '#7ec96a', 4, 5, 2, 1); px(g, '#7ec96a', 7, 4, 2, 1); px(g, '#2a5c29', 9, 14, 4, 1); px(g, '#2a5c29', 5, 16, 3, 1); }
  else { for (let i = 0; i < 3; i++) { const top = 2 + i * 5, hw = 4 + i * 2; for (let y = 0; y < 8; y++) { const w = Math.round(1 + y * hw / 8); px(g, i % 2 ? '#2e7d4a' : '#2a6e42', 9 - w, top + y, w * 2, 1); px(g, '#4aa564', 9 - w, top + y, Math.max(1, (w * 2) >> 2), 1); } } }
  return outline(c, '#1f3d1d');
}
function mtn(v) {
  const c = mkc(50, 44), g = c.getContext('2d');
  function peak(cx, top, base, hw) { for (let y = top; y < base; y++) { const half = Math.round((y - top + 1) * hw / (base - top)); for (let x = cx - half; x <= cx + half; x++) { px(g, x < cx ? '#a99d84' : '#8b7f69', x, y); } } for (let y = top; y < top + (base - top) * 0.33; y++) { const half = Math.round((y - top + 1) * hw / (base - top)); for (let x = cx - half; x <= cx + half; x++) px(g, (x + y) % 5 === 0 ? '#dcd8cf' : '#f6f3ec', x, y); } }
  peak(v ? 17 : 15, 5, 40, 16); peak(v ? 32 : 34, 12, 40, 13);
  px(g, '#6f6451', 12, 28, 1, 6); px(g, '#6f6451', 31, 30, 1, 5); px(g, '#6f6451', 38, 26, 3, 1); px(g, '#7d725d', 20, 34, 2, 1);
  return outline(c, OUT);
}
function baekdu() {
  const c = mkc(84, 62), g = c.getContext('2d');
  function peak(cx, top, base, hw, snow) { for (let y = top; y < base; y++) { const half = Math.round((y - top + 1) * hw / (base - top)); for (let x = cx - half; x <= cx + half; x++) px(g, x < cx ? '#a99d84' : '#8b7f69', x, y); } for (let y = top; y < top + snow; y++) { const half = Math.round((y - top + 1) * hw / (base - top)); for (let x = cx - half; x <= cx + half; x++) px(g, (x * 3 + y) % 7 === 0 ? '#dcd8cf' : '#f6f3ec', x, y); } }
  peak(20, 14, 56, 19, 12); peak(64, 18, 56, 18, 10); peak(42, 3, 56, 30, 20);
  ell(g, '#6fc4e6', 42, 9, 8, 2.4); px(g, '#bfe9f7', 38, 8, 3, 1); px(g, '#6f6451', 30, 36, 1, 7); px(g, '#6f6451', 52, 40, 1, 6); px(g, '#6f6451', 44, 30, 4, 1);
  return outline(c, OUT);
}
function roofCol(reg, era) { return reg === 'cn' ? '#b8402e' : reg === 'jp' ? '#4c4a58' : '#4a6a8e'; }
function hut() {
  const c = mkc(32, 30), g = c.getContext('2d');
  px(g, '#9b7443', 7, 17, 18, 8); px(g, '#7d5a30', 7, 17, 18, 1); px(g, '#33230f', 14, 19, 4, 6); px(g, '#4e3a20', 14, 19, 4, 1); px(g, '#2d1f10', 9, 19, 3, 3); px(g, '#2d1f10', 20, 19, 3, 3); px(g, '#7a6a58', 6, 25, 20, 1);
  for (let r = 0; r < 15; r++) { const half = 2 + Math.round(r * 0.95), y = 2 + r; px(g, '#dcb95e', 16 - half, y, half * 2, 1); for (let x = 16 - half; x < 16 + half; x++) if ((x + r * 2) % 4 === 0) px(g, '#bf9a46', x, y); px(g, '#e9cf7c', 16 - half, y); px(g, '#b0883a', 15 + half, y); }
  px(g, '#a37c32', 1, 15, 30, 2); px(g, '#8f6a28', 1, 16, 30, 1); px(g, '#ecd388', 14, 1, 4, 2);
  return outline(c, OUT);
}
function roof(g, cx, top, rows, hw0, hw1, col, ridge) {
  for (let r = 0; r < rows; r++) {
    const t = r / (rows - 1), half = Math.round(hw0 + (hw1 - hw0) * Math.pow(t, 0.8)), y = top + r;
    px(g, col, cx - half, y, half * 2, 1);
    for (let x = cx - half; x < cx + half; x++) if ((x - cx + 64) % 3 === 0 && r > 0) px(g, shade(col, -0.18), x, y);
    px(g, shade(col, 0.25), cx - half, y); px(g, shade(col, -0.25), cx + half - 1, y);
  }
  px(g, shade(col, 0.35), cx - hw0, top, hw0 * 2, 1);                                   // 용마루 빛
  const by = top + rows - 1, hw = hw1;                                                   // 처마 끝 들림
  px(g, col, cx - hw - 2, by - 1, 3, 1); px(g, col, cx + hw - 1, by - 1, 3, 1); px(g, col, cx - hw - 3, by - 2, 2, 1); px(g, col, cx + hw + 1, by - 2, 2, 1);
  px(g, '#4a2f1a', cx - hw, by + 1, hw * 2, 1); px(g, ridge || '#2f2a30', cx - hw0, top - 1, hw0 * 2, 1);
}
function wallBody(g, x, y, w, h) {
  px(g, '#f1e2ba', x, y, w, h); px(g, '#d9c694', x, y + h - 1, w, 1);
  const n = Math.max(2, Math.floor(w / 9)); for (let i = 0; i <= n; i++) px(g, '#a63a2a', x + Math.round(i * (w - 1) / n), y, 1, h);
  const dw = Math.floor(w * 0.4); px(g, '#7b5a33', x + (w - dw >> 1), y + 1, dw, h - 1); for (let i = 0; i < dw; i += 3) px(g, '#c9a96a', x + (w - dw >> 1) + i, y + 1, 1, h - 1); px(g, '#c9a96a', x + (w - dw >> 1), y + (h >> 1), dw, 1);
}
function hanok(reg) {
  const c = mkc(44, 38), g = c.getContext('2d'), col = roofCol(reg);
  px(g, '#9d927f', 4, 32, 36, 3); px(g, '#b9ae9a', 4, 32, 36, 1);
  wallBody(g, 6, 23, 32, 9); roof(g, 22, 5, 17, 11, 19, col, shade(col, -0.45));
  return outline(c, OUT);
}
function hanokS(reg) {
  const c = mkc(36, 34), g = c.getContext('2d'), col = roofCol(reg);
  px(g, '#9d927f', 4, 28, 28, 3); px(g, '#b9ae9a', 4, 28, 28, 1);
  wallBody(g, 7, 21, 22, 7); roof(g, 18, 5, 15, 8, 15, col, shade(col, -0.45));
  return outline(c, OUT);
}
function hall(reg) {
  const c = mkc(68, 62), g = c.getContext('2d'), col = roofCol(reg);
  px(g, '#9d927f', 4, 56, 60, 4); px(g, '#b9ae9a', 4, 56, 60, 1); px(g, '#cfc5b0', 28, 58, 12, 3);
  wallBody(g, 8, 44, 52, 12); roof(g, 34, 28, 17, 22, 29, col, shade(col, -0.45));
  wallBody(g, 20, 22, 28, 7); roof(g, 34, 5, 15, 8, 17, col, shade(col, -0.45)); px(g, '#d9b04a', 33, 2, 2, 3);
  return outline(c, OUT);
}
function gatehouse() {
  const c = mkc(68, 52), g = c.getContext('2d');
  function tower(x) { px(g, '#938875', x, 14, 18, 30); px(g, '#b3a891', x, 14, 18, 2); for (let i = 0; i < 4; i++) { px(g, '#938875', x + i * 5, 9, 3, 5); px(g, '#b3a891', x + i * 5, 9, 3, 1); } for (let y = 20; y < 44; y += 6) px(g, '#7a705e', x, y, 18, 1); px(g, '#7a705e', x + 8, 16, 1, 28); px(g, '#2b2218', x + 7, 24, 3, 4); }
  tower(5); tower(45); px(g, '#938875', 23, 20, 22, 8); px(g, '#b3a891', 23, 20, 22, 1); px(g, '#2b2218', 26, 28, 16, 16); ell(g, '#2b2218', 34, 28, 8, 4);
  roof(g, 34, 3, 8, 8, 14, '#b8402e', '#6b2a1c'); px(g, '#d9b04a', 33, 1, 2, 2);
  return outline(c, OUT);
}
function boatSpr() {
  const c = mkc(34, 26), g = c.getContext('2d');
  px(g, '#8a5a2b', 4, 16, 26, 4); px(g, '#6e4620', 6, 20, 22, 2); px(g, '#a8763c', 4, 16, 26, 1); px(g, '#8a5a2b', 2, 14, 3, 3); px(g, '#8a5a2b', 29, 14, 3, 3);
  px(g, '#5c3b1a', 17, 3, 1, 14); for (let y = 0; y < 11; y++) { const w = 2 + (y >> 1); px(g, '#fbf3df', 18, 4 + y, w + 3, 1); px(g, '#d8caa6', 18 + w + 2, 4 + y, 1, 1); }
  return outline(c, OUT);
}
function ruinSpr() {
  const c = mkc(58, 50), g = c.getContext('2d');
  px(g, '#8f8672', 2, 40, 54, 4); px(g, '#aaa08b', 2, 40, 54, 1); px(g, '#8f8672', 8, 44, 42, 3); px(g, '#aaa08b', 8, 44, 42, 1);
  function pil(x) { px(g, '#a39a85', x, 12, 10, 28); px(g, '#c3baa4', x, 12, 3, 28); px(g, '#857b68', x + 8, 12, 2, 28); px(g, '#8a806c', x - 1, 10, 12, 3); px(g, '#6a8f4e', x + 1, 34, 3, 3); px(g, '#6a8f4e', x + 6, 22, 2, 2); }
  pil(6); pil(42);
  px(g, '#a39a85', 4, 3, 50, 9); px(g, '#c3baa4', 4, 3, 50, 2); px(g, '#857b68', 4, 11, 50, 1); px(g, '#6a8f4e', 12, 3, 5, 2); px(g, '#6a8f4e', 38, 3, 3, 2);
  px(g, '#d9b04a', 27, 5, 4, 5); px(g, '#fff0b8', 28, 6, 2, 3);
  px(g, '#1c1a2b', 18, 14, 22, 26); ell(g, '#1c1a2b', 29, 16, 11, 5); px(g, '#3b5fa8', 22, 24, 14, 16); px(g, '#7fb4ff', 25, 28, 8, 12); px(g, '#d6ecff', 28, 32, 2, 8);
  return outline(c, OUT);
}
function gatherSpr(k) {
  const c = mkc(16, 16), g = c.getContext('2d');
  if (k === 'herb') { px(g, '#2f7a34', 7, 7, 2, 7); ell(g, '#4caf50', 5, 6, 3, 3); ell(g, '#66c36a', 11, 6, 3, 3); ell(g, '#3f9a45', 8, 4, 2.5, 3); px(g, '#e84a6a', 8, 3, 1, 1); }
  else if (k === 'stone') { ell(g, '#8d8a84', 6, 10, 4.5, 3.5); ell(g, '#a9a69f', 6, 9, 3.5, 2.5); ell(g, '#77746e', 11, 11, 3, 2.5); px(g, '#d2cfc8', 5, 8, 2, 1); }
  else if (k === 'wood') { px(g, '#8a5a2b', 2, 9, 12, 3); px(g, '#a8763c', 3, 6, 12, 3); px(g, '#c99a5a', 2, 9, 2, 3); px(g, '#c99a5a', 3, 6, 2, 3); px(g, '#6e4620', 5, 12, 8, 1); }
  else { ell(g, '#f2b8c6', 8, 9, 5.5, 4.5); for (let i = 0; i < 4; i++) px(g, '#e58aa3', 4 + i * 2, 6 + (i & 1), 1, 6 - (i & 1)); px(g, '#fff3f6', 6, 5, 3, 1); }
  return outline(c, '#3a2616');
}
(function () {
  SPR.ruin = ruinSpr(); SPR.gather = { herb: gatherSpr('herb'), stone: gatherSpr('stone'), wood: gatherSpr('wood'), shell: gatherSpr('shell') };
  SPR.tree = [tree(0), tree(1)]; SPR.mtn = [mtn(0), mtn(1)]; SPR.baekdu = baekdu(); SPR.hut = hut(); SPR.gate = gatehouse(); SPR.boat = boatSpr();
  SPR.hanok = { kr: hanok('kr'), cn: hanok('cn'), jp: hanok('jp') }; SPR.hanokS = { kr: hanokS('kr'), cn: hanokS('cn'), jp: hanokS('jp') }; SPR.hall = { kr: hall('kr'), cn: hall('cn'), jp: hall('jp') };
})();

/* --- 캐릭터(한복 도트, 4방향·걷기 2칸) --- */
const CHARC = {};
const HAT = {
  mu: function (g, d) { px(g, '#b7352a', 4, 2, 8, 3); px(g, '#d6a02e', 4, 4, 8, 1); px(g, '#8f2a20', 7, 0, 2, 2); px(g, '#d6a02e', 7, 0, 2, 1); },
  ji: function (g, d) { px(g, '#262626', 1, 4, 14, 1); px(g, '#3a3a3a', 3, 3, 10, 1); px(g, '#262626', 5, 0, 6, 4); px(g, '#555', 5, 0, 6, 1); },
  jeong: function (g, d) { px(g, '#262626', 4, 0, 8, 5); px(g, '#555', 4, 0, 8, 1); if (d !== 1) { px(g, '#262626', 1, 2, 3, 1); px(g, '#262626', 12, 2, 3, 1); } },
  none: function (g, d) { },
  mae: function (g, d) { px(g, '#e0c070', 1, 4, 14, 1); px(g, '#c9a24e', 2, 5, 12, 1); px(g, '#e8d08a', 4, 1, 8, 3); px(g, '#c9a24e', 4, 3, 8, 1); }
};
function charSpr(color, job, dir, fr) {   // dir 0 아래 1 위 2 왼 3 오른
  const key = color + job + dir + fr; if (CHARC[key]) return CHARC[key];
  const flip = dir === 3, d = dir === 3 ? 2 : dir; const c = mkc(16, 24), g = c.getContext('2d');
  const skin = '#f2c9a0', hair = '#2b1c10', pants = '#efe6d2', dark = shade(color, -0.3), lite = shade(color, 0.3);
  const lift = fr === 1 ? 1 : 0, lift2 = fr === 2 ? 1 : 0;
  // 다리
  if (d === 2) { px(g, pants, 6 + lift, 17, 3, 4 - lift); px(g, '#33261a', 6 + lift, 20 - lift, 3, 1); px(g, pants, 8 - lift2, 17, 3, 4 - lift2); px(g, '#33261a', 8 - lift2, 20 - lift2, 3, 1); }
  else { px(g, pants, 5, 17, 3, 4 - lift); px(g, '#33261a', 5, 20 - lift, 3, 1); px(g, pants, 8, 17, 3, 4 - lift2); px(g, '#33261a', 8, 20 - lift2, 3, 1); }
  // 저고리
  const bw = d === 2 ? 6 : 8, bx = d === 2 ? 5 : 4; px(g, color, bx, 11, bw, 7); px(g, dark, bx, 17, bw, 1); px(g, lite, bx + 1, 11, 2, 1);
  if (d === 0) { px(g, '#f4eadb', 7, 11, 2, 3); px(g, '#c0392b', 7, 14, 2, 1); } if (d === 1) px(g, dark, 6, 12, 4, 4);
  px(g, color, bx - 1, 12, 1, 4); px(g, color, bx + bw, 12, 1, 4); px(g, skin, bx - 1, 16, 1, 1); px(g, skin, bx + bw, 16, 1, 1);
  if (d === 2) { px(g, dark, 7, 13, 3, 3); }
  // 머리
  const hx = d === 2 ? 4 : 3; px(g, skin, hx + 1, 4, 8, 7); px(g, skin, hx, 5, 10, 5);
  if (d === 0) { px(g, hair, hx, 3, 10, 2); px(g, hair, hx, 5, 1, 2); px(g, hair, hx + 9, 5, 1, 2); px(g, '#2b1c10', 6, 8, 1, 2); px(g, '#2b1c10', 9, 8, 1, 2); px(g, '#f09a8a', 5, 10, 1, 1); px(g, '#f09a8a', 10, 10, 1, 1); }
  else if (d === 1) { px(g, hair, hx, 3, 10, 8); px(g, hair, hx + 1, 11, 8, 1); }
  else { px(g, hair, hx, 3, 10, 3); px(g, hair, hx + 4, 5, 6, 6); px(g, '#2b1c10', 5, 8, 1, 2); px(g, '#f09a8a', 5, 10, 1, 1); }
  HAT[job](g, d);
  const out = outline(c, '#2d1d12');
  if (flip) { const f = mkc(16, 24), fg = f.getContext('2d'); fg.translate(16, 0); fg.scale(-1, 1); fg.drawImage(out, 0, 0); CHARC[key] = f; return f; }
  CHARC[key] = out; return out;
}
