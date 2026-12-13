/* ===================== UI ===================== */
const $ = function (id) { return document.getElementById(id); };
const bus = {};
UI.on = function (n, f) { (bus[n] = bus[n] || []).push(f); };
UI.emit = function (n, d) { (bus[n] || []).forEach(function (f) { try { f(d); } catch (e) { console.error(e); } }); };
let toastTimer = 0, FX = null;
UI.toast = function (m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2600); };
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function pl() { return human(); }

/* ---- 모달 ---- */
const M = { open: false, mand: false, node: null, tab: null, quiz: null, puz: null, onClose: null };
function showModal(html, mand) { M.open = true; M.mand = !!mand; $('modal').hidden = false; $('mc').innerHTML = html; $('mc').scrollTop = 0; }
function closeModal(force) {
  if (!M.open) return; if (M.mand && !force) return;
  if (typeof FX !== 'undefined' && FX) { clearTimeout(FX.tm); FX = null; }
  M.open = false; M.node = null; M.quiz = null; M.puz = null; $('modal').hidden = true; $('mc').innerHTML = ''; const f = M.onClose; M.onClose = null; if (f) f();
}
function card(title, sub, body, noX) {
  return '<div class="mh"><div><div class="mt">' + title + '</div>' + (sub ? '<div class="ms">' + sub + '</div>' : '') + '</div>' + (noX ? '' : '<button class="btn x" data-act="close" aria-label="닫기">✕</button>') + '</div>' + body;
}
function bar(pct, cls) { return '<div class="bar ' + (cls || '') + '"><i style="width:' + clamp(pct, 0, 100).toFixed(0) + '%"></i></div>'; }
function statsLine(p) { return SKEYS.map(function (k) { return '<span class="chip">' + STATS[k].ic + ' ' + STATS[k].n + ' <b>' + p.stats[k] + '</b></span>'; }).join(''); }

/* ---- 마을 / 랜드마크 팝업 ---- */
function nodeTabs(n, p) {
  const tabs = [];
  const tq = targetQuests(p, n.id); if (tq.length) tabs.push(['do', '🎯 의뢰 수행']);
  if (n.t === 'town') { tabs.push(['tavern', '🏮 주점']); tabs.push(['train', '📚 단련']); tabs.push(['market', '💰 시장']); }
  return tabs;
}
function targetQuests(p, nodeId) {
  const r = p.quests.map(questById).filter(function (q) { return q && q.to === nodeId; });
  if (S.coop && !S.coop.done && questById(S.coop.id).to === nodeId) r.push(questById(S.coop.id));
  return r;
}
UI.openNode = function (id, tab) {
  const n = NODEMAP[id], p = pl(); M.node = id; M.quiz = null;
  const tabs = nodeTabs(n, p); M.tab = tab || (tabs.length ? tabs[0][0] : 'info');
  if (!tab && n.t === 'town' && tabs[0][0] === 'do') M.tab = 'do';
  else if (!tab && n.t === 'town') { M.tab = (p.tut <= 1 || QUESTS.some(function (q) { return q.era === S.era && q.at === id && !q.coop && p.quests.indexOf(q.id) < 0 && p.done.indexOf(q.id) < 0; })) ? 'tavern' : 'train'; }
  renderNode();
};
function renderNode() {
  const n = NODEMAP[M.node], p = pl(); if (!n) return;
  const tabs = nodeTabs(n, p); if (M.tab !== 'info' && !tabs.some(function (t) { return t[0] === M.tab; })) M.tab = tabs.length ? tabs[0][0] : 'info';
  let body = '<p class="lore">' + n.d + '</p>' + (n.t === 'town' ? '<div class="row">' + (homeOf(p, n.id) ? '<button class="btn pri" data-act="gohome" data-node="' + n.id + '">🏠 우리 집 들어가기</button>' : '<button class="btn pri" data-act="buyhome" data-node="' + n.id + '">' + (HM.buyAsk === n.id ? '정말 살까요? 한 번 더 눌러요 (' + homeNextPrice(p) + '냥)' : '🏡 이 도시에 집 사기 (' + homeNextPrice(p) + '냥)') + '</button>') + '</div>' : '');
  if (tabs.length) body += '<div class="tabs">' + tabs.map(function (t) { return '<button class="btn tab' + (t[0] === M.tab ? ' on' : '') + '" data-act="tab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
  if (M.quiz) body += quizHtml();
  else if (M.tab === 'tavern') body += tavernHtml(n, p);
  else if (M.tab === 'train') body += trainHtml(p);
  else if (M.tab === 'market') body += marketHtml(n, p);
  else if (M.tab === 'do') body += doHtml(n, p);
  else body += '<p>이곳에서 더 할 수 있는 일은 없어요. 의뢰를 받으면 이곳이 목적지가 될 수도 있어요.</p>';
  showModal(card(esc(n.n[S.era - 1]), REGN[n.reg] + ' · ' + ERAS[S.era - 1].short, body));
}
function tavernHtml(n, p) {
  const list = QUESTS.filter(function (q) { return q.era === S.era && q.at === n.id; });
  if (!list.length) return '<div class="note">이 주점에는 오늘 새 의뢰가 없어요. 지도에서 ❗ 표시가 있는 마을을 찾아가 보세요!</div>';
  return list.map(function (q) {
    const mine = p.quests.indexOf(q.id) >= 0, done = p.done.indexOf(q.id) >= 0 || S.coopDone.indexOf(q.id) >= 0, coopRun = S.coop && S.coop.id === q.id && !S.coop.done;
    let act = '<button class="btn pri" data-act="accept" data-q="' + q.id + '">📜 의뢰 받기</button>';
    if (done) act = '<span class="tag ok">✅ 완료</span>'; else if (mine || coopRun) act = '<span class="tag">진행 중 → ' + esc(nname(q.to)) + '</span>';
    return '<div class="qcard"><div class="face">' + q.giver[1] + '</div><div class="qb"><div class="who">' + esc(q.giver[0]) + '</div><div class="qtt">' + esc(q.title) + '</div><div class="say">' + esc(q.text) + '</div>' +
      '<div class="rw">보상: 엽전 ' + q.r.coin + ' · ' + STATS[q.r.stat].ic + STATS[q.r.stat].n + ' +' + q.r.amt + (q.coop ? ' · 🤝 ' + q.coop.n + '명 이상 필요' : '') + '</div><div class="row">' + act + '</div></div></div>';
  }).join('');
}
function remaining(p, stat) { const out = []; QUIZ[S.era].forEach(function (q, i) { if (q.s === stat && p.seen['t:' + S.era + ':' + stat + ':' + i] !== 'done') out.push(i); }); return out; }
function trainHtml(p) {
  return '<div class="note">짧은 역사 퀴즈를 풀면 능력치와 엽전을 얻어요. 처음에 맞히면 보너스! (한 문제는 한 번만 보상)</div><div class="grid2">' +
    SKEYS.map(function (k) { const r = remaining(p, k).length; return '<button class="btn big' + (r ? '' : ' dis') + '" data-act="train" data-s="' + k + '"' + (r ? '' : ' disabled') + '>' + STATS[k].ic + ' ' + (k === 'mu' ? '훈련장' : k === 'ji' ? '서당' : k === 'jeong' ? '관청' : '시장 교류') + '<small>' + STATS[k].n + ' 단련 · 남은 문제 ' + r + '</small></button>'; }).join('') + '</div>';
}
function marketHtml(n, p) {
  const reg = n.reg, P = PROD[S.era][reg];
  let h = '<div class="note">짐 ' + invCount(p) + '/' + CARRY + ' · 엽전 <b>' + p.coin + '</b> · 매력이 높을수록 싸게 사고 비싸게 팔아요. 나라마다 값이 달라요!</div><h4>🛒 ' + REGN[reg] + '의 특산물 사기</h4>';
  h += P.map(function (g) { const pr = price(g, reg, true, p), pm = pr / GOODS[g].b; return '<div class="trow"><span class="ti">' + GOODS[g].ic + '</span><span class="tn"><b>' + GOODS[g].n + '</b><small>' + GOODS[g].d + '</small></span><span class="tp">' + pr + '냥 <small>' + (pm < 0.97 ? '싸요' : pm > 1.1 ? '비싸요' : '보통') + '</small></span><button class="btn pri" data-act="buy" data-g="' + g + '">사기</button></div>'; }).join('');
  h += '<h4>🎒 내 짐 팔기</h4>';
  const gs = Object.keys(p.inv);
  h += gs.length ? gs.map(function (g) { const pr = price(g, reg, false, p), lb = p.lastBuy && p.lastBuy[g]; return '<div class="trow"><span class="ti">' + GOODS[g].ic + '</span><span class="tn"><b>' + GOODS[g].n + ' ×' + p.inv[g] + '</b><small>' + (lb ? '산 값 ' + lb + '냥' : '') + '</small></span><span class="tp">' + pr + '냥 <small>' + (lb ? (pr > lb ? '이익!' : pr < lb ? '손해' : '본전') : '') + '</small></span><button class="btn" data-act="sell" data-g="' + g + '">팔기</button></div>'; }).join('') : '<div class="note">가진 물건이 없어요. 다른 나라의 특산물을 사 와서 비싸게 팔아 보세요!</div>';
  if (reg === 'kr') {
    h += hrStableHtml(p);
    const needs = craftNeeds();
    h += '<h4>🏺 가문의 보물(가보) 만들기</h4><div class="note">재료 ' + needs.map(function (g) { return GOODS[g].ic + GOODS[g].n + (p.inv[g] ? '✅' : '❌'); }).join(' + ') + ' + 엽전 100 → 후손의 모든 능력치 +1 (시대마다 1개)</div><button class="btn pri" data-act="craft"' + (p.crafted ? ' disabled' : '') + '>' + (p.crafted ? '이번 시대 가보 완성 ✅' : '🏺 가보 만들기') + '</button>';
  }
  return h;
}
function doHtml(n, p) {
  const tq = targetQuests(p, n.id);
  return tq.map(function (q) {
    if (q.coop) {
      const C = S.coop; const need = q.coop.n; const pr = C.present || 0;
      return '<div class="qcard"><div class="face">' + q.giver[1] + '</div><div class="qb"><div class="who">' + esc(q.giver[0]) + '</div><div class="qtt">' + esc(q.title) + '</div><div class="say">' + esc(q.text) + '</div>' +
        '<div id="coopLive">' + coopLive(q) + '</div><div class="note">💬 아래 말풍선 버튼에서 “도와줘!”를 누르면 AI 파티원이 달려와요.</div></div></div>';
    }
    return '<div class="qcard"><div class="face">' + q.giver[1] + '</div><div class="qb"><div class="who">' + esc(q.giver[0]) + '</div><div class="qtt">' + esc(q.title) + '</div><div class="say">' + esc(q.text) + '</div><div class="row"><button class="btn pri" data-act="doquest" data-q="' + q.id + '">🎯 의뢰 수행하기</button></div></div></div>';
  }).join('');
}
function coopLive(q) { const C = S.coop; const pr = C ? (C.present || 0) : 0; return '<div class="rw">모인 사람 ' + pr + ' / ' + q.coop.n + '명 이상 ' + (pr >= q.coop.n ? '👍 힘을 합치는 중!' : '— 더 모여 주세요') + '</div>' + bar(C ? C.gauge : 0, 'blue') + '<div class="rw">진행 ' + Math.floor(C ? C.gauge : 0) + '%</div>'; }

/* ---- 퀴즈 ---- */
function startQuiz(kind, q, key, stat, qid) {
  const p = pl(); const order = q.ox ? q.c.map(function (_, i) { return i; }) : shuffle(q.c.map(function (_, i) { return i; }));
  M.quiz = { kind: kind, q: q, key: key, stat: stat, qid: qid, order: order, hid: [], state: 'ask', picked: -1, first: !p.wrong[key], hint: false };
  renderNode();
}
function quizHtml() {
  const Z = M.quiz, q = Z.q, p = pl(); const st = STATS[Z.stat];
  let h = '<div class="quiz"><div class="qk">' + st.ic + ' ' + st.n + (Z.kind === 'quest' ? ' · 의뢰 퀴즈' : ' · 단련 퀴즈') + (Z.first ? '' : ' · 다시 도전(보상 줄어요)') + '</div><p class="qt">' + esc(q.t) + '</p><div class="choices">';
  Z.order.forEach(function (i) {
    let cls = 'btn choice'; let dis = '';
    if (Z.hid.indexOf(i) >= 0) { cls += ' gone'; dis = ' disabled'; }
    if (Z.state === 'right' && i === q.a) cls += ' right'; if (Z.state === 'wrong' && i === Z.picked) cls += ' wrong'; if (Z.state === 'right') dis = ' disabled';
    h += '<button class="' + cls + '" data-act="ans" data-i="' + i + '"' + dis + '>' + esc(q.c[i]) + '</button>';
  });
  h += '</div>';
  if (Z.state === 'ask' || Z.state === 'wrong') {
    const free = p.stats.ji >= 12; h += '<div class="row"><button class="btn" data-act="hint"' + (q.ox || Z.hint ? ' disabled' : '') + '>💡 힌트 (' + (free ? '무료' : '10냥') + ')</button></div>';
  }
  if (Z.state === 'wrong') h += '<div class="fb bad"><b>아쉬워요!</b> ' + (Z.shieldNow ? '📚 학자 파티원 덕분에 방어! 보상은 그대로예요. ' : '') + '해설을 읽고 다시 도전해 보세요.<br>' + esc(q.e) + '</div>';
  if (Z.state === 'right') h += '<div class="fb good"><b>정답!</b> ' + esc(q.e) + '</div><div class="row"><button class="btn pri" data-act="qdone">계속하기</button></div>';
  return h + '</div>';
}
function answer(i) {
  const Z = M.quiz, p = pl(); if (!Z || Z.state === 'right') return;
  if (i === Z.q.a) {
    Z.state = 'right'; Z.picked = i;
    if (Z.kind === 'train') GSM.dispatch('TRAIN_OK', { slot: p.id, stat: Z.stat, key: Z.key, first: Z.first });
    else GSM.dispatch('QUEST_OK', { slot: p.id, qid: Z.qid, first: Z.first });
  } else {
    Z.state = 'wrong'; Z.picked = i; Z.hid.push(i); Z.shieldNow = false;
    if (GSM.buffs().shield && p.shieldEra !== S.era) { p.shieldEra = S.era; Z.shieldNow = true; } else { p.wrong[Z.key] = true; Z.first = false; }
  }
  renderNode();
}

/* ---- 가방 / 의뢰 / 연대기 / 지도 ---- */
function openBag() {
  const p = pl(); const gs = Object.keys(p.inv);
  let b = '<div class="chips">' + statsLine(p) + '</div><div class="rw">엽전 <b>' + p.coin + '</b> · 직업 ' + JOBS[p.job].ic + JOBS[p.job].n + ' · ' + p.gen + '대손</div>';
  b += '<h4>🎒 짐 (' + invCount(p) + '/' + CARRY + ')</h4>' + (gs.length ? '<div class="chips">' + gs.map(function (g) { return '<span class="chip">' + GOODS[g].ic + GOODS[g].n + ' ×' + p.inv[g] + '</span>'; }).join('') + '</div>' : '<div class="note">비어 있어요.</div>');
  b += '<h4>🏗️ 건축 재료</h4><div class="chips"><span class="chip">🪵 목재 ×' + bldWood(p) + '</span><span class="chip">🪨 돌 ×' + bldStone(p) + '</span></div><div class="note">나무는 두 번 베면 목재, 산 가까이서 공격하면 돌이 나와요. 🏗️건축에서 써요.</div>';
  b += '<h4>🧺 채집품</h4><div class="chips">' + Object.keys(GKIND).map(function (k) { return '<span class="chip">' + GKIND[k].ic + GKIND[k].n + ' ×' + (p.gather[k] || 0) + '</span>'; }).join('') + '</div>';
  b += '<h4>🐾 사냥 전리품</h4><div class="chips"><span class="chip">🟫 가죽 ×' + ((p.loot || {}).hide || 0) + '</span><span class="chip">🥩 고기 ×' + ((p.loot || {}).meat || 0) + '</span></div><div class="note">떠돌이 상인(💰 수레)에게 팔 수 있어요.</div>';
  const rl = [1, 2, 3, 4].map(function (e) { return RELICS[e].map(function (r, i) { return p.relics.indexOf(e + ':' + i) >= 0 ? '<span class="chip gold">' + r.ic + ' ' + esc(r.n) + '</span>' : '<span class="chip">❔</span>'; }).join(''); });
  b += '<h4>📜 유물 도감 (' + p.relics.length + '/24)</h4>' + [1, 2, 3, 4].map(function (e, i) { return '<div class="rw">' + e + '시대</div><div class="chips">' + rl[i] + '</div>'; }).join('');
  b += '<h4>🎣 물고기 도감 (' + Object.keys(p.fish).length + '/12)</h4><div class="chips">' + ['sea', 'river'].map(function (w) { return FISH[w].map(function (f) { return p.fish[w + f.n] ? '<span class="chip gold">' + f.ic + f.n + ' ×' + p.fish[w + f.n] + '</span>' : '<span class="chip">❔</span>'; }).join(''); }).join('') + '</div>';
  b += '<h4>🐾 동물 친구 (' + p.pets.length + '/6)</h4><div class="chips">' + AKEYS.map(function (k) { return p.pets.indexOf(k) >= 0 ? '<span class="chip gold">' + AKIND[k].n + '</span>' : '<span class="chip">❔</span>'; }).join('') + '</div>' + (p.pets.length ? '<div class="note">따라다닐 친구: ' + p.pets.map(function (k) { return '<button class="btn" data-act="petsel" data-k="' + k + '">' + (p.pet === k ? '✅ ' : '') + AKIND[k].n + '</button>'; }).join(' ') + '</div>' : '');
  b += '<h4>🏺 가보</h4>' + (p.heir.length ? '<div class="chips">' + p.heir.map(function (x) { return '<span class="chip">' + x.name + '</span>'; }).join('') + '</div>' : '<div class="note">아직 없어요. 한반도 마을 시장에서 만들 수 있어요.</div>');
  b += '<h4>🏅 칭호</h4>' + (p.titles.length ? '<div class="chips">' + p.titles.map(function (x) { return '<span class="chip">' + x.name + '</span>'; }).join('') + '</div>' : '<div class="note">시대 위기 사건과 의뢰를 해결하면 칭호를 얻어요.</div>');
  const bf = GSM.buffs(); b += '<h4>✨ 파티 시너지</h4><div class="note">' + (bf.jobs.mae ? '💰 상인이 있어 이동 속도 +15%<br>' : '') + (bf.jobs.ji ? '📚 학자가 있어 퀴즈 오답 1회 방어(시대마다)<br>' : '') + (bf.jobs.mu ? '⚔️ 무장이 있어 협동 게이지 +20%<br>' : '') + (bf.jobs.jeong ? '🏛️ 관리가 있어 엽전 보상 +10%' : '') + '</div>';
  b += '<h4>🆘 길 잃음 도움</h4><div class="note">나무나 산에 갇혀 움직일 수 없을 때 눌러요. 가까운 마을로 데려다줘요.</div><button class="btn" data-act="rescue">🆘 가까운 마을로 가기</button>';
  showModal(card('🎒 가방 · ' + p.fam + '가문', null, b));
}
function openQuests() {
  const p = pl(); let b = '';
  const act = p.quests.map(questById).filter(function (q) { return q.era === S.era; });
  b += '<h4>📜 진행 중인 의뢰</h4>' + (act.length ? act.map(function (q) { return '<div class="qcard"><div class="face">' + q.giver[1] + '</div><div class="qb"><div class="qtt">' + esc(q.title) + '</div><div class="rw">목적지: ' + esc(nname(q.to)) + '</div></div></div>'; }).join('') : '<div class="note">주점(🏮)에서 의뢰를 받아 보세요. 지도에 ❗가 있는 마을이에요.</div>');
  if (S.coop && !S.coop.done) { const q = questById(S.coop.id); b += '<h4>🤝 파티 협동 의뢰</h4><div class="qcard"><div class="face">' + q.giver[1] + '</div><div class="qb"><div class="qtt">' + esc(q.title) + '</div><div class="rw">목적지: ' + esc(nname(q.to)) + '</div>' + bar(S.coop.gauge, 'blue') + '</div></div>'; }
  const c = ERAS[S.era - 1].crisis; b += '<h4>⚠️ 시대 위기 사건</h4><div class="qcard"><div class="face">⚠️</div><div class="qb"><div class="qtt">' + esc(c.title) + '</div><div class="say">' + esc(c.desc) + '</div><div class="rw">장소: ' + esc(nname(c.node)) + '</div>' + bar(S.event.gauge, 'red') + (S.event.done ? '<div class="tag ok">✅ 해결!</div>' : '') + '</div></div>';
  showModal(card('📜 의뢰와 사건', null, b));
}
function chronHtml(p) {
  let h = ''; p.chron.forEach(function (c) { h += chronEntry(c, p); });
  h += '<div class="era-ent now"><div class="et">▶ ' + ERAS[S.era - 1].name + ' · ' + p.gen + '대손 (진행 중)</div><div class="chips">' + statsLine(p) + '</div><div class="rw">엽전 ' + p.coin + ' · ' + JOBS[p.job].ic + JOBS[p.job].n + '</div>' + (p.deeds.filter(function (d) { return d.era === S.era; }).map(function (d) { return '<div class="dd">• ' + esc(d.text) + '</div>'; }).join('')) + '</div>';
  return h;
}
function chronEntry(c, p) {
  return '<div class="era-ent"><div class="et">' + c.era + '시대 · ' + ERAS[c.era - 1].name + ' · ' + c.gen + '대손 (' + JOBS[c.job].ic + JOBS[c.job].n + ')</div><div class="chips">' + SKEYS.map(function (k) { return '<span class="chip">' + STATS[k].ic + c.stats[k] + '</span>'; }).join('') + '<span class="chip">엽전 ' + c.coin + '</span></div>' +
    (c.titles.length ? '<div class="chips">' + c.titles.map(function (t) { return '<span class="chip gold">🏅 ' + esc(t) + '</span>'; }).join('') + '</div>' : '') + c.deeds.map(function (d) { return '<div class="dd">• ' + esc(d) + '</div>'; }).join('') + '</div>';
}
function openChron() { const p = pl(); showModal(card('🏯 가문 연대기 · ' + p.fam + '가문', '시대가 바뀌면 후손이 이어받아요', chronHtml(p))); }
const MAPV = { zoom: 0, timer: 0 };
function mapFace() { try { const g = window.__G3 && window.__G3.G3; return g && g.face != null ? g.face : null; } catch (e) { return null; } }
function openMap() {
  const p = human ? human() : pl(), T = S.view === 'teacher'; MAPV.zoom = 0;
  const legend = '<div class="mlg"><span><i class="me"></i>나</span><span><i class="tw"></i>마을</span><span><i class="bc"></i>봉화</span><span><i class="cp"></i>야영지</span><span><i class="ru"></i>유적</span><span><i class="ev"></i>시대 사건</span></div>';
  showModal(card('🗺️ 지도', '걸어 본 곳만 밝아져요' + (T ? '' : ' · 탐험 ' + fogPct(p) + '%'),
    '<div class="mwhere" id="mWhere"></div><div class="mtabs"><button class="btn pri" id="mZ0">🌏 전체 보기</button><button class="btn" id="mZ1">📍 내 주변 크게</button></div>' +
    '<canvas id="mmBig" width="720" height="460" class="mmbig"></canvas>' + legend + (T ? '' : '<div class="note">탐험률 ' + fogPct(p) + '% · 🏅 10% · 25% · 50% · 75%에 칭호와 엽전을 받아요</div>')));
  const set = function (z) { MAPV.zoom = z; $('mZ0').classList.toggle('pri', !z); $('mZ1').classList.toggle('pri', !!z); drawBigMap(); };
  $('mZ0').onclick = function () { set(0); }; $('mZ1').onclick = function () { set(1); };
  drawBigMap(); clearInterval(MAPV.timer); MAPV.timer = setInterval(function () { if (!$('mmBig')) { clearInterval(MAPV.timer); return; } drawBigMap(); }, 140);
}
function mapDir(dx, dy) { const a = Math.atan2(dy, dx) / Math.PI * 4, n = ['동', '남동', '남', '남서', '서', '북서', '북', '북동']; return n[((Math.round(a) % 8) + 8) % 8]; }
function drawBigMap() {
  const c = $('mmBig'); if (!c) return; const g = c.getContext('2d'), w = c.width, hh = c.height, p = human ? human() : pl(), T = S.view === 'teacher';
  const asp = hh / w; let sw = GW, sh = Math.round(sw * asp), sx = 0, sy = Math.max(0, Math.round((GH - sh) / 2));
  if (MAPV.zoom && !T) { sw = 64; sh = Math.round(sw * asp); sx = clamp(Math.round(p.x / TS - sw / 2), 0, GW - sw); sy = clamp(Math.round(p.y / TS - sh / 2), 0, GH - sh); }
  const m = drawMapTo(g, w, hh, sx, sy, sw, Math.min(sh, GH), true), hs = humanSlot();
  const seenN = function (n) { const ix = Math.floor(n.y / TS / FC) * FGW + Math.floor(n.x / TS / FC); return hs < 0 ? S.players.some(function (pp) { return fogOf(pp)[ix]; }) : fogOf(S.players[hs])[ix]; };
  const zm = MAPV.zoom ? 1 : 0, R = zm ? 6 : 4.5; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold ' + (zm ? 15 : 12) + 'px sans-serif'; g.lineJoin = 'round';
  const used = [], near = [];
  NODES.forEach(function (n) {
    if (!seenN(n)) return; const q = m(n.x, n.y); if (q[0] < 0 || q[1] < 0 || q[0] > w || q[1] > hh) return; const town = n.t === 'town';
    g.fillStyle = '#fff'; g.strokeStyle = '#3b2a14'; g.lineWidth = 2; g.beginPath(); g.arc(q[0], q[1], town ? R : R - 1.5, 0, 7); g.fill(); g.stroke(); near.push([n, q]);
  });
  zeldaMarks(g, m, w, hh, 2); evwMarks(g, m, 0, w, hh);
  const cn = NODEMAP[ERAS[S.era - 1].crisis.node]; if (false) { const q = m(cn.x, cn.y), pl2 = 0.5 + 0.5 * Math.sin(S.t * 6); g.fillStyle = '#d62828'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(q[0], q[1], 7 + pl2 * 3, 0, 7); g.fill(); g.stroke(); }
  /* 마을 이름: 겹치지 않는 것만(가까운 마을 먼저) */
  const my = m(p.x, p.y); near.sort(function (a, b) { return Math.hypot(a[1][0] - my[0], a[1][1] - my[1]) - Math.hypot(b[1][0] - my[0], b[1][1] - my[1]); });
  near.forEach(function (e) {
    const n = e[0], q = e[1]; if (n.t !== 'town' && !zm) return; const nm = n.n[S.era - 1].replace(/\(.*\)/, ''), tw = g.measureText(nm).width + 6, th = zm ? 18 : 15, x0 = q[0] - tw / 2, y0 = q[1] - R - th - 1;
    for (let i = 0; i < used.length; i++) { const u = used[i]; if (x0 < u[0] + u[2] && x0 + tw > u[0] && y0 < u[1] + u[3] && y0 + th > u[1]) return; } used.push([x0, y0, tw, th]);
    g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.92)'; g.strokeText(nm, q[0], y0 + th / 2); g.fillStyle = '#2b1f12'; g.fillText(nm, q[0], y0 + th / 2);
  });
  S.players.forEach(function (o) { if (o.id === hs) return; const q = m(o.x, o.y); g.fillStyle = o.color; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(q[0], q[1], 5.5, 0, 7); g.fill(); g.stroke(); });
  /* 내 위치: 반짝이는 고리 + 보는 방향 화살표 + 「나」 이름표 */
  if (hs >= 0) {
    const t = S.t || performance.now() / 1000, pu = (t * 1.6) % 1, q = m(p.x, p.y), f = mapFace(), r0 = zm ? 12 : 10;
    g.strokeStyle = 'rgba(255,214,64,' + (1 - pu) + ')'; g.lineWidth = 4; g.beginPath(); g.arc(q[0], q[1], r0 + pu * 22, 0, 7); g.stroke();
    g.fillStyle = '#ffd740'; g.strokeStyle = '#3b2a14'; g.lineWidth = 3; g.beginPath(); g.arc(q[0], q[1], r0, 0, 7); g.fill(); g.stroke();
    if (f != null) { const a = Math.atan2(Math.cos(f), Math.sin(f)); g.fillStyle = '#d62828'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(q[0] + Math.cos(a) * (r0 + 9), q[1] + Math.sin(a) * (r0 + 9)); g.lineTo(q[0] + Math.cos(a + 2.5) * (r0 - 1), q[1] + Math.sin(a + 2.5) * (r0 - 1)); g.lineTo(q[0] + Math.cos(a - 2.5) * (r0 - 1), q[1] + Math.sin(a - 2.5) * (r0 - 1)); g.closePath(); g.fill(); g.stroke(); }
    g.font = 'bold 14px sans-serif'; g.fillStyle = '#3b2a14'; g.fillText('나', q[0], q[1] + 0.5);
    const lab = '📍 나 · ' + locOf(p), lw = g.measureText(lab).width + 12; let lx = clamp(q[0], lw / 2 + 3, w - lw / 2 - 3), ly = q[1] - r0 - 22; if (ly < 14) ly = q[1] + r0 + 22;
    g.fillStyle = 'rgba(59,42,20,.92)'; g.beginPath(); g.roundRect ? g.roundRect(lx - lw / 2, ly - 11, lw, 22, 8) : g.rect(lx - lw / 2, ly - 11, lw, 22); g.fill(); g.fillStyle = '#fff'; g.fillText(lab, lx, ly + 0.5);
  }
  const el = $('mWhere'); if (el && hs >= 0) {
    let best = null, bd = 1e9; NODES.forEach(function (n) { if (!seenN(n) || n.t !== 'town') return; const d = Math.hypot(n.x - p.x, n.y - p.y); if (d < bd) { bd = d; best = n; } });
    el.innerHTML = '📍 <b>지금 위치: ' + esc(locOf(p)) + '</b>' + (best && bd > 90 ? ' · ' + esc(best.n[S.era - 1].replace(/\(.*\)/, '')) + '에서 ' + mapDir(p.x - best.x, p.y - best.y) + '쪽에 있어요' : '');
  }
}
function drawMiniTo(c) {
  const g = c.getContext('2d'), w = c.width, hh = c.height; const sw = GW, sh = Math.round(sw * hh / w);
  const m = drawMapTo(g, w, hh, 0, Math.max(0, Math.round((GH - sh) / 2)), sw, Math.min(sh, GH), true);
  g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  NODES.forEach(function (n) { const q = m(n.x, n.y); const hs = humanSlot(), seen = hs < 0 ? S.players.some(function (pp) { return fogOf(pp)[Math.floor(n.y / TS / FC) * FGW + Math.floor(n.x / TS / FC)]; }) : fogOf(S.players[hs])[Math.floor(n.y / TS / FC) * FGW + Math.floor(n.x / TS / FC)]; if (!seen) return; g.fillStyle = '#fff'; g.strokeStyle = '#3b2a14'; g.lineWidth = 1.5; g.beginPath(); g.arc(q[0], q[1], 3.5, 0, 7); g.fill(); g.stroke(); if (n.t === 'town') { g.fillStyle = '#fff6dc'; g.strokeStyle = 'rgba(40,24,6,.85)'; g.lineWidth = 3; g.strokeText(n.n[S.era - 1].replace(/\(.*\)/, ''), q[0], q[1] - 11); g.fillText(n.n[S.era - 1].replace(/\(.*\)/, ''), q[0], q[1] - 11); } });
  zeldaMarks(g, m, w, hh, 2); evwMarks(g, m, 1, w, hh);
  const cn = NODEMAP[ERAS[S.era - 1].crisis.node]; if (false) { const q = m(cn.x, cn.y); g.fillStyle = '#d62828'; g.beginPath(); g.arc(q[0], q[1], 6, 0, 7); g.fill(); }
  S.players.forEach(function (p) { const q = m(p.x, p.y); g.fillStyle = p.color; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(q[0], q[1], 5.5, 0, 7); g.fill(); g.stroke(); });
}


/* ===================== 메뉴 · 설정 · 도움말 (태블릿 터치 기준, 키보드 있으면 단축키 안내) ===================== */
const SET = (function () { let o = {}; try { o = JSON.parse(localStorage.getItem('dyc_set') || '{}') || {}; } catch (e) { } return Object.assign({ q: 'auto', pr: 0, diff: 1, sens: 1, fps: 1, cam: 1, snd: 1 }, o); })();
function setSave() { try { localStorage.setItem('dyc_set', JSON.stringify(SET)); } catch (e) { } }
function setApply() { const H = window.__menu3d; if (H) H.apply(SET); if (typeof CB !== 'undefined') CB.diff = SET.diff; }
function seg(key, opts, cur) { return '<div class="seg">' + opts.map(function (o) { return '<button class="btn' + (String(o[0]) === String(cur) ? ' pri' : '') + '" data-sk="' + key + '" data-sv="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
function openMainMenu() {
  const T = S.view === 'teacher', three = !!window.__menu3d;
  const B = function (id, ic, t, sm) { return '<button class="btn big mnb" data-mn="' + id + '"><span class="mi">' + ic + '</span>' + t + (sm ? '<small>' + sm + '</small>' : '') + '</button>'; };
  showModal(card('☰ 메뉴', '지금 하던 게임은 자동으로 저장돼요',
    '<div class="grid2 mnu">' + B('bag', '🎒', '가방') + B('quest', '📜', '의뢰') + B('map', '🗺️', '지도', '내 위치 보기') + B('chron', '🏯', '연대기') + B('guide', '🧭', '길 안내', '가까운 마을까지 자동으로') + B('hrs', '🐴', '말 도감', '야생마·명마·특수마 · 꾸미기') + (three ? B('ride', '🐴', window.__G3.G3.ride ? '말에서 내리기' : '말 타기', pl().horse ? '땅에서 훨씬 빨라요' : '마구간·들판에서 말을 구해요') : '') + B('emote', '😀', '표현하기', '이모티콘') + B('fuse', '🔧', '즉석 합성', '나뭇가지+돌·광석') +
    (three ? B('char', '🧑', '캐릭터 꾸미기', '이름·머리·피부색') : '') + B('set', '⚙️', '설정', '화질·난이도·조작') + B('help', '❓', '도움말', '조작법·게임 방법') + B('home', '🏠', '처음 화면으로', '저장·다시 시작') + '</div>' +
    '<div class="row"><button class="btn pri" data-act="close">▶ 게임으로 돌아가기</button></div>'));
}
function openSettings() {
  const three = !!window.__menu3d;
  showModal(card('⚙️ 설정', '바꾸면 바로 적용되고 기기에 저장돼요',
    (three ? '<h4>🖼️ 화질</h4><div class="ms">자동은 기기가 느리면 알아서 낮춰요. 태블릿이 끊기면 「낮음」을 써 보세요.</div>' + seg('q', [['auto', '자동'], ['low', '낮음'], ['mid', '보통'], ['high', '높음']], SET.q) +
      '<h4>🔍 화면 선명도</h4><div class="ms">높을수록 또렷하지만 배터리와 속도를 더 써요. 화질이 「자동」이면 자동으로 맞춰요.</div>' + seg('pr', [[0, '자동'], [0.75, '부드럽게'], [1, '보통'], [1.5, '선명하게'], [2, '아주 선명']], SET.pr) : '') +
    '<h4>🗡️ 난이도</h4><div class="ms">쉬움: 적 체력 낮음·큰 공격 약해짐 / 어려움: 적 체력 높음·맞은 뒤 무적 짧음</div>' + seg('diff', [[0, '🙂 쉬움'], [1, '😐 보통'], [2, '😤 어려움']], SET.diff) +
    (three ? '<h4>🎥 카메라 민감도</h4><div class="ms">화면을 밀 때 카메라가 도는 빠르기예요.</div>' + seg('sens', [[0.6, '느리게'], [1, '보통'], [1.5, '빠르게'], [2.1, '아주 빠르게']], SET.sens) +
      '<h4>📷 카메라 높이</h4><div class="ms">낮을수록 지평선과 하늘이 넓게 보이고, 높을수록 발밑이 잘 보여요.</div>' + seg('cam', [[0, '⬆️ 높게'], [1, '↔️ 보통'], [2, '⬇️ 낮게']], SET.cam) +
      '<h4>🔊 효과음</h4>' + seg('snd', [[1, '켜기'], [0, '끄기']], SET.snd) +
      '<h4>📊 속도(FPS) 표시</h4>' + seg('fps', [[1, '보이기'], [0, '숨기기']], SET.fps) : '') +
    '<div class="row"><button class="btn" data-mn="menu">← 메뉴로</button><button class="btn pri" data-act="close">닫기</button></div>'));
}
function openFuse() {
  const p = pl(), c = cbOf(p); p.gather = p.gather || {}; const st = c.stick || 0, has = function (k) { return p.gather[k] || 0; };
  showModal(card('🔧 즉석 합성', '무기가 부러져도 주변 재료로 싸워요',
    '<div class="note">' + (st > 0 ? '🌿 <b>' + stickName(c) + '</b> · 내구도 ' + st + '/18' : '🌿 몽둥이가 없어요. <b>무기가 다 부러진 뒤</b> 나무를 치면 나뭇가지를 주워요.') + '</div>' +
    '<div class="grid2 mnu"><button class="btn big mnb' + (st > 0 && !c.fz && has('stone') ? '' : ' dis') + '" data-fz="stone"><span class="mi">🪨</span>돌 붙이기<small>돌 ' + has('stone') + '개 · 공격 +1 · 내구 +6</small></button><button class="btn big mnb' + (st > 0 && !c.fz && has('ore') ? '' : ' dis') + '" data-fz="ore"><span class="mi">⛏️</span>광석 붙이기<small>광석 ' + has('ore') + '개 · 공격 +1.5 · 내구 +9</small></button><button class="btn big mnb' + (st > 0 && !c.fz && has('ingot') ? '' : ' dis') + '" data-fz="ingot"><span class="mi">🟫</span>청동 덩이 붙이기<small>덩이 ' + has('ingot') + '개 · 공격 +2.5 · 내구 +14</small></button><button class="btn big mnb' + (st > 0 && has('fiber') && st < 18 ? '' : ' dis') + '" data-wrap="1"><span class="mi">🧵</span>섬유로 묶기<small>풀섬유 ' + has('fiber') + '개 · 내구 +4</small></button></div>' +
    '<div class="ms">바위를 곡괭이로 캐면 돌과 광석이 나와요. 광석 2개와 목재 1개를 대장간 곁에서 구우면 청동 덩이가 돼요. 덤불을 치면 풀섬유가 나와요. 몽둥이는 한 번에 한 가지 재료만 붙일 수 있어요.</div><div class="row"><button class="btn" data-mn="menu">← 메뉴로</button><button class="btn pri" data-act="close">닫기</button></div>'));
}
function openHelp() {
  showModal(card('❓ 도움말', '터치 · 키보드',
    '<h4>📱 터치 조작 (태블릿·휴대폰)</h4><ul class="hl"><li><b>걷기</b>: 화면 <b>왼쪽 아래</b>를 누르고 밀어요. 누른 자리에 조이스틱이 생겨요.</li><li><b>카메라</b>: 화면 <b>오른쪽</b>을 손가락으로 밀어요.</li><li>⚔️ <b>공격</b>: 칼을 휘둘러요. 나무·바위 앞에서는 도끼로 캐요.</li><li>🛡️ <b>막기</b>: 누르고 있으면 방패를 들어요. 적이 때리기 직전에 누르면 튕겨내요.</li><li>💨 <b>구르기</b>: 적 공격을 피해요. 아슬아슬하게 피하면 시간이 느려져요.</li><li>🏹 <b>활</b>: 활을 쏴요. 🎯 <b>고정</b>: 가까운 적을 바라봐요. 🪁 <b>점프</b>: 점프하고, 높은 데서는 활강해요.</li><li>🗺️ 오른쪽 위 <b>작은 지도</b>를 누르면 큰 지도가 열려요.</li></ul>' +
    '<h4>⌨️ 키보드가 있을 때</h4><ul class="hl"><li><b>W A S D</b> 또는 방향키: 걷기 / <b>J · 스페이스</b>: 공격 / <b>K · Shift</b>: 구르기 / <b>L</b>: 막기</li><li><b>I</b>: 활 / <b>Z</b>: 적 고정 / <b>X</b>: 점프·활강 / <b>1 2 3</b>: 구운 고기·버섯·찌개 먹기 / <b>Esc</b>: 메뉴</li><li>마우스: 끌어서 카메라, 휠로 가까이·멀리</li></ul>' +
    '<h4>🌏 게임 방법</h4><ul class="hl"><li>걸어 다니며 마을·유적을 찾아요. 걸어 본 곳은 지도에서 밝아져요.</li><li>🪓 나무와 🪨 바위를 캐서 <b>재료</b>를 모아요. 대장간에서 칼·도끼를 <b>고치고 강화</b>할 수 있어요(무기는 쓰면 닳아요).</li><li>🔥 봉화탑에 오르면 주변의 야영지와 유적이 지도에 나타나요.</li><li>하트(❤️)가 다 닳으면 기절해요. 구운 고기·버섯·찌개로 회복해요.</li><li>시대 사건을 해결하면 다음 시대로 가문이 이어져요.</li></ul>' +
    '<div class="row"><button class="btn" data-mn="menu">← 메뉴로</button><button class="btn pri" data-act="close">닫기</button></div>'));
}
function openHome(step) {
  if (!step) { showModal(card('🏠 처음 화면으로', null, '<div class="note">원하는 것을 골라요.</div><div class="grid2 mnu"><button class="btn big mnb" data-mn="reload"><span class="mi">💾</span>저장하고 다시 불러오기<small>하던 게임 그대로 이어서 해요</small></button><button class="btn big mnb" data-mn="reset1"><span class="mi">🔁</span>처음부터 다시 시작<small>직업 고르기·캐릭터 만들기부터</small></button></div><div class="row"><button class="btn" data-mn="menu">← 메뉴로</button></div>')); return; }
  showModal(card('⚠️ 정말 처음부터 할까요?', null, '<div class="note bad">지금까지 모은 <b>가방·진행·지도 밝힌 곳이 모두 지워져요</b>. 되돌릴 수 없어요.</div><div class="row"><button class="btn" data-mn="menu">아니요, 돌아갈래요</button><button class="btn pri" style="background:#c0392b" data-mn="reset2">네, 지우고 처음부터</button></div>'));
}
function mnAct(id) {
  const H = window.__menu3d, go = function (f) { closeModal(true); setTimeout(f, 30); };
  if (id === 'bag') go(openBag); else if (id === 'quest') go(openQuests); else if (id === 'map') go(openMap); else if (id === 'chron') go(openChron);
  else if (id === 'emote') go(function () { $('emotePop').hidden = false; }); else if (id === 'ride') go(function () { if (window.__ride) window.__ride(); }); else if (id === 'guide') go(function () { if (window.__guide) window.__guide(); }); else if (id === 'char') go(function () { H.char(); }); else if (id === 'fuse') openFuse(); else if (id === 'set') openSettings(); else if (id === 'help') openHelp(); else if (id === 'home') openHome(0); else if (id === 'menu') openMainMenu();
  else if (id === 'reload') { GSM.saveNow(); location.reload(); } else if (id === 'reset1') openHome(1); else if (id === 'reset2') GSM.reset();
}
$('mc').addEventListener('click', function (e) {
  const fz = e.target.closest('[data-fz]'); if (fz) { if (wpFuse(pl(), fz.getAttribute('data-fz'))) openFuse(); return; }
  const wr = e.target.closest('[data-wrap]'); if (wr) { if (stickWrap(pl())) openFuse(); return; }
  const m = e.target.closest('[data-mn]'); if (m) { mnAct(m.getAttribute('data-mn')); return; }
  const b = e.target.closest('[data-sk]'); if (!b) return; const k = b.getAttribute('data-sk'), v = parseFloat(b.getAttribute('data-sv')); SET[k] = k === 'q' ? b.getAttribute('data-sv') : v; setSave(); setApply();
  b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('pri', x === b); });
});
window.__openMenu = openMainMenu; window.__SET = SET; window.__setApply = setApply;

/* ---- 시작 · 시대 전환 · 사건 결과 · 엔딩 ---- */
function jobPicker() { return '<div class="grid2">' + SKEYS.map(function (k) { return '<button class="btn big" data-act="job" data-j="' + k + '">' + JOBS[k].ic + ' ' + JOBS[k].n + '<small>' + STATS[k].n + '이(가) 높게 시작해요</small></button>'; }).join('') + '</div>'; }
function openWelcome() {
  const p = pl(); const e = ERAS[S.era - 1];
  showModal(card('🏯 ' + p.fam + '가문의 이야기', e.short + ' · ' + e.name,
    '<p class="lore">' + e.intro + '</p><div class="note">나는 <b>' + p.fam + '가문</b>의 ' + p.gen + '대손이에요. 어떤 인물로 살아 볼까요?</div>' + jobPicker(), true), true);
}
/* ---- 시대의 문 ---- */
function gateRow(p, era, it) { const ok = unHas(p, era, it.id); return '<div class="gate-r' + (ok ? ' ok' : '') + '"><span class="gi">' + unIcon(era, it) + '</span><span class="gn">' + esc(unName(era, it)) + (it.req && it.src === 'S' ? ' <em class="chk">확인 필요</em>' : '') + '</span><span class="gs">' + (ok ? '✅' : '⬜') + '</span></div>'; }
function openGate() {
  const p = pl(), e = S.era, pr = unProg(p, e), its = unItems(e); let b = '';
  b += '<p class="lore">이 시대의 <b>사건과 유적·유물</b>을 모두 경험하면 다음 시대의 문이 열려요. 한 번 열린 시대는 언제든 다시 갈 수 있어요.</p>';
  b += '<h4>📌 꼭 해야 해요 · ' + pr.done + '/' + pr.total + '</h4>' + bar(pr.total ? pr.done / pr.total * 100 : 0, pr.all ? '' : 'blue') + its.filter(function (it) { return it.req; }).map(function (it) { return gateRow(p, e, it); }).join('');
  b += '<h4>⭐ 더 알아보기 (선택) · ' + pr.bDone + '/' + pr.bTotal + '</h4>' + its.filter(function (it) { return !it.req; }).map(function (it) { return gateRow(p, e, it); }).join('');
  b += '<h4>🚪 시대 이동</h4><div class="grid2">';
  for (let n = 1; n <= 4; n++) {
    const sh = ERAS[n - 1].short + ' ' + ERAS[n - 1].name;
    if (n === e) b += '<button class="btn" disabled>▶ ' + sh + ' (지금)</button>';
    else if (n > p.eraOpen) b += '<button class="btn" disabled>🔒 ' + ERAS[n - 1].short + ' (' + (n === p.eraOpen + 1 ? '필수 항목을 모두 경험하면 열려요' : '앞 시대를 먼저 열어요') + ')</button>';
    else if (n > S.cap) b += '<button class="btn" disabled>🔒 ' + ERAS[n - 1].short + ' (선생님이 오늘은 닫아 두었어요)</button>';
    else b += '<button class="btn ' + (n > p.eraTop ? 'pri' : '') + '" data-act="egoto" data-e="' + n + '">' + (n > e ? '▶ ' : '◀ ') + sh + '</button>';
  }
  if (p.eraOpen >= 5) b += '<button class="btn pri" data-act="egoto" data-e="5">🏆 여행을 마치고 엔딩 보기</button>';
  b += '</div>';
  if (localStorage.getItem('dycSim') === '1') b += '<div class="note">🛠 시험용 <button class="btn" data-act="devdoor">문 바로 열기</button></div>';
  showModal(card('🚪 시대의 문', ERAS[e - 1].short + ' · ' + ERAS[e - 1].name, b));
}
function openEra() {
  const p = pl(); if (S.ended) return; const e = ERAS[S.era - 1], last = p.chron[p.chron.length - 1];
  let b = '<p class="lore">' + e.intro + '</p>';
  if (last) b += '<div class="note"><b>선대(' + last.gen + '대)의 기록</b>이 가문 연대기에 남았어요. 능력치의 일부(40%)와 엽전의 절반, 가보 보너스를 이어받았어요.</div><div class="chips">' + statsLine(p) + '<span class="chip">엽전 ' + p.coin + '</span></div>';
  b += '<h4>후손의 직업을 골라요</h4>' + jobPicker();
  showModal(card('🌅 ' + e.short + ' 시작! ' + e.name, e.period, b, true), true);
}
function openCrisisWin() {
  const p = pl(), c = ERAS[S.era - 1].crisis;
  showModal(card('🎉 ' + c.short + ' 성공!', c.title, '<p class="lore">' + c.win + '</p><div class="note">칭호 <b>🏅 ' + c.tname + '</b> · 엽전 +' + (p.reward || 0) + ' · ' + STATS[c.stat].n + ' +2</div><div class="row"><button class="btn pri" data-act="close">멋져요!</button></div>'));
  p.reward = 0;
}
function openEnding() {
  let b = '<p class="lore">고조선부터 조선까지, 4개 시대를 가문이 이어 왔어요. 우리 모둠의 가문 연대기를 확인해 보세요!</p>';
  S.players.forEach(function (p) { b += '<h4>' + p.fam + '가문</h4>' + p.chron.map(function (c) { return chronEntry(c, p); }).join(''); });
  showModal(card('🏆 동양사 연대기 — 여행의 끝', null, b));
}

/* ---- HUD ---- */
function locOf(p) { const n = nearNode(p, 210); return n ? n.n[S.era - 1] : (p.boat ? '바다 위 ⛵' : '들판'); }
function updateHUD() {
  const p = human(), e = ERAS[S.era - 1];
  $('hudL').innerHTML = '<div class="hl1"><b>' + p.fam + '가문</b> <span class="gen">' + (p.gen > 1 ? p.gen + '대 ' : '') + 'Lv ' + lvOf(p) + ' ' + JOBS[p.job].ic + (p.sp > 0 ? ' <em class="spt">⭐' + p.sp + '</em>' : '') + '</span></div>' +
    xpBarHtml(p) + '<div class="era" style="background:' + e.color + '">' + e.short + ' · ' + e.name + '</div>' +
    '<div class="sgrid">' + SKEYS.map(function (k) { return '<span title="' + STATS[k].n + '">' + STATS[k].ic + '<b>' + p.stats[k] + '</b></span>'; }).join('') + '</div>' + heartsHtml(p) + '<div class="coin">🪙 ' + p.coin + ' · 🪵' + bldWood(p) + ' 🪨' + bldStone(p) + (p.horse ? ' 🐴' : '') + '</div><div class="clk" id="clk">' + clockText() + '</div>';
  const bf = GSM.buffs();
  $('party').innerHTML = S.players.map(function (q) {
    return '<div class="prow' + (q.id === humanSlot() ? ' me' : '') + '"><i style="background:' + q.color + '"></i><span class="pn">' + q.fam + ' ' + JOBS[q.job].ic + '</span><span class="pl">' + esc(locOf(q)) + '</span></div>';
  }).join('') + '<div class="syn">' + (bf.jobs.mae ? '<span title="이동 속도 +15%">💰+속도</span>' : '') + (bf.jobs.ji ? '<span title="오답 방어">📚방어</span>' : '') + (bf.jobs.mu ? '<span title="협동 게이지 +20%">⚔️+협동</span>' : '') + (bf.jobs.jeong ? '<span title="엽전 +10%">🏛️+엽전</span>' : '') + '</div>';
  const g = lastGuide || guide(p); let top = '<div class="card gd">' + esc(g.text) + '</div>';
  const E = S.event, cr = e.crisis;
  if (E.active && !E.done && (E.near > 1 || (E.present || 0) > 0)) top += '<div class="card gg red"><b>⚠️ ' + esc(cr.title) + '</b>' + bar(E.gauge, 'red') + '<small>' + ((E.present || 0) >= 2 ? '힘을 합치는 중! ' + Math.floor(E.gauge) + '%' : '혼자서는 막기 어려워요! 2명 이상 모여요 (💬 도와줘!)') + '</small></div>';
  else if (S.coop && !S.coop.done) { const q = questById(S.coop.id); if ((S.coop.present || 0) > 0) top += '<div class="card gg"><b>🤝 ' + esc(q.title.replace('[협동] ', '')) + '</b>' + bar(S.coop.gauge, 'blue') + '<small>' + ((S.coop.present || 0) >= q.coop.n ? '함께 하는 중! ' + Math.floor(S.coop.gauge) + '%' : q.coop.n + '명 이상 모여야 해요') + '</small></div>'; }
  $('top').innerHTML = top;
  $('aiBtn').textContent = '🤖 AI 파티 ' + (S.aiOn ? 'ON' : 'OFF'); $('aiBtn').classList.toggle('on', S.aiOn);
  $('eraBtn').textContent = S.ended ? '🏆 끝' : '🚪 시대의 문' + (unProg(p, S.era).all && p.eraOpen > S.era ? ' ❗' : '');
  document.querySelectorAll('#simbar [data-view]').forEach(function (b) { b.classList.toggle('on', String(S.view) === b.dataset.view); });
  applySimMin();
  $('hudL').hidden = $('hudR').hidden = $('top').hidden = $('bottom').hidden = $('joy').hidden = S.view === 'teacher';
}
/* ---- 교사 대시보드 ---- */
function renderTeacher() {
  const e = ERAS[S.era - 1]; const nm = function (id) { return NODEMAP[id].n[S.era - 1]; };
  const live = S.players.reduce(function (s, p) { return s + p.deeds.filter(function (d) { return d.era === S.era; }).length; }, 0);
  let h = '<div class="trow0"><div><div class="mt">👩‍🏫 교사 대시보드</div><div class="ms">학급 코드를 학생에게 알려 주세요</div></div><div class="code">' + S.code + '</div><button class="btn" data-act="reset">🔄 처음부터</button></div>';
  h += '<div class="tgrid"><div class="card tc"><h4>🕰️ 학생별 시대 현황</h4><table class="era-tb"><tr><th>가문</th><th>지금</th><th>열린 시대</th><th>필수 항목</th></tr>' + S.players.map(function (q) { const pr = unProg(q, q.era); return '<tr><td>' + esc(q.fam) + '</td><td>' + ERAS[q.era - 1].short + '</td><td>' + Math.min(4, q.eraOpen) + '시대까지' + (q.eraOpen > 4 ? ' · 엔딩' : '') + '</td><td>' + pr.done + '/' + pr.total + '</td></tr>'; }).join('') + '</table>' +
    '<h4>🔒 오늘은 몇 시대까지?</h4><div class="eras">' + ERAS.map(function (x) { return '<button class="ebtn ' + (x.id <= S.cap ? 'now' : 'lock') + '" data-act="capset" data-cap="' + x.id + '"><b>' + x.short + '</b><small>' + x.name + '</small><span>' + (x.id <= S.cap ? '✅ 열림' : '🔒 오늘은 닫힘') + '</span></button>'; }).join('') + '</div>' +
    '<div class="note">학생은 각자 자기 속도로 시대의 문을 열어요(필수 항목을 모두 경험하면 열림). 선생님은 진행을 보고, 필요하면 위에서 오늘 갈 수 있는 시대의 끝을 정해요. 시대를 대신 넘기는 버튼은 없어요.</div></div>' +
    '<div class="card tc"><h4>📣 수업 집중</h4><button class="btn big1 ' + (S.focus ? 'warn' : '') + '" data-act="focusT">' + (S.focus ? '🔔 집중 모드 켜짐 — 눌러서 끄기' : '🔕 집중 모드 켜기 (모든 학생 화면 잠금)') + '</button><div class="note">켜면 학생 화면에 “선생님의 말씀을 들어주세요”가 뜨고 조작이 잠겨요.</div>' +
    '<h4>📋 진행 소식</h4><div class="feed">' + (S.log.length ? S.log.map(function (l) { return '<div>• ' + esc(l.s) + '</div>'; }).join('') : '<div class="note">아직 소식이 없어요. 학생 시점으로 전환해 플레이해 보세요.</div>') + '</div></div></div>';
  h += '<h4>👥 1~7모둠 현황 <small>(1모둠만 실시간 · 2~7모둠은 시뮬레이션)</small></h4><div class="groups">';
  const c = e.crisis;
  h += '<div class="card gcard live"><div class="gt">1모둠 <span class="tag ok">실시간</span></div><div>접속 ' + S.players.length + '/4명</div><div class="gl">📍 ' + esc(S.players.map(function (p) { return p.fam + ':' + locOf(p); }).join(' · ')) + '</div><div>📜 업적 ' + live + '개</div><div>⚠️ ' + esc(c.short) + ' ' + (S.event.done ? '해결 ✅' : S.event.active ? '진행 중' : '발생 전') + '</div>' + bar(S.event.gauge, 'red') + '<button class="btn" data-act="view" data-v="0">▶ 학생 시점 보기</button></div>';
  S.groups.forEach(function (g) { h += '<div class="card gcard"><div class="gt">' + g.no + '모둠 <span class="tag">시뮬</span></div><div>접속 ' + g.m + '/4명</div><div class="gl">📍 ' + esc(nm(g.loc)) + '</div><div>📜 업적 ' + g.q + '개</div><div>⚠️ ' + (g.done ? '해결 ✅' : '진행 중') + '</div>' + bar(g.g, 'red') + '</div>'; });
  h += '</div>';
  $('tin').innerHTML = h;
}


/* ---- 탐험: 상호작용 · 유물 · 마을 사람 · 유적 퍼즐 ---- */
function doInteract() {
  if (M.open || S.view === 'teacher') return; const p = human(), poi = nearPOI(p);
  if (poi) { if (poi.k === 'dig') openDig(poi.o); else if (poi.k === 'npc') openNpc(poi.o); else if (poi.k === 'animal') openAnimal(poi.o); else if (poi.k === 'fish') openFish(poi.o.water); else if (poi.k === 'beacon') beaconLight(poi.o); else if (poi.k === 'merchant') openMerchant(poi.o); else if (poi.k === 'relic') openRelic(poi.o); else openRuin(poi.o); return; }
  const n = nearNode(p, 130); if (n) UI.openNode(n.id);
}
function openDig(o) {
  const p = pl(), r = GSM.dispatch('DIG', { slot: p.id, id: o.id }); if (!r) { UI.toast('조금 더 가까이 가 보세요.'); return; }
  const rel = r.rel;
  let b = '<div class="qcard"><div class="face">' + rel.ic + '</div><div class="qb"><div class="qtt">' + esc(rel.n) + '</div><div class="say">' + esc(rel.d) + '</div></div></div>';
  b += '<div class="chips"><span class="chip gold">🪙 엽전 +' + r.coin + '</span><span class="chip">📜 유물 도감 ' + p.relics.length + '/24</span></div>';
  if (r.title) b += '<div class="fb good"><b>🏅 칭호 「' + esc(r.title) + '」</b>을 얻었어요! 이번 시대의 숨은 유적을 모두 찾았어요. 지력 +1</div>';
  else b += '<div class="note">이번 시대에 아직 ' + r.left + '곳의 숨은 유적이 남아 있어요. 🧭 탐지 글자가 가까울수록 진하게 알려 줘요.</div>';
  b += '<div class="row"><button class="btn pri" data-act="close">계속하기</button></div>';
  showModal(card('✨ 유물을 발견했어요!', ERAS[S.era - 1].short + ' · 땅속에서 나왔어요', b));
}
function npcHtml(n) {
  const p = pl(), d = n.def, st = npcState(p, d.id), who = d.who[S.era - 1], ic = d.ic[S.era - 1];
  let say = d.say, body = '';
  if (d.kind === 'gather') {
    const chips = Object.keys(d.need).map(function (k) { const have = p.gather[k] || 0; return '<span class="chip' + (have >= d.need[k] ? ' gold' : '') + '">' + GKIND[k].ic + ' ' + GKIND[k].n + ' ' + have + '/' + d.need[k] + '</span>'; }).join('');
    const enough = Object.keys(d.need).every(function (k) { return (p.gather[k] || 0) >= d.need[k]; });
    if (st === 'done') { say = '덕분에 큰 도움이 되었어요. 정말 고마워요!'; body = ''; }
    else body = '<div class="chips">' + chips + '</div><div class="note">들판을 걸으면 ' + Object.keys(d.need).map(function (k) { return GKIND[k].ic; }).join('') + ' 이(가) 반짝여요. 가까이 가면 저절로 주워요.</div><div class="row"><button class="btn pri" data-act="npcgive" data-id="' + d.id + '"' + (enough ? '' : ' disabled') + '>건네주기</button></div>';
  } else {
    const t = nname(d.to);
    if (st === 'done') say = '무사히 전해졌다고 들었어요. 고마워요!';
    else if (st === 'active') { say = '✉️ 편지를 <b>' + esc(t) + '</b>에 전해 주세요. 그 마을 광장 가까이에 가면 저절로 전해져요.'; }
    else body = '<div class="note">목적지: <b>' + esc(t) + '</b> ' + (NODEMAP[d.to].reg !== NODEMAP[d.home].reg ? '· 바다를 건너야 해요(돛단배)!' : '') + '</div><div class="row"><button class="btn pri" data-act="npcaccept" data-id="' + d.id + '">편지 받기</button></div>';
  }
  const rw = st === 'done' ? '' : '<div class="rw">보상: 엽전 ' + d.r.coin + ' · ' + STATS[d.r.stat].n + ' +1</div>';
  return '<div class="qcard"><div class="face">' + ic + '</div><div class="qb"><div class="qtt">' + esc(who) + '</div><div class="say">' + (say.indexOf('<b>') >= 0 ? say : esc(say)) + '</div>' + rw + '</div></div>' + body;
}
function openNpc(n) { M.npcId = n.id; showModal(card('💬 ' + esc(n.def.who[S.era - 1]), nname(n.def.home), npcHtml(n))); }

/* ---- 살아 있는 세계: 낚시 · 동물 친구 · 축제 ---- */
function fishBody() {
  const Z = FX, rain = weatherOf(clockInfo().day) === 'rain';
  let msg, btn;
  if (Z.st === 'idle') { msg = '찌를 던지고 기다려요. 🐟가 물면 재빨리 당겨요!' + (rain ? ' 🌧️ 비 오는 날은 큰 물고기가 잘 물어요.' : ''); btn = '🎣 던지기'; }
  else if (Z.st === 'wait') { msg = '…기다리는 중… 찌를 잘 보세요 💧'; btn = '🌊 기다려요…'; }
  else if (Z.st === 'bite') { msg = '❗ 입질이 왔어요! 지금 당겨요!'; btn = '✊ 당기기!'; }
  else { msg = Z.msg; btn = '🎣 다시 던지기'; }
  return '<div class="qcard"><div class="face">' + (Z.st === 'bite' ? '❗' : '🎣') + '</div><div class="qb"><div class="qtt">' + (Z.water === 'sea' ? '바다 낚시' : '강 낚시') + '</div><div class="say" id="fishMsg">' + msg + '</div></div></div>' +
    '<div class="row"><button class="btn pri" data-act="cast" id="fishBtn"' + (Z.st === 'wait' ? ' disabled' : '') + '>' + btn + '</button><button class="btn" data-act="close">그만하기</button></div>';
}
function fishDraw() { const m = $('fishMsg'); if (!m) return; const p = pl(); $('mc').innerHTML = card('🎣 낚시', '물가에서 ' + (FX.water === 'sea' ? '바다' : '강') + ' 물고기를 잡아요 · 도감 ' + Object.keys(p.fish).length + '/12', fishBody()); }
function openFish(water) { FX = { water: water, st: 'idle', msg: '', tm: 0 }; showModal(card('🎣 낚시', '물가에서 ' + (water === 'sea' ? '바다' : '강') + ' 물고기를 잡아요 · 도감 ' + Object.keys(pl().fish).length + '/12', fishBody())); }
function fishCast() {
  const Z = FX; if (!Z) return; const p = pl();
  if (Z.st === 'wait') return;
  if (Z.st === 'bite') {
    clearTimeout(Z.tm); const r = GSM.dispatch('FISH', { slot: p.id, water: Z.water }), f = r.fish;
    Z.st = 'done'; Z.msg = josaEul(f.n).replace(f.n, '<b>' + f.n + '</b>') + ' 낚았어요! ' + f.ic + ' 🪙 +' + r.coin + (r.first ? ' · ✨ 새로 도감에 올랐어요(' + r.kinds + '/12)' : '') + (r.title ? '<br>🏅 칭호 「' + esc(r.title) + '」 획득! 정 +1' : ''); fishDraw(); return;
  }
  Z.st = 'wait'; fishDraw(); const rain = weatherOf(clockInfo().day) === 'rain';
  Z.tm = setTimeout(function () {
    if (FX !== Z || !M.open) return; Z.st = 'bite'; fishDraw();
    Z.tm = setTimeout(function () { if (FX !== Z || !M.open || Z.st !== 'bite') return; Z.st = 'done'; Z.msg = '😢 놓쳤어요… 입질이 올 때 바로 당겨 보세요!'; fishDraw(); }, rain ? 1700 : 1300);
  }, 1500 + Math.random() * 2000);
}
function openAnimal(a) {
  const p = pl(), K = AKIND[a.kind], have = foodCount(p);
  let b = '<div class="qcard"><div class="face">🐾</div><div class="qb"><div class="qtt">' + K.n + '</div><div class="say">' + esc(K.d) + '</div></div></div>' +
    '<div class="chips"><span class="chip">🌿 약초 ×' + (p.gather.herb || 0) + '</span><span class="chip">🐚 조개 ×' + (p.gather.shell || 0) + '</span></div>' +
    '<div class="note">약초나 조개를 먹이로 주면 친구가 돼요. 친구가 되면 졸졸 따라다녀요! (도감 ' + p.pets.length + '/6)</div>' +
    '<div class="row"><button class="btn pri" data-act="feed" data-id="' + a.id + '"' + (have < 1 ? ' disabled' : '') + '>🍃 먹이 주기</button><button class="btn" data-act="close">다음에</button></div>';
  showModal(card('🐾 야생 동물을 만났어요', '조심조심 다가가 봐요', b));
}
function openFriend(r) {
  const K = AKIND[r.kind]; let b = '<div class="qcard"><div class="face">💞</div><div class="qb"><div class="qtt">' + josaWa(K.n) + ' 친구가 됐어요!</div><div class="say">' + esc(K.d) + '</div></div></div><div class="chips">' + (r.first ? '<span class="chip gold">🪙 엽전 +' + r.coin + '</span>' : '<span class="chip">이미 도감에 있는 친구예요</span>') + '</div>';
  if (r.title) b += '<div class="fb good"><b>🏅 칭호 「' + esc(r.title) + '」</b> 매력 +1</div>';
  b += '<div class="row"><button class="btn pri" data-act="close">좋아요</button></div>'; showModal(card('💞 새 친구', null, b));
}
UI.festIntro = function (f) {
  if (M.open) return; const F = f.f;
  let b = '<div class="qcard"><div class="face">' + F.ic + '</div><div class="qb"><div class="qtt">오늘은 ' + F.n + '!</div><div class="say">' + esc(F.fact) + '</div></div></div><div class="note">마을 둘레에 떨어진 <b>' + F.item + '</b> 5개를 주우면 잔치를 즐길 수 있어요. 🏮 등불이 걸린 마을 근처를 찾아보세요.</div><div class="row"><button class="btn pri" data-act="close">알겠어요</button></div>';
  showModal(card(F.ic + ' 계절 축제', null, b));
};

function openRuin(r) {
  const p = pl(); const cleared = p.ruins.indexOf(S.era + r.id) >= 0;
  M.puz = puzInit(r); M.puz.cleared = cleared; renderPuz();
}
function puzInit(r) {
  const era = S.era, reg = r.reg;
  if (reg === 'kr') return { id: r.id, reg: reg, t: 'order', pool: shuffle(PZ_ORDER[era].map(function (t, i) { return { t: t, i: i }; })), seq: [], msg: '', solved: false };
  if (reg === 'cn') { const pr = PZ_MATCH[era]; return { id: r.id, reg: reg, t: 'match', left: pr.map(function (q, i) { return { t: q[0], i: i }; }), right: shuffle(pr.map(function (q, i) { return { t: q[1], i: i }; })), sel: -1, done: [], msg: '', solved: false }; }
  const towns = shuffle(NODES.filter(function (n) { return n.t === 'town'; })).slice(0, 4);
  return { id: r.id, reg: reg, t: 'place', cards: towns.map(function (n) { return { name: n.n[era - 1], reg: n.reg, ans: '', bad: '' }; }), msg: '', solved: false };
}
function puzHtml(Z) {
  let h = '';
  if (Z.t === 'order') {
    h += '<p class="lore">📜 <b>오래된 일부터 차례대로</b> 눌러 보세요.</p>';
    h += Z.seq.map(function (c, k) { return '<div class="note"><b>' + (k + 1) + '.</b> ' + esc(c.t) + '</div>'; }).join('');
    if (!Z.solved) { h += '<div class="choices">' + Z.pool.filter(function (c) { return Z.seq.indexOf(c) < 0; }).map(function (c) { return '<button class="btn choice" data-act="pz" data-a="pick" data-i="' + c.i + '"' + (Z.wrong ? ' disabled' : '') + '>' + esc(c.t) + '</button>'; }).join('') + '</div>'; }
    if (Z.wrong) h += '<div class="fb bad"><b>순서가 조금 달라요!</b> 괜찮아요, 다시 해 볼까요?</div><div class="row"><button class="btn" data-act="pz" data-a="reset">다시 하기</button></div>';
  } else if (Z.t === 'match') {
    h += '<p class="lore">🔗 왼쪽을 누른 다음, 알맞은 설명을 오른쪽에서 눌러 보세요.</p><div class="grid2"><div>';
    Z.left.forEach(function (c) { const dn = Z.done.indexOf(c.i) >= 0; h += '<button class="btn choice' + (dn ? ' right' : '') + (Z.sel === c.i ? ' on' : '') + '" style="width:100%;margin:3px 0" data-act="pz" data-a="l" data-i="' + c.i + '"' + (dn ? ' disabled' : '') + '>' + esc(c.t) + '</button>'; });
    h += '</div><div>'; Z.right.forEach(function (c) { const dn = Z.done.indexOf(c.i) >= 0; h += '<button class="btn choice' + (dn ? ' right' : '') + '" style="width:100%;margin:3px 0" data-act="pz" data-a="r" data-i="' + c.i + '"' + (dn ? ' disabled' : '') + '>' + esc(c.t) + '</button>'; }); h += '</div></div>';
    if (Z.msg) h += '<div class="fb bad">' + esc(Z.msg) + '</div>';
  } else {
    h += '<p class="lore">🗺️ 이 고장은 <b>어느 나라</b>에 있을까요?</p>';
    Z.cards.forEach(function (c, k) {
      h += '<div class="qcard"><div class="qb"><div class="qtt">' + esc(c.name) + '</div><div class="chips">' + ['kr', 'cn', 'jp'].map(function (r) { const ok = c.ans === r, bad = c.bad === r; return '<button class="btn choice' + (ok ? ' right' : '') + (bad ? ' wrong' : '') + '" data-act="pz" data-a="c" data-i="' + k + '" data-v="' + r + '"' + (c.ans ? ' disabled' : '') + '>' + REGN2[r] + '</button>'; }).join('') + '</div></div></div>';
    });
  }
  if (Z.solved) {
    const rw = Z.reward; h += '<div class="fb good"><b>🎉 유적 문이 열렸어요!</b> ' + (Z.t === 'order' ? '<br>' + PZ_ORDER[S.era].map(function (t, i) { return (i + 1) + '. ' + esc(t); }).join('<br>') : '') + '</div>';
    if (rw) h += '<div class="chips"><span class="chip gold">🪙 엽전 +' + rw.coin + '</span><span class="chip">' + STATS[rw.stat].ic + ' ' + STATS[rw.stat].n + ' +1</span></div>' + (rw.title ? '<div class="fb good"><b>🏅 칭호 「' + esc(rw.title) + '」</b> 세 곳의 유적을 모두 열었어요! 정치 +1</div>' : '');
    else h += '<div class="note">이미 열었던 유적이라 연습으로 풀었어요. (보상은 시대마다 한 번)</div>';
    h += '<div class="row"><button class="btn pri" data-act="close">계속하기</button></div>';
  }
  return h;
}
function renderPuz() { const Z = M.puz; showModal(card('🧩 유적 문 · ' + ({ kr: '순서 퍼즐', cn: '짝 맞추기', jp: '지도 퍼즐' })[Z.reg], (Z.cleared ? '✅ 이미 연 적이 있어요(연습 가능)' : '퍼즐을 풀면 보물이 나와요') + ' · 틀려도 괜찮아요', puzHtml(Z))); M.puz = Z; }
function puzSolve(Z) { Z.solved = true; if (!Z.cleared) Z.reward = GSM.dispatch('RUIN_OK', { slot: pl().id, id: Z.id }); }
function puzAct(el) {
  const Z = M.puz; if (!Z || Z.solved) return; const a = el.dataset.a, i = +el.dataset.i;
  if (Z.t === 'order') {
    if (a === 'reset') { Z.seq = []; Z.wrong = false; Z.pool = shuffle(Z.pool); }
    else if (a === 'pick') { const c = Z.pool.filter(function (x) { return x.i === i; })[0]; if (c && Z.seq.indexOf(c) < 0 && !Z.wrong) { Z.seq.push(c); if (Z.seq.length === Z.pool.length) { if (Z.seq.every(function (x, k) { return x.i === k; })) puzSolve(Z); else Z.wrong = true; } } }
  } else if (Z.t === 'match') {
    if (a === 'l') { Z.sel = i; Z.msg = ''; }
    else if (a === 'r') { if (Z.sel < 0) Z.msg = '먼저 왼쪽 글자를 눌러 주세요.'; else if (i === Z.sel) { Z.done.push(i); Z.sel = -1; Z.msg = ''; if (Z.done.length === Z.left.length) puzSolve(Z); } else { Z.msg = '짝이 아니에요. 다시 골라 보세요!'; Z.sel = -1; } }
  } else if (a === 'c') {
    const c = Z.cards[i]; const v = el.dataset.v; if (c.ans) return; if (v === c.reg) c.ans = v; else c.bad = v;
    if (Z.cards.every(function (x) { return x.ans; })) puzSolve(Z);
  }
  renderPuz();
}
/* 시뮬레이터 바 접기: 교사 화면에서는 항상 펼침 */
let simMin = !(function () { try { return localStorage.getItem('dycSim') === '1'; } catch (e) { return false; } })();   /* 수업 시뮬레이터 바는 개발·시연용이라 처음부터 접어 둔다(🛠 ▶ 로 펼침). 2026-12-12 사용자 결정 */
function applySimMin() { const m = simMin && S.view !== 'teacher'; document.body.classList.toggle('simmin', m); $('simTg').textContent = m ? '🛠 ▶' : '🛠 ◀'; }
$('simTg').addEventListener('click', function () { simMin = !simMin; applySimMin(); });
/* ---- 이벤트 위임 ---- */
document.addEventListener('click', function (ev) {
  const el = ev.target.closest('[data-act],[data-view],[data-emote]'); if (!el) return;
  if (el.dataset.view != null) { const v = el.dataset.view === 'teacher' ? 'teacher' : +el.dataset.view; GSM.dispatch('SET_VIEW', { view: v }); return; }
  if (el.dataset.emote) { GSM.dispatch('EMOTE', { slot: human().id, k: el.dataset.emote }); $('emotePop').hidden = true; return; }
  const a = el.dataset.act, p = pl();
  switch (a) {
    case 'close': closeModal(true); break;
    case 'tab': M.tab = el.dataset.t; M.quiz = null; renderNode(); break;
    case 'accept': GSM.dispatch('ACCEPT', { slot: p.id, qid: el.dataset.q }); renderNode(); break;
    case 'train': { const r = remaining(p, el.dataset.s); if (!r.length) break; const i = pick(r); startQuiz('train', QUIZ[S.era][i], 't:' + S.era + ':' + el.dataset.s + ':' + i, el.dataset.s); break; }
    case 'doquest': { const q = questById(el.dataset.q); startQuiz('quest', q.q, 'q:' + q.id, q.q.s, q.id); break; }
    case 'ans': answer(+el.dataset.i); break;
    case 'pz': puzAct(el); break;
    case 'npcgive': { const ok = GSM.dispatch('NPC_GIVE', { slot: p.id, id: el.dataset.id }); const n = expEra(S.era).npc.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!ok) UI.toast('아직 재료가 부족해요.'); openNpc(n); break; }
    case 'npcaccept': { GSM.dispatch('NPC_ACCEPT', { slot: p.id, id: el.dataset.id }); const n = expEra(S.era).npc.filter(function (x) { return x.id === el.dataset.id; })[0]; openNpc(n); break; }
    case 'hint': { const Z = M.quiz; if (!Z || Z.hint) break; const free = p.stats.ji >= 12; if (!free) { if (p.coin < 10) { UI.toast('엽전이 부족해요.'); break; } p.coin -= 10; }
      const wrongs = Z.q.c.map(function (_, i) { return i; }).filter(function (i) { return i !== Z.q.a && Z.hid.indexOf(i) < 0; }); if (wrongs.length > 1) Z.hid.push(pick(wrongs)); Z.hint = true; UI.emit('hud'); renderNode(); break; }
    case 'qdone': { const n = M.node; M.quiz = null; if (S.view !== 'teacher') { if (S.ended) closeModal(true); else UI.openNode(n, M.tab === 'do' ? undefined : M.tab); } break; }
    case 'buy': GSM.dispatch('BUY', { slot: p.id, good: el.dataset.g }); break;
    case 'sell': GSM.dispatch('SELL', { slot: p.id, good: el.dataset.g }); break;
    case 'craft': GSM.dispatch('CRAFT', { slot: p.id }); break;
    case 'horse': case 'hbuy': if (hrBuy(p, el.dataset.h || 'b1')) { renderNode(); } break;
    case 'hrs': openHorses(); break;
    case 'hride': { const H = hrInit(p); hrEquip(p, H.cur === el.dataset.h ? null : el.dataset.h); GSM.saveNow(); openHorses(); break; }
    case 'hsty': { hrInit(p).sty[el.dataset.k] = +el.dataset.i; GSM.saveNow(); openHorses(); break; }
    case 'gohome': homeEnter(el.dataset.node); break;
    case 'buyhome': { const nd = el.dataset.node, pp = pl(); if (HM.buyAsk !== nd) { HM.buyAsk = nd; renderNode(); break; } HM.buyAsk = null; if (pp.coin < homeNextPrice(pp)) { UI.toast('엽전이 부족해요. (' + homeNextPrice(pp) + '냥 필요)'); renderNode(); break; } if (GSM.dispatch('HOME_BUY', { slot: pp.id, node: nd })) UI.toast('🏡 새 집을 샀어요! 꾸며 보세요.'); renderNode(); break; }
    case 'skill': skPick(p, el.dataset.s); openGrowth(); break;
    case 'gtab': openGrowth(el.dataset.t); break;
    case 'gwear': gearWear(p, el.dataset.s, el.dataset.g); openGrowth('gear'); break;
    case 'gauto': gearAutoToggle(p); openGrowth('gear'); break;
    case 'msell': { const r = GSM.dispatch('FSELL', { slot: p.id }); UI.toast(r && r.coin ? '💰 엽전 +' + r.coin : '팔 물건이 없어요.'); openMerchant(); break; }
    case 'mbuy': { const r = GSM.dispatch('FBUY', { slot: p.id, what: el.dataset.w }); UI.toast(r && r.ok ? '샀어요!' : r && r.need ? '엽전이 모자라요 (' + r.need + ' 필요)' : '이미 가득해요.'); openMerchant(); break; }
    case 'rescue': GSM.dispatch('RESCUE', { slot: p.id }); closeModal(true); UI.toast('가까운 마을로 왔어요!'); break;
    case 'petsel': p.pet = el.dataset.k; p.petPos = null; openBag(); break;
    case 'cast': fishCast(); break;
    case 'feed': { const r = GSM.dispatch('FEED', { slot: p.id, id: +el.dataset.id }); if (r && r.need) UI.toast('먹이(약초 🌿 또는 조개 🐚)가 필요해요. 채집해 오세요!'); else if (r) openFriend(r); break; }
    case 'job': { GSM.dispatch('PICK_JOB', { slot: p.id, job: el.dataset.j }); closeModal(true); break; }
    case 'nexterA': if (confirm('모든 학생을 다음 시대로 넘길까요? (되돌릴 수 없어요)')) GSM.dispatch('NEXT_ERA'); break;
    case 'egoto': { const to = +el.dataset.e, first = to === 5 || to > p.eraTop; if (first && !confirm(to === 5 ? '여행을 마치고 엔딩을 볼까요?' : '새 시대로 가면 후손이 능력치 일부(40%)와 엽전 절반을 이어받아요. 갈까요?')) break; closeModal(true); GSM.dispatch('ERA_GO', { slot: p.id, era: to }); break; }
    case 'gate': openGate(); break;
    case 'capset': GSM.dispatch('ERA_CAP', { cap: +el.dataset.cap }); break;
    case 'devdoor': GSM.dispatch('NEXT_ERA'); closeModal(true); break;
    case 'focusT': GSM.dispatch('TOGGLE_FOCUS'); renderTeacher(); break;
    case 'view': GSM.dispatch('SET_VIEW', { view: +el.dataset.v }); break;
    case 'reset': if (confirm('저장된 진행을 지우고 처음부터 다시 시작할까요?')) GSM.reset(); break;
  }
});
$('modal').addEventListener('click', function (e) { if (e.target === $('modal')) closeModal(); });
$('aiBtn').addEventListener('click', function () { GSM.dispatch('TOGGLE_AI'); });
$('eraBtn').addEventListener('click', function () { if (S.ended || S.view === 'teacher') return; openGate(); });
$('bBag').addEventListener('click', openBag); $('bQuest').addEventListener('click', openQuests); $('bChron').addEventListener('click', openChron); $('bMap').addEventListener('click', openMap);
$('bChat').addEventListener('click', function () { $('emotePop').hidden = !$('emotePop').hidden; });
$('interact').addEventListener('click', doInteract);

UI.on('hud', updateHUD); UI.on('market', function () { if (M.open && M.node && M.tab === 'market' && !M.quiz) renderNode(); });
UI.on('view', function () {
  $('teacher').hidden = S.view !== 'teacher'; if (S.view === 'teacher') renderTeacher(); closeModal(true); $('emotePop').hidden = true;
  if (S.view !== 'teacher') { const p = human(); cam.x = p.x; cam.y = p.y; if (S.ended) openEnding(); else if (!p.jobChosen) { if (p.gen === 1 && S.era === 1) openWelcome(); else openEra(); } }
  updateHUD(); $('focus').hidden = !(S.focus && S.view !== 'teacher');
});
UI.on('focus', function () { $('focus').hidden = !(S.focus && S.view !== 'teacher'); });
UI.on('era', function () { closeModal(true); if (S.view === 'teacher') renderTeacher(); else if (!human().jobChosen) openEra(); else { cam.x = human().x; cam.y = human().y; } updateHUD(); UI.toast('시대 이동! ' + ERAS[S.era - 1].name); });
UI.on('door', function () { const p = human(), e = S.era; updateHUD(); if (S.view === 'teacher' || M.open) { UI.toast('🚪 시대의 문이 열렸어요!'); return; } showModal(card('🚪 시대의 문이 열렸어요!', ERAS[e - 1].short + ' 필수 항목을 모두 경험했어요', '<p class="lore">' + (e < 4 ? ERAS[e].short + '(' + ERAS[e].name + ')으로 갈 수 있어요. 더 알아보고 싶으면 이 시대에 머물러도 괜찮아요.' : '모든 시대를 지나왔어요! 여행을 마치고 엔딩을 볼 수 있어요.') + '</p><div class="row"><button class="btn" data-act="close">조금 더 있을래요</button><button class="btn pri" data-act="gate">시대의 문 열기</button></div>')); });
UI.on('unlock', function (d) { const p = human(), it = unItems(d.era).filter(function (x) { return x.id === d.id; })[0]; if (S.view !== 'teacher' && it) { const pr = unProg(p, d.era); UI.toast('📖 ' + unName(d.era, it) + ' 경험!' + (it.req ? ' (필수 ' + pr.done + '/' + pr.total + ')' : ' (더 알아보기)')); } updateHUD(); });
UI.on('crisis', function () { const p = human(); if (S.view !== 'teacher' && p.evDone && p.reward) { if (!M.mand) openCrisisWin(); } else UI.toast('🎉 친구들이 시대 위기 사건을 해결했어요!'); updateHUD(); });
UI.on('coop', function () { const p = human(); if (S.view !== 'teacher' && p.coopWin && !M.mand) { const q = questById(p.coopWin); p.coopWin = null; showModal(card('🤝 협동 의뢰 성공!', null, '<p class="lore">' + q.win + '</p><div class="note">보상: 엽전 ' + q.r.coin + ' · ' + STATS[q.r.stat].n + ' +1</div><div class="row"><button class="btn pri" data-act="close">좋아요!</button></div>')); } else UI.toast('🤝 협동 의뢰 성공!'); updateHUD(); });
UI.on('ending', function () { closeModal(true); if (S.view === 'teacher') renderTeacher(); openEnding(); });

/* ---- 입력: 탭 이동, 조이스틱, 키보드 ---- */
let down = null;
cv.addEventListener('pointerdown', function (e) { if (S.view === 'teacher' || S.focus || M.open) return; down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
cv.addEventListener('pointerup', function (e) {
  if (!down) return; const d = down; down = null; if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14 || performance.now() - d.t > 600) return;
  const p = human(); if (BLD.mode) { bldTap(e.clientX, e.clientY); return; } let hit = null, bd = 90 * 90;
  NODES.forEach(function (n) { const X = sx(n.x), Y = sy(n.y - 50); const dd = (X - e.clientX) * (X - e.clientX) + (Y - e.clientY) * (Y - e.clientY); if (dd < bd) { bd = dd; hit = n; } });
  if (hit) { if (Math.hypot(hit.x - p.x, hit.y - p.y) < 130) UI.openNode(hit.id); else GSM.dispatch('MOVE_TO', { slot: p.id, x: hit.x, y: hit.y + 60, node: hit.id }); }
  else GSM.dispatch('MOVE_TO', { slot: p.id, x: cam.x + (e.clientX - vw / 2) / cam.z, y: cam.y + (e.clientY - vh / 2) / cam.z });
});
(function joystick() {
  const j = $('joy'), k = $('knob'); let id = null; const R = 38;
  function set(e) { const r = j.getBoundingClientRect(); let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const m = Math.hypot(dx, dy); if (m > R) { dx = dx / m * R; dy = dy / m * R; } k.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; if (S.focus || S.view === 'teacher') return; human().joy = { x: dx / R, y: dy / R }; }
  j.addEventListener('pointerdown', function (e) { id = e.pointerId; j.setPointerCapture(id); set(e); e.preventDefault(); });
  j.addEventListener('pointermove', function (e) { if (e.pointerId === id) set(e); });
  function end(e) { if (e.pointerId !== id) return; id = null; k.style.transform = ''; S.players.forEach(function (p) { p.joy = null; }); }
  j.addEventListener('pointerup', end); j.addEventListener('pointercancel', end);
})();
/* 떠 있는 조이스틱: 화면 왼쪽을 손가락으로 끌면 그 자리에 조이스틱이 생겨요(짧게 톡 누르면 기존대로 걸어가기) */
(function floatJoy() {
  const j = $('joy'), k = $('knob'); let f = null; const R = 40;
  cv.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || S.view === 'teacher' || S.focus || M.open || BLD.mode || e.clientX > vw * 0.55) return; f = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false }; });
  cv.addEventListener('pointermove', function (e) {
    if (!f || e.pointerId !== f.id) return; let dx = e.clientX - f.x, dy = e.clientY - f.y; const m = Math.hypot(dx, dy);
    if (!f.on) { if (m < 14) return; f.on = true; try { cv.setPointerCapture(f.id); } catch (x) { } const w = j.offsetWidth, h = j.offsetHeight; j.style.left = Math.max(4, Math.min(vw - w - 4, f.x - w / 2)) + 'px'; j.style.top = Math.max(60, Math.min(vh - h - 4, f.y - h / 2)) + 'px'; j.style.bottom = 'auto'; }
    if (m > R) { dx = dx / m * R; dy = dy / m * R; } k.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; if (S.focus || S.view === 'teacher') return; human().joy = { x: dx / R, y: dy / R };
  });
  function end(e) { if (!f || e.pointerId !== f.id) return; const on = f.on; f = null; if (on) { j.style.left = j.style.top = j.style.bottom = ''; k.style.transform = ''; S.players.forEach(function (p) { p.joy = null; }); } }
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
})();
const keys = {};
const KCODE = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', KeyE: 'e', ArrowUp: 'arrowup', ArrowDown: 'arrowdown', ArrowLeft: 'arrowleft', ArrowRight: 'arrowright' };
function kn(e) { return KCODE[e.code] || e.key.toLowerCase(); }   /* 한글 입력 상태에서도 물리 키 위치로 읽어요 */
function typingIn(e) { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable); }
window.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { if (M.open) closeModal(); else if (S.view !== 'teacher' && window.__menu3d) openMainMenu(); return; }
  if (typingIn(e) || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((kn(e) === 'e' || e.key === 'Enter') && !M.open && S.view !== 'teacher') { doInteract(); return; }
  keys[kn(e)] = true; keyVec();
});
window.addEventListener('keyup', function (e) { keys[kn(e)] = false; keyVec(); });
function clearKeys2() { Object.keys(keys).forEach(function (k) { keys[k] = false; }); keyVec(); }
window.addEventListener('blur', clearKeys2); window.addEventListener('contextmenu', clearKeys2);
function keyVec() {
  if (S.view === 'teacher' || S.focus || M.open) return; const p = human();
  const x = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), y = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
  if (x || y) p.joy = { x: x, y: y }; else if (p.joy && !$('knob').style.transform) p.joy = null;
}

/* ---- 레이아웃 보조 (배지 폭 측정 → 하단 버튼이 겹치지 않게) ---- */
function measureBadge() {
  const b = document.getElementById('bwj-badge'); if (!b) return false;
  document.documentElement.style.setProperty('--badgeW', Math.ceil(b.offsetWidth) + 'px'); document.documentElement.style.setProperty('--badgeH', Math.ceil(b.offsetHeight) + 'px'); return true;
}
function checkRotate() { const bad = window.innerWidth < 620 && window.innerHeight > window.innerWidth; $('rotate').hidden = !bad || sessionStorage.getItem('dyc_rot') === '1'; }
window.addEventListener('resize', function () { resize(); measureBadge(); checkRotate(); });
$('rotOk').addEventListener('click', function () { try { sessionStorage.setItem('dyc_rot', '1'); } catch (e) { } $('rotate').hidden = true; });
EMOTES.forEach(function (e) { ['emoteRow', 'emotePop'].forEach(function (id) { const b = document.createElement('button'); b.className = 'btn em'; b.dataset.emote = e.k; b.textContent = e.t; $(id).appendChild(b); }); });

/* ---- 메인 루프 ---- */
let last = performance.now(), hudT = 0, nearId = null;
function frame(now) {
  const rd = Math.min(0.25, (now - last) / 1000), dt = Math.min(0.05, rd); last = now;
  if (!S.focus && !document.hidden) { const ns = Math.max(1, Math.ceil(rd / 0.04)); for (let i = 0; i < ns; i++) update(rd / ns); }   // FPS가 낮아도 게임 속도가 느려지지 않게 잘게 나눠 계산
  if (!window.__NO2D) { render(now / 1000); drawMini(); }
  hudT += dt;
  if (hudT > 0.4) {
    hudT = 0; { const ck = $('clk'); if (ck) ck.textContent = clockText(); }
    if (S.view === 'teacher') renderTeacher(); else { updateHUD(); const q = M.open && M.tab === 'do' && S.coop && !M.quiz ? $('coopLive') : null; if (q) { q.innerHTML = coopLive(questById(S.coop.id)); } }
  }
  if (S.view !== 'teacher') {
    const hp = human(), poi = nearPOI(hp), n = poi ? null : nearNode(hp, 130); const id = poi ? poi.k + (poi.key || poi.o.id) + S.era : (n ? n.id + S.era : null);
    if (id !== nearId) { nearId = id; const b = $('interact'); if (poi) b.textContent = poiLabel(poi); else if (n) b.textContent = (n.t === 'town' ? '🏮 ' : '🔎 ') + n.n[S.era - 1] + (n.t === 'town' ? ' 들어가기' : ' 살펴보기'); b.hidden = !(poi || n); }
    if (M.open || !$('emotePop').hidden) $('interact').hidden = true; else $('interact').hidden = !nearId;
  } else $('interact').hidden = true;
  requestAnimationFrame(frame);
}
resize(); checkRotate();
if (GSM.load()) setTimeout(function () { UI.toast('이전 진행을 불러왔어요. (교사 화면의 “처음부터”로 초기화)'); }, 600);
document.querySelectorAll('#simbar [data-view]').forEach(function (b) { b.setAttribute('aria-label', b.textContent); });
UI.emit('view'); updateHUD();
requestAnimationFrame(frame);
if (window.BWJ && !window.__NO2D) { try { BWJ.init({ game: '동양사 연대기', ver: 'v0.1' }); } catch (e) { console.error(e); } }
let bt = 0; const bi = setInterval(function () { bt++; if (measureBadge() || bt > 40) { if (bt > 40) clearInterval(bi); } measureBadge(); if (bt > 40) clearInterval(bi); }, 300);
window.__DYC = { UNLOCK: UNLOCK, unMark: unMark, unProg: unProg, unHas: unHas, eraGo: eraGo, openGate: openGate, openMap: openMap, wpFuse: wpFuse, stickWrap: stickWrap, stickGive: stickGive, stickName: stickName, FUZ: FUZ, GKIND: GKIND, GSM: GSM, UI: UI, startQuiz: startQuiz, QUIZ: QUIZ, clockText: clockText, clockInfo: clockInfo, FLD: { openRelic: openRelic, doInteract: doInteract, FD: FD, fieldBuild: fieldBuild, openMerchant: openMerchant, denSpawn: denSpawn }, ZEL: { zeldaGrass: zeldaGrass, zeldaBeacons: zeldaBeacons, zeldaBow: zeldaBow, zeldaJust: zeldaJust, barrelBoom: barrelBoom, ZB: ZB, beaconLight: beaconLight, zeldaMarks: zeldaMarks, BEACON_R: BEACON_R }, POCKET: POCKET, CBT: { DISH: DISH, dishOf: dishOf, cookKind: cookKind, cookIt: cookIt, eatDish: eatDish, WPN: WPN, WLV: WLV, WCOL: WCOL, wlOf: wlOf, wMax: wMax, wName: wName, wUpNeed: wUpNeed, wUpHave: wUpHave, wpUpgrade: wpUpgrade, foeTier: foeTier, wpOf: wpOf, wpPick: wpPick, wpWear: wpWear, wpRepair: wpRepair, wpRepairCost: wpRepairCost, FACS: FACS, pHpMax: pHpMax, CB: CB, cbOf: cbOf, cbAttack: cbAttack, cbRoll: cbRoll, cbGuard: cbGuard, FTYPE: FTYPE }, HOME: { homeEnter: homeEnter, homeScore: homeScore, HM: HM, HITEMS: HITEMS },  LIFE: { clockInfo: clockInfo, weatherOf: weatherOf, ANIMALS: ANIMALS, festList: festList, festToday: festToday, waterNear: waterNear, lifePOI: lifePOI, fishCast: fishCast, openFish: openFish, fogPct: fogPct }, S: S, GSM: GSM, UI: UI, NODEMAP: NODEMAP, NODES: NODES, T: T, nearNode: nearNode, update: update, human: human, M: M, QUESTS: QUESTS, QUIZ: QUIZ, isLand: isLand, findPath: findPath, walkable: walkable, terr: terr, blk: blk, GW: GW, GH: GH, WOBJ: WOBJ, TS: TS, expEra: expEra, nearPOI: nearPOI, ruinList: ruinList, npcState: npcState };

// 탭을 닫거나 숨길 때도 저장(무기 내구도·목재·요리 보존)
try { window.addEventListener('pagehide', function () { GSM.saveNow(); }); document.addEventListener('visibilitychange', function () { if (document.hidden) GSM.saveNow(); }); } catch (e) { }
