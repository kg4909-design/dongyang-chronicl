from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':812,'height':375})
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000)
    r=pg.evaluate("""()=>{const g=__G3,D=window.__DYC,TS=D.TS,GW=D.GW,GH=D.GH,T=D.T;
      const objs=new Set();D.WOBJ.forEach(o=>{objs.add(Math.floor(o.x/TS)+','+Math.floor((o.y-1)/TS))});
      const res={wallLow:[],bare:[],treeBlk:0,total:0,wallHigh:0,slopeOpen:0,openSteep:[]};
      for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++){const id=y*GW+x;
        if(D.blk[id]){res.total++;const t=D.terr[id];
          const h=g.hgt(x+.5,y+.5);
          if(t===T.WALL){ if(h<0.9) res.wallLow.push([x,y,+h.toFixed(2)]); else res.wallHigh++; }
          else if(t===T.DEEP||t===T.SHAL){}
          else { let near=false; for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++) if(objs.has((x+dx)+','+(y+dy)))near=true; if(near)res.treeBlk++; else res.bare.push([x,y,t,+h.toFixed(2)]); }
        } else if(D.terr[id]>=T.GRASS){ const hx=g.hgt(x+1,y+.5)-g.hgt(x,y+.5), hz=g.hgt(x+.5,y+1)-g.hgt(x+.5,y); const s=Math.hypot(hx,hz); if(s>0.9) res.openSteep.push([x,y,+s.toFixed(2)]); }
      }
      return {total:res.total,wallHigh:res.wallHigh,wallLow:res.wallLow.length,wallLowS:res.wallLow.slice(0,15),treeBlk:res.treeBlk,bare:res.bare.length,bareS:res.bare.slice(0,15),openSteep:res.openSteep.length,steepS:res.openSteep.slice(0,10),BUILD:g.CHUNKS?1:0}}""")
    print(json.dumps(r,ensure_ascii=False))
    b.close()
