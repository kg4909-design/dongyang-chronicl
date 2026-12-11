from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':812,'height':375}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    res=pg.evaluate("""async()=>{const g=__G3,G=g.G3,D=window.__DYC,TS=D.TS;G.intro=1;
      let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
      const out=[];
      for(let k=0;k<14;k++){
        let sx,sz;for(let t=0;t<400;t++){sx=30+rnd()*(D.GW-60);sz=30+rnd()*(D.GH-60);if(D.walkable(sx*TS,sz*TS)&&g.depthAt(sx,sz)<0)break}
        G.x=sx;G.z=sz;G.vx=G.vz=0;const ang=rnd()*6.28;G.yaw=ang+3.14159;G.jx=0;G.jz=-1;
        const x0=G.x,z0=G.z;let t0=performance.now(),mv=0,px=G.x,pz=G.z;
        await new Promise(r=>setTimeout(r,2500));
        const d=Math.hypot(G.x-x0,G.z-z0);G.jz=0;
        out.push([Math.round(sx),Math.round(sz),+d.toFixed(1),+(rnd(),0)]);
      }return out}""")
    print(res); print(errs); b.close()
