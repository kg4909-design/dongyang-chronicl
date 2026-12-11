/* ===================== 3D 세계: 높낮이·땅·물·나무·마을 =====================
   2D 지도(terr/WOBJ/NODES)를 그대로 3D로 옮겨요. 1타일 = 3D 1칸. 땅은 32칸 조각(청크)으로 나눠 가까운 곳만 자세히 그려요.
   태블릿에서 가볍게: 조각 2단계 자세함 + 가장자리 치마(틈 방지) + 먼 곳은 안개 + 나무·집·풀은 한꺼번에 그리기(인스턴싱). */
const CS = 32, NCX = Math.ceil(GW / CS), NCZ = Math.ceil(GH / CS), VW = GW + 1, VH = GH + 1;
const HV = new Float32Array(VW * VH), TREEN = new Uint8Array(GW * GH);
/* 길 주변과 마을 둘레는 돌·덤불을 치워 걸림 없이 다니게 한다(BotW처럼 길 자체는 막힘이 없게) */
const ROADZ = new Uint8Array(GW * GH);
(function () {
  for (let ty = 0; ty < GH; ty++) for (let tx = 0; tx < GW; tx++) { const c = terr[ty * GW + tx]; if (c !== T.ROAD && c !== T.BRIDGE) continue; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = tx + dx, y = ty + dy; if (x >= 0 && y >= 0 && x < GW && y < GH) ROADZ[y * GW + x] = 1; } }
  NODES.forEach(function (n) { if (n.t !== 'town') return; const c = tileOf(n); for (let dy = -7; dy <= 8; dy++) for (let dx = -9; dx <= 9; dx++) { const x = c.cx + dx, y = c.cy + dy; if (x >= 0 && y >= 0 && x < GW && y < GH) ROADZ[y * GW + x] = 1; } });
})();
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function roadClear(x, z) { const tx = Math.floor(x), tz = Math.floor(z); return tx >= 0 && tz >= 0 && tx < GW && tz < GH && ROADZ[tz * GW + tx] === 1; }
function tileT(tx, tz) { return tx < 0 || tz < 0 || tx >= GW || tz >= GH ? T.DEEP : terr[tz * GW + tx]; }
function isWater(t) { return t === T.DEEP || t === T.SHAL || t === T.RIVY || t === T.RIVB; }
function tgtH(t) { return t === T.DEEP ? -1.6 : t === T.SHAL ? -0.55 : t === T.RIVY || t === T.RIVB ? -0.4 : 0; }
const TREES = [], BUILD = [], PEAKS = [], BRG = new Map();   // BRG: 쓰러진 통나무 다리(칸 번호 → 높이)
(function buildHeights(onP) {
  WOBJ.forEach(function (o) { if (o.k === 'tree') { TREES.push(o); const tx = Math.floor(o.x / TS), tz = Math.floor((o.y - 1) / TS); if (tx >= 0 && tz >= 0 && tx < GW && tz < GH && TREEN[tz * GW + tx] < 9) TREEN[tz * GW + tx]++; } else if (o.k === 'mtn') PEAKS.push({ x: o.x / TS - 0.2, z: o.y / TS - 0.7, h: 6.5, r: 2.5 }); else if (o.k === 'baekdu') PEAKS.push({ x: o.x / TS, z: o.y / TS + 0.5, h: 15, r: 6.5 }); else if (o.k === 'house' || o.k === 'main' || o.k === 'gate') BUILD.push(o); });
  const flat = new Float32Array(VW * VH).fill(1);   // 마을 둘레는 평평하게
  NODES.forEach(function (n) { const cx = n.x / TS, cz = n.y / TS, R = 26; for (let j = Math.max(0, Math.floor(cz - R)); j <= Math.min(VH - 1, Math.ceil(cz + R)); j++) for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(VW - 1, Math.ceil(cx + R)); i++) { const d = Math.hypot(i - cx, j - cz), f = d < 9 ? 0 : d > R ? 1 : (d - 9) / (R - 9), s = f * f * (3 - 2 * f); if (s < flat[j * VW + i]) flat[j * VW + i] = s; } });
  for (let j = 0; j < VH; j++) for (let i = 0; i < VW; i++) {
    let s = 0, land = 0; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const t = tileT(i - 1 + b, j - 1 + a); s += tgtH(t); if (!isWater(t)) land++; }
    let h = s / 4; if (land > 0) { const nz = vnoise(i * 0.045, j * 0.045, 11) * 2.2 + vnoise(i * 0.14, j * 0.14, 12) * 0.7 + vnoise(i * 0.4, j * 0.4, 13) * 0.18; let nr = nz - 1.2; if (nr < 0.12) nr = 0.12 + (nr - 0.12) * 0.07;   /* 땅이 물 높이 밑으로 푹 꺼져 물웅덩이가 생기지 않게 */ h += nr * (land / 4) * flat[j * VW + i]; }
    HV[j * VW + i] = h;
  }
  const HV0 = HV.slice();   /* 산이 솟기 전 높이: 길 둘레를 이 높이로 되돌려 길이 산 위로 올라가지 않게 */
  PEAKS.forEach(function (p) { const R = p.r * 3.2; for (let j = Math.max(0, Math.floor(p.z - R)); j <= Math.min(VH - 1, Math.ceil(p.z + R)); j++) for (let i = Math.max(0, Math.floor(p.x - R)); i <= Math.min(VW - 1, Math.ceil(p.x + R)); i++) { const d = Math.hypot(i - p.x, j - p.z) / p.r; if (d > 3.2) continue; const w = Math.exp(-d * d) + 0.18 * Math.exp(-d * d / 6); if (!isWater(tileT(i, j))) { const ang = Math.atan2(j - p.z, i - p.x), rid = 1 - Math.abs(Math.sin(ang * 4.5 + vnoise(i * 0.2, j * 0.2, 24) * 4)), crag = vnoise(i * 0.9, j * 0.9, 22) - 0.5, ridge = (0.8 + 0.42 * rid * Math.min(1, d * 1.6)) * (0.85 + 0.3 * vnoise(i * 0.5, j * 0.5, 21)); HV[j * VW + i] += p.h * w * ridge + crag * 1.1 * Math.min(1, w * 3) * Math.min(1, p.h / 5); } } });
  for (let ty = 0; ty < GH; ty++) for (let tx = 0; tx < GW; tx++) { if (terr[ty * GW + tx] !== T.WALL) continue; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const k = (ty + a) * VW + tx + b, mh = 1.5 + vnoise((tx + b) * 0.7, (ty + a) * 0.7, 31) * 0.8; if (HV[k] < mh) HV[k] = mh; } }   // 막힌 산 타일은 눈에 보이게 최소 높이를 보장
  /* 길 둘레는 산·절벽을 깎아 낮고 완만한 길로(BotW처럼 길은 걷기 편하게, 산은 길 옆에서만) */
  { const RW = new Float32Array(VW * VH);
    for (let ty = 0; ty < GH; ty++) for (let tx = 0; tx < GW; tx++) { const c = terr[ty * GW + tx]; if (c !== T.ROAD && c !== T.BRIDGE) continue;
      for (let dy = -3; dy <= 4; dy++) for (let dx = -3; dx <= 4; dx++) { const vi = tx + dx, vj = ty + dy; if (vi < 0 || vj < 0 || vi >= VW || vj >= VH) continue; const ddx = dx < 0 ? -dx : dx > 1 ? dx - 1 : 0, ddy = dy < 0 ? -dy : dy > 1 ? dy - 1 : 0, d = Math.max(ddx, ddy), w = d <= 0 ? 1 : Math.max(0, 1 - d / 3.2); if (w > RW[vj * VW + vi]) RW[vj * VW + vi] = w; } }
    for (let k = 0; k < RW.length; k++) { const w = RW[k]; if (w <= 0) continue; const s = w * w * (3 - 2 * w); if (HV[k] > HV0[k]) HV[k] += (HV0[k] - HV[k]) * s; } }
  // 물에 잠겨 보이는 땅(나무·막힘)은 치운다: 안 보이는 벽 방지
  const wet = new Set(); for (let ty = 0; ty < GH; ty++) for (let tx = 0; tx < GW; tx++) { const id = ty * GW + tx; if (!blk[id] || terr[id] === T.WALL || terr[id] < T.GRASS) continue; if (hgt(tx + 0.5, ty + 0.5) < -0.1) { blk[id] = 0; wet.add(id); } }
  for (let q = TREES.length - 1; q >= 0; q--) { const o = TREES[q], tx = Math.floor(o.x / TS), tz = Math.floor((o.y - 1) / TS); if (wet.has(tz * GW + tx)) { TREES.splice(q, 1); if (TREEN[tz * GW + tx] > 0) TREEN[tz * GW + tx]--; } }
})();
function hgt(x, z) {   // 3D 좌표의 땅 높이(쌍선형)
  x = Math.max(0, Math.min(GW - 0.001, x)); z = Math.max(0, Math.min(GH - 0.001, z)); const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, a = HV[j * VW + i], b = HV[j * VW + i + 1], c = HV[(j + 1) * VW + i], d = HV[(j + 1) * VW + i + 1];
  const r = (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz;
  if (BRG.size) { const bh = BRG.get(j * GW + i); if (bh !== undefined && bh > r) return bh; }
  return r;
}
function hv(i, j) { i = i < 0 ? 0 : i > GW ? GW : i; j = j < 0 ? 0 : j > GH ? GH : j; return HV[j * VW + i]; }
/* ---------- 땅 색 ---------- */
const TCOL = {}; TCOL[T.GRASS] = [0.42, 0.68, 0.29]; TCOL[T.SAND] = [0.89, 0.82, 0.58]; TCOL[T.ROAD] = [0.66, 0.46, 0.25]; TCOL[T.WALL] = [0.55, 0.56, 0.58]; TCOL[T.BRIDGE] = [0.6, 0.45, 0.28]; TCOL[T.SHAL] = [0.78, 0.82, 0.62]; TCOL[T.DEEP] = [0.3, 0.45, 0.5]; TCOL[T.RIVY] = [0.62, 0.7, 0.5]; TCOL[T.RIVB] = [0.55, 0.62, 0.45];
function vcol(i, j, h, out) {
  let r = 0, g = 0, b = 0, tr = 0, rf = 0;
  for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) { const tx = i - 1 + c, tz = j - 1 + a, t = tileT(tx, tz), k = TCOL[t] || TCOL[T.GRASS]; r += k[0]; g += k[1]; b += k[2]; if (t === T.ROAD) rf++; if (tx >= 0 && tz >= 0 && tx < GW && tz < GH) tr += TREEN[tz * GW + tx]; }
  r /= 4; g /= 4; b /= 4; if (rf > 0) { const w = Math.min(1, rf / 4 * 1.7), k = TCOL[T.ROAD]; r += (k[0] - r) * w; g += (k[1] - g) * w; b += (k[2] - b) * w; }
  const n = vnoise(i * 0.31, j * 0.31, 5) * 0.16 - 0.08; r += n * 0.7; g += n; b += n * 0.5;
  const dk = Math.min(1, tr / 14) * 0.3; r *= 1 - dk * 1.1; g *= 1 - dk * 0.75; b *= 1 - dk * 1.1;   // 숲은 짙게
  if (h > 2.8) { const w = Math.min(1, (h - 2.8) / 1.6); r += (0.5 - r) * w; g += (0.48 - g) * w; b += (0.46 - b) * w; }
  if (h > 6.2) { const w = Math.min(1, (h - 6.2) / 1.4); r += (0.96 - r) * w; g += (0.97 - g) * w; b += (0.98 - b) * w; }
  out[0] = r; out[1] = g; out[2] = b;
}
/* ---------- 땅 조각 ---------- */
const CHUNKS = new Map(), cc = [0, 0, 0];
function buildChunk(cx, cz, lod) {
  const step = lod === 0 ? 1 : 2, n = CS / step, nv = (n + 1) * (n + 1), x0 = cx * CS, z0 = cz * CS, tot = nv + 4 * (n + 1);
  const P = new Float32Array(tot * 3), C = new Float32Array(tot * 3), N = new Float32Array(tot * 3), idx = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const gi = x0 + i * step, gj = z0 + j * step, h = hv(gi, gj), k = (j * (n + 1) + i) * 3; P[k] = gi; P[k + 1] = h; P[k + 2] = gj;
    const nx = hv(gi - 1, gj) - hv(gi + 1, gj), nz = hv(gi, gj - 1) - hv(gi, gj + 1), l = Math.hypot(nx, 2, nz); N[k] = nx / l; N[k + 1] = 2 / l; N[k + 2] = nz / l;
    vcol(gi, gj, h, cc); C[k] = cc[0]; C[k + 1] = cc[1]; C[k + 2] = cc[2];
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const top = [], bot = [], lef = [], rig = []; for (let q = 0; q <= n; q++) { top.push(q); bot.push(n * (n + 1) + q); lef.push(q * (n + 1)); rig.push(q * (n + 1) + n); }
  let sv = nv;   // 가장자리 치마: 이웃 조각과 자세함이 달라도 틈이 안 보이게 아래로 늘어뜨려요
  [top, bot, lef, rig].forEach(function (list) {
    for (let q = 0; q < list.length; q++) { const k = list[q] * 3, o = (sv + q) * 3; P[o] = P[k]; P[o + 1] = P[k + 1] - 4; P[o + 2] = P[k + 2]; C[o] = C[k]; C[o + 1] = C[k + 1]; C[o + 2] = C[k + 2]; N[o + 1] = 1; }
    for (let q = 0; q < list.length - 1; q++) { const a = list[q], b = list[q + 1], c = sv + q, d = sv + q + 1; idx.push(a, c, b, b, c, d, a, b, c, b, d, c); }
    sv += list.length;
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(idx);
  g.computeBoundingSphere(); return g;
}
