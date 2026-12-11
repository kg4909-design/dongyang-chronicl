/* ===================== 캐릭터 만들기(성별·머리모양·머리색·피부색·이름) =====================
   - 저장: 플레이어 객체의 p.app = { g:'m'|'f', hair, hc, sc, nm }  (게임 저장에 같이 들어가요)
   - 처음 시작할 때 만들기 창이 뜨고, 왼쪽 위 「🧑 캐릭터」 버튼으로 언제든 다시 바꿔요.
   - 주소 뒤에 ?nocc=1 을 붙이면 만들기 창을 건너뛰어요(테스트용). */
const HAIRS = [['sangtu_black', '상투'], ['short', '짧은 머리'], ['tied', '묶음 머리'], ['braid', '땋은 머리'], ['bun', '쪽 머리'], ['twin', '양갈래']];
const HAIR_COLS = ['#1f1a24', '#4a3226', '#8a5a2e', '#c9a46a', '#8f9096', '#b8433f', '#3d5fa8'];
const HATS = [['none', '없음'], ['gat', '갓'], ['satgat', '삿갓'], ['band', '머리띠'], ['duru', '두건'], ['gwanmo', '관모']];
const CL_COLS = ['#f4f0e6', '#e8a0ae', '#7c9bd0', '#8fc08a', '#e0b45c', '#b06ab0'];
const BODIES = [['어린이', 0], ['보통', 1], ['큰 체형', 2]];
const SKIN_COLS = ['#fbe0cb', '#f6cba5', '#e5aa7c', '#c68a5c', '#a06a44'];
const CC = { open: 0, app: null, saved: null, key: '' };
function appOf() { const p = DY && DY.human(); if (!p) return null; return p.app || null; }
function defApp(g) { return { g: g || 'm', hair: g === 'f' ? 'braid' : 'sangtu_black', hc: 0, sc: 1, nm: '', hat: 'none', cl: g === 'f' ? 1 : 0, bd: 1, bear: 0 }; }
function charApply(force) {
  const a = (CC.open ? CC.app : appOf()) || defApp('m'), key = JSON.stringify(a); if (!force && key === CC.key) return; if (!HM.glb) return; CC.key = key;
  OUTFIT.top = a.g === 'f' ? 'hanbok_rose' : 'hanbok_white'; OUTFIT.bottom = a.g === 'f' ? 'chima_blue' : 'hanbok_white'; OUTFIT.hair = a.hair;
  ['top', 'bottom', 'hair'].forEach(function (sl) { setOutfit(sl, OUTFIT[sl]); });
  const hc = new THREE.Color(HAIR_COLS[a.hc] || HAIR_COLS[0]).multiplyScalar(1.3), sc = new THREE.Color(SKIN_COLS[a.sc] || SKIN_COLS[1]).multiplyScalar(1.3);
  HMESH.forEach(function (m) { if (!m.userData.role) return; const c = m.userData.role === 'hair' ? hc : sc; if (!m.userData.tm) m.userData.tm = new THREE.MeshToonMaterial({ gradientMap: TG, emissive: 0x2a2622 }); m.userData.tm.color.copy(c); m.material = m.userData.tm; });
  nameTag(); kkHeroStyle(a);
}
window.__charApply = charApply; window.__ccOpen = function () { ccOpen(); };
const HNAME = document.createElement('div'); HNAME.id = 'hname'; document.body.appendChild(HNAME); const HNV = new THREE.Vector3();
function nameTag() { const a = (CC.open ? CC.app : appOf()); HNAME.textContent = a && a.nm ? a.nm : ''; }
function nameUpdate() {
  if (!HNAME.textContent || CC.open) { HNAME.style.display = 'none'; return; }
  HNV.set(G3.x, G3.y + 2.35, G3.z).project(camera); if (HNV.z > 1 || INS.on) { HNAME.style.display = 'none'; return; }
  HNAME.style.display = 'block'; HNAME.style.left = ((HNV.x * 0.5 + 0.5) * innerWidth) + 'px'; HNAME.style.top = ((-HNV.y * 0.5 + 0.5) * innerHeight) + 'px';
}
/* ---- 만들기 창 ---- */
const CCUI = document.createElement('div'); CCUI.id = 'ccui'; CCUI.style.display = 'none'; document.body.appendChild(CCUI);
function ccRender() {
  const a = CC.app;
  const sw = function (cols, cur, k) { return cols.map(function (c, i) { return '<button class="ccsw' + (i === cur ? ' on' : '') + '" data-k="' + k + '" data-i="' + i + '" style="background:' + c + '" aria-label="색 ' + (i + 1) + '"></button>'; }).join(''); };
  CCUI.innerHTML = '<div class="ccbox"><h3>🧑 캐릭터 만들기</h3>' +
    '<div class="ccrow"><button class="ccb' + (a.g === 'm' ? ' on' : '') + '" data-g="m">👦 남자</button><button class="ccb' + (a.g === 'f' ? ' on' : '') + '" data-g="f">👧 여자</button></div>' +
    '<div class="cclab">머리 모양</div><div class="ccrow wrap">' + HAIRS.map(function (h) { return '<button class="ccb sm' + (a.hair === h[0] ? ' on' : '') + '" data-h="' + h[0] + '">' + h[1] + '</button>'; }).join('') + '</div>' +
    '<div class="cclab">머리 장식</div><div class="ccrow wrap">' + HATS.map(function (h) { return '<button class="ccb sm' + ((a.hat || 'none') === h[0] ? ' on' : '') + '" data-hat="' + h[0] + '">' + h[1] + '</button>'; }).join('') + '<button class="ccb sm' + (a.bear ? ' on' : '') + '" data-bear="1">🧔 수염</button></div>' +
    '<div class="cclab">옷 색</div><div class="ccrow">' + sw(CL_COLS, a.cl != null ? a.cl : (a.g === 'f' ? 1 : 0), 'cl') + '</div>' +
    '<div class="cclab">체형</div><div class="ccrow">' + BODIES.map(function (b2) { return '<button class="ccb sm' + ((a.bd != null ? a.bd : 1) === b2[1] ? ' on' : '') + '" data-bd="' + b2[1] + '">' + b2[0] + '</button>'; }).join('') + '</div>' +
    '<div class="cclab">머리 색</div><div class="ccrow">' + sw(HAIR_COLS, a.hc, 'hc') + '</div>' +
    '<div class="cclab">피부 색</div><div class="ccrow">' + sw(SKIN_COLS, a.sc, 'sc') + '</div>' +
    '<div class="cclab">이름 (최대 8글자)</div><input id="ccname" maxlength="8" placeholder="이름을 지어 주세요" value="' + (a.nm || '').replace(/"/g, '') + '">' +
    '<div class="ccrow"><button class="ccb go" id="ccok">✔ 이 모습으로 시작</button></div></div>';
}
function ccOpen() {
  if (CC.open || !DY) return; const p = DY.human(); if (!p) return; CC.open = 1; CC.app = Object.assign(defApp('m'), p.app || {}); CC.saved = { yaw: G3.yaw, pitch: G3.pitch, dist: G3.dist };
  CCUI.style.display = 'flex'; document.body.classList.add('ccopen'); ccRender(); charApply(true);
}
function ccClose(save) {
  if (!CC.open) return; const p = DY.human(); if (save) { const nm = (document.getElementById('ccname') || {}).value || ''; CC.app.nm = nm.replace(/[<>"&]/g, '').slice(0, 8); p.app = CC.app; try { DY.GSM.saveNow(); } catch (e) { } }
  CC.open = 0; CCUI.style.display = 'none'; document.body.classList.remove('ccopen'); G3.yaw = CC.saved.yaw; G3.pitch = CC.saved.pitch; G3.dist = CC.saved.dist; charApply(true); nameTag();
}
CCUI.addEventListener('click', function (e) {
  const t = e.target.closest('button'); if (!t) return; const a = CC.app, nm = document.getElementById('ccname'); if (nm) a.nm = nm.value;
  if (t.dataset.g) { if (a.g !== t.dataset.g) { a.g = t.dataset.g; a.hair = a.g === 'f' ? 'braid' : 'sangtu_black'; } }
  else if (t.dataset.hat) a.hat = t.dataset.hat; else if (t.dataset.bear) a.bear = a.bear ? 0 : 1; else if (t.dataset.bd) a.bd = +t.dataset.bd;
  else if (t.dataset.h) a.hair = t.dataset.h; else if (t.dataset.k) a[t.dataset.k] = +t.dataset.i; else if (t.id === 'ccok') { ccClose(true); return; }
  ccRender(); charApply(true);
});
['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) { CCUI.addEventListener(ev, function (e) { e.stopPropagation(); }); });
(function () { const b = document.getElementById('chBtn'); if (b) b.addEventListener('click', ccOpen); })();
let ccStart = 0;
function charUpdate(dt) {
  if (!DY) return; const p = DY.human(); if (!p) return;
  if (!CC.open && !p.app && !ccStart && !/nocc/.test(location.search)) { ccStart = 1; ccOpen(); }
  if (CC.open) { G3.dist = 5.6; G3.pitch = 0.2; G3.yaw = G3.face + 0.55 * Math.sin(G3.t * 0.7); G3.spd = 0; }
  charApply(false); nameUpdate();
}
