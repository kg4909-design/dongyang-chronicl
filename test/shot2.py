import asyncio
from playwright.async_api import async_playwright
URL = 'file:///home/claude/dongyang-chronicle/public/classic.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1280,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(3600)
        await pg.click('[data-view="0"]'); await pg.wait_for_timeout(300)
        await pg.click('text=무장'); await pg.wait_for_timeout(300); await pg.keyboard.press('Escape')
        for nm,era,dy in [('baekdu',1,90),('greatwall',2,90),('byeokran',3,90),('ganghwa',3,60)]:
            await pg.evaluate("([nm,era,dy])=>{const D=window.__DYC; D.S.era=era; const n=D.NODEMAP[nm]; const p=D.S.players[0]; p.x=n.x; p.y=n.y+dy; p.dest=null;}", [nm,era,dy])
            await pg.wait_for_timeout(800)
            await pg.screenshot(path=f'/tmp/shots/b_{nm}.png')
        pg2 = await b.new_page(viewport={'width':780,'height':360}, device_scale_factor=3, has_touch=True)
        await pg2.goto(URL); await pg2.wait_for_timeout(3600)
        await pg2.click('[data-view="0"]'); await pg2.wait_for_timeout(300)
        await pg2.screenshot(path='/tmp/shots/b_s23.png')
        print(errs); await b.close()
asyncio.run(main())
