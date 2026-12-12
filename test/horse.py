from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1024,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("sessionStorage.dyc_rot='1'")
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    E=pg.evaluate

    H=lambda s: E(s)
    print('초기',H("()=>{const p=__DYC.human();const h=__HORSE.hrInit(p);return [h.cur,p.horse,Object.keys(h.own).length]}"))
    # 1) 야생마 길들이기: 플레이어 옆에 야생마를 놓고 가만히 서 있기
    print('야생마 수',H("()=>{const p=__DYC.human();for(let i=0;i<8;i++)__HORSE.hwSpawn(p,false);return __HORSE.HW.length}"))
    H("()=>{const p=__DYC.human(),w=__HORSE.HW[0];w.x=p.x+30;w.y=p.y;w.vx=0;w.vy=0;w.t=99;p.moving=false}")
    pg.wait_for_timeout(1500); print('길들이는 중',H("()=>{const w=__HORSE.HW.find(w=>w.prog>0);return w?Math.round(w.prog*100):null}"))
    pg.screenshot(path='/tmp/horse_tame.png')
    pg.wait_for_timeout(2500); print('길들임 후',H("()=>{const p=__DYC.human(),h=__HORSE.hrInit(p);return [h.cur,p.horse,Object.keys(h.own)]}"))
    # 2) 구매
    print('돈 부족 구매',H("()=>{const p=__DYC.human();p.coin=100;return __HORSE.hrBuy(p,'b2')}"))
    print('구매',H("()=>{const p=__DYC.human();p.coin=1000;const a=__HORSE.hrBuy(p,'b2'),b=__HORSE.hrBuy(p,'b3');return [a,b,p.coin,Object.keys(p.hs.own)]}"))
    # 3) 조건 말
    print('조건 전',H("()=>{const p=__DYC.human();__HORSE.hrCheck(p,9);return Object.keys(p.hs.own).filter(k=>k[0]=='s'||k[0]=='l')}"))
    H("()=>{const p=__DYC.human();p.lv=15;p.titles=['a','b','c','d','e','f'];p.hs.mong=1;__DYC.CBT&&0;const b=__BLD.bld(p);b.n=3;__HORSE.hrCheck(p,9)}")
    print('조건 충족 후',H("()=>{const p=__DYC.human();return Object.keys(p.hs.own)}"))
    # 4) 꾸미기 + 타기 그림
    H("()=>{const p=__DYC.human();__HORSE.hrEquip(p,'l2');p.hs.sty={sd:3,mn:2,dc:3};p.moving=false}")
    pg.wait_for_timeout(600); pg.screenshot(path='/tmp/horse_ride.png')
    H("()=>{__HORSE.openHorses()}"); pg.wait_for_timeout(500); pg.screenshot(path='/tmp/horse_book.png')
    print('속도',H("()=>__HORSE.hrSpeed(__DYC.human())"))
    # 5) 저장 불러오기용: 구조가 JSON 으로 직렬화되는지
    print('JSON',H("()=>JSON.stringify(__DYC.human().hs).length"))
    # 6) 희귀: 밤이면 나타나는지(확률) 강제 스폰
    print('희귀 스폰',H("()=>{const p=__DYC.human();const a=__HORSE.hwSpawn(p,true);return [a,__HORSE.HW.filter(w=>w.rare).length]}"))
    print('errs',errs[:5]); b.close()
