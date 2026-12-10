/* ===================== 우리 집: 입장 화면전환 + 마당·안채·사랑채 꾸미기 =====================
   - 집은 가문 단위로 이어져요(p.home 은 시대가 바뀌어도 그대로). 물건을 사서 놓으면 돈이 줄고,
     거두면 값의 절반이 돌아와요. 상태 변경은 GSM.dispatch('HOME_PLACE'/'HOME_TAKE')에서만 해요. */
const HROOMS = [{ k: 'y', n: '마당', ic: '🌳' }, { k: 'm', n: '안채', ic: '🏠' }, { k: 's', n: '사랑채', ic: '📚' }];
const HITEMS = [
  /* 마당 */
  { id: 'jang', r: 'y', ic: '🏺', n: '장독대', p: 40, e: 1, d: '된장·간장 같은 장을 담가 두던 장독들이 모인 곳이에요.' },
  { id: 'jeolgu', r: 'y', ic: '🪨', n: '돌절구', p: 35, e: 1, d: '곡식을 찧던 도구예요. 절구에 절굿공이로 곡식을 빻았어요.' },
  { id: 'flower', r: 'y', ic: '🌸', n: '꽃밭', p: 30, e: 1, d: '마당 한쪽에 계절 꽃을 가꾸던 작은 꽃밭이에요.' },
  { id: 'tree', r: 'y', ic: '🌳', n: '감나무', p: 50, e: 1, d: '마당에 심어 가을에 감을 따 먹던 나무예요.' },
  { id: 'hen', r: 'y', ic: '🐔', n: '닭', p: 25, e: 1, d: '마당에서 닭을 키우며 달걀을 얻었어요.' },
  { id: 'sotdae', r: 'y', ic: '🦆', n: '솟대', p: 70, e: 1, d: '긴 장대 끝에 나무 새를 얹어 마을의 평안을 빌던 상징물이에요.' },
  { id: 'pond', r: 'y', ic: '🪷', n: '연못', p: 90, e: 2, d: '연꽃을 띄우고 물고기를 기르던 못이에요. 양반집 정원에서 볼 수 있었어요.' },
  { id: 'dog', r: 'y', ic: '🐕', n: '삽살개', p: 60, e: 2, d: '집을 지키던 우리나라 토종개로 알려져 있어요.' },
  /* 안채 */
  { id: 'lamp', r: 'm', ic: '🏮', n: '등잔', p: 30, e: 1, d: '기름을 태워 방을 밝히던 등잔이에요.' },
  { id: 'hwaro', r: 'm', ic: '🔥', n: '화로', p: 45, e: 1, d: '숯불을 담아 방을 데우고 음식을 데우던 그릇이에요.' },
  { id: 'banda', r: 'm', ic: '📦', n: '반닫이', p: 55, e: 1, d: '앞면 위쪽 반만 열리는 우리나라 전통 수납 가구예요.' },
  { id: 'mirror', r: 'm', ic: '🪞', n: '경대', p: 60, e: 1, d: '거울을 달아 머리를 빗고 단장하던 작은 화장대예요.' },
  { id: 'bed', r: 'm', ic: '🛏️', n: '이부자리', p: 70, e: 1, d: '온돌방 바닥에 이불을 깔고 잠을 잤어요.' },
  { id: 'loom', r: 'm', ic: '🧵', n: '베틀', p: 90, e: 1, d: '실로 천을 짜던 도구예요. 옛 가정의 중요한 살림 도구였어요.' },
  { id: 'screen', r: 'm', ic: '🖼️', n: '병풍', p: 80, e: 2, d: '여러 폭을 이어 방을 가리거나 꾸미던 접이식 가림막이에요.' },
  { id: 'cheongja', r: 'm', ic: '🏺', n: '고려청자', p: 130, e: 3, d: '고려 시대에 발달한 푸른빛 도자기예요. 고려의 대표 문화유산이에요.' },
  { id: 'baekja', r: 'm', ic: '🏺', n: '조선백자', p: 130, e: 4, d: '조선 시대에 널리 만들어진 흰빛 도자기예요.' },
  /* 사랑채 */
  { id: 'seoan', r: 's', ic: '📜', n: '서안', p: 70, e: 1, d: '책을 올려 놓고 읽던 낮은 책상이에요.' },
  { id: 'ink', r: 's', ic: '🖌️', n: '문방사우', p: 50, e: 1, d: '종이·붓·먹·벼루, 글쓰기에 쓰던 네 가지 벗이에요.' },
  { id: 'books', r: 's', ic: '📚', n: '책장', p: 90, e: 1, d: '책을 꽂아 두던 장이에요. 공부하는 집안의 자랑이었어요.' },
  { id: 'baduk', r: 's', ic: '⚫', n: '바둑판', p: 60, e: 1, d: '검은 돌과 흰 돌로 승부를 겨루던 오래된 놀이판이에요.' },
  { id: 'sword', r: 's', ic: '🗡️', n: '비파형 동검', p: 100, e: 1, d: '고조선을 대표하는 청동 검으로, 날 모양이 비파를 닮았어요.' },
  { id: 'gayageum', r: 's', ic: '🎼', n: '가야금', p: 120, e: 2, d: '가야의 악기로 전해지며, 열두 줄을 뜯어 연주해요.' },
  { id: 'mural', r: 's', ic: '🎴', n: '고분벽화 족자', p: 110, e: 2, d: '고구려 무덤 안 벽에 그려진 그림을 본뜬 족자예요.' },
  { id: 'tripitaka', r: 's', ic: '🪵', n: '대장경 목판', p: 140, e: 3, d: '고려 사람들이 나무판에 새긴 팔만대장경의 목판을 본뜬 거예요.' },
  { id: 'hangul', r: 's', ic: '🔤', n: '훈민정음 족자', p: 140, e: 4, d: '조선 세종 때 만든 우리 글자, 훈민정음을 적은 족자예요.' }
];
const HID = {}; HITEMS.forEach(function (it) { HID[it.id] = it; });
const HCOLS = 8, HROWS = 5, HTIER = [[10, '아늑한 집'], [25, '번듯한 가문집'], [45, '명문가의 집']];
function homeScore(p) { let s = 0; HROOMS.forEach(function (r) { (p.home[r.k] || []).forEach(function (x) { s += Math.round(HID[x.id].p / 10); }); }); return s; }
function homePlace(p, room, c, r, id) {
  const it = HID[id]; if (!it || it.r !== room || it.e > S.era || c < 0 || r < 0 || c >= HCOLS || r >= HROWS) return null;
  const L = p.home[room]; if (L.some(function (x) { return x.c === c && x.r === r; }) || p.coin < it.p) return null;
  p.coin -= it.p; L.push({ id: id, c: c, r: r });
  const sc = homeScore(p), res = { tier: null };
  while (p.homeTier < HOME_TIERS() && sc >= HTIER[p.homeTier][0]) { const t = HTIER[p.homeTier]; p.homeTier++; res.tier = t[1]; p.titles.push({ era: S.era, name: t[1] }); p.stats[SKEYS[p.homeTier % 4]] += 1; p.deeds.push({ era: S.era, text: '집이 「' + t[1] + '」이(가) 됐어요' }); GSM.logAdd(p.fam + '가문 집이 ' + t[1] + '이(가) 됐어요!'); }
  GSM.saveNow(); UI.emit('hud'); return res;
}
function HOME_TIERS() { return HTIER.length; }
function homeTake(p, room, c, r) {
  const L = p.home[room], i = L.findIndex(function (x) { return x.c === c && x.r === r; }); if (i < 0) return false;
  p.coin += Math.floor(HID[L[i].id].p / 2); L.splice(i, 1); GSM.saveNow(); UI.emit('hud'); return true;
}
/* ---- 화면 ---- */
const HM = { open: false, room: 'y', sel: null, busy: false };
function homeFade(text, mid, done) {
  let f = document.getElementById('hfade'); if (!f) { f = document.createElement('div'); f.id = 'hfade'; document.body.appendChild(f); }
  f.innerHTML = '<div class="hft">' + text + '</div>'; f.className = 'on'; HM.busy = true;
  setTimeout(function () { mid(); setTimeout(function () { f.className = ''; HM.busy = false; if (done) done(); }, 700); }, 1100);
}
function homeEnter() {
  if (HM.open || HM.busy) return; closeModal(true); M.open = true; M.mand = true;
  homeFade('🏠 집으로 들어가는 중…', function () { HM.open = true; HM.room = 'y'; HM.sel = null; homeShow(); });
}
function homeLeave() {
  if (!HM.open || HM.busy) return;
  homeFade('🚪 마을로 나가는 중…', function () { HM.open = false; const h = document.getElementById('home'); if (h) h.hidden = true; M.open = false; M.mand = false; UI.emit('hud'); });
}
function homeShow() {
  let h = document.getElementById('home'); if (!h) { h = document.createElement('div'); h.id = 'home'; document.body.appendChild(h); h.addEventListener('click', homeClick); window.addEventListener('resize', function () { if (HM.open) homeDraw(); }); }
  h.hidden = false; homeDraw();
}
function homeDraw() {
  const p = human(), h = document.getElementById('home'), room = HM.room, L = p.home[room];
  const W = window.innerWidth, H = window.innerHeight - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--sim')) || 0);
  const shopW = W < 700 ? 190 : 250, barH = 46, cs = Math.max(26, Math.min(Math.floor((W - shopW - 24) / HCOLS), Math.floor((H - barH - 20) / HROWS), 88));
  let g = '<div class="hgrid hr-' + room + '" style="grid-template-columns:repeat(' + HCOLS + ',' + cs + 'px);grid-auto-rows:' + cs + 'px;font-size:' + Math.floor(cs * 0.68) + 'px">';
  for (let r = 0; r < HROWS; r++) for (let c = 0; c < HCOLS; c++) { const x = L.filter(function (q) { return q.c === c && q.r === r; })[0]; g += '<div class="hc' + (x ? ' it' : '') + '" data-act="hcell" data-c="' + c + '" data-r="' + r + '">' + (x ? '<span title="' + esc(HID[x.id].n) + '">' + HID[x.id].ic + '</span>' : '') + '</div>'; }
  g += '</div>';
  const items = HITEMS.filter(function (it) { return it.r === room; });
  let shop = items.map(function (it) {
    const lock = it.e > S.era; return '<button class="hit' + (HM.sel === it.id ? ' on' : '') + '" data-act="hsel" data-id="' + it.id + '"' + (lock ? ' disabled' : '') + '><span class="hi">' + it.ic + '</span><span class="hn">' + esc(it.n) + '</span><span class="hp">' + (lock ? '🔒 ' + it.e + '시대' : it.p + '냥') + '</span></button>';
  }).join('');
  const sel = HM.sel && HID[HM.sel], sc = homeScore(p), nt = HTIER[p.homeTier];
  const info = sel ? '<div class="hinfo"><b>' + sel.ic + ' ' + esc(sel.n) + '</b> · ' + sel.p + '냥<br>' + esc(sel.d) + '<br><small>빈 칸을 눌러 놓아요</small></div>' : '<div class="hinfo"><small>물건을 고른 뒤 빈 칸을 눌러 놓아요. 놓은 물건을 누르면 거두고 값의 절반을 돌려받아요.</small></div>';
  h.innerHTML = '<div class="hbar"><b class="ht">🏠 ' + esc(p.fam) + '가문의 집</b>' + HROOMS.map(function (r) { return '<button class="btn tab' + (r.k === room ? ' on' : '') + '" data-act="hroom" data-k="' + r.k + '">' + r.ic + ' ' + r.n + '</button>'; }).join('') +
    '<span class="hco">🪙 ' + p.coin + '</span><span class="hco">✨ 꾸밈 ' + sc + (nt ? '/' + nt[0] : '') + '</span><button class="btn pri" data-act="hleave">🚪 나가기</button></div>' +
    '<div class="hmain"><div class="hgw">' + g + '</div><div class="hshop">' + info + '<div class="hlist">' + shop + '</div></div></div>';
}
function homeClick(e) {
  const el = e.target.closest('[data-act]'); if (!el || HM.busy) return; const p = human();
  switch (el.dataset.act) {
    case 'hleave': homeLeave(); break;
    case 'hroom': HM.room = el.dataset.k; HM.sel = null; homeDraw(); break;
    case 'hsel': HM.sel = HM.sel === el.dataset.id ? null : el.dataset.id; homeDraw(); break;
    case 'hcell': {
      const c = +el.dataset.c, r = +el.dataset.r, has = p.home[HM.room].some(function (x) { return x.c === c && x.r === r; });
      if (has) { GSM.dispatch('HOME_TAKE', { slot: p.id, room: HM.room, c: c, r: r }); homeDraw(); break; }
      if (!HM.sel) { UI.toast('먼저 오른쪽에서 물건을 골라요.'); break; }
      if (p.coin < HID[HM.sel].p) { UI.toast('엽전이 부족해요. 마을에서 의뢰와 교역으로 벌어 오세요!'); break; }
      const res = GSM.dispatch('HOME_PLACE', { slot: p.id, room: HM.room, c: c, r: r, id: HM.sel }); homeDraw();
      if (res && res.tier) UI.toast('🏅 집이 「' + res.tier + '」이(가) 됐어요! 능력치 +1'); break;
    }
  }
}
