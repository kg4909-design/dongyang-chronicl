import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/dongyang-chronicle/public/classic.html'
async def main():
    async with async_playwright() as P:
        b=await P.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':720})
        await pg.goto(URL); await pg.wait_for_timeout(3600)
        try: await pg.click('#rotOk',timeout=500)
        except Exception: pass
        if not await pg.is_visible('[data-view="0"]'): await pg.click('#simTg')
        await pg.click('[data-view="0"]'); await pg.wait_for_timeout(300)
        await pg.click('#mc [data-j="mae"]'); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/tmp/shots/t_world.png')
        ids=await pg.evaluate("()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>(b.id||b.dataset.act||'')+':'+b.innerText.slice(0,10))")
        print(ids)
        for k in ['bBag','bQuest','bChron','bMap','bBuild']:
            await pg.click('#'+k); await pg.wait_for_timeout(500); await pg.screenshot(path=f'/tmp/shots/t_{k}.png')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
            x=await pg.query_selector('.modal .x, [data-act=close], #mClose')
            if x:
                try: await x.click(timeout=800)
                except Exception: pass
            await pg.wait_for_timeout(200)
        await b.close()
asyncio.run(main())
