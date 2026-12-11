from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':420}); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(8000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(600)
    r=pg.evaluate("""()=>{const D=window.__DYC,g=__G3,G=g.G3;G.intro=1;const CB=D.CBT.CB;
      const cm=CB.camps.find(c=>!c.cleared);const f=cm.foes[0];G.x=f.x/g.TS-3;G.z=f.y/g.TS;G.yaw=-1.57;G.pitch=0.3;G.dist=5;D.CBT.cbOf(D.human()).hp=8;return {camps:CB.camps.length,foes:CB.foes.length,f:[f.type,f.fk,f.x|0,f.y|0]}}""")
    print(r); pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/c1.png')
    print(pg.evaluate("()=>[document.getElementById('cbtns').hidden,document.getElementById('hearts').textContent]"))
    pg.click('#bAtk'); pg.wait_for_timeout(120); pg.screenshot(path='/tmp/c2.png'); pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/c3.png')
    print(pg.evaluate("()=>{const c=window.__DYC.CBT.cbOf(window.__DYC.human());return {hp:c.hp,sta:c.sta,combo:c.combo}}"))
    print(errs[:6]); b.close()
