import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); res={}
    for fx in ('0','1','2'):
        pg=b.new_page(viewport={'width':1200,'height':720},device_scale_factor=1.67); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script("sessionStorage.dyc_rot='1'")
        pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html?fx='+fx); pg.wait_for_timeout(2500)
        pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(1500)
        r=pg.evaluate("""()=>new Promise(res=>{let n=0,t0=performance.now(),mx=0,l=t0;function f(t){n++;mx=Math.max(mx,t-l);l=t;if(n<120)requestAnimationFrame(f);else res([(performance.now()-t0)/n,mx])}requestAnimationFrame(f)})""")
        print('fx',fx,'avg ms/frame %.1f max %.1f'%tuple(r),errs[:2]); pg.close()
    b.close()
