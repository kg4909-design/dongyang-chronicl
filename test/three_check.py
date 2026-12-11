import sys, json
from playwright.sync_api import sync_playwright
URL='file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for (w,h) in [(780,340),(812,375),(1280,720)]:
        pg=b.new_page(viewport={'width':w,'height':h}); errs=[]
        pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append(str(e)))
        pg.goto(URL); pg.wait_for_timeout(5000)
        r=pg.evaluate("()=>{const G=__G3.G3;return {x:G.x,z:G.z,y:G.y,tri:G.tri,calls:G.calls,chunks:__G3.CHUNKS.size,started:G.started}}")
        print(w,h,r,'errs',errs[:5])
        pg.screenshot(path=f'/tmp/s3d_{w}.png')
        if w==1280:
            pg.keyboard.down('w'); pg.wait_for_timeout(2500); pg.keyboard.up('w')
            r2=pg.evaluate("()=>{const G=__G3.G3;return [G.x,G.z,G.intro]}"); print('moved',r,r2)
            pg.screenshot(path='/tmp/s3d_moved.png')
        pg.close()
    b.close()
