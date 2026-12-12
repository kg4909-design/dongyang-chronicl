from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1024,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("sessionStorage.dyc_rot='1'")
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    E=pg.evaluate

    E("()=>{const p=__DYC.human();p.lv=15;p.titles=['a','b','c','d','e','f'];const H=__HORSE;H.hrInit(p);['b1','b2','b3','l2'].forEach(id=>H.hrGet(p,H.HRS.find(h=>h.id==id)));p.moving=false}")
    for i,(id,sty) in enumerate([('l2',[3,2,3]),('b1',[0,0,0]),('b3',[2,2,2]),('w3',[1,1,1])]):
        E("([id,sty])=>{const p=__DYC.human();__HORSE.hrInit(p).own[id]=1;__HORSE.hrEquip(p,id);p.hs.sty={sd:sty[0],mn:sty[1],dc:sty[2]};p.face=1}",[id,sty]); pg.wait_for_timeout(5200 if i==0 else 400)
        pg.screenshot(path='/tmp/hr_%d.png'%i, clip={'x':412,'y':180,'width':200,'height':170})
    print('errs',errs[:5]); b.close()
