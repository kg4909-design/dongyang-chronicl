from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':812,'height':375})
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000)
    r=pg.evaluate("""()=>{const D=window.__DYC,TS=D.TS,W=D.walkable,GW=D.GW,GH=D.GH;
      let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
      const fails=[];let runs=0,ok=0;
      for(let k=0;k<300;k++){
        const sx=(20+rnd()*(GW-40))*TS, sy=(20+rnd()*(GH-40))*TS; if(!W(sx,sy))continue;
        const ang=rnd()*6.28, d=(8+rnd()*30)*TS, gx=sx+Math.cos(ang)*d, gy=sy+Math.sin(ang)*d; if(!W(gx,gy))continue;
        const path=D.findPath(sx,sy,gx,gy); if(!path.length)continue; runs++;
        let x=sx/TS,z=sy/TS,vx=0,vz=0,wp=0,stuck=0,t=0,last=[x,z];
        for(let i=0;i<4000&&wp<path.length;i++){
          const tx=path[wp].x/TS,tz=path[wp].y/TS,dx=tx-x,dz=tz-z,dist=Math.hypot(dx,dz);
          if(dist<0.35){wp++;continue}
          const dt=1/30,sp=5.4,ac=Math.min(1,dt*7);vx+=(dx/dist*sp-vx)*ac;vz+=(dz/dist*sp-vz)*ac;
          let nx=x+vx*dt,nz=z+vz*dt;if(W(nx*TS,z*TS))x=nx;else vx=0;if(W(x*TS,nz*TS))z=nz;else vz=0;
          if(i%30==0){ if(Math.hypot(x-last[0],z-last[1])<0.6){stuck++; if(stuck>=2)break;} else stuck=0; last=[x,z]; }
        }
        if(wp>=path.length)ok++; else fails.push([Math.round(x),Math.round(z),'wp',wp,path.length,Math.round(path[wp].x/TS),Math.round(path[wp].y/TS)]);
      }
      return {runs,ok,fails:fails.slice(0,15),nf:fails.length}}""")
    print(json.dumps(r))
    b.close()
