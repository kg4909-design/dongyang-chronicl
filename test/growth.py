from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1024,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    E=pg.evaluate
    print('init',E("()=>{const p=__DYC.human();return [p.lv,p.xp,p.sp]}"))
    print('hud',E("()=>document.querySelector('.lvbar')?.innerText"))
    # 39 → 아직 Lv1, 1 더 → Lv2
    E("()=>__GROW.xpGive(__DYC.human(),39)"); print('39',E("()=>{const p=__DYC.human();return [p.lv,p.xp]}"))
    E("()=>__GROW.xpGive(__DYC.human(),1)"); print('+1',E("()=>{const p=__DYC.human();return [p.lv,p.xp]}"))
    # 한 번에 크게: Lv3 도달 시 sp+1, hp 가득
    E("()=>{const p=__DYC.human();__DYC.CBT.cbOf(p).hp=1;__GROW.xpGive(p,56)}")
    print('Lv3',E("()=>{const p=__DYC.human(),c=__DYC.CBT.cbOf(p);return [p.lv,p.xp,p.sp,c.hp,__DYC.CBT.pHpMax(p)]}"))
    print('toast',E("()=>document.body.innerText.includes('레벨 3')"))
    # 레벨 7: 하트 +1
    E("()=>{const p=__DYC.human();p.lv=6;p.xp=0;__GROW.xpGive(p,__GROW.lvNeed(6))}")
    print('Lv7 hpmax',E("()=>{const p=__DYC.human();return [p.lv,__DYC.CBT.pHpMax(p)]}"))
    # 최대 레벨 상한
    E("()=>{const p=__DYC.human();p.lv=19;p.xp=0;__GROW.xpGive(p,99999);__GROW.xpGive(p,99999)}")
    print('max',E("()=>{const p=__DYC.human();return [p.lv,p.xp]}"))
    # 저장·복원
    E("()=>{const p=__DYC.human();p.lv=5;p.xp=12;p.sp=1;__DYC.GSM.saveNow()}"); pg.reload(); pg.wait_for_timeout(2500)
    try:
        pg.click('[data-view="0"]',timeout=3000); pg.click('#mc [data-j="mu"]',timeout=3000)
    except Exception: pass
    pg.wait_for_timeout(600)
    print('reload',E("()=>{const p=__DYC.human();return [p.lv,p.xp,p.sp]}"))
    # 옛 저장(레벨 필드 없음) 방어
    E("()=>{const p=__DYC.human();delete p.lv;delete p.xp;delete p.sp;__GROW.xpGive(p,5)}")
    print('old',E("()=>{const p=__DYC.human();return [p.lv,p.xp]}"))
    # 건축 반복 방지
    print(errs[:5]); b.close()
