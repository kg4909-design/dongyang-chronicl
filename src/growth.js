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
    UI.toast('⬆️ 레벨 ' + p.lv + '!  체력이 가득 찼어요' + (p.lv % 3 === 0 ? ' · ⭐ 스킬 포인트 +1' : '') + (lvHeart(p) > lvHeart({ lv: p.lv - 1 }) ? ' · ❤️ 하트 +1' : ''));
  }
}
function xpBarHtml(p) {
  const lv = lvOf(p), mx = lv >= LV_MAX, pc = mx ? 100 : Math.min(100, Math.round((p.xp || 0) / lvNeed(lv) * 100));
  return '<div class="lvbar" title="경험치 ' + (mx ? '최고 레벨' : (p.xp || 0) + ' / ' + lvNeed(lv)) + '"><span class="xpb"><i style="width:' + pc + '%"></i></span></div>';
}
window.__GROW = { xpGive: xpGive, lvNeed: lvNeed, XPV: XPV, LV_MAX: LV_MAX };
