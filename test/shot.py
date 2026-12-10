import asyncio, sys
from playwright.async_api import async_playwright
URL = 'file:///home/claude/dongyang-chronicle/public/classic.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1280,'height':800}, device_scale_factor=1)
        errs=[]
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(3600)
        await pg.click('[data-view="0"]'); await pg.wait_for_timeout(400)
        await pg.click('text=무장'); await pg.wait_for_timeout(300)
        await pg.keyboard.press('Escape')
        await pg.wait_for_timeout(600)
        await pg.screenshot(path='/tmp/shots/a2.png')
        # 이동 테스트
        for nm,era in [('gaegyeong',3),('changan',2),('edo',4)]:
            await pg.evaluate("([nm,era])=>{const D=window.__DYC; D.S.era=era; const n=D.NODEMAP[nm]; const p=D.S.players[0]; p.x=n.x; p.y=n.y+60; p.dest=null;}", [nm,era])
            await pg.wait_for_timeout(700)
            await pg.screenshot(path=f'/tmp/shots/a3_{nm}.png')
        print('errors:', errs[:5])
        await b.close()
asyncio.run(main())
