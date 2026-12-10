import asyncio, json
from playwright.async_api import async_playwright
URL='file:///home/claude/dongyang-chronicle/public/classic.html'
async def run(P,w,h,name):
    b=await P.chromium.launch(); pg=await b.new_page(viewport={'width':w,'height':h})
    errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3600)
    try: await pg.click('#rotOk',timeout=500)
    except Exception: pass
    if not await pg.is_visible('[data-view="0"]'): await pg.click('#simTg')
    await pg.click('[data-view="0"]'); await pg.wait_for_timeout(300)
    await pg.click('#mc [data-j="mae"]'); await pg.wait_for_timeout(300)
    # 마을 모달 열기
    await pg.evaluate("()=>{const D=__DYC,p=D.human();const n=D.NODEMAP.gaegyeong&&D.NODEMAP.gaegyeong.t==='town'?D.NODEMAP.gaegyeong:D.NODES.find(n=>n.t==='town');D.UI.openNode(n.id)}")
    await pg.wait_for_timeout(300)
    await pg.click('[data-act=gohome]'); await pg.wait_for_timeout(500)
    print(name,'fade',await pg.evaluate("()=>document.getElementById('hfade').className+' '+document.getElementById('hfade').innerText"))
    await pg.screenshot(path=f'/tmp/shots/home_{name}_fade.png')
    await pg.wait_for_timeout(1500); assert await pg.is_visible('#home')
    await pg.evaluate("()=>{__DYC.human().coin=900}")
    out=[]
    for room,ids in [('y',['jang','tree','flower','hen']),('m',['lamp','bed','loom']),('s',['books','sword','baduk'])]:
        await pg.click(f'[data-act=hroom][data-k={room}]')
        for i,idv in enumerate(ids):
            await pg.click(f'[data-act=hsel][data-id={idv}]'); await pg.click(f'[data-act=hcell][data-c="{i+1}"][data-r="{i%3+1}"]')
    await pg.click('[data-act=hroom][data-k=y]'); await pg.wait_for_timeout(200)
    await pg.screenshot(path=f'/tmp/shots/home_{name}_y.png')
    await pg.click('[data-act=hroom][data-k=s]'); await pg.wait_for_timeout(200)
    await pg.screenshot(path=f'/tmp/shots/home_{name}_s.png')
    # 거두기
    c0=await pg.evaluate("()=>__DYC.human().coin")
    await pg.click('[data-act=hcell][data-c="1"][data-r="1"]'); c1=await pg.evaluate("()=>__DYC.human().coin")
    st=await pg.evaluate("()=>{const p=__DYC.human();return [__DYC.HOME.homeScore(p),p.homeTier,p.titles.map(t=>t.name)]}")
    print(name,'refund',c1-c0,'score/tier/titles',st)
    # 겹침: 모든 버튼이 화면 안에 있나
    bad=await pg.evaluate("()=>{const out=[];document.querySelectorAll('#home .hbar *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1))out.push(e.className||e.tagName)});const g=document.querySelector('.hgrid').getBoundingClientRect(),s=document.querySelector('.hshop').getBoundingClientRect();if(g.right>s.left+1)out.push('grid-over-shop');if(g.bottom>innerHeight)out.push('grid-bottom');return out}")
    print(name,'layout bad',bad)
    await pg.click('[data-act=hleave]'); await pg.wait_for_timeout(2200)
    print(name,'left',await pg.evaluate("()=>[document.getElementById('home').hidden, __DYC.M.open]"))
    # 저장 확인
    print(name,'saved',await pg.evaluate("()=>{__DYC.GSM.saveNow();const j=JSON.parse(localStorage.getItem('dyc_v1'));return j.S.players.map(p=>p.home&&p.home.y.length+p.home.m.length+p.home.s.length)}"))
    print(name,'errors',errs); await b.close()
async def main():
    async with async_playwright() as P:
        for w,h,n in [(1280,720,'tab'),(780,340,'phone'),(1920,1000,'pc')]: await run(P,w,h,n)
asyncio.run(main())
