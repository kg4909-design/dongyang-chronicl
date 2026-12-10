import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/dongyang-chronicle/public/classic.html'
SEL=['#hudL','#hudR','#top','#joy','#cbtns','#interact','#bwj-badge','#bwj-fb','.bwj-more']
async def run(P,w,h,n):
    b=await P.chromium.launch(); pg=await b.new_page(viewport={'width':w,'height':h})
    await pg.goto(URL); await pg.wait_for_timeout(3600)
    try: await pg.click('#rotOk',timeout=500)
    except Exception: pass
    if not await pg.is_visible('[data-view="0"]'): await pg.click('#simTg')
    await pg.click('[data-view="0"]'); await pg.wait_for_timeout(300); await pg.click('#mc [data-j="mu"]'); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{const D=__DYC,C=D.CBT,p=D.human(),cm=C.CB.camps[0];p.x=cm.x-260;p.y=cm.y;p.dest=null}")
    await pg.wait_for_timeout(1500)
    res=await pg.evaluate("""(sel)=>{const els=[];sel.forEach(s=>document.querySelectorAll(s).forEach(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);if(r.width>2&&r.height>2&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.hidden)els.push([s,r])}));
      const out=[];for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){const a=els[i][1],b=els[j][1];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)out.push(els[i][0]+'×'+els[j][0])}
      const bar=document.getElementById('cbtns').getBoundingClientRect();return {out:out,cb:[Math.round(bar.left),Math.round(bar.top),Math.round(bar.right),Math.round(bar.bottom)],vis:!document.getElementById('cbtns').hidden}}""",SEL)
    print(n,res); await pg.screenshot(path=f'/tmp/shots/cbl_{n}.png'); await b.close()
async def main():
    async with async_playwright() as P:
        for w,h,n in [(780,340,'phone'),(1280,720,'tab'),(1920,1000,'pc'),(812,375,'phone2')]: await run(P,w,h,n)
asyncio.run(main())
