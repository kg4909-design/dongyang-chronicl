import sys
from playwright.sync_api import sync_playwright
tag=sys.argv[1] if len(sys.argv)>1 else 'a'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1100,'height':620}); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(8000)
    pg.evaluate("()=>{const b=document.querySelector('[data-act=job]');b&&b.click();document.querySelectorAll('#top,#bottom,#interact,#tools,#hearts,#mmw3,#joy,.bwj,#bwj-badge,#bwj-fb').forEach(e=>e.style.display='none');}")
    views=[('mtn',None),('mid',None)]
    # 시점 1: 마을 근처 평지, 시점 2: 산 쪽, 시점 3: 물가
    pos=pg.evaluate("""()=>{const g=__G3,G=g.G3;G.intro=1;const n=g.NODES.find(n=>n.id==='pyeongyang');return [n.x/g.TS,n.y/g.TS]}""")
    shots=[('town',pos[0]+10,pos[1]+8,2.0,0.28),('river',pos[0]-14,pos[1]+4,0.8,0.18)]
    for name,x,z,yaw,pitch in shots:
        pg.evaluate(f"()=>{{const G=__G3.G3;G.x={x};G.z={z};G.yaw={yaw};G.pitch={pitch};G.dist=5}}"); pg.wait_for_timeout(2500); pg.screenshot(path=f'/tmp/look_{tag}_{name}.png')
    # 산 가장 가까운 꼭대기 쪽
    pk=pg.evaluate("()=>{const g=__G3;let best=null;for(let x=0;x<400;x+=4)for(let z=0;z<300;z+=4){const h=g.hgt(x,z);if(!best||h>best.h)best={x,z,h}}return best}")
    pg.evaluate(f"()=>{{const G=__G3.G3;G.x={pk['x']-14};G.z={pk['z']};G.yaw=-1.57;G.pitch=0.15;G.dist=6}}"); pg.wait_for_timeout(2500); pg.screenshot(path=f'/tmp/look_{tag}_peak.png')
    print(pk,errs[:3]); b.close()
