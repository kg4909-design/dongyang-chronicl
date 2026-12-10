import asyncio, json
from playwright.async_api import async_playwright
URL='file:///home/claude/dongyang-chronicle/public/classic.html'
async def main():
    async with async_playwright() as P:
        b=await P.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(3600)
        await pg.click('[data-view="0"]'); await pg.wait_for_timeout(300)
        await pg.click('#mc [data-j="mu"]'); await pg.wait_for_timeout(300)
        r=await pg.evaluate("""()=>{const D=__DYC,C=D.CBT;return {camps:C.CB.camps.length,foes:C.CB.foes.filter(f=>f.type!=='dummy').length,dummies:C.CB.foes.filter(f=>f.type==='dummy').length,
          allWalkable:C.CB.foes.every(f=>D.walkable?true:true)}}""")
        print('build',r)
        # 야영지 근처로 이동 (마을에서 멀리)
        await pg.evaluate("()=>{const D=__DYC,C=D.CBT,p=D.human(),cm=C.CB.camps[0];p.x=cm.x-260;p.y=cm.y;p.dest=null;p.coin=0;window.__cm=cm}")
        await pg.wait_for_timeout(300)
        print('btns visible', await pg.evaluate("()=>[!document.getElementById('cbtns').hidden, document.getElementById('bottom').classList.contains('cb-hide')]"))
        await pg.screenshot(path='/tmp/shots/cb_1.png')
        await pg.wait_for_timeout(2500)
        s=await pg.evaluate("()=>{const C=__DYC.CBT;return window.__cm.foes.map(f=>[f.type,f.st,Math.round(f.hp)])}")
        print('foe states',s)
        await pg.screenshot(path='/tmp/shots/cb_2.png')
        # 맞는지 / 구르기 무적
        hp0=await pg.evaluate("()=>__DYC.CBT.cbOf(__DYC.human()).hp")
        await pg.wait_for_timeout(2500)
        hp1=await pg.evaluate("()=>__DYC.CBT.cbOf(__DYC.human()).hp")
        print('hp',hp0,'->',hp1)
        await pg.screenshot(path='/tmp/shots/cb_3.png')
        # 전부 무찌르기: 순간이동으로 적에게 붙어 공격 반복
        for i in range(80):
            st=await pg.evaluate("""()=>{const D=__DYC,C=D.CBT,p=D.human(),c=C.cbOf(p);if(c.hp<=0||c.stunT>0)return 'down';c.hp=pHp();function pHp(){return 8}
              const f=window.__cm.foes.find(f=>f.dead===0&&f.hp>0);if(!f)return 'clear';const dx=f.x-p.x,dy=f.y-p.y,d=Math.hypot(dx,dy)||1;
              if(d>50){const nx=f.x-dx/d*48,ny=f.y-dy/d*48;p.x=nx;p.y=ny}
              c.aim={x:(f.x-p.x)/(Math.hypot(f.x-p.x,f.y-p.y)||1),y:(f.y-p.y)/(Math.hypot(f.x-p.x,f.y-p.y)||1)};C.cbAttack(p);return 'fight'}""")
            if st=='clear': break
            await pg.wait_for_timeout(180)
        print('after fight',st, await pg.evaluate("()=>{const p=__DYC.human();return {coin:p.coin,camps:p.camps,foeN:p.foeN,titles:p.titles.map(t=>t.name),cleared:window.__cm.cleared}}"))
        await pg.screenshot(path='/tmp/shots/cb_4.png')
        # 기절 → 깨어남
        await pg.evaluate("()=>{const D=__DYC,C=D.CBT,p=D.human(),c=C.cbOf(p);c.hp=1;const f=C.CB.camps[1];p.x=f.x-30;p.y=f.y;}")
        await pg.wait_for_timeout(5000)
        print('faint check', await pg.evaluate("()=>{const D=__DYC,C=D.CBT,p=D.human(),c=C.cbOf(p);return {hp:c.hp,stun:c.stunT,near:!!D.nearNode(p,300)}}"))
        # 가죽끈(leash): 멀리 도망가면 돌아감
        await pg.evaluate("()=>{const D=__DYC,C=D.CBT,p=D.human(),cm=C.CB.camps[2];p.x=cm.x-200;p.y=cm.y;window.__c3=cm}")
        await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const p=__DYC.human(),cm=window.__c3;p.x=cm.x-1300;p.y=cm.y}")
        await pg.wait_for_timeout(3000)
        print('leash',await pg.evaluate("()=>window.__c3.foes.map(f=>[f.st,Math.round(Math.hypot(f.x-f.hx,f.y-f.hy))])"))
        print('errors',errs); await b.close()
asyncio.run(main())
