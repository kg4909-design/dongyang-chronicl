import asyncio, json
from playwright.async_api import async_playwright
URL = 'file:///home/claude/dongyang-chronicle/public/classic.html'
JS = """()=>{
 const D=window.__DYC, N=Object.values(D.NODEMAP); const out={bad:[],ms:0};
 const t0=performance.now();
 for(const a of N){ for(const b of N){ if(a===b||a.reg!==b.reg) continue;
   const ISL=['ganghwa','cheonghae','hansan']; if(ISL.includes(a.id)||ISL.includes(b.id)) continue;
   const p=D.findPath(a.x,a.y+60,b.x,b.y+60); const last=p[p.length-1];
   if(!p.length||Math.hypot(last.x-b.x,last.y-(b.y+60))>40) out.bad.push(a.id+'->'+b.id+' end '+(last?Math.round(Math.hypot(last.x-b.x,last.y-(b.y+60))):'none')); } }
 out.ms=Math.round(performance.now()-t0);
 // 스폰 칸이 걸을 수 있는지(4시대)
 out.spawn=[];
 for(let e=1;e<=4;e++){ const D2=window.__DYC; D2.S.era=e; }
 // 섬 마을 광장 걷기
 out.isl=['ganghwa','cheonghae','hansan'].map(id=>{const n=D.NODEMAP[id]; return id+':'+D.walkable(n.x,n.y+40)});
 let trees=0,mtn=0,house=0; D.WOBJ.forEach(o=>{if(o.k==='tree')trees++;else if(o.k==='mtn')mtn++;else if(o.k==='house'||o.k==='main')house++});
 out.counts={trees,mtn,house,tiles:D.GW*D.GH};
 return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1280,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        r = await pg.evaluate(JS); print(json.dumps(r, ensure_ascii=False, indent=1)); print('errors',errs)
        await b.close()
asyncio.run(main())
