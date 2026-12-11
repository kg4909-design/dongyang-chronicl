from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2000)
    C="window.__DYC.CBT.cbOf(window.__DYC.human())"
    pg.evaluate("()=>{const c=%s;c.wp={sword:2,axe:1};c.wood=5}"%C)
    # 허수아비 아닌 적 하나 곁에 세우기
    pg.evaluate("()=>{const D=window.__DYC,p=D.human();D.CBT.CB.foes.push({id:99,type:'dummy',fk:'bandit',x:p.x+30,y:p.y,hx:p.x,hy:p.y,hp:9999,hpMax:9999,st:'idle',t:0,wob:0,flash:0,camp:null,face:1,dead:0,aim:{x:0,y:1},stag:0,kvx:0,kvy:0,kt:0});D.CBT.CB.foes[D.CBT.CB.foes.length-1].type=Object.keys(D.CBT.FTYPE).filter(k=>k!=='dummy')[0]}")
    pg.evaluate("()=>{%s.aim={x:1,y:0}}"%C)
    for i in range(3):
        pg.evaluate("()=>window.__DYC.CBT.cbAttack(window.__DYC.human())"); pg.wait_for_timeout(700); pg.evaluate("()=>{%s.aim={x:1,y:0};window.__DYC.CBT.CB.foes.forEach(f=>{f.hp=99;f.x=window.__DYC.human().x+30;f.y=window.__DYC.human().y})}"%C)
        print(i, pg.evaluate("()=>JSON.stringify(%s.wp)"%C), pg.locator('#wdur').inner_text())
    pg.evaluate("()=>{const D=window.__DYC;D.CBT.CB.foes.length=0}")
    # 수리
    print('repair', pg.evaluate("()=>{const D=window.__DYC;const r=D.CBT.wpRepair(D.human());return [r,JSON.stringify(%s.wp),%s.wood]}"%(C,C)))
    print(errs[:3]); b.close()
