from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2000)
    top=pg.evaluate("""()=>{const g=__G3,G=g.G3;let best=null;for(let z=20;z<700;z+=6)for(let x=20;x<560;x+=6){const h=g.hgt(x,z);if(h>7&&(!best||h>best[2])){G.x=x;G.z=z;G.y=g.hgt(x,z);if(true)best=[x,z,h]}}
      if(!best)return null;G.x=best[0];G.z=best[1];G.y=best[2];return best}""")
    print('top',top); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{window.__GG=__G3.G3;}")
    pg.click('#bMenu') if False else None
    pg.evaluate("()=>{__G3.G3.jumpEdge=true}"); pg.wait_for_timeout(500)
    pg.evaluate("()=>{__G3.G3.jumpEdge=true}"); pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/g_0.png')
    print(pg.evaluate("()=>{const G=__G3.G3;return [G.air,G.glide,+G.y.toFixed(1),+__G3.hgt(G.x,G.z).toFixed(1),DY=window.__DYC.human().cb.sta.toFixed(0)]}"))
    pg.wait_for_timeout(5000); pg.screenshot(path='/tmp/g_1.png')
    print(pg.evaluate("()=>{const G=__G3.G3;return [G.air,G.glide,+G.y.toFixed(1),+G.x.toFixed(0),+G.z.toFixed(0),window.__DYC.human().cb.sta.toFixed(0)]}"), errs[:3], pg.evaluate("()=>window.__ERR"))
    b.close()
