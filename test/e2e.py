"""종단 테스트: 실제 브라우저에서 교사→학생→의뢰→단련→교역→협동→시대 전환→엔딩까지 확인"""
import asyncio, sys
from playwright.async_api import async_playwright
URL = 'file:///home/claude/dongyang-chronicle/public/classic.html'
SH = '/tmp/shots/'
fails = []
def check(cond, msg):
    print(('  ✅ ' if cond else '  ❌ ') + msg)
    if not cond: fails.append(msg)

OVERLAP_JS = """() => {
  const sel = ['#hudL','#hudR','#top .card','#joy','#interact','#bottom > *','#bwj-badge','#simbar'];
  const items = [];
  sel.forEach(s => document.querySelectorAll(s).forEach(e => {
    const cs = getComputedStyle(e); if (cs.display==='none' || cs.visibility==='hidden' || e.hidden) return;
    const r = e.getBoundingClientRect(); if (r.width<2||r.height<2) return;
    if (e.id==='bottom'||e.id==='top') return;
    items.push({n:s+(e.id?('#'+e.id):'')+(e.textContent?(':'+e.textContent.slice(0,10)):''), x:r.left,y:r.top,w:r.width,h:r.height});
  }));
  const bad = [];
  for (let i=0;i<items.length;i++) for (let j=i+1;j<items.length;j++) {
    const a=items[i], b=items[j];
    const ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x), oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
    if (ox>2 && oy>2) bad.push(a.n+' ⨉ '+b.n+' ('+Math.round(ox)+'x'+Math.round(oy)+')');
  }
  const off = items.filter(a => a.x < -1 || a.y < -1 || a.x+a.w > innerWidth+1 || a.y+a.h > innerHeight+1).map(a=>a.n);
  const small = [...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&!b.closest('#bwj-badge')&&!b.closest('[id^=bwj]')&&(r.height<43.5||r.width<43.5)}).map(b=>b.textContent.slice(0,10)+':'+Math.round(b.getBoundingClientRect().width)+'x'+Math.round(b.getBoundingClientRect().height));
  return {bad, off, small, n: items.length};
}"""

async def setup(p, w, h):
    b = await p.chromium.launch()
    ctx = await b.new_context(viewport={'width':w,'height':h}, has_touch=False)
    await ctx.add_init_script("try{localStorage.setItem('dycSim','1')}catch(e){}"); pg = await ctx.new_page()
    pg.errs = []
    pg.on('console', lambda m: pg.errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror', lambda e: pg.errs.append('PAGEERR '+str(e)))
    pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    await pg.goto(URL)
    await pg.wait_for_selector('#bwj-intro', state='detached', timeout=10000)
    await pg.wait_for_timeout(300)
    return b, pg

async def sim(pg, sec):
    await pg.evaluate("(s)=>{for(let i=0;i<s*20;i++)__DYC.update(0.05)}", sec)

async def tp(pg, node, dx=0, dy=60):
    await pg.evaluate("([id,dx,dy])=>{const p=__DYC.human(),n=__DYC.NODEMAP[id];p.x=n.x+dx;p.y=n.y+dy;p.dest=null;p.joy=null}", [node,dx,dy])
    await pg.wait_for_timeout(250)

async def correct_click(pg, text_getter):
    # 모달의 퀴즈에서 정답 버튼 누르기
    ans = await pg.evaluate("()=>{const Z=__DYC.M.quiz;return Z.q.c[Z.q.a]}")
    btns = await pg.query_selector_all('#mc .choice')
    for bt in btns:
        if (await bt.inner_text()).strip()==ans.strip():
            await bt.click(); return True
    return False

async def main():
    async with async_playwright() as p:
        print('== 1280x720 (갤럭시 탭 가로 근사) ==')
        b, pg = await setup(p, 1280, 720)
        check(await pg.inner_text('.code') != '', '교사 대시보드 학급 코드 표시: ' + await pg.inner_text('.code'))
        check(len(await pg.query_selector_all('.gcard'))==7, '1~7모둠 카드 7개')
        await pg.screenshot(path=SH+'10_teacher.png')
        await pg.click('[data-view="0"]'); await pg.wait_for_timeout(300)
        check(await pg.is_visible('#mc'), '학생1 시점 → 직업 선택 모달')
        await pg.click('#mc [data-j="jeong"]'); await pg.wait_for_timeout(300)
        st = await pg.evaluate("()=>__DYC.human().stats")
        check(st['jeong']==8, '관리 선택 → 정치 8: %s'%st)
        r = await pg.evaluate(OVERLAP_JS); check(not r['bad'], 'UI 겹침 없음(기본): %s'%r['bad']); check(not r['off'], '화면 밖으로 나간 UI 없음: %s'%r['off']); check(not r['small'], '44px 미만 버튼 없음: %s'%r['small'])
        await pg.screenshot(path=SH+'11_play.png')
        check(not await pg.evaluate("()=>__DYC.S.event.active") and await pg.evaluate("()=>__DYC.S.event.gauge")==0, '시작 직후엔 사건이 자동으로 풀리지 않음')
        # 탭 이동: 첫 마을을 캔버스 탭으로
        await tp(pg,'pyeongyang',0,150)
        pos = await pg.evaluate("()=>{const n=__DYC.NODEMAP.pyeongyang,c=document.getElementById('cv');return 1}")
        # 노드 화면좌표 계산을 위해 카메라가 따라올 시간
        await pg.wait_for_timeout(900)
        sxy = await pg.evaluate("()=>{const p=__DYC.human(),n=__DYC.NODEMAP.pyeongyang;const z=Math.min(innerWidth/980,innerHeight/540);const zz=Math.max(0.62,Math.min(1.5,z));return [(n.x-p.x)*zz+innerWidth/2,(n.y-p.y)*zz+innerHeight/2-14*zz]}")
        await pg.mouse.click(sxy[0], sxy[1]); await pg.wait_for_timeout(200)
        await sim(pg, 4); await pg.wait_for_timeout(300)
        check(await pg.is_visible('#mc'), '노드 탭 → 자동 이동 → 도착 시 마을 팝업 열림')
        title = await pg.inner_text('#mc .mt'); check('왕검성' in title, '팝업 제목: '+title)
        await pg.screenshot(path=SH+'12_tavern.png')
        # 의뢰 받기
        await pg.click('#mc [data-q="e1a"]'); await pg.wait_for_timeout(200)
        q = await pg.evaluate("()=>__DYC.human().quests"); check('e1a' in q, '의뢰 수락됨: %s'%q)
        await pg.click('#mc .x'); await pg.wait_for_timeout(200)
        # 단련 퀴즈
        await tp(pg,'pyeongyang',0,60)
        await pg.click('#interact'); await pg.wait_for_timeout(200)
        await pg.click('#mc [data-t="train"]'); await pg.click('#mc [data-s="ji"]'); await pg.wait_for_timeout(200)
        await pg.screenshot(path=SH+'13_quiz.png')
        before = await pg.evaluate("()=>[__DYC.human().stats.ji,__DYC.human().coin]")
        # 오답 한 번 → 학자 방어 확인 후 정답
        wrong = await pg.evaluate("()=>{const Z=__DYC.M.quiz;return Z.order.find(i=>i!==Z.q.a)}")
        await pg.click('#mc .choice >> nth=%d'%0) if False else None
        btns = await pg.query_selector_all('#mc .choice'); ans = await pg.evaluate("()=>{const Z=__DYC.M.quiz;return Z.q.c[Z.q.a]}")
        for bt in btns:
            if (await bt.inner_text()).strip()!=ans.strip(): await bt.click(); break
        await pg.wait_for_timeout(150)
        check('아쉬워요' in await pg.inner_text('#mc'), '오답 → 해설 표시')
        check(await correct_click(pg, None), '정답 클릭')
        after = await pg.evaluate("()=>[__DYC.human().stats.ji,__DYC.human().coin]")
        check(after[0]==before[0]+1 and after[1]>before[1], '정답 보상(지력+1, 엽전↑) [학자 방어로 첫 시도 인정]: %s→%s'%(before,after))
        await pg.click('#mc [data-act="qdone"]'); await pg.wait_for_timeout(150)
        # 시장: 철 사기 → 중원 가서 팔기
        await pg.click('#mc [data-t="market"]'); await pg.wait_for_timeout(150)
        await pg.screenshot(path=SH+'14_market.png')
        c0 = await pg.evaluate("()=>__DYC.human().coin")
        await pg.click('#mc [data-g="iron"]'); await pg.click('#mc [data-g="iron"]'); await pg.wait_for_timeout(100)
        inv = await pg.evaluate("()=>__DYC.human().inv"); check(inv.get('iron')==2, '철 2개 구매: %s'%inv)
        await pg.click('#mc .x')
        await tp(pg,'changan',0,60); await pg.click('#interact'); await pg.click('#mc [data-t="market"]')
        await pg.click('#mc [data-act="sell"]'); await pg.click('#mc [data-act="sell"]'); await pg.wait_for_timeout(100)
        c1 = await pg.evaluate("()=>__DYC.human().coin"); print('     교역 전/후 엽전', c0, '→', c1)
        check(c1 > c0 - 0 and await pg.evaluate("()=>Object.keys(__DYC.human().inv).length")==0, '중원에서 되팔아 이익 발생')
        await pg.click('#mc .x')
        # 의뢰 수행: 백두산
        await tp(pg,'baekdu',0,70); await pg.wait_for_timeout(200)
        check('백두산' in await pg.inner_text('#interact'), '랜드마크 근처 → 살펴보기 버튼')
        await pg.click('#interact'); await pg.wait_for_timeout(200)
        await pg.click('#mc [data-act="doquest"]'); await pg.wait_for_timeout(150)
        await correct_click(pg, None); await pg.wait_for_timeout(150)
        done = await pg.evaluate("()=>__DYC.human().done"); check('e1a' in done, '의뢰 완료 기록: %s'%done)
        await pg.click('#mc [data-act="qdone"]'); await pg.wait_for_timeout(100)
        await pg.screenshot(path=SH+'15_after_quest.png')
        if await pg.is_visible('#mc'): await pg.click('#mc .x')
        check(await pg.evaluate("()=>__DYC.S.event.active"), '튜토리얼(진행 2회) 뒤 위기 사건 발생')
        # 협동 사건: 왕검성에서 도와줘
        await tp(pg,'pyeongyang',0,90)
        await pg.click('#bChat') if not await pg.is_visible('#emoteRow') else None
        await pg.click('[data-emote="help"] >> visible=true'); await pg.wait_for_timeout(200)
        await sim(pg, 6)
        pres = await pg.evaluate("()=>S=__DYC.S.event.present||0"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=SH+'16_event.png')
        g1 = await pg.evaluate("()=>__DYC.S.event.gauge"); check(g1>0, '2명 이상 모이자 사건 게이지 상승: %.1f%%'%g1)
        await sim(pg, 60); await pg.wait_for_timeout(300)
        ev = await pg.evaluate("()=>__DYC.S.event"); check(ev['done'], '사건 해결')
        check(await pg.is_visible('#mc') and '성공' in await pg.inner_text('#mc'), '사건 성공 결과 팝업')
        await pg.screenshot(path=SH+'17_win.png')
        await pg.click('#mc .btn.pri'); await pg.wait_for_timeout(150)
        r = await pg.evaluate(OVERLAP_JS); check(not r['bad'], 'UI 겹침 없음(사건 후): %s'%r['bad'])
        # 가방/의뢰/연대기/지도
        for bid in ['bBag','bQuest','bChron','bMap']:
            await pg.click('#'+bid); await pg.wait_for_timeout(150); check(await pg.is_visible('#mc'), bid+' 팝업 열림'); await pg.click('#mc .x')
        # 수업 집중
        await pg.click('[data-view="teacher"]'); await pg.click('[data-act="focusT"]'); await pg.click('[data-view="0"]'); await pg.wait_for_timeout(200)
        check(await pg.is_visible('#focus'), '수업 집중 오버레이 표시')
        before = await pg.evaluate("()=>[__DYC.human().x,__DYC.human().y]")
        await pg.mouse.click(300,400); await sim(pg,2)
        after = await pg.evaluate("()=>[__DYC.human().x,__DYC.human().y]"); check(before==after, '집중 모드: 조작/이동 잠김')
        await pg.screenshot(path=SH+'18_focus.png')
        await pg.click('[data-view="teacher"]'); await pg.click('[data-act="focusT"]')
        # 시대 전환 1→2
        check(await pg.query_selector('[data-act="nexterA"]') is None and await pg.query_selector('[data-act="capset"]') is not None, '교사 화면: 시대 대신 넘기기 없음, 상한 설정 있음')
        await pg.evaluate("()=>__DYC.GSM.dispatch('NEXT_ERA')"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("()=>__DYC.S.era")==2, '시대 이동(시험용 문 열기) → 2시대')
        stats_pre = await pg.evaluate("()=>__DYC.S.players[0].chron[0]")
        check(stats_pre and stats_pre['era']==1, '가문 연대기에 1시대 기록: %s'%(stats_pre and stats_pre['titles']))
        await pg.click('[data-view="0"]'); await pg.wait_for_timeout(300)
        check('2시대' in await pg.inner_text('#mc'), '2시대 시작 팝업(후손 직업 선택)')
        await pg.screenshot(path=SH+'19_era2.png')
        await pg.click('#mc [data-j="mu"]'); await pg.wait_for_timeout(200)
        st2 = await pg.evaluate("()=>[__DYC.human().gen,__DYC.human().stats]"); print('     2대손 능력치', st2)
        check(st2[0]==2, '2대손으로 계승')
        # 끝까지
        for _ in range(3):
            await pg.click('[data-view="teacher"]'); await pg.evaluate("()=>__DYC.GSM.dispatch('NEXT_ERA')"); await pg.wait_for_timeout(200)
            await pg.click('[data-view="0"]'); await pg.wait_for_timeout(200)
            if await pg.is_visible('#mc'):
                j = await pg.query_selector('#mc [data-j]')
                if j: await j.click()
        check(await pg.evaluate("()=>__DYC.S.ended"), '4시대 후 엔딩 도달')
        await pg.click('[data-view="1"]'); await pg.wait_for_timeout(300)
        check('연대기' in await pg.inner_text('#mc'), '엔딩 팝업(가문 연대기)')
        await pg.screenshot(path=SH+'20_ending.png')
        check(not pg.errs, '콘솔 오류 없음: %s'%pg.errs[:3])
        await b.close()

        for (w,h,name) in [(780,340,'s23_landscape'),(1280,740,'tab_landscape'),(800,1280,'tab_portrait'),(1920,1000,'pc')]:
            print('== %dx%d %s =='%(w,h,name))
            b, pg = await setup(p, w, h)
            await pg.click('[data-view="0"]'); await pg.wait_for_timeout(300)
            await pg.click('#mc [data-j="mae"]'); await pg.wait_for_timeout(300)
            r = await pg.evaluate(OVERLAP_JS); check(not r['bad'], 'UI 겹침 없음: %s'%r['bad']); check(not r['off'], '화면 밖 UI 없음: %s'%r['off']); check(not r['small'], '44px 미만 버튼 없음: %s'%r['small'])
            await tp(pg,'pyeongyang',0,60); await pg.wait_for_timeout(300)
            r = await pg.evaluate(OVERLAP_JS); check(not r['bad'], '마을 근처(상호작용 버튼) 겹침 없음: %s'%r['bad'])
            await pg.screenshot(path=SH+'30_%s_a.png'%name)
            if not await pg.is_visible('#emoteRow'):
                await pg.click('#bChat'); await pg.wait_for_timeout(100)
                await pg.screenshot(path=SH+'30_%s_b.png'%name)
                r2 = await pg.evaluate("()=>{const a=document.getElementById('emotePop').getBoundingClientRect();const o=['#interact','#joy','#bwj-badge','#hudR','#hudL'].map(s=>{const e=document.querySelector(s);if(!e||e.hidden)return null;const b=e.getBoundingClientRect();const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left),oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);return ox>2&&oy>2?s:null}).filter(Boolean);return o}")
                check(not r2, '말풍선 선택창이 다른 UI와 겹치지 않음: %s'%r2)
            if not await pg.is_visible('[data-view="teacher"]'): await pg.click('#simTg'); await pg.wait_for_timeout(200)
            await pg.click('[data-view="teacher"]'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=SH+'30_%s_t.png'%name)
            if not await pg.is_visible('[data-view="0"]'): await pg.click('#simTg'); await pg.wait_for_timeout(200)
            await pg.click('[data-view="0"]'); await pg.click('#bQuest'); await pg.wait_for_timeout(200)
            mcb = await pg.evaluate("()=>{const r=document.getElementById('mc').getBoundingClientRect();return [r.top>=0, r.bottom<=innerHeight+1]}")
            check(all(mcb), '팝업이 화면 안에 들어옴(스크롤 가능)')
            check(not pg.errs, '콘솔 오류 없음: %s'%pg.errs[:3])
            await b.close()
        print('\nFAILS:', len(fails)); [print(' -', f) for f in fails]
asyncio.run(main())
