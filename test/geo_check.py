import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':720})
        await pg.goto('file:///home/claude/dongyang-chronicle/public/index.html')
        r=await pg.evaluate("()=>Object.values(__DYC.NODEMAP).filter(n=>!__DYC.isLand(n.x,n.y)).map(n=>n.id)")
        print('육지 밖에 놓인 노드:', r)
        # FPS (헤드리스 소프트웨어 렌더링 기준)
        await pg.click('[data-view="0"]'); await pg.click('#mc [data-j="mu"]')
        fps=await pg.evaluate("()=>new Promise(res=>{let n=0;const t0=performance.now();function f(){n++;if(performance.now()-t0>3000)res(n/3);else requestAnimationFrame(f)}requestAnimationFrame(f)})")
        print('헤드리스 FPS(소프트웨어 렌더링, 참고용): %.0f'%fps)
        t=await pg.evaluate("()=>{const t0=performance.now();for(let i=0;i<60;i++){__DYC.update(0.016)}return (performance.now()-t0)/60}")
        print('update 1회 평균 %.3f ms'%t)
        await b.close()
asyncio.run(main())
