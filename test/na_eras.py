import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1200,'height':720},device_scale_factor=1.67); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("sessionStorage.dyc_rot='1'")
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(1200)
    for era in (2,3):
        pg.evaluate('()=>__DYC.GSM.dispatch("NEXT_ERA",{})'); pg.wait_for_timeout(800)
        try: pg.click('#mc [data-j="mu"]',timeout=1500)
        except Exception: pass
        r=pg.evaluate(f"""()=>{{const D=__DYC;const n=D.NODES.find(n=>n.t==='town'&&n.reg==='kr')||D.NODES[0];const p=D.human();p.x=n.x;p.y=n.y+20;return [n.id,n.reg]}}""")
        print(era,r); pg.wait_for_timeout(1800); pg.screenshot(path=f'/tmp/na_era{era}.png')
    print('errs',errs[:6]); b.close()
