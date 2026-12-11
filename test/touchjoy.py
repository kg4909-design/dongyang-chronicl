from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1280,'height':800},has_touch=True); e=[]
    pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    g="()=>{const G=__G3.G3;return [+G.x.toFixed(1),+G.z.toFixed(1),+(G.jx||0).toFixed(2),+(G.jz||0).toFixed(2)]}"
    print(pg.evaluate(g))
    pg.evaluate("()=>{const c=document.getElementById('c')||document.querySelector('canvas');c.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',pointerId:7,clientX:300,clientY:500,bubbles:true}));c.dispatchEvent(new PointerEvent('pointermove',{pointerType:'touch',pointerId:7,clientX:300,clientY:440,bubbles:true}))}")
    pg.wait_for_timeout(1500); print(pg.evaluate(g), pg.evaluate("()=>{const j=document.getElementById('joy');return [j.style.left,j.style.top,j.offsetWidth]}"))
    pg.evaluate("()=>{const c=document.querySelector('canvas');c.dispatchEvent(new PointerEvent('pointerup',{pointerType:'touch',pointerId:7,clientX:300,clientY:440,bubbles:true}))}")
    pg.wait_for_timeout(300); print(pg.evaluate(g), pg.evaluate("()=>document.getElementById('joy').style.left"), e)
    b.close()
