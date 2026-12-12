import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/dongyang-chronicle/public/classic.html'
async def main():
    async with async_playwright() as P:
        b=await P.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':720}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(3600)
        try: await pg.click('#rotOk',timeout=500)
        except Exception: pass
        if not await pg.is_visible('[data-view="0"]'): await pg.click('#simTg')
        await pg.click('[data-view="0"]'); await pg.wait_for_timeout(300)
        await pg.click('#mc [data-j="mae"]'); await pg.wait_for_timeout(300)
        r=await pg.evaluate("""()=>{const D=__DYC,p=D.human();const out={};
          p.home={y:[{id:'tree',c:1,r:1},{id:'hen',c:2,r:1}],m:[{id:'bed',c:0,r:0}],s:[]};p.homeMig=0;p.homes={};p.homeOwn={};
          D.UI.openNode(D.NODES.find(n=>n.t==='town').id);
          out.own=Object.keys(p.homeOwn);out.mig=Object.values(p.homes).map(h=>h.items.map(i=>i.id+'@'+i.c+','+i.r));
          const towns=D.NODES.filter(n=>n.t==='town'&&!p.homeOwn[n.id]);const t=towns[0];
          p.coin=100;out.poor=D.GSM.dispatch('HOME_BUY',{slot:p.id,node:t.id});
          p.coin=1000;out.buy=D.GSM.dispatch('HOME_BUY',{slot:p.id,node:t.id});out.coin=p.coin;
          const t2=towns[1];out.second=D.GSM.dispatch('HOME_BUY',{slot:p.id,node:t2.id});out.coin2=p.coin;out.n=Object.keys(p.homeOwn).length;return out}""")
        print(r,errs); await b.close()
asyncio.run(main())
