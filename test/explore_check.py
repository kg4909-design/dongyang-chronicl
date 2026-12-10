import asyncio, json
from playwright.async_api import async_playwright
URL='file:///home/claude/dongyang-chronicle/public/classic.html'
JS="""()=>{
 const D=window.__DYC,S=D.S,res={}; S.view=0; D.GSM.dispatch('SET_VIEW',{view:0});
 const p=S.players[0]; p.jobChosen=true; const E=D.expEra(S.era);
 // 1) 모든 발굴·NPC·유적 지점 도달 가능?
 const from=D.NODEMAP.hanyang; const bad=[];
 const chk=(n,o)=>{const r=D.findPath(from.x,from.y+60,o.x,o.y); if(!r||!r.length) bad.push(n+':'+(o.id||''));};
 E.dig.forEach(o=>chk('dig',o)); E.npc.forEach(o=>chk('npc',o)); D.ruinList().forEach(o=>chk('ruin',o));
 res.unreachable=bad; res.counts={dig:E.dig.length,npc:E.npc.length,gather:E.gather.length,ruin:D.ruinList().length};
 // 2) 발굴
 const d=E.dig[0]; p.x=d.x; p.y=d.y; D.update(0.05);
 let poi=D.nearPOI(p); res.poiDig=poi&&poi.k; const c0=p.coin; D.UI.openNode=()=>{};
 D.GSM.dispatch('DIG',{slot:p.id,id:d.id}); res.dig={coin:p.coin-c0,relics:p.relics.length};
 D.GSM.dispatch('DIG',{slot:p.id,id:d.id}); res.digTwice=p.relics.length;
 // 3) NPC 부탁 (채집)
 const n=E.npc[0]; res.npcState0=D.npcState(p,n.id);
 D.GSM.dispatch('NPC_ACCEPT',{slot:p.id,id:n.id}); res.npcState1=D.npcState(p,n.id);
 const need=n.def.need||{}; Object.keys(need).forEach(k=>p.gather[k]=need[k]);
 const c1=p.coin; p.x=n.x;p.y=n.y; D.GSM.dispatch('NPC_GIVE',{slot:p.id,id:n.id}); res.npcDone={state:D.npcState(p,n.id),coin:p.coin-c1};
 // 4) 유적 퍼즐 UI
 const r=D.ruinList()[0]; p.x=r.x; p.y=r.y+20; D.update(0.05);
 res.ruinNear=(D.nearPOI(p)||{}).k;
 return res;}"""
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':800})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        print(json.dumps(await pg.evaluate(JS),ensure_ascii=False,indent=1)); print('errors',errs)
        await b.close()
asyncio.run(main())
