import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':600}); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000)
    # 풀·나무 숨기고 캐릭터만 보기
    pg.evaluate("()=>{const A=__G3;A.scene.traverse(o=>{if(o.isInstancedMesh)o.visible=false});const G=A.G3;G.intro=1;G.dist=3.4;G.pitch=0.12;}")
    for i,(name,yaw) in enumerate([('front',3.14),('side',1.57),('back',0)]):
        pg.evaluate(f"()=>{{const G=__G3.G3;G.yaw={yaw};G.face=0}}"); pg.wait_for_timeout(1200); pg.screenshot(path=f'/tmp/hv_{name}.png',clip={'x':250,'y':100,'width':400,'height':400})
    print(errs); b.close()
