from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1024,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    E=pg.evaluate
    # 돌: 산 옆으로 이동 후 공격
    print('mtn', E("""()=>{const D=window.__DYC,p=D.human();let m=D.WOBJ.find(o=>o.k==='mtn'&&!D.NODES.some(n=>Math.hypot(n.x-o.x,n.y-o.y)<400));
      for(let r=50;r<120;r+=8)for(let a=0;a<6.3;a+=0.5){const x=m.x+Math.cos(a)*r,y=m.y+Math.sin(a)*r;if(D.walkable(x,y)){p.x=x;p.y=y;p.cb.aim={x:-Math.cos(a),y:-Math.sin(a)};return [x,y]}} }"""))
    for i in range(3): pg.keyboard.press('j'); pg.wait_for_timeout(700)
    print('stone', E("()=>{const p=window.__DYC.human();return [p.gather.timber,(p.gather||{}).stone]}"))
    # 자원 충분히 주고 건축
    E("()=>{const p=window.__DYC.human();p.gather.timber=60;p.gather=p.gather||{};p.gather.stone=40}")
    E("()=>{window.__BLD.mode(true)}"); pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/b1.png')
    # 플레이어 주변 격자 위치를 화면 좌표로 변환해 탭
    pos=E("""()=>{const D=window.__DYC,p=D.human();return {x:p.x,y:p.y}}""")
    print('bar', E("()=>{const r=document.getElementById('bldbar').getBoundingClientRect();return [r.x,r.y,r.width,r.height]}"))
    print('parts0', E("()=>(window.__BLD.bld(window.__DYC.human())||{}).parts&&window.__BLD.bld(window.__DYC.human()).parts.length"))
    errs and print(errs[:5]); b.close()
