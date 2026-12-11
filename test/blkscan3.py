from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':812,'height':375})
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000)
    r=pg.evaluate("""()=>{const g=__G3,D=window.__DYC,GW=D.GW,GH=D.GH,T=D.T;let wet=0,ex=[],tw=0,gw=0,nonblkWetGrass=0;
      for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++){const id=y*GW+x,t=D.terr[id];
        const dp=g.depthAt(x+.5,y+.5);
        if(D.blk[id]&&dp>0.05){wet++;if(ex.length<12)ex.push([x,y,t,+dp.toFixed(2)])}
        if(t===T.GRASS&&dp>0.05)gw++;}
      return {wetBlocked:wet,ex,wetGrassTiles:gw}}""")
    print(json.dumps(r)); b.close()
