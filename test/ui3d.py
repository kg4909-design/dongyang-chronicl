import sys
from playwright.sync_api import sync_playwright
sizes=[(812,375),(780,340),(1280,720),(1024,768)]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for W,H in sizes:
        pg=b.new_page(viewport={'width':W,'height':H}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(8000)
        pg.click('button[data-act=job][data-j=ji]'); pg.wait_for_timeout(800)
        pg.screenshot(path=f'/tmp/u1_{W}.png')
        for bid in ('bBag','bQuest','bChron','bMap'):
            pg.evaluate("()=>{const m=document.getElementById('bMenu');if(m&&!document.getElementById('cbtns').hidden)m.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}"); pg.wait_for_timeout(500); pg.click('[data-mn=%s]'%{'bBag':'bag','bQuest':'quest','bChron':'chron','bMap':'map'}.get(bid,'bag')) if bid in ('bBag','bQuest','bChron','bMap') else pg.click('#'+bid); pg.wait_for_timeout(500); pg.screenshot(path=f'/tmp/u_{bid}_{W}.png'); pg.evaluate("()=>document.querySelector('#mc [data-act=close], #mc .x')&&document.querySelector('#mc [data-act=close], #mc .x').click()"); pg.wait_for_timeout(300)
        # 겹침 검사: 보이는 주요 요소 사각형
        r=pg.evaluate("""()=>{const ids=['sta','cbtns','hearts','tools','place','mmw3','joy','bottom','interact','top','bwj-badge','bwj-fb','qk'];const o={};ids.forEach(i=>{const e=document.getElementById(i);if(!e)return;const c=getComputedStyle(e);if(c.display==='none'||e.hidden)return;const b=e.getBoundingClientRect();if(b.width)o[i]=[b.left|0,b.top|0,b.right|0,b.bottom|0]});return o}""")
        ks=list(r); ov=[]
        for i in range(len(ks)):
            for j in range(i+1,len(ks)):
                a,c=r[ks[i]],r[ks[j]]
                if a[0]<c[2] and c[0]<a[2] and a[1]<c[3] and c[1]<a[3]: ov.append((ks[i],ks[j]))
        print(W,H,'overlap',ov,'errs',errs[:3]); print(r)
        pg.close()
    b.close()
