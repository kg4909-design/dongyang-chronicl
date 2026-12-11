from playwright.sync_api import sync_playwright
import sys
era=int(sys.argv[1]); fac=sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(1500)
    pg.evaluate(f"()=>{{window.__DYC.S.era={era}}}"); pg.wait_for_timeout(1500)
    r=pg.evaluate(f"""()=>{{const D=window.__DYC,G=__G3.G3;const cm=D.CBT.CB.camps.find(c=>c.fac==='{fac}');if(!cm)return null;G.intro=1;G.x=cm.x/32+7;G.z=cm.y/32+7;G.yaw=0.8;G.dist=7;return [cm.x,cm.y]}}""")
    print(r); pg.wait_for_timeout(5000); pg.screenshot(path=f'/tmp/camp_{fac}.png'); print(errs); b.close()
