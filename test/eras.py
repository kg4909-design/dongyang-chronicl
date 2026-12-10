import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
        await pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); await pg.wait_for_selector('#bwj-intro',state='detached',timeout=10000)
        await pg.click('[data-view="0"]'); await pg.click('#mc [data-j="mu"]')
        for era in range(1,5):
            r=await pg.evaluate("""(era)=>{
              const D=__DYC,S=D.S,h=D.human();
              S.event.active=true;
              const c=D.NODEMAP;
              // 협동 의뢰
              const q=D.QUESTS.find(q=>q.era===era&&q.coop);
              D.GSM.dispatch('ACCEPT',{slot:0,qid:q.id});
              const tn=c[q.to]; h.x=tn.x;h.y=tn.y+60;
              D.GSM.dispatch('EMOTE',{slot:0,k:'quest'});
              for(let i=0;i<400;i++)D.update(0.05);
              const coopOK=S.coopDone.includes(q.id);
              // 위기 사건
              const cr=['','pyeongyang','anshi','ganghwa','hansan'][era]; const n=c[cr];
              h.x=n.x;h.y=n.y+60; D.GSM.dispatch('EMOTE',{slot:0,k:'help'});
              for(let i=0;i<1200;i++){D.update(0.05); if(S.players[0].joy==null){h.x=n.x;h.y=n.y+60;}}
              return {coopOK, ev:S.event.done, coins:h.coin, era:S.era, titles:h.titles.map(t=>t.name)};
            }""",era)
            print('시대',era,r)
            assert r['coopOK'] and r['ev'], '시대 %d 협동/사건 실패'%era
            await pg.evaluate("()=>__DYC.GSM.dispatch('NEXT_ERA')"); await pg.wait_for_timeout(200)
            if await pg.is_visible('#mc'):
                j=await pg.query_selector('#mc [data-j]')
                if j: await j.click()
        print('엔딩:',await pg.evaluate("()=>__DYC.S.ended"),' 콘솔오류:',errs)
        await pg.screenshot(path='/tmp/shots/40_end.png')
        await b.close()
asyncio.run(main())
