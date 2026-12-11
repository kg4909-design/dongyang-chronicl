from playwright.sync_api import sync_playwright
import sys
q=sys.argv[1] if len(sys.argv)>1 else ''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':500}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'+q); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    print('KH on', pg.evaluate("()=>__KH.on"))
    pg.evaluate("()=>{const g=__G3.G3;g.inv=9999;g.intro=1;g.dist=3.4;g.pitch=0.12}"); pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/hk_idle.png')
    pg.keyboard.down('w'); pg.wait_for_timeout(1800); pg.screenshot(path='/tmp/hk_walk.png'); pg.keyboard.up('w')
    print('errs',errs[:5]); b.close()
