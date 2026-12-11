from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else 0)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{__G3.G3.intro=1}")
    info=pg.evaluate("""()=>{const D=window.__DYC,G=__G3.G3;const bs=D.ZEL.zeldaBeacons();const b=bs[0];G.x=b.x/32;G.z=b.y/32+9;G.yaw=0;return [bs.length,b.x/32,b.y/32]}""")
    print(info); pg.wait_for_timeout(3500); pg.screenshot(path='/tmp/v_0.png')
    pg.evaluate("()=>{const b=window.__DYC.ZEL.zeldaBeacons()[0],G=__G3.G3;G.x=b.x/32;G.z=b.y/32+2.2}"); pg.wait_for_timeout(1500)
    print(pg.evaluate("()=>{const e=document.getElementById('prompt3');return [e.hidden,e.textContent]}"))
    pg.click('#prompt3'); pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/v_1.png')
    print(pg.evaluate("()=>window.__DYC.human().beacons"))
    pg.evaluate("()=>{const G=__G3.G3;G.z+=22}"); pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/v_2.png')
    print(pg.evaluate("()=>{const g=__G3.G3;return [g.fps]}"), errs[:4]); b.close()
