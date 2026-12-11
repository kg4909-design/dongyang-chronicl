from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':560}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(5000)
    pg.evaluate("()=>{const G=__G3.G3;G.inv=9999;G.yaw=3.6;}"); pg.wait_for_timeout(500)
    for name,jz in [('walk',-0.6),('sprint',-1)]:
        pg.evaluate("(z)=>{const G=__G3.G3;G.jx=0;G.jz=z}", jz); pg.wait_for_timeout(900)
        print(name, pg.evaluate("()=>{const G=__G3.G3,c=__DYC.human().cb;return [+G.spd.toFixed(2),!!G.sprint,+c.sta.toFixed(1)]}"))
    pg.wait_for_timeout(3000)
    print('after3s', pg.evaluate("()=>{const G=__G3.G3,c=__DYC.human().cb;return [+G.spd.toFixed(2),!!G.sprint,+c.sta.toFixed(1),c.staLock]}"))
    pg.evaluate("()=>{const G=__G3.G3;G.jz=0}"); pg.wait_for_timeout(2000)
    print('rest', pg.evaluate("()=>__DYC.human().cb.sta"))
    pg.evaluate("()=>{__openMenu()}"); pg.wait_for_timeout(200); pg.click('[data-mn=set]'); pg.wait_for_timeout(300); pg.click('[data-sk=cam][data-sv="2"]'); pg.wait_for_timeout(300)
    print('cam', pg.evaluate("()=>[__G3.G3.pitch,__G3.G3.dist]"), errs[:3]); b.close()
