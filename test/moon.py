from playwright.sync_api import sync_playwright
import math
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':560},has_touch=True); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(5000)
    pg.evaluate("()=>{__G3.G3.inv=9999}")
    for yaw in [2.6, 2.6+3.14159]:
        pg.evaluate("(y)=>{const G=__G3.G3;G.yaw=y}", yaw); pg.wait_for_timeout(500)
        pg.evaluate("()=>{const G=__G3.G3;G.jx=0;G.jz=-1}")
        s=[]
        for i in range(8):
            pg.wait_for_timeout(250)
            s.append(pg.evaluate("""()=>{const G=__G3.G3,h=__G3.hero,c=__G3.camera||null;const kg=h.children.find(o=>o.isGroup&&o.children.length&&o.name==='')||null;
              const f=new (h.position.constructor)(0,0,1).applyQuaternion(h.quaternion);return [+G.x.toFixed(2),+G.z.toFixed(2),+G.vx.toFixed(2),+G.vz.toFixed(2),+G.face.toFixed(2),+G.yaw.toFixed(2),+G.spd.toFixed(2),+G.moving.toFixed(2)]}"""))
        pg.evaluate("()=>{const G=__G3.G3;G.jx=G.jz=0}"); pg.wait_for_timeout(300)
        print('yaw',yaw)
        for r in s: print(r)
        pg.screenshot(path='/tmp/moon_%d.png'%(yaw>4))
    print(errs[:3]); b.close()
