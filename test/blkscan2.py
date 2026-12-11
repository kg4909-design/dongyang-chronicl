from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':812,'height':375})
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000)
    r=pg.evaluate("""()=>{const g=__G3,D=window.__DYC,TS=D.TS,GW=D.GW,GH=D.GH,T=D.T;
      const own=new Set();D.WOBJ.forEach(o=>{own.add(Math.floor(o.x/TS)+','+Math.floor((o.y-1)/TS))});
      const R={deepBlkShallow:0,deepEx:[],shalBlk:0,landNoObj:[],wallLow:0,total:{}};
      for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++){const id=y*GW+x,t=D.terr[id];
        const h=g.hgt(x+.5,y+.5);
        if(D.blk[id]){R.total[t]=(R.total[t]||0)+1;
          if(t===T.DEEP){ if(g.depthAt(x+.5,y+.5)<0.7){R.deepBlkShallow++; if(R.deepEx.length<8)R.deepEx.push([x,y,+h.toFixed(2)]);} }
          else if(t===T.WALL){ if(h<0.9)R.wallLow++; }
          else if(t>=T.GRASS && !own.has(x+','+y)) { if(R.landNoObj.length<400)R.landNoObj.push([x,y,t,+h.toFixed(2)]); }
        }
      }
      R.landNoObjN=R.landNoObj.length;R.landNoObj=R.landNoObj.slice(0,12);return R}""")
    print(json.dumps(r,ensure_ascii=False))
    b.close()
