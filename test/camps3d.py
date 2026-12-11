from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else 0)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(1500)
    for era in (1,2,3,4):
        r=pg.evaluate(f"async()=>{{const D=window.__DYC;D.S.era={era};0;await new Promise(r=>setTimeout(r,700));const cs=D.CBT.CB.camps;const c={{}};cs.forEach(x=>c[x.fac]=(c[x.fac]||0)+1);return [cs.length,c,D.CBT.CB.foes.length]}}")
        print(era,r)
    print(errs[:5]); b.close()
