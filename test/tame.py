from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(3000)
    print(pg.evaluate("""()=>{const G=__G3.G3,W=__G3;const h=W.ANI.filter(a=>a.sp==='horse');if(!h.length)return 'nohorse';const a=h[0];G.x=a.x+1.6;G.z=a.z;G.y=W.hgt(G.x,G.z)+0.2;G.intro=1;G.inv=9999;window.__DYC.human().horse=false;return [h.length,a.x,a.z]}"""))
    pg.wait_for_timeout(2500)
    for i in range(24):
        lab=pg.evaluate("()=>{const e=document.querySelector('#prompt3');return e&&!e.hidden?e.textContent:''}")
        print(i,lab, pg.evaluate("()=>window.__DYC.human().horse"))
        if '길들이기' in lab: pg.evaluate("()=>document.querySelector('#prompt3').click()")
        pg.wait_for_timeout(700)
        if pg.evaluate("()=>window.__DYC.human().horse"): break
    print(errs[:3]); b.close()
