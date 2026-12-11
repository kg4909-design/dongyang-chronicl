from playwright.sync_api import sync_playwright
import sys
x,z,yaw,tag=float(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1100,'height':620})
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(1500)
    pg.evaluate(f"()=>{{const G=__G3.G3;G.intro=1;G.x={x};G.z={z};G.yaw={yaw}}}"); pg.wait_for_timeout(5000)
    pg.screenshot(path=f'/tmp/spot_{tag}.png'); b.close()
