from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':420}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    pg.click('#bMenu'); pg.wait_for_timeout(500)
    for i,k in enumerate(['지도','가방','연대기']):
        pg.evaluate("(k)=>{[...document.querySelectorAll('#bottom button')].find(e=>e.textContent.includes(k)).click()}",k); pg.wait_for_timeout(1200); pg.screenshot(path=f'/tmp/w_{i}.png')
        pg.evaluate("()=>{const c=document.querySelector('#modal .x, #modal [data-act=close], .mclose');if(c)c.click();else document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))}"); pg.wait_for_timeout(500)
    print(errs[:3]); b.close()
