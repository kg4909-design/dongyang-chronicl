from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':560}); logs=[]
    pg.on('pageerror',lambda e:logs.append('ERR '+str(e))); pg.on('console',lambda m: logs.append(m.text) if m.type in('error','warning') else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    print(pg.evaluate("""()=>{const D=__DYC,p=D.human(),c=D.CBT.cbOf(p);
      c.wp.sword=0;c.wp.axe=0;c.stick=0;p.gather=p.gather||{};p.gather.stone=2;p.gather.ore=1;
      const r={pick0:D.CBT.wpPick(c,true)};
      r.give=D.stickGive(p,c);r.pick1=D.CBT.wpPick(c,true);r.name0=D.stickName(c);
      r.f1=D.wpFuse(p,'stone');r.f2=D.wpFuse(p,'ore');r.name=D.stickName(c);r.stick=c.stick;r.fz=c.fz;r.stone=p.gather.stone;
      D.CBT.wpWear(p,c,'stick',99);r.after=c.stick;r.fzAfter=c.fz;return JSON.stringify(r)}"""))
    pg.evaluate("()=>{const D=__DYC,p=D.human(),c=D.CBT.cbOf(p);D.stickGive(p,c);D.wpFuse(p,'stone')}"); pg.wait_for_timeout(600)
    pg.evaluate("()=>__openMenu&&__openMenu()"); pg.wait_for_timeout(300)
    pg.click('[data-mn=fuse]'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/fuse.png')
    print('modal', pg.evaluate("()=>document.body.innerText.includes('즉석 합성')"))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    pg.evaluate("()=>window.__ccOpen&&window.__ccOpen()"); pg.wait_for_timeout(400)
    for s in ['[data-hat=gat]','[data-bear="1"]','[data-bd="2"]']:
        pg.click(s); pg.wait_for_timeout(200)
    pg.screenshot(path='/tmp/cc.png'); pg.click('#ccok'); pg.wait_for_timeout(800)
    print('app', pg.evaluate("()=>JSON.stringify(__DYC.human().app)"))
    pg.evaluate("()=>{const G=__G3.G3;window.__camHook=function(c){const h=__G3.hero.position,f=G.face;c.position.set(h.x+Math.sin(f+0.6)*3,h.y+1.3,h.z+Math.cos(f+0.6)*3);c.lookAt(h.x,h.y+0.9,h.z)}}"); pg.wait_for_timeout(600)
    pg.screenshot(path='/tmp/hero_hat.png')
    pg.keyboard.press('j'); pg.wait_for_timeout(1200)
    print('logs', [l for l in logs if 'handslot' in l or 'ERR' in l][:5], len(logs)); b.close()
