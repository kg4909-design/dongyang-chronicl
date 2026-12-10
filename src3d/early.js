/* 가장 먼저 실행: ① 저장소(localStorage/sessionStorage)를 못 쓰는 화면(앱 미리보기 등)에서는 메모리 저장소로 대체
   ② 3D보다 먼저 도는 2D 엔진의 오류도 잡아 두었다가 화면에 보여 준다 */
(function () {
  function mem() { var d = {}; return { getItem: function (k) { return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null; }, setItem: function (k, v) { d[k] = String(v); }, removeItem: function (k) { delete d[k]; }, clear: function () { d = {}; }, key: function (i) { return Object.keys(d)[i] || null; }, get length() { return Object.keys(d).length; } }; }
  ['localStorage', 'sessionStorage'].forEach(function (n) {
    var ok = false; try { var s = window[n]; s.setItem('__t', '1'); s.removeItem('__t'); ok = true; } catch (e) { }
    if (!ok) { try { Object.defineProperty(window, n, { value: mem(), configurable: true }); window.__MEMSTORE = (window.__MEMSTORE || '') + n + ' '; } catch (e) { } }
  });
  window.__EARLY = [];
  window.addEventListener('error', function (e) { window.__EARLY.push((e.message || '오류') + ' @' + (e.lineno || '') + ':' + (e.colno || '')); });
})();
