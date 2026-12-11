from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); e=[]
    pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2000)
    print(pg.evaluate("()=>__G3.trialGet().sites.map(s=>[s.kind,Math.round(s.x),Math.round(s.z)]).slice(0,5)"),e)
    pg.evaluate("()=>{const g=__G3,G=g.G3,s=g.trialGet().sites.find(s=>s.kind==='lantern');G.x=s.lan[0].x+1;G.z=s.lan[0].z;G.y=g.hgt(G.x,G.z);G.intro=1}"); pg.wait_for_timeout(800)
    print('prompt',pg.evaluate("()=>document.getElementById('prompt3').innerText"))
    for k in range(3):
        pg.evaluate("(k)=>{const g=__G3,G=g.G3,s=g.trialGet().sites.find(s=>s.kind==='lantern');G.x=s.lan[k].x+1;G.z=s.lan[k].z;G.y=g.hgt(G.x,G.z)}",k); pg.wait_for_timeout(600)
        pg.evaluate("()=>document.getElementById('prompt3').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); pg.wait_for_timeout(500)
        print(k,pg.evaluate("()=>[document.getElementById('prompt3').innerText,JSON.stringify(__G3.trialGet().sites.find(s=>s.kind==='lantern').lit),(window.__DYC.human().trialH||[]).length]"))
    pg.screenshot(path='/tmp/tr_0.png')
    pg.evaluate("()=>{const g=__G3,G=g.G3,s=g.trialGet().sites.find(s=>s.kind==='quiz');G.x=s.x+1;G.z=s.z;G.y=g.hgt(G.x,G.z)}"); pg.wait_for_timeout(800)
    print('quizprompt',pg.evaluate("()=>document.getElementById('prompt3').innerText"))
    pg.evaluate("()=>document.getElementById('prompt3').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); pg.wait_for_timeout(800)
    print('quiz open',pg.evaluate("()=>[window.__DYC.M.open,(document.getElementById('modal')||{}).innerText?.slice(0,80)]")); pg.screenshot(path='/tmp/tr_1.png')
    b.close(); print(e)
