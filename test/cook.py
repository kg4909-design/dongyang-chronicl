from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); e=[]
    pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    ok=False
    for r,a in [(9,0),(9,1.6),(9,3.1),(9,4.7),(11,0.8),(11,2.4),(11,4),(12,5.5)]:
        import math
        pg.evaluate("([r,a])=>{const g=__G3,G=g.G3,D=window.__DYC,p=D.human();const n=g.NODES.find(n=>n.t==='town')||g.NODES[0];G.x=n.x/32+Math.cos(a)*r;G.z=n.y/32+Math.sin(a)*r;G.y=g.hgt(G.x,G.z);p.loot=p.loot||{hide:0,meat:0};p.loot.meat=2;p.gather=p.gather||{};p.gather.mush=1;const c=D.CBT.cbOf(p);c.hp=2;c.wp={sword:0,axe:30};c.wood=4}",[r,a]); pg.wait_for_timeout(700)
        t=pg.evaluate("()=>document.getElementById('prompt3').innerText")
        if '요리' in t: ok=True; break
    print('prompt',repr(t))
    for i in range(2):
        pg.evaluate("()=>document.getElementById('prompt3').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); pg.wait_for_timeout(500)
    print(pg.evaluate("()=>JSON.stringify(window.__DYC.CBT.cbOf(window.__DYC.human()).dish)"), pg.locator('#qk').inner_text().replace('\n',' '))
    pg.evaluate("()=>{document.querySelector('#qk [data-k=stew]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}"); pg.wait_for_timeout(400)
    print(pg.evaluate("()=>{const c=window.__DYC.CBT.cbOf(window.__DYC.human());return [c.hp,c.vigor,JSON.stringify(c.dish)]}"),e)
    pg.screenshot(path='/tmp/ck.png'); b.close()
