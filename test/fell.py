from playwright.sync_api import sync_playwright
NEAR="""(p)=>{let n=0;__G3.scene.traverse(m=>{if(m.isInstancedMesh&&m.count>0&&m.count<1500&&m.geometry.attributes.position.count>150){const a=m.instanceMatrix.array;for(let i=0;i<m.count;i++){if(Math.hypot(a[i*16+12]-p[0],a[i*16+14]-p[1])<0.3)n++}}});return n}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1100,'height':620}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{__G3.applyQ('mid');const g=__G3,G=g.G3,o=g.TREES[500];G.x=o.x/32-1.4;G.z=o.y/32-0.25;G.y=g.hgt(G.x,G.z);G.face=Math.atan2(1,0);G.yaw=-1.2;G.intro=1}"); pg.wait_for_timeout(2500)
    for i in range(6):
        pg.evaluate("()=>window.__DYC.CBT.cbAttack(window.__DYC.human())"); pg.wait_for_timeout(700)
        if pg.evaluate("()=>__G3.FELL.length")>0: break
    pos=pg.evaluate("()=>{const r=__G3.FELL[0];return [r.o.x/32,r.o.y/32-0.25]}")
    pg.wait_for_timeout(1500)
    print('남은 서있는 나무(0이어야 함)',pg.evaluate(NEAR,pos), '쓰러진 나무 메시', pg.evaluate("()=>{let n=0;__G3.scene.children.forEach(c=>{if(c.isGroup&&c.children.length===1&&c.children[0].isMesh&&c.children[0].geometry.attributes.position.count>150)n++});return n}"), errs[:3])
    # 시야 회전 후에도 가까운 나무가 모두 그려지는지(눈앞 투명 방지)
    for yaw in (0.5,2.0,3.5,5.0):
        pg.evaluate("(y)=>{__G3.G3.yaw=y}",yaw); pg.wait_for_timeout(1200)
        print('yaw',yaw,pg.evaluate("""()=>{const g=__G3,G=g.G3;let want=0,have=0;g.TREES.forEach(o=>{if(Math.hypot(o.x/32-G.x,o.y/32-(G.z+0))<4)want++});g.scene.traverse(m=>{if(m.isInstancedMesh&&m.count>0&&m.count<1500&&m.geometry.attributes.position.count>150){const a=m.instanceMatrix.array;for(let i=0;i<m.count;i++){if(Math.hypot(a[i*16+12]-G.x,a[i*16+14]-(G.z-0.25))<4)have++}}});return [want,have]}"""))
    b.close()
