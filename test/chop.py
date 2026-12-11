from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2000)
    # 강가의 나무(물이 3칸 안에 있는) 찾기
    t=pg.evaluate("""()=>{const g=__G3;let best=null;for(const o of g.TREES){const x=o.x/32,z=o.y/32-0.25;for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let w=0;for(let s=1.5;s<4;s+=1){const tt=g.terrAt((x+dx*s)*32,(z+dz*s)*32);if(tt<2&&tt>=0)w++}if(w>=1){best=[x,z,dx,dz];break}}if(best)break}return best}""")
    print('tree',t)
    if not t:
        t=pg.evaluate("()=>{const o=__G3.TREES[500];return [o.x/32,o.y/32-0.25,1,0]}")
    x,z,dx,dz=t
    pg.evaluate("([x,z,dx,dz])=>{const g=__G3,G=g.G3;G.x=x-dx*1.2;G.z=z-dz*1.2;G.y=g.hgt(G.x,G.z);G.face=Math.atan2(dx,dz);G.intro=1}",[x,z,dx,dz])
    pg.wait_for_timeout(500)
    st=lambda: pg.evaluate("()=>{const c=window.__DYC.CBT.cbOf(window.__DYC.human());return [JSON.stringify(c.wp),c.wood,__G3.FELL.length,__G3.BRG.size]}")
    print(st())
    for i in range(4):
        pg.evaluate("()=>window.__DYC.CBT.cbAttack(window.__DYC.human())"); pg.wait_for_timeout(900)
        print(i,st())
    pg.screenshot(path='/tmp/ch_0.png')
    print(pg.locator('#wdur').inner_text(), errs[:3])
    b.close()
