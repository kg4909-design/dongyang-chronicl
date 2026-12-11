import sys
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':760,'height':480}); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6000)
    # 지형·식물 숨기고 동물만. 동물을 시험 위치에 직접 세운다
    pg.evaluate("""()=>{const A=__G3;A.scene.traverse(o=>{if(o.isInstancedMesh)o.visible=false});A.G3.started=0;A.hero.visible=false;A.CHUNKS.forEach(m=>m.visible=false);A.scene.traverse(o=>{if(o.geometry&&o.geometry.type==='PlaneGeometry')o.visible=false})}""")
    imgs=[]
    for k,sp in enumerate(['horse','tiger','wolf','boar','bear']):
        pg.evaluate(f"""()=>{{const A=__G3,G=A.G3;const a=A.ANI.find(x=>x.sp==='{sp}')||A.ANI[0];a.sp='{sp}';G.x=a.x;G.z=a.z;a.obj&&(a.obj.g.visible=false);a.obj=null;
          A.animalUpdate(0.6);A.animalUpdate(0.6);const o=a.obj;if(o){{o.go=false;o.pause=99;o.v={float(sys.argv[1]) if len(sys.argv)>1 else 0};o.face=0;o.ph={float(sys.argv[2]) if len(sys.argv)>2 else 0}}}
          G.yaw=2.4;G.dist=4.2;G.pitch=0.1;G.y=A.hgt(a.x,a.z);const c=A.camera;const yy=A.hgt(a.x,a.z);if(o)o.g.position.y=yy;c.position.set(a.x+3.6,yy+1.1,a.z-2.2);c.lookAt(a.x,yy+0.65,a.z);}}""")
        pg.wait_for_timeout(1200)
        pg.screenshot(path=f'/tmp/an_{sp}.png'); imgs.append(Image.open(f'/tmp/an_{sp}.png').crop((100,60,660,420)))
    W=Image.new('RGB',(560*3,360*2),(255,255,255))
    for i,f in enumerate(imgs): W.paste(f,((i%3)*560,(i//3)*360))
    W.save('/tmp/animals.png'); print(errs[:3]); b.close()
