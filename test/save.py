from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2000)
    C="window.__DYC.CBT.cbOf(window.__DYC.human())"
    pg.evaluate("()=>{const c=%s;c.wp={sword:7,axe:3};c.wood=4;c.dish={roast:2,mush:1,stew:3}}"%C)
    pg.evaluate("()=>window.__DYC.GSM.saveNow()")
    pg.reload(); pg.wait_for_timeout(7000)
    for sel in ['button[data-act=continue]','button[data-act=job][data-j=mu]']:
        if pg.locator(sel).count(): pg.click(sel); break
    pg.wait_for_timeout(2500)
    print(pg.evaluate("()=>{const c=%s;return JSON.stringify([c.wp,c.wood,c.dish])}"%C), errs[:3]); b.close()
