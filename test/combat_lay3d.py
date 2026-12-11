from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for W,H in ((780,340),(812,375),(1280,720)):
        pg=b.new_page(viewport={'width':W,'height':H})
        pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
        pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(500)
        pg.evaluate("()=>{const D=window.__DYC,g=__G3,G=g.G3;G.intro=1;const cm=D.CBT.CB.camps[0];G.x=cm.x/g.TS+12;G.z=cm.y/g.TS;D.CBT.cbOf(D.human()).sta=50}"); pg.wait_for_timeout(2500)
        r=pg.evaluate("""()=>{const ids=['sta','cbtns','hearts','tools','place','mmw3','joy','interact','bwj-badge'];const o={};ids.forEach(i=>{const e=document.getElementById(i);if(!e)return;const c=getComputedStyle(e);if(c.display==='none'||e.hidden)return;const b=e.getBoundingClientRect();if(b.width)o[i]=[b.left|0,b.top|0,b.right|0,b.bottom|0]});return o}""")
        ks=list(r); ov=[(ks[i],ks[j]) for i in range(len(ks)) for j in range(i+1,len(ks)) if r[ks[i]][0]<r[ks[j]][2] and r[ks[j]][0]<r[ks[i]][2] and r[ks[i]][1]<r[ks[j]][3] and r[ks[j]][1]<r[ks[i]][3]]
        print(W,H,ov,list(r)); pg.close()
    b.close()
