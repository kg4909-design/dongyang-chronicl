from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page(viewport={'width':900,'height':560}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type in ('error','warning') else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(4000)
    pg.mouse.click(450,300)
    pg.evaluate("()=>{const G=__G3.G3;G.inv=9999;window.__n={};const o=window.__sfx;window.__sfx=function(k){window.__n[k]=(window.__n[k]||0)+1;return o(k)}}")
    pg.keyboard.press('j'); pg.wait_for_timeout(500)
    pg.evaluate("()=>{const G=__G3.G3;G.jx=0;G.jz=-1}"); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{const G=__G3.G3;G.jz=0;G.air=true;G.vy=0;G.y+=7}"); pg.wait_for_timeout(1000)
    print(pg.evaluate("()=>JSON.stringify(window.__n)"), pg.evaluate("()=>document.getElementById('bAtk').textContent"))
    print(pg.evaluate("()=>{const W=__G3,G=W.G3;for(let r=0;r<60;r+=1.5)for(let a=0;a<12;a++){G.x=420+Math.cos(a*0.52)*r;G.z=262+Math.sin(a*0.52)*r;if(W.nearestBush(1.4))return 1}return 0}")); pg.wait_for_timeout(700)
    print('btn', pg.evaluate("()=>document.getElementById('bAtk').textContent"), errs[:3]); b.close()
