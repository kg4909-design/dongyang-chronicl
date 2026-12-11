from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html'); pg.wait_for_timeout(8000)
    print('창 열림', pg.evaluate("()=>getComputedStyle(document.getElementById('ccui')).display"))
    pg.screenshot(path='/tmp/cc0.png')
    pg.click('.ccb[data-g=f]'); pg.click('.ccb[data-h=twin]'); pg.click('.ccsw[data-k=hc][data-i="5"]'); pg.click('.ccsw[data-k=sc][data-i="3"]'); pg.fill('#ccname','하늘이'); pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/cc1.png')
    pg.click('#ccok'); pg.wait_for_timeout(1500)
    print('저장', pg.evaluate("()=>JSON.stringify(window.__DYC.human().app)"), '창', pg.evaluate("()=>getComputedStyle(document.getElementById('ccui')).display"))
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    pg.screenshot(path='/tmp/cc2.png')
    pg.evaluate("()=>window.__DYC.GSM.saveNow()"); pg.reload(); pg.wait_for_timeout(8000)
    print('재접속 창', pg.evaluate("()=>getComputedStyle(document.getElementById('ccui')).display"), pg.evaluate("()=>JSON.stringify(window.__DYC.human().app)"), errs[:3])
    b.close()
