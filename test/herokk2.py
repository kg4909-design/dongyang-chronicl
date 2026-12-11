from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':560}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{__G3.G3.inv=9999;__G3.G3.intro=1}")
    pg.evaluate("()=>document.getElementById('chBtn').click()"); pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/hk_cc1.png')
    pg.click('button[data-g=f]'); pg.click('button[data-h=twin]'); pg.click('button[data-k=hc][data-i="5"]'); pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/hk_cc2.png')
    print(errs[:5]); b.close()
