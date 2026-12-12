/* drops.js — 바닥에 떨어진 재료(나무토막·돌조각)를 줍는 시스템 (디아블로식)
   나무를 베거나 돌을 캐면 조각이 튀어 나오고, 가까이 가면 자석처럼 끌려와 자동으로 주워져요.
   드롭은 저장하지 않아요(240초 뒤 사라짐). 얻은 재료는 woodAdd/bldGive 로 저장되는 p.gather 에 들어가요. */
const DR = { list: [], era: 0, saveT: 0, tip: 0 };
const DR_LIFE = 240, DR_MAGNET = 120, DR_GRAB = 22, DR_MAX = 70;
function dropSpawn(x, y, kind, n, p) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, sp = 55 + Math.random() * 75;
    DR.list.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, z: 12 + Math.random() * 8, vz: 95 + Math.random() * 70, kind: kind, owner: p.id, t: 0, ph: Math.random() * 6.28 });
  }
  while (DR.list.length > DR_MAX) dropTake(DR.list.shift());   /* 너무 많으면 오래된 것부터 바로 줍기 처리 */
}
function dropTake(d) {
  const p = S.players[d.owner]; if (!p) return;
  if (d.kind === 'wood') bldGive(p, 1, 0); else bldGive(p, 0, 1);
  if (p === human()) { fxNum(p.x + (Math.random() - 0.5) * 20, p.y - 46 - Math.random() * 10, (d.kind === 'wood' ? '🪵' : '🪨') + '+1', d.kind === 'wood' ? '#ffe9a0' : '#e6e6e6'); }
  if (S.t - DR.saveT > 5) { DR.saveT = S.t; GSM.saveNow(); }
}
function dropUpdate(dt) {
  if (DR.era !== S.era) { DR.era = S.era; DR.list.length = 0; }
  if (!DR.list.length || S.view === 'teacher') return;
  DR.list = DR.list.filter(function (d) {
    d.t += dt; if (d.t > DR_LIFE) return false;
    const p = S.players[d.owner];
    if (d.z > 0 || d.vz > 0) {   /* 튀어 오르는 중 */
      const nx = d.x + d.vx * dt, ny = d.y + d.vy * dt; if (isLand(nx, d.y) && walkable(nx, d.y)) d.x = nx; else d.vx = 0; if (isLand(d.x, ny) && walkable(d.x, ny)) d.y = ny; else d.vy = 0;
      d.z += d.vz * dt; d.vz -= 460 * dt; if (d.z <= 0) { d.z = 0; if (d.vz < -45) d.vz = -d.vz * 0.34; else d.vz = 0; d.vx *= 0.45; d.vy *= 0.45; }
    }
    if (p && !p.boat && d.t > 0.4) {
      const dx = p.x - d.x, dy = (p.y - 6) - d.y, dd = Math.hypot(dx, dy);
      if (dd < DR_GRAB) { dropTake(d); return false; }
      if (dd < DR_MAGNET) { const sp = (150 + (DR_MAGNET - dd) * 5) * dt; d.x += dx / dd * sp; d.y += dy / dd * sp; d.z = Math.max(0, d.z - 80 * dt); d.vz = 0; }
    }
    return true;
  });
}
function dropItems(items, x0, y0, x1, y1) {
  for (let i = 0; i < DR.list.length; i++) {
    const d = DR.list[i]; if (d.x < x0 - 20 || d.x > x1 + 20 || d.y < y0 - 40 || d.y > y1 + 40) continue;
    items.push({ k: 'x', y: d.y, draw: function () { dropDraw(d); } });
  }
}
function dropDraw(d) {
  const x = Math.round(d.x), y = Math.round(d.y), z = Math.round(d.z), blink = d.t > DR_LIFE - 20 && ((d.t * 6) | 0) % 2;
  if (blink) return; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(x - 5, y - 1, 10, 3);
  if (d.kind === 'wood') {
    ctx.fillStyle = '#6e4620'; ctx.fillRect(x - 6, y - 6 - z, 12, 6); ctx.fillStyle = '#a8763c'; ctx.fillRect(x - 6, y - 6 - z, 12, 3); ctx.fillStyle = '#e0b878'; ctx.fillRect(x - 6, y - 6 - z, 3, 6); ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x - 4, y - 4 - z, 2, 2);
  } else {
    ctx.fillStyle = '#6f737b'; ctx.fillRect(x - 5, y - 6 - z, 10, 6); ctx.fillStyle = '#a9aeb7'; ctx.fillRect(x - 5, y - 6 - z, 10, 3); ctx.fillStyle = '#e4e7ec'; ctx.fillRect(x - 3, y - 6 - z, 3, 2);
  }
  if (z === 0) { const tw = (Math.sin(S.t * 5 + d.ph) + 1) / 2; if (tw > 0.7) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(x + 4, y - 11, 1, 3); ctx.fillRect(x + 3, y - 10, 3, 1); } }
}
window.__DROPS = { DR: DR, spawn: dropSpawn, update: dropUpdate };
