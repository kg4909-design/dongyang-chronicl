#!/usr/bin/env python3
"""src/ 의 조각들을 하나의 index.html 로 합쳐요. (단일 HTML 로 바로 실행 · 배포)"""
import pathlib
root = pathlib.Path(__file__).parent
r = lambda p: (root / p).read_text(encoding='utf8')
css, body = r('src/style.css'), r('src/body.html')
game = '(function(){\n"use strict";\n' + r('src/data.js') + '\n' + r('src/geo.js') + '\n' + r('src/world.js') + '\n' + r('src/na_data.js') + '\n' + r('src/na.js') + '\n' + r('src/engine.js') + '\n' + r('src/explore.js') + '\n' + r('src/unlock.js') + '\n' + r('src/life.js') + '\n' + r('src/home.js') + '\n' + r('src/combat.js') + '\n' + r('src/zelda.js') + '\n' + r('src/field.js') + '\n' + r('src/build.js') + '\n' + r('src/evwarn.js') + '\n' + r('src/growth.js') + '\n' + r('src/gear.js') + '\n' + r('src/horse.js') + '\n' + r('src/drops.js') + '\n' + r('src/ui.js') + '\n})();'
html = f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#2b2118">
<title>동양사 연대기</title>
<style>
{css}
</style>
</head>
<body>
{body}
<script>
{r('src/bwj-brand.js')}
</script>
<script>
{game}
</script>
</body>
</html>
'''
(root / 'public').mkdir(exist_ok=True)
(root / 'public' / 'classic.html').write_text(html, encoding='utf8')
print('public/classic.html', len(html.encode('utf8')) // 1024, 'KB')
