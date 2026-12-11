from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(8000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2000)
    pg.evaluate("()=>{const G=__G3.G3;G.intro=1;G.inv=9999}")
    # 1) 바위 캐기: 바위 옆에 서서 도끼질
    rk=pg.evaluate("""()=>{const g=__G3,G=g.G3;for(let x=G.x-80;x<G.x+80;x+=0.5)for(let z=G.z-80;z<G.z+80;z+=0.5){if(g.rockHit(x,z,0)&&g.walk3(x,z+4)){const sv=[G.x,G.z];G.x=x;G.z=z;G.face=0;const r=g.nearestRock(6);G.x=sv[0];G.z=sv[1];if(r&&g.walk3(r.x,r.z+0.66*r.sc+0.6))return [r.x,r.z+0.66*r.sc+0.6]}}}""")
    print('rock stand',rk)
    pg.evaluate("([x,z])=>{const g=__G3,G=g.G3;G.x=x;G.z=z;G.y=g.hgt(G.x,G.z);G.face=Math.PI;G.air=false}",rk)
    pg.wait_for_timeout(500)
    g=lambda: pg.evaluate("()=>{const p=__DYC.human(),c=__DYC.CBT.cbOf(p);return {stone:(p.gather||{}).stone||0,ore:(p.gather||{}).ore||0,wp:c.wp,wl:c.wl}}")
    print('before',g())
    for i in range(6):
        pg.evaluate("()=>__DYC.CBT.cbAttack(__DYC.human())"); pg.wait_for_timeout(800)
    print('after 6 swings',g(), '엔진 조각', pg.evaluate("()=>__G3.PH.items.map(i=>[i.k,+i.b.position.y.toFixed(2),+i.b.velocity.y.toFixed(2)])"))
    pg.wait_for_timeout(1800)
    print('1.8초 뒤(굴러 정지?)', pg.evaluate("()=>__G3.PH.items.map(i=>[i.k,+i.b.position.y.toFixed(2),+i.b.velocity.length().toFixed(2)])"))
    pg.screenshot(path='/tmp/u1.png')
    # 주워 보기: 조각 위치로 이동
    for _ in range(4):
        pos=pg.evaluate("()=>{const it=__G3.PH.items[0];return it?[it.b.position.x,it.b.position.z]:null}")
        if not pos: break
        pg.evaluate("([x,z])=>{const g=__G3,G=g.G3;G.x=x;G.z=z;G.y=g.hgt(x,z)}",pos); pg.wait_for_timeout(900)
    print('주운 뒤',g(),'남은 조각',pg.evaluate("()=>__G3.PH.items.length"))
    # 2) 강화: 재료 주고 칼 강화 3단계
    r=pg.evaluate("""()=>{const p=__DYC.human(),C=__DYC.CBT,c=C.cbOf(p);C.wpOf(c);p.gather=p.gather||{};const out=[];
      p.gather.stone=3;c.wood=2;out.push(C.wpUpgrade(p,'sword'),C.wName(c,'sword'),C.wMax(c,'sword'),c.wp.sword);
      out.push(C.wpUpgrade(p,'sword'));  /* 재료 없음 → false */
      p.gather.ore=3;c.wood=2;out.push(C.wpUpgrade(p,'sword'),C.wName(c,'sword'));
      p.gather.ore=6;c.wood=4;out.push(C.wpUpgrade(p,'sword'),C.wName(c,'sword'),C.wMax(c,'sword'));
      out.push(C.wpUpgrade(p,'sword'));  /* 최고 단계 → false */
      return out}""")
    print('upgrade',r)
    # 3) 저장/불러오기에 wl 포함?
    print('save', pg.evaluate("()=>{__DYC.GSM.saveNow();const s=Object.keys(localStorage).map(k=>localStorage.getItem(k)||'').join('');return s.includes('\"wl\"')}"))
    pg.wait_for_timeout(600); print(pg.locator('#wdur').inner_text(), errs[:3]); b.close()
