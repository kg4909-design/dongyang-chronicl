import asyncio, json
from playwright.async_api import async_playwright
URL='file:///home/claude/dongyang-chronicle/public/classic.html'
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(); pg=await b.new_page(viewport={'width':412,'height':800})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(3500)
        await pg.evaluate("()=>{const D=window.__DYC;D.S.view=0;D.S.players[0].jobChosen=true;document.querySelectorAll('#bwj-intro').forEach(e=>e.remove());}")
        out={}
        for i,reg in enumerate(['kr','cn','jp']):
            await pg.evaluate("(i)=>{const D=window.__DYC;const p=D.S.players[0];const r=D.ruinList()[i];p.x=r.x;p.y=r.y+20;D.update(0.05);document.getElementById('interact').click();}",i)
            await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'/tmp/shots/puz_{reg}.png')
            print(reg, await pg.evaluate('()=>[!!window.__DYC.M.puz,window.__DYC.M.open]'))
            for step in range(40):
                done=await pg.evaluate("()=>!!window.__DYC.M.puz&&window.__DYC.M.puz.solved")
                if done: break
                await pg.evaluate("""()=>{const Z=window.__DYC.M.puz,q=s=>[...document.querySelectorAll('[data-act=pz]')].filter(s);
                 if(Z.t==='order'){const nx=Z.seq.length;q(e=>+e.dataset.i===nx)[0].click();}
                 else if(Z.t==='match'){const l=Z.left.find(c=>!Z.done.includes(c.i));if(Z.sel!==l.i)q(e=>e.dataset.a==='l'&&+e.dataset.i===l.i)[0].click();else q(e=>e.dataset.a==='r'&&+e.dataset.i===Z.sel)[0].click();}
                 else{const k=Z.cards.findIndex(c=>!c.ans);q(e=>+e.dataset.i===k&&e.dataset.v===Z.cards[k].reg)[0].click();}}""")
            out[reg]=await pg.evaluate("()=>({solved:window.__DYC.M.puz.solved,ruins:window.__DYC.S.players[0].ruins.length,coin:window.__DYC.S.players[0].coin})")
            await pg.screenshot(path=f'/tmp/shots/puz_{reg}_done.png')
            await pg.evaluate("()=>[...document.querySelectorAll('#modal [data-act=close]')].pop().click()")
        print(json.dumps(out)); print('errors',errs); await b.close()
asyncio.run(main())
