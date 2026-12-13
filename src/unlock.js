/* ============================================================
   시대의 문 — 시대별 해금 항목 (개인 진행)
   - 필수(req) 항목을 모두 경험하면 다음 시대의 문이 열려요. 한 번 열린 시대는 언제든 다시 갈 수 있어요.
   - k: 'relic' = 유적·유물 탐구(RELICS[시대][i]를 발굴) / 'event' = 역사 사건(위기 사건·침입 방어)
   - src: 'T' = 한국 교과서에 실린 것을 확인한 항목 / 'S' = 보충(교과서 수록 확인 필요 → 목록 확정 때 고쳐요)
   - 교과서 쪽수는 쓰지 않아요(교과서마다 달라서). 항목은 "그 시대 교과서에 공통으로 나오는지"로만 판단해요.
   ============================================================ */
const UNLOCK = {
  1: [
    { id: 'r3', k: 'relic', i: 3, req: true, src: 'T' },   /* 고인돌 */
    { id: 'r0', k: 'relic', i: 0, req: true, src: 'T' },   /* 비파형 동검 */
    { id: 'r1', k: 'relic', i: 1, req: true, src: 'T' },   /* 반달 돌칼 */
    { id: 'r2', k: 'relic', i: 2, req: true, src: 'T' },   /* 민무늬 토기 */
    { id: 'crisis', k: 'event', req: true, src: 'S' },     /* 왕검성 방어 */
    { id: 'inv', k: 'event', req: false, src: 'S' },       /* 한나라의 고조선 침입 */
    { id: 'r4', k: 'relic', i: 4, req: false, src: 'S' },
    { id: 'r5', k: 'relic', i: 5, req: false, src: 'S' }
  ],
  2: [
    { id: 'r2', k: 'relic', i: 2, req: true, src: 'T' },   /* 광개토 대왕릉비 */
    { id: 'r4', k: 'relic', i: 4, req: true, src: 'T' },   /* 칠지도 */
    { id: 'crisis', k: 'event', req: true, src: 'S' },     /* 안시성 방어전 */
    { id: 'inv', k: 'event', req: false, src: 'S' },       /* 당 태종의 고구려 침입 */
    { id: 'r0', k: 'relic', i: 0, req: false, src: 'S' },
    { id: 'r1', k: 'relic', i: 1, req: false, src: 'S' },
    { id: 'r3', k: 'relic', i: 3, req: false, src: 'S' },
    { id: 'r5', k: 'relic', i: 5, req: false, src: 'S' }
  ],
  3: [
    { id: 'r0', k: 'relic', i: 0, req: true, src: 'T' },   /* 고려청자 */
    { id: 'r1', k: 'relic', i: 1, req: true, src: 'T' },   /* 직지심체요절 */
    { id: 'r2', k: 'relic', i: 2, req: true, src: 'T' },   /* 팔만대장경판 */
    { id: 'crisis', k: 'event', req: true, src: 'S' },     /* 팔만대장경 조판 */
    { id: 'inv', k: 'event', req: false, src: 'S' },       /* 몽골의 고려 침입 */
    { id: 'r3', k: 'relic', i: 3, req: false, src: 'S' },
    { id: 'r4', k: 'relic', i: 4, req: false, src: 'S' },
    { id: 'r5', k: 'relic', i: 5, req: false, src: 'S' }
  ],
  4: [
    { id: 'r0', k: 'relic', i: 0, req: true, src: 'T' },   /* 훈민정음 */
    { id: 'r1', k: 'relic', i: 1, req: true, src: 'T' },   /* 측우기 */
    { id: 'r4', k: 'relic', i: 4, req: true, src: 'T' },   /* 백자 달항아리 */
    { id: 'inv', k: 'event', req: true, src: 'T' },        /* 임진왜란 침입 방어 */
    { id: 'crisis', k: 'event', req: true, src: 'T' },     /* 한산도 대첩 */
    { id: 'r2', k: 'relic', i: 2, req: false, src: 'S' },
    { id: 'r3', k: 'relic', i: 3, req: false, src: 'S' },
    { id: 'r5', k: 'relic', i: 5, req: false, src: 'S' }
  ]
};

function unItems(era) { return UNLOCK[era] || []; }
function unHas(p, era, id) { return !!(p.unlock && p.unlock[era + ':' + id]); }
function unName(era, it) {
  if (it.k === 'relic') return RELICS[era][it.i].n;
  return it.id === 'crisis' ? ERAS[era - 1].crisis.short : BINV[era].title;
}
function unIcon(era, it) { return it.k === 'relic' ? RELICS[era][it.i].ic : (it.id === 'crisis' ? '⚠️' : '🛡️'); }
/* 시대별 진행: done/total = 필수, bDone/bTotal = 보너스 */
function unProg(p, era) {
  const r = { done: 0, total: 0, bDone: 0, bTotal: 0 };
  unItems(era).forEach(function (it) { const ok = unHas(p, era, it.id); if (it.req) { r.total++; if (ok) r.done++; } else { r.bTotal++; if (ok) r.bDone++; } });
  r.all = r.total > 0 && r.done >= r.total; return r;
}
/* 항목 경험 기록. 필수를 다 채우면 다음 시대의 문(eraOpen)이 열려요. 새로 기록되면 true */
function unMark(p, era, id) {
  if (!p || !p.unlock || p.unlock[era + ':' + id] || !unItems(era).some(function (it) { return it.id === id; })) return false;
  p.unlock[era + ':' + id] = 1;
  const pr = unProg(p, era); let door = false;
  if (pr.all && p.eraOpen < era + 1) { p.eraOpen = era + 1; door = true; GSM.logAdd(p.fam + '가문: ' + ERAS[era - 1].short + ' 시대의 문이 열렸어요!'); }
  GSM.saveNow(); Net.send('unlock', { slot: p.id, era: era, id: id }, true);
  if (p.id === humanSlot()) { if (door) UI.emit('door'); else UI.emit('unlock', { era: era, id: id }); }
  UI.emit('hud'); return true;
}
/* 옛 세이브: 이미 해낸 일을 항목에 채워 넣어요(유물 발견·위기 사건 칭호) */
function unBackfill(p) {
  for (let e = 1; e <= 4; e++) {
    unItems(e).forEach(function (it) {
      if (it.k === 'relic' && p.relics.indexOf(e + ':' + it.i) >= 0) p.unlock[e + ':' + it.id] = 1;
      if (it.id === 'crisis' && p.titles.some(function (t) { return t.era === e && t.name === ERAS[e - 1].crisis.tname; })) p.unlock[e + ':crisis'] = 1;
    });
  }
}
