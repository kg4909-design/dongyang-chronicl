from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    print('smiths',pg.evaluate("()=>__G3.smiths().length"))
    pg.evaluate("()=>{const g=__G3,G=g.G3,m=g.smiths()[0];G.x=m.x+2;G.z=m.z+3.2;G.y=g.hgt(G.x,G.z);const c=window.__DYC.CBT.cbOf(window.__DYC.human());c.wp={sword:3,axe:2};c.wood=4}"); pg.wait_for_timeout(1500)
    print('near',repr(pg.evaluate("()=>document.getElementById('prompt3').innerText")))
    pg.evaluate("()=>document.getElementById('prompt3').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); pg.wait_for_timeout(600)
    print('fixed',pg.evaluate("()=>JSON.stringify(window.__DYC.CBT.cbOf(window.__DYC.human()).wp)"))
    pg.evaluate("()=>{const g=__G3,G=g.G3,m=g.smiths()[0];G.x=m.x+30;G.z=m.z;G.y=g.hgt(G.x,G.z);const c=window.__DYC.CBT.cbOf(window.__DYC.human());c.wp={sword:3,axe:2}}"); pg.wait_for_timeout(1000)
    print('far hidden',pg.evaluate("()=>getComputedStyle(document.getElementById('prompt3')).display"), errs[:3]); b.close()
