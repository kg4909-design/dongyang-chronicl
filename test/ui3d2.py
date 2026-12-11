from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':812,'height':375}); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(8000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(500)
    # 왕검성 옆으로 이동
    pg.evaluate("()=>{const g=__G3,G=g.G3;const n=g.NODES.find(n=>n.id==='pyeongyang')||g.NODES[0];G.x=n.x/g.TS+1.5;G.z=n.y/g.TS+2;G.intro=1}"); pg.wait_for_timeout(1800)
    print('interact', pg.evaluate("()=>{const e=document.getElementById('interact');return [e.hidden,e.textContent]}"))
    pg.screenshot(path='/tmp/u2_a.png')
    pg.click('#interact'); pg.wait_for_timeout(600); pg.screenshot(path='/tmp/u2_b.png')
    print('modal', pg.evaluate("()=>window.__DYC.M.open"))
    pg.evaluate("()=>document.querySelector('#mc [data-act=close]').click()"); pg.wait_for_timeout(300)
    pg.click('#bChat'); pg.wait_for_timeout(400); pg.screenshot(path='/tmp/u2_c.png')
    pg.click('#emotePop .em'); pg.wait_for_timeout(600); pg.screenshot(path='/tmp/u2_d.png')
    print(errs[:5]); b.close()
