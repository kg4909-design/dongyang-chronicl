import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg=await b.new_page(viewport={'width':812,'height':375}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); await pg.wait_for_timeout(8000)
        r=await pg.evaluate("""async()=>{const g=window.__G3,G=g.G3,o={};G.intro=1;
          let sh=null;for(let x=0;x<400&&!sh;x++)for(let z=0;z<400;z++){const d=g.depthAt(x,z);if(d>0.3&&d<0.7&&g.walkable(x*g.TS,z*g.TS)){sh=[x,z];break}}
          G.x=sh[0];G.z=sh[1];await new Promise(r=>setTimeout(r,1500));o.shallow={hp:G.hp,x:G.x,wade:G.wade,swim:G.swim};
          const cb=window.__DYC.CBT.cbOf(window.__DYC.human());cb.hp=1;G.inv=0;let dp=null;for(let x=0;x<400&&!dp;x++)for(let z=0;z<400;z++){if(g.depthAt(x,z)>1.4&&g.walkable(x*g.TS,z*g.TS)){dp=[x,z];break}}
          G.x=dp[0];G.z=dp[1];const t0=performance.now();while(performance.now()-t0<12000&&!G.dead)await new Promise(r=>setTimeout(r,200));
          o.dead=G.dead;o.btns=[document.getElementById('dStart').textContent,document.getElementById('dHome').textContent];return o}""")
        print(r); await pg.screenshot(path='/tmp/dead.png')
        print(await pg.evaluate("()=>{document.getElementById('dHome').click();const G=window.__G3.G3;return {hp:G.hp,dead:G.dead,d:window.__G3.depthAt(G.x,G.z),dsp:document.getElementById('dead').style.display}}"))
        print('errs',errs); await b.close()
asyncio.run(main())
