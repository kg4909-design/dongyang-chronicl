from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(3000)
    print('foes in water', pg.evaluate("""()=>{const W=__G3,D=window.__DYC;const f=D.CBT.CB.foes;let w=[];f.forEach(o=>{const h=W.hgt(o.x/32,o.y/32);if(h<-0.15)w.push(o.type+':'+W.terr[Math.floor(o.y/32)*W.GW+Math.floor(o.x/32)]+':'+h.toFixed(2))});return [f.length,w.join(',')]}"""))
    pg.evaluate("()=>{const G=__G3.G3;G.intro=1;G.inv=99999;G.x+=0;}")
    for n in range(3):
        pg.evaluate("()=>window.__guide()"); t=0; last=None; stuckT=0
        for i in range(60):
            pg.wait_for_timeout(1000)
            s=pg.evaluate("()=>{const G=__G3.G3;return [+G.x.toFixed(1),+G.z.toFixed(1),!!G.auto,+(G.stuck||0).toFixed(2),+G.y.toFixed(2),+G.swim.toFixed(2)]}")
            if s[3]<0.3: stuckT+=1
            if not s[2]: break
        print('guide',n,'sec',i+1,'pos',s,'stuckSec',stuckT)
    print(errs[:3]); b.close()
