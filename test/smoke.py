import asyncio, sys, json
from playwright.async_api import async_playwright
URL = 'file:///home/claude/dongyang-chronicle/public/classic.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1280,'height':720})
        errs=[]
        pg.on('console', lambda m: errs.append(m.text) if m.type in ('error',) else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        await pg.goto(URL)
        await pg.wait_for_timeout(3600)
        await pg.screenshot(path='/tmp/shots/01_teacher.png')
        await pg.click('[data-view="0"]')
        await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/shots/02_welcome.png')
        print('errors:', errs)
        await b.close()
asyncio.run(main())
