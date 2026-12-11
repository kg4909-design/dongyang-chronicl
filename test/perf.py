import sys
from playwright.sync_api import sync_playwright
q = sys.argv[1] if len(sys.argv)>1 else 'mid'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1280,'height':800}); e=[]
    pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(3000)
    pg.evaluate("(q)=>__G3.applyQ&&__G3.applyQ(q)", q); pg.wait_for_timeout(2500)
    print(pg.evaluate("""()=>{const g=__G3, sc=g.scene; const out=[];
      const info=()=>({tri:g.renderer.info.render.triangles,calls:g.renderer.info.render.calls});
      out.push(['total',JSON.stringify(info())]);
      const rows=[];
      function tc(o){let t=0,n=0;o.traverse(m=>{if(m.isMesh||m.isPoints||m.isLine||m.isSprite){if(!m.visible)return;const geo=m.geometry; if(!geo)return; const idx=geo.index?geo.index.count:(geo.attributes.position?geo.attributes.position.count:0); const c=m.isInstancedMesh?m.count:1; t+=idx/3*c; n++;}}); return [Math.round(t),n]}
      function walk(o,d,path){ if(d>2) return; o.children.forEach((c,i)=>{ if(!c.visible) return; const r=tc(c); rows.push([path+'/'+(c.name||c.type+i),r[0],r[1],c.children.length]); if(c.children.length>0&&c.children.length<40) walk(c,d+1,path+'/'+(c.name||c.type+i)); }) }
      const w=sc.children.filter(c=>c.visible).map(c=>[c.children.length]); const g2=sc.children.find(c=>c.children.length===65)||sc.children[2]; g2.children.forEach((c,i)=>{const r=tc(c); rows.push(['G2/'+(c.name||c.type)+i+(c.isInstancedMesh?'(inst'+c.count+')':''),r[0],r[1],c.frustumCulled?1:0])}); sc.children.forEach((c,i)=>{if(c!==g2){const r=tc(c);rows.push(['top/'+(c.name||c.type)+i+':'+c.children.length,r[0],r[1],0])}});
      rows.sort((a,b)=>b[1]-a[1]); return [out, rows.slice(0,30)]}"""))
    print(e); b.close()
