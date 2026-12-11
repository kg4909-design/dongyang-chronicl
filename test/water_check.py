import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg=await b.new_page(viewport={'width':812,'height':375}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); await pg.wait_for_timeout(9000)
        r=await pg.evaluate("""async()=>{const g=window.__G3,G=g.G3,o={};
          // find shallow & deep points
          let sh=null,dp=null;for(let x=0;x<400&&!(sh&&dp);x+=1)for(let z=0;z<400;z+=1){const d=g.depthAt(x,z);if(!sh&&d>0.2&&d<0.6&&g.walkable(x*g.TS,z*g.TS))sh=[x,z];if(!dp&&d>1.4&&g.walkable(x*g.TS,z*g.TS))dp=[x,z];}
          o.sh=sh;o.dp=dp;G.intro=1;
          G.x=dp[0];G.z=dp[1];G.inv=0;
          const t0=performance.now();while(performance.now()-t0<9000&&!G.dead)await new Promise(r=>setTimeout(r,200));
          o.hp=G.hp;o.dead=G.dead;o.disp=document.getElementById('dead').style.display;o.hearts=document.getElementById('hearts').textContent;
          return o}""")
        print(r); await pg.screenshot(path='/tmp/dead.png')
        r2=await pg.evaluate("""()=>{const g=window.__G3,G=g.G3;document.getElementById('dStart').click();return {hp:G.hp,dead:G.dead,d:g.depthAt(G.x,G.z)}}""")
        print(r2); print('errs',errs[:5]); await b.close()
asyncio.run(main())
