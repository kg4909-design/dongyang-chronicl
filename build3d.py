#!/usr/bin/env python3
"""3D 판(index.html)을 만들어요. 2D 판은 build.py 가 classic.html 로 만들어요."""
import pathlib
root = pathlib.Path(__file__).parent
r = lambda p: (root / p).read_text(encoding='utf8')
import base64
glb = base64.b64encode((root / 'public/models/hero.glb').read_bytes()).decode()
import json
models = json.dumps({p.stem: base64.b64encode(p.read_bytes()).decode() for p in sorted((root / 'public/models').glob('*.glb')) if p.stem != 'hero'})
g2d = '(function(){\n"use strict";\nwindow.__NO2D=1;\n' + '\n'.join(r('src/' + f) for f in ('data.js','geo.js','world.js','engine.js','explore.js','life.js','home.js','combat.js','zelda.js','field.js','ui.js')) + '\n})();'
game = '(function(){\n"use strict";\n' + r('src/data.js') + '\n' + r('src/geo.js') + '\n' + r('src/world.js') + '\n' + r('src3d/world3d.js') + '\n' + r('src3d/main3d.js') + '\n' + r('src3d/combat3d.js') + '\n' + r('src3d/kk3d.js') + '\n' + r('src3d/herokk3d.js') + '\n' + r('src3d/phys3d.js') + '\n' + r('src3d/inside3d.js') + '\n' + r('src3d/vista3d.js') + '\n' + r('src3d/glide3d.js') + '\n' + r('src3d/chop3d.js') + '\n' + r('src3d/horse3d.js') + '\n' + r('src3d/trial3d.js') + '\n' + r('src3d/char3d.js') + '\n})();'
html = f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#cfe6f5">
<title>동양사 연대기 3D</title>
<style>
{r('src/style.css')}
{r('src3d/style3d.css')}
</style>
</head>
<body>
<script>
{r('src3d/early.js')}
</script>
{r('src3d/body3d.html')}
{r('src/body.html')}
<script>
{r('vendor/three-lite.js')}
</script>
<script>
{r('vendor/cannon-lite.js')}
</script>
<script>
window.__HERO_GLB='{glb}';
window.__MODELS={models};
</script>
<script>
{r('src/bwj-brand.js')}
</script>
<script>
{g2d}
</script>
<script>
{game}
</script>
</body>
</html>
'''
(root / 'public').mkdir(exist_ok=True)
(root / 'public' / 'index.html').write_text(html, encoding='utf8')
print('public/index.html (3D)', len(html.encode('utf8')) // 1024, 'KB')
