/* evwarn.js — 역사 이벤트(침입·시대 위기 사건)를 미리 알려요: 화면 가장자리 화살표 + 지도·작은 지도 표시
   목표는 evwTargets() 한 곳에서만 만들어요(새 이벤트가 생기면 여기에 한 줄 추가). */
function evwTargets() {
  const out = [], b = S.view === 'teacher' ? null : bld(human()), ev = BLD.ev, I = BINV[S.era] || BINV[2];
  if (b && ev.sp && (ev.st !== 'idle' || ev.sp)) {
    const pre = ev.st === 'idle', sec = pre ? Math.ceil(ev.cd + BWARN) : ev.st === 'warn' ? Math.ceil(ev.t) : 0;
    out.push({ k: 'inv', x: ev.sp.x, y: ev.sp.y, fx: ev.sp.bx, fy: ev.sp.by, col: '#d62828', ic: '⚔️', name: I.who, sub: pre ? '침입 예정 · ' + sec + '초 뒤' : ev.st === 'warn' ? '도착까지 ' + sec + '초' : '싸우는 중', war: ev.st === 'war' || ev.st === 'prep' });
  }
  const c = ERAS[S.era - 1].crisis, E = S.event, n = NODEMAP[c.node];
  if (n && !E.done) { if (E.active) out.push({ k: 'cri', x: n.x, y: n.y, col: '#e08a00', ic: '⚠️', name: c.short, sub: '친구와 모여요 (' + (E.present || 0) + '명)' }); else if (S.t - E.t0 > 100 && S.t - E.t0 <= 150) out.push({ k: 'cri', x: n.x, y: n.y, col: '#e0b000', ic: '🔔', name: c.short, sub: '곧 발생해요' }); }
  return out;
}
function evwScreen() {
  if (S.view === 'teacher' || M.open || HM.open) return; const T = evwTargets(); if (!T.length) return; const p = human(), pul = 0.5 + 0.5 * Math.sin(S.t * 6);
  const L = 48, R = vw - 48, Tp = 104, B = vh - 130;
  T.forEach(function (t, i) {
    const X = sx(t.x), Y = sy(t.y), on = X > L && X < R && Y > Tp && Y < B;
    ctx.save(); ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const dist = Math.round(Math.hypot(t.x - p.x, t.y - p.y) / TS);
    if (on) {   /* 화면 안: 땅 위 표시 */
      ctx.strokeStyle = t.col; ctx.lineWidth = 3; ctx.globalAlpha = 0.5 + 0.4 * pul; ctx.beginPath(); ctx.arc(X, Y, 22 + pul * 6, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.font = '22px sans-serif'; ctx.fillText(t.ic, X, Y - 2); evwLabel(X, Y - 40, t.name + ' · ' + t.sub, t.col);
    } else {   /* 화면 밖: 가장자리 화살표 */
      const cx = vw / 2, cy = vh / 2, dx = X - cx, dy = Y - cy, k = Math.min((R - cx) / Math.abs(dx || 1e-6), (B - cy) / Math.abs(dy || 1e-6), dx < 0 ? (cx - L) / Math.abs(dx) : 1e9, dy < 0 ? (cy - Tp) / Math.abs(dy) : 1e9);
      let ax = cx + dx * k, ay = cy + dy * k; if (ax < 232 && ay < 270) ay = 270; if (ax > vw - 220 && ay < 350) ay = 350;   /* 왼쪽 위 카드·오른쪽 지도 피하기 */
      const ang = Math.atan2(dy, dx); ctx.translate(ax, ay);
      ctx.save(); ctx.rotate(ang); ctx.fillStyle = t.col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(22 + pul * 4, 0); ctx.lineTo(-10, -16); ctx.lineTo(-3, 0); ctx.lineTo(-10, 16); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
      ctx.font = '18px sans-serif'; ctx.fillText(t.ic, -Math.cos(ang) * 30, -Math.sin(ang) * 30);
      evwLabel(-Math.cos(ang) * 30, -Math.sin(ang) * 30 + (Math.sin(ang) > 0 ? -26 : 26), t.name + ' · ' + dist + '칸', t.col);
    }
    ctx.restore();
  });
}
function evwLabel(x, y, text, col) {
  ctx.font = 'bold 13px "Malgun Gothic",sans-serif'; const w = ctx.measureText(text).width + 16; ctx.fillStyle = col; ctx.globalAlpha = 0.92; roundRect(ctx, x - w / 2, y - 11, w, 22, 10); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.fillText(text, x, y);
}
/* 지도(큰 지도·작은 지도) 위 표시: 오는 곳 → 본영 점선과 이름. mode 1=작은 지도 */
function evwMarks(g, m, mode, w, hh) {
  if (S.view === 'teacher') return; const T = evwTargets(), pul = 0.5 + 0.5 * Math.sin(S.t * 6);
  T.forEach(function (t) {
    const q = m(t.x, t.y); g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (t.fx != null) { const f = m(t.fx, t.fy); g.strokeStyle = t.col; g.lineWidth = mode ? 1.5 : 3; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(f[0], f[1]); g.stroke(); g.setLineDash([]);
      const a = Math.atan2(f[1] - q[1], f[0] - q[0]), mx = (q[0] + f[0]) / 2, my = (q[1] + f[1]) / 2, s = mode ? 4 : 8; g.fillStyle = t.col; g.save(); g.translate(mx, my); g.rotate(a); g.beginPath(); g.moveTo(s, 0); g.lineTo(-s, -s * 0.8); g.lineTo(-s, s * 0.8); g.closePath(); g.fill(); g.restore(); }
    g.fillStyle = t.col; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(q[0], q[1], (mode ? 5 : 9) + pul * 2, 0, 7); g.fill(); g.stroke();
    if (!mode) { g.font = '13px sans-serif'; g.fillStyle = '#fff'; g.fillText(t.ic, q[0], q[1] + 1); g.font = 'bold 13px "Malgun Gothic",sans-serif'; g.lineWidth = 4; g.strokeStyle = '#fff'; g.strokeText(t.name + ' · ' + t.sub, q[0], q[1] - 20); g.fillStyle = t.col; g.fillText(t.name + ' · ' + t.sub, q[0], q[1] - 20); }
    g.restore();
  });
}
