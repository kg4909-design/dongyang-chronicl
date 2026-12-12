import sys
from playwright.sync_api import sync_playwright
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1280,800)
fx=sys.argv[3] if len(sys.argv)>3 else '2'
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':W,'height':H}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
    pg.add_init_script("sessionStorage.dyc_rot='1'")
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html?fx='+fx); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(1500)
    print('NA ready',pg.evaluate("()=>__NA.ready"))
    pg.screenshot(path=f'/tmp/na_{W}_{fx}.png')
    pg.evaluate("()=>{const D=__DYC,p=D.human();window.__p0=[p.x,p.y]}")
    print('errs',errs[:8]); b.close()
