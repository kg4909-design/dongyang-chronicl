from playwright.sync_api import sync_playwright
import sys
nid=sys.argv[1] if len(sys.argv)>1 else 'gaegyeong'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1100,'height':620}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(1000)
    pos=pg.evaluate(f"()=>{{const g=__G3,G=g.G3;G.intro=1;const n=g.NODES.find(n=>n.id==='{nid}')||g.NODES.find(n=>n.t==='town');return [n.x/g.TS,n.y/g.TS,n.id]}}")
    print(pos)
    for i,(dx,dz,yaw,pitch,dist) in enumerate([(0,10,0,0.3,9),(8,7,0.9,0.22,7)]):
        pg.evaluate(f"()=>{{const G=__G3.G3;G.x={pos[0]+dx};G.z={pos[1]+dz};G.yaw={yaw};G.pitch={pitch};G.dist={dist}}}"); pg.wait_for_timeout(4000); pg.screenshot(path=f'/tmp/town_{i}.png')
    print(errs[:3]); b.close()
