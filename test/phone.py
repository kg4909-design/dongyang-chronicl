from playwright.sync_api import sync_playwright
import sys
sizes={'port':(390,844),'land':(844,390),'small':(667,375),'big':(932,430),'tab':(1180,820)}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for k,(w,h) in sizes.items():
        ctx=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2)
        pg=ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
        try: pg.click('button[data-act=job][data-j=mu]',timeout=3000); pg.wait_for_timeout(2500)
        except Exception as e: print(k,'nojob',str(e)[:60])
        pg.screenshot(path=f'/tmp/ph_{k}.png')
        if k=='port':
            pg.click('#rot3ok'); pg.wait_for_timeout(500); pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/ph_port2.png')
        r=pg.evaluate("()=>{const ids=['hearts','tools','place','mmw3','joy','cbtns','bwj-badge','prompt3','clk3'];const rs=[];ids.forEach(i=>{const e=document.getElementById(i)||document.querySelector('.'+i);if(!e||e.hidden)return;const b=e.getBoundingClientRect();if(b.width<2||getComputedStyle(e).display==='none'||getComputedStyle(e).opacity==='0')return;rs.push([i,Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)])});const o=[];for(let a=0;a<rs.length;a++)for(let c=a+1;c<rs.length;c++){const A=rs[a],B=rs[c];if(A[1]<B[3]&&B[1]<A[3]&&A[2]<B[4]&&B[2]<A[4])o.push(A[0]+'x'+B[0])}return o}"); print(k,'overlap',r); print(k,errs[:2]); ctx.close()
    b.close()
