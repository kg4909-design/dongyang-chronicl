from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); e=[]
    pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{const g=__G3,G=g.G3,D=window.__DYC,p=D.human();p.loot=p.loot||{hide:0,meat:0};p.loot.meat=2;p.gather=p.gather||{};p.gather.mush=1;const c=D.CBT.cbOf(p);c.hp=2;c.wp={sword:0,axe:30};c.wood=1}"); pg.wait_for_timeout(700)
    # 불 없음 + 목재 1 → 모닥불 프롬프트(목재 부족 안내)
    t0=pg.evaluate("()=>document.getElementById('prompt3').innerText"); print('nofire',repr(t0))
    pg.evaluate("()=>{window.__DYC.CBT.cbOf(window.__DYC.human()).wood=4}"); pg.wait_for_timeout(500)
    pg.evaluate("()=>document.getElementById('prompt3').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); pg.wait_for_timeout(700)
    t=pg.evaluate("()=>document.getElementById('prompt3').innerText"); print('prompt',repr(t), 'wood', pg.evaluate("()=>window.__DYC.CBT.cbOf(window.__DYC.human()).wood"))
    # 멀리 가면 요리 불가
    pg.evaluate("()=>{const G=__G3.G3;G.x+=40;G.y=__G3.hgt(G.x,G.z)}"); pg.wait_for_timeout(700)
    print('far',repr(pg.evaluate("()=>document.getElementById('prompt3').innerText")))
    pg.evaluate("()=>{const G=__G3.G3;G.x-=40;G.y=__G3.hgt(G.x,G.z)}"); pg.wait_for_timeout(700)
    print('back',repr(pg.evaluate("()=>document.getElementById('prompt3').innerText")))
    for i in range(2):
        pg.evaluate("()=>document.getElementById('prompt3').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); pg.wait_for_timeout(500)
    print(pg.evaluate("()=>JSON.stringify(window.__DYC.CBT.cbOf(window.__DYC.human()).dish)"), pg.locator('#qk').inner_text().replace('\n',' '))
    pg.evaluate("()=>{document.querySelector('#qk [data-k=stew]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}"); pg.wait_for_timeout(400)
    print(pg.evaluate("()=>{const c=window.__DYC.CBT.cbOf(window.__DYC.human());return [c.hp,c.vigor,JSON.stringify(c.dish)]}"),e)
    pg.screenshot(path='/tmp/ck.png'); b.close()
