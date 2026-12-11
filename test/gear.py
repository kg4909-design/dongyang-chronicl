from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':520}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{const G=__G3.G3,D=window.__DYC;G.intro=1;const n=D.nearNode&&D.NODES[0];G.x=D.NODES[0].x/32-9;G.z=D.NODES[0].y/32+14;G.yaw=0;}"); pg.wait_for_timeout(3000)
    pg.screenshot(path='/tmp/g_idle.png')
    pg.evaluate("()=>{const c=window.__DYC.CBT.cbOf(window.__DYC.human());window.__hold=setInterval(()=>{c.guard=true},16)}"); pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/g_guard.png')
    pg.evaluate("()=>{clearInterval(window.__hold);const c=window.__DYC.CBT.cbOf(window.__DYC.human());c.guard=false;c.fight=3;window.__hold=setInterval(()=>{c.fight=3},16)}"); pg.wait_for_timeout(1000)
    pg.screenshot(path='/tmp/g_ready.png')
    pg.click('#bAtk'); pg.wait_for_timeout(120); pg.screenshot(path='/tmp/g_swing.png')
    print(errs); b.close()
