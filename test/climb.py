from playwright.sync_api import sync_playwright
import math
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2000)
    spot=pg.evaluate("""()=>{const g=__G3,G=g.G3,D=window.__DYC;const GW=632*0;let best=null;
      for(let z=30;z<750;z+=2)for(let x=30;x<600;x+=2){ if(!D.walkable(x*32,z*32))continue; const h=g.hgt(x,z); if(h<0.1)continue;
        for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx*1.2,nz=z+dz*1.2; if(D.walkable(nx*32,nz*32))continue; const dh=g.hgt(nx,nz)-h; if(dh>1.2&&g.hgt(x+dx*6,z+dz*6)>h+4){ if(!best||dh>best[4])best=[x,z,dx,dz,dh]}}}
      return best}""")
    print('spot',spot)
    x,z,dx,dz,dh=spot
    pg.evaluate("([x,z,dx,dz])=>{const G=__G3.G3;G.x=x;G.z=z;G.y=__G3.hgt(x,z);G.yaw=Math.atan2(-dx,-dz);G.kd.w=1;G.intro=1}",[x,z,dx,dz])
    for i in range(6):
        pg.wait_for_timeout(1000)
        print(pg.evaluate("()=>{const G=__G3.G3;return [G.climb,+G.y.toFixed(1),+G.x.toFixed(1),+G.z.toFixed(1),window.__DYC.human().cb.sta.toFixed(0)]}"))
        if i==2: pg.screenshot(path='/tmp/c_0.png')
    pg.wait_for_timeout(9000); print(pg.evaluate("()=>{const G=__G3.G3;return [G.climb,!!G.sl,+G.y.toFixed(1),window.__DYC.human().cb.sta.toFixed(0)]}")); pg.screenshot(path='/tmp/c_1.png')
    print(errs[:3], pg.evaluate("()=>window.__ERR")); b.close()
