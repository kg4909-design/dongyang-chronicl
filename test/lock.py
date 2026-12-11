from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{const D=window.__DYC,p=D.human();D.CBT.CB.foes.push({id:98,type:Object.keys(D.CBT.FTYPE).filter(k=>k!=='dummy')[0],fk:'bandit',x:p.x+160,y:p.y-60,hx:p.x+160,hy:p.y-60,hp:99,hpMax:99,st:'idle',t:0,wob:0,flash:0,camp:null,face:1,dead:0,aim:{x:0,y:1},stag:0,kvx:0,kvy:0,kt:0})}")
    y0=pg.evaluate("()=>__G3.G3.yaw")
    pg.click('#bLock'); pg.wait_for_timeout(2500)
    print('lock', pg.evaluate("()=>[!!__G3.G3.lock, getComputedStyle(document.getElementById('lockm')).display]"), 'yaw', y0, pg.evaluate("()=>__G3.G3.yaw"))
    pg.screenshot(path='/tmp/lock.png')
    pg.evaluate("()=>{window.__DYC.CBT.CB.foes.forEach(f=>f.dead=1)}"); pg.wait_for_timeout(500)
    print('auto-release', pg.evaluate("()=>!!__G3.G3.lock"))
    pg.click('#bLock'); print('no target', pg.evaluate("()=>!!__G3.G3.lock"), errs[:3]); b.close()
