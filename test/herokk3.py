from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':560}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{__G3.G3.inv=9999;__G3.G3.intro=1}")
    pg.evaluate("()=>document.getElementById('chBtn').click()"); pg.wait_for_timeout(500); pg.click('#ccok'); pg.wait_for_timeout(800)
    def shot(n,yawoff=3.14,dist=3.4):
        pg.evaluate("([y,d])=>{const G=__G3.G3;G.dist=d;G.pitch=0.22;G.yaw=G.face+y}",[yawoff,dist]); pg.wait_for_timeout(700); pg.screenshot(path='/tmp/hk_%s.png'%n)
    for a,n in ((0.0,'a'),(0.7,'b'),(1.57,'c')):
        pg.evaluate("([a])=>{const G=__G3.G3;G.dist=3.0;G.pitch=0.2;G.face=G.yaw+3.14-a}",[a]); pg.wait_for_timeout(700); pg.screenshot(path='/tmp/hk_%s.png'%n)
    # 걷기
    pg.keyboard.down('w'); pg.wait_for_timeout(1200); shot('walk',0.7,3.0); pg.keyboard.up('w')
    # 공격(칼 휘두르기)
    pg.evaluate("()=>{const G=__G3.G3;G.yaw=G.face+0.9}"); pg.keyboard.press('Space'); pg.wait_for_timeout(180); pg.screenshot(path='/tmp/hk_atk.png')
    print(errs[:5]); b.close()
