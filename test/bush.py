from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':560}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(4000)
    print(pg.evaluate("""()=>{const W=__G3,G=W.G3,D=__DYC,p=D.human(),c=D.CBT.cbOf(p);p.gather=p.gather||{};
      let found=null;for(let r=0;r<60&&!found;r+=1.5)for(let a=0;a<12&&!found;a++){G.x=420+Math.cos(a*0.52)*r;G.z=262+Math.sin(a*0.52)*r;const bu=W.nearestBush(1.4);if(bu)found=[G.x,G.z,bu.i,bu.j]}
      const out={found:!!found};if(!found)return JSON.stringify(out);
      const bu=W.nearestBush(1.4);let h=0,f=0;for(let k=0;k<1;k++){p.gather.herb=0;p.gather.fiber=0;Math.random=()=>0.1;W.cutBush(bu,c,p);}
      out.herb=p.gather.herb;out.fiber=p.gather.fiber;out.gone=!W.nearestBush(0.5)||W.nearestBush(0.5).i!==bu.i;
      p.gather.ore=4;c.wood=3;out.smeltNo=!W.smeltPrompt();return JSON.stringify(out)}"""))
    print(pg.evaluate("""()=>{const W=__G3,D=__DYC,p=D.human(),c=D.CBT.cbOf(p),G=W.G3;const sm=W.smiths()[0];G.x=sm.x+0.5;G.z=sm.z+0.5;
      const pr=W.smeltPrompt();const o={prompt:pr&&pr.label};if(pr){pr.fn();o.ore=p.gather.ore;o.wood=c.wood;o.ingot=p.gather.ingot}
      D.stickGive(p,c);o.fuse=D.wpFuse(p,'ingot');o.name=D.stickName(c);o.dur=c.stick;p.gather.fiber=2;c.fz='';o.wrap=D.stickWrap(p);o.dur2=c.stick;return JSON.stringify(o)}"""))
    print(errs[:3]); b.close()
