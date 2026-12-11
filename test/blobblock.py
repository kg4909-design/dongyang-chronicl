from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1280,'height':720}); e=[]
    pg.on('pageerror',lambda x:e.append(str(x))); pg.on('console',lambda m: e.append(m.text[:120]) if m.type=='error' else None)
    # blob: 이미지를 막아 사용자 환경을 흉내
    pg.add_init_script("const _f=window.fetch; window.fetch=function(u){ if(typeof u==='string'&&(u.indexOf('data:')===0||u.indexOf('blob:')===0)) return Promise.reject(new Error('fetch blocked')); return _f.apply(this,arguments)}; const _c=URL.createObjectURL; URL.createObjectURL=function(o){ if(o&&o.type&&o.type.indexOf('image')===0) throw new Error('blob blocked'); return _c.call(URL,o)}")
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(8000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(3000)
    print('오류',e[:5]); print(pg.evaluate("()=>{let n=0;__G3.scene.traverse(m=>{if(m.isInstancedMesh&&Array.isArray(m.material)&&m.count>0)n+=m.count});return n}"), '텍스처 나무 수')
    pg.screenshot(path='/tmp/t2.png'); b.close()
