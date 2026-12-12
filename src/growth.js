/* growth.js — 총 레벨·경험치 (Lv 1~20). 경험치는 xpGive(p, 양, 이유, x, y) 하나로만 올려요.
   수치는 XPV(행동별 경험치)·lvNeed(필요 경험치) 표에서만 바꿔요. 저장: p.lv, p.xp, p.sp(스킬 포인트) */
const LV_MAX = 20;
const XPV = { foe: 7, archer: 8, brute: 16, beast: 9, elite: 30, camp: 30, tree: 3, stone: 2, build: 2, defend: 25, quest: 20, train: 10, fix: 1 };
function lvNeed(lv) { return 24 + 16 * lv; }          /* Lv1→2: 40, Lv2→3: 56 ... */
function lvOf(p) { return p.lv || 1; }
function lvHeart(p) { return Math.floor((lvOf(p) - 1) / 6); }   /* Lv7·13·19에 하트 +1 */
function xpGive(p, n, why, x, y) {
  if (!p || !(n > 0) || S.view === 'teacher') return;
  if (p.lv == null) { p.lv = 1; p.xp = 0; p.sp = 0; }
  if (p.lv >= LV_MAX) return;
  p.xp = (p.xp || 0) + n;
  if (x != null) fxNum(x, y, '✨' + n, '#a8e6ff');
  let up = 0;
  while (p.lv < LV_MAX && p.xp >= lvNeed(p.lv)) { p.xp -= lvNeed(p.lv); p.lv++; up++; lvUp(p); }
  if (p.lv >= LV_MAX) p.xp = 0;
  UI.emit('hud'); if (up) GSM.saveNow();
}
function lvUp(p) {
  if (p.lv % 3 === 0) p.sp = (p.sp || 0) + 1;
  const c = cbOf(p); c.hp = pHpMax(p);
  GSM.logAdd(p.fam + '가문이 Lv ' + p.lv + '이(가) 됐어요!');
  if (p === human()) {
    fxNum(p.x, p.y - 84, '⬆ Lv ' + p.lv + '!', '#ffe14a'); CB.shake = Math.max(CB.shake, 4); CB.fx.push({ k: 'boom', x: p.x, y: p.y - 10, t: 0 });
    UI.toast('⬆️ 레벨 ' + p.lv + '!  체력이 가득 찼어요' + (p.lv % 3 === 0 ? ' · ⭐ 스킬 포인트 +1 (왼쪽 위 레벨을 눌러요)' : '') + (lvHeart(p) > lvHeart({ lv: p.lv - 1 }) ? ' · ❤️ 하트 +1' : ''));
  }
}
function xpBarHtml(p) {
  const lv = lvOf(p), mx = lv >= LV_MAX, pc = mx ? 100 : Math.min(100, Math.round((p.xp || 0) / lvNeed(lv) * 100));
  return '<div class="lvbar" title="경험치 ' + (mx ? '최고 레벨' : (p.xp || 0) + ' / ' + lvNeed(lv)) + '"><span class="xpb"><i style="width:' + pc + '%"></i></span></div>';
}

/* ---------- 스킬 (갈래마다 2택1, 포인트를 쏟으면 최대 3단계) ----------
   수치는 SKV 표에서만 바꿔요. p.skills = {id: 단계}, 포인트 p.sp */
const SK = {
  mu: [{ id: 'riposte', ic: '🌀', n: '구르기 반격', d: '구르기 직후 1.6초 안의 첫 공격이 강해져요', v: '피해 +1씩' }, { id: 'tower', ic: '🗼', n: '망루 지원', d: '내 망루가 더 멀리까지 쏴요', v: '사거리 +40씩' }],
  ji: [{ id: 'quiz', ic: '📚', n: '박학다식', d: '의뢰·단련에 성공하면 목재와 돌을 덤으로 받아요', v: '목재 +2·돌 +1씩' }, { id: 'fixer', ic: '🔨', n: '알뜰 수리', d: '수리 재료가 줄어요', v: '재료 -30%씩' }],
  jeong: [{ id: 'thrift', ic: '📐', n: '절약 건축', d: '짓는 재료가 줄어요', v: '재료 -12%씩' }, { id: 'sturdy', ic: '🧱', n: '튼튼한 터', d: '새로 짓는 건물이 더 단단해요', v: '건물 HP +20%씩' }],
  mae: [{ id: 'haul', ic: '🧺', n: '풍성한 수확', d: '나무·돌을 캘 때마다 더 얻어요', v: '채집 +1씩' }, { id: 'spoils', ic: '💰', n: '전리품 흥정', d: '침입을 막으면 엽전을 더 받아요', v: '엽전 +30%씩' }]
};
const SK_MAX = 3;
function skBranch(id) { for (const k in SK) for (let i = 0; i < SK[k].length; i++) if (SK[k][i].id === id) return k; return null; }
function skLv(p, id) { return ((p.skills || {})[id]) | 0; }
function skPick(p, id) {
  const br = skBranch(id); if (!br) return false; if (!(p.sp > 0)) { UI.toast('스킬 포인트가 없어요. 레벨 3, 6, 9…에 얻어요'); return false; }
  const other = SK[br].filter(function (s) { return s.id !== id; })[0]; if (skLv(p, other.id) > 0) { UI.toast('이 갈래는 「' + other.n + '」을(를) 골랐어요 (2택1)'); return false; }
  if (skLv(p, id) >= SK_MAX) { UI.toast('이미 최고 단계예요'); return false; }
  p.skills = p.skills || {}; p.skills[id] = skLv(p, id) + 1; p.sp--; GSM.saveNow(); UI.emit('hud');
  if (p === human()) { fxNum(p.x, p.y - 70, '⭐ ' + SK[br].filter(function (s) { return s.id === id; })[0].n + ' ' + p.skills[id] + '단계!', '#ffe14a'); }
  return true;
}
function skQuizBonus(p) { const L = skLv(p, 'quiz'); if (L > 0) { bldGive(p, 2 * L, L); UI.toast('📚 박학다식! 목재 +' + 2 * L + ' · 돌 +' + L); } }
function skMul(p, id, per) { return 1 + per * skLv(p, id); }
function openGrowth(tab) {
  const p = human(); if (!p || S.view === 'teacher') return; const lv = lvOf(p), mx = lv >= LV_MAX; tab = tab || window.__gtab || 'skill'; window.__gtab = tab;
  const tabs = '<div class="chips"><button class="btn' + (tab === 'skill' ? ' pri' : '') + '" data-act="gtab" data-t="skill">⭐ 스킬</button><button class="btn' + (tab === 'gear' ? ' pri' : '') + '" data-act="gtab" data-t="gear">🛡️ 장비</button></div>';
  if (tab === 'gear') { showModal(card('🌟 성장', '장비', tabs + gearPanelHtml(p)), false); return; }
  let b = tabs + '<div class="chips"><span class="chip gold">Lv ' + lv + (mx ? ' (최고)' : '') + '</span><span class="chip">경험치 ' + (mx ? '가득' : (p.xp || 0) + ' / ' + lvNeed(lv)) + '</span><span class="chip">⭐ 스킬 포인트 ' + (p.sp || 0) + '</span><span class="chip">❤️ 최대 ' + pHpMax(p) + '</span></div>' + xpBarHtml(p);
  b += '<div class="note">레벨 3·6·9·12·15·18에 ⭐을 1개 얻어요. 갈래마다 두 스킬 중 <b>하나만</b> 고르고, ⭐을 더 쏟으면 최대 3단계까지 강해져요.</div>';
  b += Object.keys(SK).map(function (k) {
    const a = SK[k][0], c = SK[k][1], la = skLv(p, a.id), lc = skLv(p, c.id);
    function one(s, l, lockedBy) {
      const pips = [0, 1, 2].map(function (i) { return i < l ? '●' : '○'; }).join('');
      const can = p.sp > 0 && !lockedBy && l < SK_MAX;
      return '<div class="skc' + (l ? ' on' : '') + (lockedBy ? ' lock' : '') + '"><div class="skn">' + s.ic + ' <b>' + s.n + '</b> <span class="pips">' + pips + '</span></div><div class="skd">' + s.d + '<br><small>' + s.v + '</small></div>' +
        '<button class="btn' + (can ? ' pri' : ' dis') + '" data-act="skill" data-s="' + s.id + '"' + (can ? '' : ' disabled') + '>' + (lockedBy ? '🔒 2택1' : l >= SK_MAX ? '최고 단계' : l ? '⭐ 강화' : '⭐ 선택') + '</button></div>';
    }
    return '<h4>' + STATS[k].ic + ' ' + STATS[k].n + ' 갈래</h4><div class="skrow">' + one(a, la, lc > 0) + one(c, lc, la > 0) + '</div>';
  }).join('');
  showModal(card('🌟 성장', '레벨과 스킬', b), false);
}
(function () { const h = document.getElementById('hudL'); if (h) h.addEventListener('click', function () { if (!M.open) openGrowth(); }); })();
window.__GROW = { SK: SK, skLv: skLv, skPick: skPick, openGrowth: openGrowth, xpGive: xpGive, lvNeed: lvNeed, XPV: XPV, LV_MAX: LV_MAX };
