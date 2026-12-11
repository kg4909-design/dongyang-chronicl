from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':560}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{const G=__G3.G3;G.inv=9999;G.intro=1;window.__camHook=function(c){const h=__G3.hero.position,f=G.face;c.position.set(h.x+Math.sin(f+1.0)*2.4,h.y+1.0,h.z+Math.cos(f+1.0)*2.4);c.lookAt(h.x,h.y+0.65,h.z)}}"); pg.wait_for_timeout(800)
    def atk(n):
        pg.evaluate("()=>__DYC.CBT.cbAttack(__DYC.human?__DYC.human():__DYC.S.players[0])") if False else pg.keyboard.press('j')
        for i in range(4):
            pg.wait_for_timeout(110); pg.screenshot(path='/tmp/ka_%s%d.png'%(n,i))
    atk('s'); pg.wait_for_timeout(900)
    print('clips', pg.evaluate("()=>!!__KK.clips.Melee_1H_Attack_Chop && Object.keys(__KK.tp).join(',')"), errs[:4]); b.close()
