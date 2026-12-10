import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/dongyang-chronicle/public/classic.html'
async def main():
    async with async_playwright() as P:
        b=await P.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(3600)
        await pg.click('[data-view="0"]'); await pg.wait_for_timeout(300)
        await pg.click('#mc [data-j="mu"]'); await pg.wait_for_timeout(300)
        E=lambda s: pg.evaluate(s)
        # 1) 마을 밖: 버튼 늘 보임, 가방줄 숨김, ☰ 누르면 가방줄
        await E("()=>{const D=__DYC,p=D.human(),b=D.ZEL.zeldaBeacons()[0];p.x=b.x+120;p.y=b.y+60;p.dest=null}")
        await pg.wait_for_timeout(600)
        print('field btns', await E("()=>[!cbtns.hidden, bottom.classList.contains('cb-hide'), !!document.getElementById('bBow'), !!document.getElementById('bMenu')]"))
        await pg.screenshot(path='/tmp/shots/z_field.png')
        await pg.click('#bMenu'); await pg.wait_for_timeout(400)
        print('menu open', await E("()=>[cbtns.hidden, bottom.classList.contains('cb-hide')]"))
        await pg.wait_for_timeout(8300)
        print('menu back', await E("()=>[cbtns.hidden, bottom.classList.contains('cb-hide')]"))
        # 2) 봉수대 불 피우기
        await E("()=>{const D=__DYC,p=D.human(),b=D.ZEL.zeldaBeacons()[0];p.x=b.x;p.y=b.y+40;p.dest=null;window.__fog0=D.LIFE.fogPct(p)}")
        await pg.wait_for_timeout(500)
        print('poi', await E("()=>{const q=__DYC.nearPOI(__DYC.human());return q&&q.k}"), 'btn', await E("()=>document.getElementById('interact').textContent"))
        await E("()=>{__DYC.UI.doInteract?__DYC.UI.doInteract():0}")
        r=await E("()=>{const D=__DYC,p=D.human();D.ZEL.beaconLight(D.ZEL.zeldaBeacons()[0]);return {lit:p.beacons.length,fog0:window.__fog0,fog1:D.LIFE.fogPct(p),titles:p.titles.map(t=>t.name)}}")
        print('beacon', r)
        await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/shots/z_beacon.png')
        # 이미 켠 곳은 상호작용 없음
        print('poi after', await E("()=>{const q=__DYC.nearPOI(__DYC.human());return q&&q.k}"))
        # 3) 큰 지도 표시 (모달이 닫히지 않아도 draw 호출)
        ok=await E("()=>{const c=document.createElement('canvas');c.width=600;c.height=340;__DYC.UI.drawMiniTo?__DYC.UI.drawMiniTo(c):0;return true}")
        # 4) 화약통 폭발: 야영지로 이동
        await E("()=>{const D=__DYC,C=D.CBT,p=D.human(),cm=C.CB.camps[1];window.__cm=cm;p.x=cm.x-330;p.y=cm.y;p.dest=null}")
        await pg.wait_for_timeout(300)
        r=await E("()=>{const C=__DYC.CBT.CB,cm=window.__cm;return {barrels:C.barrels.filter(b=>b.camp===cm).length,foes:cm.foes.map(f=>f.hp)}}")
        print('camp', r)
        await E("()=>{const C=__DYC.CBT.CB,cm=window.__cm,b=C.barrels.find(b=>b.camp===cm);window.__b=b;b.fuse=0.15;}")
        await pg.wait_for_timeout(600)
        r=await E("()=>{const C=__DYC.CBT.CB,cm=window.__cm;return {gone:window.__b.gone,foes:cm.foes.map(f=>[Math.round(f.hp*10)/10,f.burn?1:0,f.st])}}")
        print('after boom', r); await pg.screenshot(path='/tmp/shots/z_boom.png')
        # 5) 활
        await E("()=>{const D=__DYC,C=D.CBT,p=D.human();let ok=null;for(const cm of C.CB.camps){const f=cm.foes.find(q=>q.type==='melee'&&q.hp>0&&q.dead===0);if(!f)continue;for(let a=0;a<8&&!ok;a++){const an=a*0.785,dx=Math.cos(an),dy=Math.sin(an);let clear=true;for(let d=0;d<=220;d+=10)if(!D.walkable(f.x+dx*d,f.y+dy*d-16)||!D.walkable(f.x+dx*d,f.y+dy*d))clear=false;if(clear){ok=[f,dx,dy]}}if(ok)break}const [f,dx,dy]=ok;f.hp=f.hpMax=3;p.x=f.x+dx*190;p.y=f.y+dy*190;p.dest=null;const c=C.cbOf(p);c.hp=8;c.ammo=20;c.aim={x:-dx,y:-dy};c.inv=9;window.__f=f}")
        for i in range(4):
            await E("()=>__DYC.ZEL.zeldaBow(__DYC.human())"); await pg.wait_for_timeout(700)
            print(' shot',i,await E("()=>{const p=__DYC.human(),c=__DYC.CBT.cbOf(p),f=window.__f;return {ammo:c.ammo,bowCd:c.bowCd,stun:c.stunT,guard:c.guard,roll:c.rollT,mopen:__DYC.M.open,boat:p.boat,fx:Math.round(f.x-p.x),fy:Math.round(f.y-p.y),fhp:f.hp,st:f.st}}"))
        print('bow', await E("()=>({ammo:__DYC.CBT.cbOf(__DYC.human()).ammo,hp:window.__f.hp,dead:window.__f.dead})"))
        # 6) 저스트 회피 + 돌진
        await E("()=>{const D=__DYC,C=D.CBT,p=D.human(),cm=C.CB.camps[2],f=cm.foes.find(f=>f.type==='melee');window.__f2=f;p.x=f.x-50;p.y=f.y;p.dest=null;const c=C.cbOf(p);c.hp=8;c.sta=100;c.inv=0;c.rollT=0.3;c.rollCd=0;c.jdCd=0;c.stunT=0;f.hp=f.hpMax=3;window.__hp0=f.hp}")
        await E("()=>{const D=__DYC,C=D.CBT,p=D.human(),c=C.cbOf(p);c.inv=0.3;c.rollT=0.3;c.jdCd=0;C.CB;return 0}")
        await E("()=>{const D=__DYC,C=D.CBT;C.cbOf(D.human());}")
        r=await E("()=>{const D=__DYC,p=D.human(),c=D.CBT.cbOf(p);c.inv=0.3;c.rollT=0.3;const hp=c.hp;const f=window.__f2;D.ZEL.zeldaJust(p,c,f);return {slow:D.CBT.CB.slowT,rush:c.rush}}")
        print('just', r); await pg.wait_for_timeout(250); await pg.screenshot(path='/tmp/shots/z_just.png')
        await E("()=>{const D=__DYC,p=D.human();D.CBT.cbOf(p).atkT=0;D.CBT.cbOf(p).rollT=0;D.CBT.cbAttack(p)}")
        await pg.wait_for_timeout(500)
        print('rush', await E("()=>({hp:window.__f2.hp,hp0:window.__hp0,rush:__DYC.CBT.cbOf(__DYC.human()).rush})"))
        # 7) 스태미나
        r=await E("()=>{const D=__DYC,p=D.human(),c=D.CBT.cbOf(p);c.sta=100;c.staLock=0;c.stunT=0;c.rollT=0;const out=[];for(let i=0;i<6;i++){c.rollT=0;c.rollCd=0;D.CBT.cbRoll(p);out.push(Math.round(c.sta)+(c.staLock>0?'L':''))}return out}")
        print('sta', r); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/shots/z_sta.png')
        # 8) 풀 베기: 사과 (확률 15% → 난수 고정으로 확인) + 줍기로 회복
        r=await E("()=>{const D=__DYC,C=D.CBT,p=D.human(),c=C.cbOf(p),cm=C.CB.camps[4];p.x=cm.x-150;p.y=cm.y;c.stunT=0;c.hp=3;c.appleCd=0;c.aim={x:1,y:0};C.CB.apples.length=0;const R=Math.random;Math.random=()=>0.05;for(let k=0;k<6&&!C.CB.apples.length;k++){p.x+=0;c.appleCd=0;window.__zg&&0;}for(let k=0;k<30&&!C.CB.apples.length;k++){c.appleCd=0;Math.random=()=>0.05;D.ZEL.zeldaGrass(p,c);}Math.random=R;const a=C.CB.apples[0];if(a){p.x=a.x;p.y=a.y}return {n:C.CB.apples.length,terr:D.terr?1:0}}")
        print('apple spawn(direct)', r); await pg.wait_for_timeout(300); print('hp after apple', await E('()=>__DYC.CBT.cbOf(__DYC.human()).hp'))
        print('errors', errs)
        await b.close()
asyncio.run(main())
