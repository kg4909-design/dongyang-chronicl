from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':700,'height':500}); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000); pg.evaluate("()=>{const b=document.querySelector('[data-act=job]');b&&b.click();document.querySelectorAll('#top,#bottom,#interact').forEach(e=>e.style.display='none')}")
    pg.evaluate("()=>{const A=__G3;A.scene.traverse(o=>{if(o.isInstancedMesh)o.visible=false});const G=A.G3;G.intro=1;G.dist=4.2;G.pitch=0.05;G.yaw=1.57}")
    import sys
    spd=float(sys.argv[1]) if len(sys.argv)>1 else 4.2
    pg.evaluate("()=>{const G=__G3.G3;G.started=0}")
    frames=[]
    for i in range(8):
        pg.evaluate(f"()=>{{const G=__G3.G3;G.spd={spd};G.walk={i}*Math.PI/4;for(let k=0;k<40;k++)__G3.poseHero(0.05);__G3.hero.rotation.y=1.57*0;}}")
        pg.wait_for_timeout(250); pg.screenshot(path=f'/tmp/w{i}.png',clip={'x':200,'y':90,'width':300,'height':320}); frames.append(Image.open(f'/tmp/w{i}.png'))
    W=Image.new('RGB',(300*4,320*2))
    for i,f in enumerate(frames): W.paste(f,((i%4)*300,(i//4)*320))
    W.save('/tmp/walk_sheet.png'); print(errs); b.close()
