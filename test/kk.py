import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1100,'height':700}); e=[]
    pg.on('pageerror',lambda x:e.append(str(x))); pg.on('console',lambda m: e.append(m.text[:160]) if m.type=='error' else None)
    pg.add_init_script("const _f=window.fetch; window.fetch=function(u){ if(typeof u==='string'&&(u.indexOf('data:')===0||u.indexOf('blob:')===0)) return Promise.reject(new Error('fetch blocked')); return _f.apply(this,arguments)};")
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    print('KK ready', pg.evaluate("()=>[__KK.ready,__KK.need,__KK.done,Object.keys(__KK.tpl).join(),Object.keys(__KK.clips).join()]"))
    pg.evaluate("""()=>{const g=__G3,G=g.G3,C=window.__DYC.CBT.CB;G.inv=9999;G.yaw=0;const fs=C.foes.filter(f=>f.camp&&f.type!=='dummy').slice(0,6);
      window.__T=setInterval(()=>{fs.forEach((f,i)=>{f.x=(G.x+(i-2.5)*1.6)*32;f.y=(G.z-4-(i%2)*1.2)*32;f.hx=f.x;f.hy=f.y;f.hp=999;if(f.st!=='wind'){f.st='idle'}});},30);
      window.__FS=fs;}"""); pg.wait_for_timeout(3500)
    pg.evaluate("()=>{const g=__G3,G=g.G3;G.dist=5;G.pitch=0.15;G.yaw=3.14;G.x+=0;}"); pg.wait_for_timeout(300)
    pg.evaluate("()=>{const G=__G3.G3;clearInterval(window.__T);window.__FS.forEach((f,i)=>{f.x=(G.x-1.2+i*0.9)*32;f.y=(G.z+4)*32;f.hx=f.x;f.hy=f.y})}"); pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/k1.png')
    pg.evaluate("()=>{window.__KKST='wind'}"); pg.wait_for_timeout(600); pg.screenshot(path='/tmp/k2.png'); print(e[:4]); b.close()
