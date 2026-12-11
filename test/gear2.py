from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{const A=__G3,G=A.G3;A.scene.traverse(o=>{if(o.isInstancedMesh)o.visible=false});G.intro=1;G.dist=3.4;G.pitch=0.12;G.yaw=0;G.face=0}"); pg.wait_for_timeout(1500)
    def shot(n): pg.screenshot(path=f'/tmp/h_{n}.png',clip={'x':250,'y':100,'width':400,'height':400})
    shot('idle')
    pg.evaluate("()=>{const c=window.__DYC.CBT.cbOf(window.__DYC.human());window.__hold=setInterval(()=>{c.guard=true},16)}"); pg.wait_for_timeout(1200); shot('guard')
    pg.evaluate("()=>{clearInterval(window.__hold);const c=window.__DYC.CBT.cbOf(window.__DYC.human());c.guard=false;window.__hold=setInterval(()=>{c.fight=3},16)}"); pg.wait_for_timeout(1200); shot('ready')
    pg.click('#bAtk'); pg.wait_for_timeout(90); shot('swing')
    print(errs); b.close()
