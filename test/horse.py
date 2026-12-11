from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(3000)
    pg.evaluate("""()=>{const G=__G3.G3,W=__G3;const n=W.NODES.find(n=>n.id==='gaegyeong');G.x=n.x/32+8;G.z=n.y/32+4.5;G.y=W.hgt(G.x,G.z)+0.2;G.yaw=0.5;G.intro=1;window.__DYC.human().coin=500}""")
    pg.wait_for_timeout(3500); pg.screenshot(path='/tmp/h_stable.png')
    print('prompt', pg.evaluate("()=>document.querySelector('#prompt3')&&document.querySelector('#prompt3').textContent"))
    pg.click('#prompt3'); pg.wait_for_timeout(600)
    print('horse', pg.evaluate("()=>window.__DYC.human().horse"))
    pg.evaluate("()=>window.__ride()"); pg.wait_for_timeout(800)
    pg.keyboard.down('w'); pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/h_ride.png')
    print(pg.evaluate("()=>{const G=__G3.G3;return [G.ride,+G.spd.toFixed(2),G.x,G.z]}"))
    pg.keyboard.up('w'); print(errs[:5]); b.close()
