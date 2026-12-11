/* ===== 점프·활강(연): 높은 곳에서 점프 → 한 번 더 누르면 연을 펼쳐 천천히 내려오며 멀리 날아간다 ===== */
const KITE = new THREE.Group(); KITE.visible = false;
(function () {
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), new THREE.MeshToonMaterial({ color: 0xf6ecd0, side: THREE.DoubleSide }));
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.36, 16), new THREE.MeshBasicMaterial({ color: 0xc8322a, side: THREE.DoubleSide })); dot.position.z = 0.01;
  const dot2 = dot.clone(); dot2.position.z = -0.01;
  const bar = new THREE.MeshToonMaterial({ color: 0x6a4a2a });
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.07, 0.07), bar), b2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.6, 0.07), bar);
  const rb = new THREE.MeshBasicMaterial({ color: 0xc8322a, side: THREE.DoubleSide });
  const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 1.2), rb); tail.position.set(0, -1.3, 0);
  const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.7, 0.03), bar), l2 = l1.clone(); l1.position.set(-0.55, -1.0, 0.1); l2.position.set(0.55, -1.0, 0.1); l1.rotation.z = -0.22; l2.rotation.z = 0.22;
  [sail, dot, dot2, b1, b2, tail, l1, l2].forEach(function (m) { KITE.add(m); }); scene.add(KITE);
})();
let kiteK = 0; hero.rotation.order = 'YXZ';
function glideVisual(dt) {
  kiteK += ((G3.glide ? 1 : 0) - kiteK) * Math.min(1, dt * 8); KITE.visible = kiteK > 0.02;
  if (KITE.visible) { KITE.position.set(G3.x, G3.y + 2.5 * kiteK + 0.2, G3.z); KITE.rotation.set(-0.42, G3.face + Math.sin(G3.t * 2.2) * 0.05, Math.sin(G3.t * 1.7) * 0.06); KITE.scale.setScalar(kiteK); }
  hero.rotation.x = G3.glide ? 0.45 : (G3.climb ? -0.22 : (G3.air ? 0.12 : 0));
}
(function () {
  const bar = document.getElementById('cbtns'); if (!bar) return;
  const b = document.createElement('button'); b.className = 'cbb'; b.id = 'bJump'; b.setAttribute('aria-label', '점프'); b.innerHTML = '<span>🪁</span>점프';
  const bow = document.getElementById('bBow'); bar.insertBefore(b, bow || null);
  b.addEventListener('pointerdown', function (e) { e.preventDefault(); G3.jumpEdge = true; });
  addEventListener('keydown', function (e) { if ((e.code === 'KeyX' || e.key.toLowerCase() === 'x') && !e.repeat && !(e.target && e.target.tagName === 'INPUT')) G3.jumpEdge = true; });
})();
