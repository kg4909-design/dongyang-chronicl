from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':560}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(5000)
    pg.evaluate("()=>{const G=__G3.G3;G.inv=9999;G.yaw=G.face+3.14}"); pg.wait_for_timeout(500)
    pg.keyboard.press('j'); pg.wait_for_timeout(70); pg.screenshot(path='/tmp/slash.png')
    pg.wait_for_timeout(600)
    pg.evaluate("()=>{const G=__G3.G3;G.air=true;G.vy=0;G.y+=6}"); pg.wait_for_timeout(700)
    pg.screenshot(path='/tmp/land.png'); print(errs[:3]); b.close()
