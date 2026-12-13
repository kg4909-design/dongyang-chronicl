import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/dongyang-chronicle/public/classic.html'
fails=[]
def check(c,m):
    print(('OK  ' if c else 'FAIL'),m)
    if not c: fails.append(m)
async def main():
    async with async_playwright() as P:
        b=await P.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':720}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(3600)
        try: await pg.click('#rotOk',timeout=500)
        except Exception: pass
        if not await pg.is_visible('[data-view="0"]'): await pg.click('#simTg')
        await pg.click('[data-view="0"]'); await pg.wait_for_timeout(300)
        await pg.click('#mc [data-j="mae"]'); await pg.wait_for_timeout(300)
        E=lambda s,a=None: pg.evaluate(s,a) if a is not None else pg.evaluate(s)
        r=await E("()=>{const D=__DYC,S=D.S,p=D.human();return {era:p.era,open:p.eraOpen,top:p.eraTop,cap:S.cap,prog:D.unProg(p,1)}}")
        check(r['era']==1 and r['open']==1 and r['prog']['total']==5,'처음: 1시대, 문 잠김, 필수 5개 %s'%r)
        # 잠긴 문 거부
        await E("()=>__DYC.GSM.dispatch('ERA_GO',{slot:0,era:2})")
        check(await E("()=>__DYC.S.era")==1,'필수 미달: 2시대로 못 감')
        # 실제 발굴 훅: 유물 1개를 실제 doDig 경로로 얻기
        r=await E("""()=>{const D=__DYC,S=D.S,p=D.human();const E1=D.expEra(1);const d=E1.dig.find(x=>x.i===3);p.x=d.x;p.y=d.y;
          const res=D.GSM.dispatch('DIG',{slot:p.id,id:d.id});return {res:!!res,has:D.unHas(p,1,'r3'),open:p.eraOpen}}""")
        check(r['has'] and r['open']==1,'고인돌 발굴 → 항목 기록, 문은 아직 잠김 %s'%r)
        # 나머지 필수 채우기: 마지막 항목에서 문이 열려야 함
        r=await E("""()=>{const D=__DYC,p=D.human();const need=D.UNLOCK[1].filter(i=>i.req&&!D.unHas(p,1,i.id));const log=[];
          need.forEach(i=>{D.unMark(p,1,i.id);log.push(i.id+':'+p.eraOpen)});return log}""")
        print('     ',r)
        check(r[-1].endswith(':2') and all(x.endswith(':1') for x in r[:-1]),'마지막 필수 항목에서만 문이 열림')
        await pg.wait_for_timeout(300)
        check('시대의 문이 열렸어요' in await pg.inner_text('#mc'),'문 열림 안내창')
        await pg.click('#mc [data-act="gate"]'); await pg.wait_for_timeout(200)
        t=await pg.inner_text('#mc'); check('2시대' in t and '필수' in t,'시대의 문 창(체크리스트·이동 버튼)')
        await pg.screenshot(path='/tmp/gate.png')
        # 선생님 상한
        await E("()=>__DYC.GSM.dispatch('ERA_CAP',{cap:1})")
        await E("()=>__DYC.GSM.dispatch('ERA_GO',{slot:0,era:2})")
        check(await E("()=>__DYC.S.era")==1,'오늘은 1시대까지: 못 감')
        await E("()=>__DYC.GSM.dispatch('ERA_CAP',{cap:4})")
        # 첫 진입 = 가문 계승
        pre=await E("()=>{const p=__DYC.human();return {gen:p.gen,coin:p.coin,st:JSON.stringify(p.stats)}}")
        await E("()=>__DYC.GSM.dispatch('ERA_GO',{slot:0,era:2})"); await pg.wait_for_timeout(300)
        r=await E("()=>{const D=__DYC,S=D.S;return {era:S.era,eras:S.players.map(p=>p.era),gen:D.human().gen,top:D.human().eraTop,jc:D.human().jobChosen,chron:D.human().chron.length}}")
        check(r['era']==2 and set(r['eras'])=={2} and r['gen']==pre['gen']+1 and r['top']==2 and r['chron']==1,'첫 진입: 2시대, 후손 계승 %s'%r)
        await pg.wait_for_timeout(200)
        check('2시대' in await pg.inner_text('#mc'),'후손 직업 선택창')
        await pg.click('#mc [data-j="mu"]'); await pg.wait_for_timeout(200)
        # 되돌아가기: 아무것도 지우지 않음
        pre=await E("()=>{const p=__DYC.human();p.coin=777;return {gen:p.gen,coin:p.coin,st:JSON.stringify(p.stats),chron:p.chron.length,un:Object.keys(p.unlock).length}}")
        await E("()=>__DYC.GSM.dispatch('ERA_GO',{slot:0,era:1})"); await pg.wait_for_timeout(300)
        post=await E("()=>{const p=__DYC.human();return {era:__DYC.S.era,gen:p.gen,coin:p.coin,st:JSON.stringify(p.stats),chron:p.chron.length,un:Object.keys(p.unlock).length,jc:p.jobChosen}}")
        check(post['era']==1 and post['gen']==pre['gen'] and post['coin']==777 and post['st']==pre['st'] and post['chron']==pre['chron'] and post['un']==pre['un'] and post['jc'],'되돌아가기: 계승·초기화 없음 %s'%post)
        check(not await pg.is_visible('#mc') or '직업' not in await pg.inner_text('#mc'),'되돌아가기: 직업 선택창 안 뜸')
        # 다시 2시대(재진입), 3시대는 문이 잠겨 있음
        await E("()=>__DYC.GSM.dispatch('ERA_GO',{slot:0,era:2})"); 
        check(await E("()=>__DYC.human().gen")==pre['gen'],'재진입도 계승 없음')
        await E("()=>__DYC.GSM.dispatch('ERA_GO',{slot:0,era:3})")
        check(await E("()=>__DYC.S.era")==2,'3시대는 아직 잠김')
        # 저장·불러오기
        await E("()=>__DYC.GSM.saveNow()")
        await pg.reload(); await pg.wait_for_timeout(3600)
        r=await E("()=>{const p=__DYC.S.players[0];return {era:__DYC.S.era,open:p.eraOpen,top:p.eraTop,un:Object.keys(p.unlock).length,mig:p.eraMig}}")
        check(r['era']==2 and r['open']==2 and r['top']==2 and r['un']>=5,'저장·불러오기 유지 %s'%r)
        # 옛 저장 이전: 시대 필드 없는 저장을 3시대로 흉내(새 창이 뜨기 전에 심어야 종료 저장에 덮이지 않음)
        import json
        raw=json.loads(await E("()=>localStorage.getItem('dyc_v1')"))
        raw['S']['era']=3; raw['S'].pop('cap',None)
        for p in raw['S']['players']:
            for k in ('era','eraOpen','eraTop','unlock','eraMig'): p.pop(k,None)
            p['relics']=['3:2','3:0','1:3']; p['titles']=[{'era':3,'name':'대장경의 장인'}]
        await pg.close()
        pg=await b.new_page(viewport={'width':1280,'height':720}); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.add_init_script("localStorage.setItem('dyc_v1',%s)"%json.dumps(json.dumps(raw)))
        await pg.goto(URL); await pg.wait_for_timeout(3600)
        r=await pg.evaluate("()=>{const D=__DYC,p=D.S.players[0];return {era:D.S.era,pe:p.era,open:p.eraOpen,top:p.eraTop,cap:D.S.cap,r2:D.unHas(p,3,'r2'),r0:D.unHas(p,3,'r0'),cr:D.unHas(p,3,'crisis'),e1r3:D.unHas(p,1,'r3')}}")
        check(r['era']==3 and r['pe']==3 and r['open']==3 and r['top']==3 and r['cap']==4 and r['r2'] and r['r0'] and r['cr'] and r['e1r3'],'옛 저장 이전(3시대 유지·기존 유물 채움) %s'%r)
        print('콘솔오류',errs); check(not errs,'콘솔 오류 0')
        await b.close()
    print('FAILS',len(fails)); raise SystemExit(1 if fails else 0)
asyncio.run(main())
