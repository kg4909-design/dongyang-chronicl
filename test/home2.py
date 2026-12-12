import asyncio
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
    st=await pg.evaluate("()=>{const D=__DYC;return D.ERAS?D.ERAS[0].start:null}")
    await pg.evaluate("()=>{const D=__DYC,p=D.human();D.UI.openNode(D.NODES.find(n=>n.t==='town').id)}")
    await pg.wait_for_timeout(300)
    print(name,'buttons',await pg.evaluate("()=>[...document.querySelectorAll('[data-act=gohome],[data-act=buyhome]')].map(b=>b.dataset.act+':'+b.innerText)"))
    await pg.screenshot(path=f'/tmp/shots/h2_{name}_town.png')
    await pg.evaluate("()=>{const g=document.querySelector('[data-act=gohome],[data-act=buyhome]');g.click()}")
    await pg.wait_for_timeout(2600)
    print(name,'open',await pg.is_visible('#home'), await pg.is_visible('#hcv'))
    await pg.keyboard.down('w'); await pg.wait_for_timeout(350); await pg.keyboard.up('w')
    await pg.screenshot(path=f'/tmp/shots/h2_{name}_walk.png')
    await pg.evaluate("()=>{__DYC.human().coin=2000}")
    await pg.click('[data-act=hmode][data-m=dec]'); await pg.wait_for_timeout(200)
    box=await pg.evaluate("()=>{const r=document.getElementById('hcv').getBoundingClientRect();return [r.left,r.top,r.width,r.height]}")
    # 칸 → 화면 좌표
    z=min(box[2]/384,box[3]/448); ox=(box[2]-384*z)/2; oy=(box[3]-448*z)/2
    def at(c,r): return (box[0]+ox+(c+.5)*32*z, box[1]+oy+(r+.5)*32*z)
    async def put(idv,c,r,tab):
        await pg.click(f'[data-act=hshoptab][data-k={tab}]')
        await pg.click(f'[data-act=hsel][data-id={idv}]'); x,y=at(c,r); await pg.mouse.move(x,y); await pg.mouse.click(x,y)
    await put('tree',2,10,'y'); await put('hen',8,10,'y'); await put('flower',4,11,'y')
    await put('bed',2,3,'i'); await put('books',9,3,'i'); await put('lamp',5,3,'i'); await put('baduk',9,6,'i'); await put('loom',2,6,'i')
    n=await pg.evaluate("()=>{const p=__DYC.human();return Object.values(p.homes).map(h=>h.items.length)}"); print(name,'items',n)
    # 문 앞 길은 안 놓여야 함
    await put('lamp',5,9,'i'); n2=await pg.evaluate("()=>Object.values(__DYC.human().homes).map(h=>h.items.length)"); print(name,'door-blocked',n==n2)
    await pg.screenshot(path=f'/tmp/shots/h2_{name}_dec.png')
    await pg.click('[data-act=htool][data-k=take]'); x,y=at(4,11); await pg.mouse.move(x,y); await pg.mouse.click(x,y)
    print(name,'after take',await pg.evaluate("()=>Object.values(__DYC.human().homes).map(h=>h.items.length)"))
    await pg.click('[data-act=hleave]'); await pg.wait_for_timeout(2200)
    print(name,'left',not await pg.is_visible('#home'),'errs',errs)
    await b.close()
async def main():
    async with async_playwright() as P:
        for w,h,n in [(1280,720,'pc'),(844,390,'ph')]: await run(P,w,h,n)
asyncio.run(main())
