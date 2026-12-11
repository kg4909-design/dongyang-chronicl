from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2000)
    t=pg.evaluate("""()=>{const g=__G3;for(const o of g.TREES){const x=o.x/32,z=o.y/32-0.25;if(x<12||z<12||x>560||z>700)continue;
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let deep=0,ok=true;for(let s=1.2;s<3.4;s+=0.5){const tt=g.terrAt((x+dx*s)*32,(z+dz*s)*32);if(tt===0||tt===5||tt===6)deep++;}
        const a=g.terrAt((x+dx*0.4)*32,(z+dz*0.4)*32); if(deep>=3&&a>=2&&g.terrAt((x-dx*1.6)*32,(z-dz*1.6)*32)>=2)return [x,z,dx,dz]}}return null}""")
    print('tree',t)
    x,z,dx,dz=t
    pg.evaluate("([x,z,dx,dz])=>{const g=__G3,G=g.G3;G.x=x-dx*1.3;G.z=z-dz*1.3;G.y=g.hgt(G.x,G.z);G.face=Math.atan2(dx,dz);G.intro=1}",[x,z,dx,dz])
    pg.wait_for_timeout(400)
    for i in range(3):
        pg.evaluate("()=>window.__DYC.CBT.cbAttack(window.__DYC.human())"); pg.wait_for_timeout(900)
    print('felled',pg.evaluate("()=>[__G3.FELL.length,__G3.BRG.size]"))
    pg.screenshot(path='/tmp/br_0.png')
    pg.evaluate("([dx,dz])=>{const G=__G3.G3;G.yaw=Math.atan2(-dx,-dz);G.kd.w=1}",[dx,dz])
    for i in range(6):
        pg.wait_for_timeout(700)
        print(pg.evaluate("([x,z])=>{const g=__G3,G=g.G3;return [+G.x.toFixed(1),+G.z.toFixed(1),+G.y.toFixed(2),g.terrAt(G.x*32,G.z*32),+(G.swim||0).toFixed(2)]}",[x,z]))
    pg.screenshot(path='/tmp/br_1.png'); print(errs[:3]); b.close()
