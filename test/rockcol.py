from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':640}); e=[]
    pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(8000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2000)
    pg.evaluate("()=>{const G=__G3.G3; G.inv=9999; G.intro=1; G.yaw=0}")
    rocks=pg.evaluate("""()=>{const g=__G3,G=g.G3,out=[];
      for(let x=G.x-80;x<G.x+80&&out.length<4;x+=0.5)for(let z=G.z-80;z<G.z+80;z+=0.5){ if(g.rockHit(x,z,0)){ /* 중심 근사: 주변 4m가 모두 걸을 수 있어야 */ let ok=g.walk3(x,z+4)&&g.walk3(x,z+6); if(ok){out.push([x,z]);x+=8;break;} } }
      return out}""")
    print('rocks',rocks)
    bad=0
    for (x,z) in rocks:
        # 바위 남쪽(z+6)에서 W(앞=-z)로 4초 전진
        pg.evaluate("([x,z])=>{const G=__G3.G3; G.x=x; G.z=z+6; G.air=false; G.vx=G.vz=0; G.y=0}",[x,z])
        pg.wait_for_timeout(200); pg.keyboard.down('KeyW'); inside=False
        for i in range(16):
            pg.wait_for_timeout(250)
            if pg.evaluate("()=>{const G=__G3.G3;return __G3.rockHit(G.x,G.z,0)}"): inside=True
        pg.keyboard.up('KeyW')
        pos=pg.evaluate("()=>{const G=__G3.G3;return [+G.x.toFixed(2),+G.z.toFixed(2),!!G.climb]}")
        print('rock',[round(x,1),round(z,1)],'end',pos,'들어감' if inside else '막힘 OK'); bad+=inside
    print('errors',e[:2],'bad',bad); pg.screenshot(path='/tmp/r1.png'); b.close()
