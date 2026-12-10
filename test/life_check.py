import asyncio, json
from playwright.async_api import async_playwright
URL='file:///home/claude/dongyang-chronicle/public/classic.html'
async def main():
    async with async_playwright() as P:
        b=await P.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(3600)
        await pg.click('[data-view="0"]'); await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{const d=window.__DYC;const m=document.querySelector('#modal [data-act=close]');if(m)m.click();}")
        r=await pg.evaluate("""()=>{const D=window.__DYC,L=D.LIFE,S=D.S,p=D.human();
          const out={};out.animals=L.ANIMALS.length;out.kinds=[...new Set(L.ANIMALS.map(a=>a.kind))];
          // 날씨/계절 분포
          const w={};for(let d=0;d<24;d++){const k=L.weatherOf(d);w[k]=(w[k]||0)+1}out.weather=w;
          // 축제: 봄 2일째(day 1)
          S.cl=1*360+100;out.fest=L.festToday()&&L.festToday().f.n;out.festN=L.festList(1).length;
          // 낚시: 해안 찾기
          let found=null;for(let ty=0;ty<D.GH&&!found;ty+=2)for(let tx=0;tx<D.GW;tx+=2){const x=tx*32+16,y=ty*32+16;if(D.isLand(x,y)){p.x=x;p.y=y;const wn=L.waterNear(p);if(wn==='sea'&&D.nearNode(p,200)===null){found=[x,y,wn];break}}}
          out.shore=found;
          if(found){p.x=found[0];p.y=found[1];const poi=L.lifePOI(p);out.poi=poi&&poi.k;}
          return out}""")
        print(json.dumps(r,ensure_ascii=False))
        # 낚시 진행
        await pg.evaluate("()=>{const p=window.__DYC.human();window.__DYC.LIFE.openFish('sea')}")
        await pg.click('#fishBtn'); await pg.wait_for_timeout(500)
        await pg.wait_for_selector('#fishBtn:not([disabled])',timeout=6000)
        t=await pg.inner_text('#fishMsg'); print('msg1',t)
        await pg.click('#fishBtn'); await pg.wait_for_timeout(300)
        print('msg2',await pg.inner_text('#fishMsg'))
        print('fish',await pg.evaluate("()=>JSON.stringify(window.__DYC.human().fish)"))
        await pg.screenshot(path='/tmp/shots/life_fish.png')
        await pg.evaluate("()=>document.querySelector('#modal [data-act=close]').click()")
        # 밤·비 화면
        for name,cl in [('night',360*0.55),('rain',None),('snow',None)]:
            v=await pg.evaluate("""([nm,cl])=>{const D=window.__DYC,L=D.LIFE,S=D.S;if(nm==='night')S.cl=cl;else{const want=nm;for(let d=0;d<200;d++){if(L.weatherOf(d)===want&&Math.floor(d/3)%4===(nm==='snow'?3:0)){S.cl=d*360+120;break}}}return L.clockInfo().hr}""",[name,cl])
            await pg.wait_for_timeout(500); await pg.screenshot(path=f'/tmp/shots/life_{name}.png')
        # 축제 화면: 가을(season 2) day 1
        await pg.evaluate("()=>{const S=window.__DYC.S;S.cl=(2*3+1)*360+120}")
        await pg.wait_for_timeout(800); await pg.screenshot(path='/tmp/shots/life_fest.png')
        # 동물 친구
        r=await pg.evaluate("""()=>{const D=window.__DYC,p=D.human(),a=D.LIFE.ANIMALS[0];p.x=a.hx;p.y=a.hy;p.gather.herb=3;const poi=D.LIFE.lifePOI(p);const r=D.GSM.dispatch('FEED',{slot:p.id,id:a.id});return {poi:poi&&poi.k,r:r&&r.kind,pets:p.pets,pet:p.pet}}""")
        print('animal',r)
        await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/shots/life_pet.png')
        # 말
        r=await pg.evaluate("""()=>{const D=window.__DYC,p=D.human();p.coin=500;const ok=D.GSM.dispatch('BUY_HORSE',{slot:p.id});return [ok,p.horse,p.coin]}""")
        print('horse',r); await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/shots/life_horse.png')
        # 저장/불러오기
        r=await pg.evaluate("()=>{const D=window.__DYC;D.GSM.saveNow();const j=JSON.parse(localStorage.getItem('dyc_v1'));return [j.S.cl>0, j.S.players[0].horse, j.S.players[0].pets]}"); print('save',r)
        print('errors',errs); await b.close()
asyncio.run(main())
