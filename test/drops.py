from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':804,'height':884}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    E=pg.evaluate
    # 마이그레이션: 옛 c.wood 값이 timber로 옮겨짐
    E("()=>{const p=__DYC.human();p.gather.timber=5;p.gather.timber=0}")
    print('migrate 5:',E("()=>{const p=__DYC.human();__DYC.UI.emit('hud');return [window.__BLD&&__BLD.bld?1:0,p.gather.timber,p.gather.timber]}"))
    E("()=>{const p=__DYC.human();p.gather.timber=0;p.gather.timber=0;p.gather.stone=0}")
    # 나무 앞으로 이동, 2번 베기
    E("""()=>{const D=__DYC,p=D.human();const t=D.WOBJ.find(o=>o.k==='tree'&&!D.NODES.some(n=>Math.hypot(n.x-o.x,n.y-o.y)<450));window.__T=t;
      for(let r=40;r<120;r+=6)for(let a=0;a<6.3;a+=0.4){const x=t.x+Math.cos(a)*r,y=t.y+Math.sin(a)*r;if(D.walkable(x,y)){p.x=x;p.y=y;p.cb.aim={x:-Math.cos(a),y:-Math.sin(a)};return 1}}}""")
    for i in range(2): pg.click('#bAtk'); pg.wait_for_timeout(650)
    print('just felled: drops/timber:',E("()=>[__DROPS.DR.list.length,__DYC.human().gather.timber]"))
    pg.screenshot(path='/tmp/d1.png')
    pg.wait_for_timeout(1500)
    print('after 1.5s (auto pickup):',E("()=>[__DROPS.DR.list.length,__DYC.human().gather.timber,document.querySelector('#hudL .coin').innerText]"))
    # 멀리 떨어져 있으면 안 줍고, 돌아오면 줍는다
    E("()=>{const t=window.__T;__DROPS.spawn(t.x,t.y,'wood',3,__DYC.human());const p=__DYC.human();p.x=t.x+400;p.y=t.y;}"); pg.wait_for_timeout(1500)
    print('far:',E("()=>[__DROPS.DR.list.length,__DYC.human().gather.timber]"))
    E("()=>{const p=__DYC.human(),d=__DROPS.DR.list[0];p.x=d.x+60;p.y=d.y}"); pg.wait_for_timeout(1500)
    print('came back:',E("()=>[__DROPS.DR.list.length,__DYC.human().gather.timber]"))
    # 저장·복원 (목재가 새로고침 뒤에도 남는지)
    E("()=>__DYC.GSM.saveNow()"); t0=E("()=>__DYC.human().gather.timber"); pg.reload(); pg.wait_for_timeout(2500)
    try: pg.click('[data-view="0"]',timeout=3000); pg.click('#mc [data-j="mu"]',timeout=3000)
    except Exception: pass
    pg.wait_for_timeout(500); print('reload timber',t0,'->',E("()=>__DYC.human().gather.timber"))
    # 돌: 산 앞에서 공격
    E("""()=>{const D=__DYC,p=D.human();const m=D.WOBJ.find(o=>o.k==='mtn'&&!D.NODES.some(n=>Math.hypot(n.x-o.x,n.y-o.y)<400)&&!D.WOBJ.some(t=>t.k==='tree'&&Math.hypot(t.x-o.x,t.y-o.y)<180));
      for(let r=50;r<100;r+=6)for(let a=0;a<6.3;a+=0.4){const x=m.x+Math.cos(a)*r,y=m.y+Math.sin(a)*r;if(D.walkable(x,y)){p.x=x;p.y=y;p.cb.aim={x:-Math.cos(a),y:-Math.sin(a)};p.gather.stone=0;return 1}}}""")
    for i in range(3): pg.click('#bAtk'); pg.wait_for_timeout(650)
    pg.wait_for_timeout(1200); print('stone via drops:',E("()=>[__DROPS.DR.list.length,__DYC.human().gather.stone]"))
    print(errs[:5]); b.close()
