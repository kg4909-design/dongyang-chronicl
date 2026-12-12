from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1200,'height':720}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("sessionStorage.dyc_rot='1'")
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2000)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(1000)
    ev="""([t,x,y,id])=>{const c=document.getElementById('cv');c.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,isPrimary:true}))}"""
    pg.evaluate("()=>{const p=__DYC.human();window.__x0=p.x}")
    pg.evaluate(ev,['pointerdown',300,400,7]); pg.evaluate(ev,['pointermove',300,402,7])
    print('small move -> joy', pg.evaluate("()=>__DYC.human().joy"), pg.evaluate("()=>getComputedStyle(document.getElementById('joy')).left"))
    pg.evaluate(ev,['pointermove',360,400,7]); pg.wait_for_timeout(700)
    print('drag -> joy', pg.evaluate("()=>__DYC.human().joy"), 'joy left/top', pg.evaluate("()=>[document.getElementById('joy').style.left,document.getElementById('joy').style.top]"), 'moved', pg.evaluate("()=>__DYC.human().x-window.__x0"))
    pg.screenshot(path='/tmp/na_joy.png')
    pg.evaluate(ev,['pointerup',360,400,7]); pg.wait_for_timeout(200)
    print('up -> joy', pg.evaluate("()=>__DYC.human().joy"), 'style', pg.evaluate("()=>document.getElementById('joy').style.cssText"))
    pg.evaluate(ev,['pointerdown',900,400,8]); pg.evaluate(ev,['pointermove',960,400,8]); print('right side drag joy', pg.evaluate("()=>__DYC.human().joy"))
    print(errs); b.close()
