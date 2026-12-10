import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/dongyang-chronicle/public/classic.html'
async def main():
    async with async_playwright() as P:
        b=await P.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(3600)
        await pg.click('[data-view="0"]'); await pg.wait_for_timeout(300)
        await pg.click('#mc [data-j="mu"]'); await pg.wait_for_timeout(600)
        E=pg.evaluate
        print('build', await E("()=>{const F=__DYC.FLD.FD,by={};F.dens.forEach(d=>by[d.type]=(by[d.type]||0)+1);return {dens:by,foes:F.dens.reduce((n,d)=>n+d.foes.length,0),mush:F.gps.filter(g=>g.k==='mush').length,ore:F.gps.filter(g=>g.k==='ore').length,merch:F.merch.length,relics:F.relics.length}}"))
        # 늑대 굴 근처로: 쫓아오는지, 맞는지
        await E("()=>{const D=__DYC,F=D.FLD.FD,p=D.human(),d=F.dens.find(d=>d.type==='wolf');window.__d=d;p.x=d.x-230;p.y=d.y;p.dest=null;D.CBT.cbOf(p).hp=8}")
        await pg.wait_for_timeout(1800)
        print('wolf states', await E("()=>window.__d.foes.map(f=>[f.type,f.st,Math.round(f.hp)])"))
        await pg.screenshot(path='/tmp/shots/f_wolf.png')
        # 전부 물리치기(순간이동 공격) → 전리품
        for i in range(60):
            await E("()=>{const D=__DYC,p=D.human(),c=D.CBT.cbOf(p),d=window.__d,f=d.foes.find(f=>f.hp>0&&!f.dead);if(!f)return;p.x=f.x-30;p.y=f.y;c.aim={x:1,y:0};c.atkT=0;c.hp=8;c.inv=0;D.CBT.cbAttack(p)}")
            await pg.wait_for_timeout(180)
            if await E("()=>window.__d.foes.every(f=>f.hp<=0)"): break
        print('loot', await E("()=>({loot:__DYC.human().loot,coin:__DYC.human().coin,cleared:window.__d.cleared})"))
        # 호랑이/곰 이름·그림
        await E("()=>{const D=__DYC,F=D.FLD.FD,p=D.human(),d=F.dens.find(d=>d.type==='tiger');window.__t=d;p.x=d.x-250;p.y=d.y;p.dest=null;D.CBT.cbOf(p).hp=8;D.CBT.cbOf(p).inv=9}")
        await pg.wait_for_timeout(1500); await pg.screenshot(path='/tmp/shots/f_tiger.png')
        # 상인
        await E("()=>{const D=__DYC,F=D.FLD.FD,p=D.human(),m=F.merch[0];p.x=m.x;p.y=m.y+20;p.dest=null;p.loot={hide:3,meat:2};p.gather.ore=2;p.coin=50}")
        await pg.wait_for_timeout(500)
        print('poi', await E("()=>{const q=__DYC.nearPOI(__DYC.human());return q&&q.k}"))
        await E("()=>__DYC.FLD.openMerchant()"); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/shots/f_merch.png')
        await pg.click('[data-act="msell"]'); await pg.wait_for_timeout(300)
        print('sold', await E("()=>({coin:__DYC.human().coin,loot:__DYC.human().loot})"))
        await pg.click('[data-act="mbuy"][data-w="arrow"]'); await pg.wait_for_timeout(300)
        print('bought', await E("()=>({coin:__DYC.human().coin,ammo:__DYC.CBT.cbOf(__DYC.human()).ammo})"))
        await pg.click('[data-act="close"]'); await pg.wait_for_timeout(200)
        # 채집
        await E("()=>{const D=__DYC,F=D.FLD.FD,p=D.human(),g=F.gps[0];p.gather.mush=0;p.gather.ore=0;p.x=g.x;p.y=g.y;p.dest=null;window.__g=g}")
        await pg.wait_for_timeout(500)
        print('gather', await E("()=>({k:window.__g.k,have:__DYC.human().gather})"))
        # 폐가
        await E("()=>{const D=__DYC,F=D.FLD.FD,p=D.human(),r=F.relics[0];p.x=r.x;p.y=r.y+30;p.dest=null}")
        await pg.wait_for_timeout(400)
        print('relic poi', await E("()=>{const q=__DYC.nearPOI(__DYC.human());return q&&q.k}"))
        await E("()=>__DYC.FLD.doInteract()"); await pg.wait_for_timeout(300)
        print('relic done', await E("()=>__DYC.human().ruinH"))
        await pg.click('[data-act="close"]'); await pg.wait_for_timeout(200)
        print('errors', errs)
        await b.close()
asyncio.run(main())
