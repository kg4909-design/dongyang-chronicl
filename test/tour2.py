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
        await pg.click('#mc [data-j="mae"]'); await pg.wait_for_timeout(500)
        types=await pg.evaluate("()=>{const D=__DYC;const m={};D.NODES.forEach(n=>{(m[n.t]=m[n.t]||[]).push(n.id)});return m}")
        print({k:v[:3] for k,v in types.items()})
        i=0
        for t,ids in types.items():
            nid=ids[min(1,len(ids)-1)]
            await pg.evaluate("(id)=>{const D=__DYC,p=D.human(),n=D.NODEMAP[id];p.x=n.x+40;p.y=n.y+60;p.joy={x:0,y:0}}",nid)
            await pg.wait_for_timeout(900); await pg.screenshot(path=f'/tmp/shots/w_{t}.png'); i+=1
        await b.close()
asyncio.run(main())
