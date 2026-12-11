from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1100,'height':700}); e=[]
    pg.on('pageerror',lambda x:e.append(str(x))); pg.on('console',lambda m: e.append(m.text[:160]) if m.type=='error' else None)
    pg.add_init_script("const _f=window.fetch; window.fetch=function(u){ if(typeof u==='string'&&(u.indexOf('data:')===0||u.indexOf('blob:')===0)) return Promise.reject(new Error('fetch blocked')); return _f.apply(this,arguments)};")
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{const g=__G3,G=g.G3,N=g.NODES;G.inv=9999;let n=N[2];G.x=n.x/32+3;G.z=n.y/32+6;G.y=g.hgt(G.x,G.z);G.yaw=3.14;G.intro=1;G.dist=6}"); pg.wait_for_timeout(5000)
    print('스킨 메시', pg.evaluate("()=>{let k=0;__G3.scene.traverse(o=>{if(o.isSkinnedMesh)k++});return k}"), 'KK.n', pg.evaluate("()=>__KK.n"), e[:3])
    print('hats',pg.evaluate("()=>{let k=0;__G3.scene.traverse(o=>{if(o.isGroup&&o.parent&&o.parent.name==='head'&&o.children.length)k++});return k}")); pg.screenshot(path='/tmp/n1.png'); b.close()
