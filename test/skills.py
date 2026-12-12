from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1024,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    E=pg.evaluate
    # HUD 재료 표시
    E("()=>{const p=__DYC.human();p.gather.timber=5;p.gather.stone=3;__DYC.UI.emit('hud')}"); pg.wait_for_timeout(300)
    print('hud coin:',E("()=>document.querySelector('#hudL .coin').innerText"))
    # 포인트 없이 선택 → 실패
    print('no sp pick:',E("()=>__GROW.skPick(__DYC.human(),'riposte')"))
    E("()=>{__DYC.human().sp=6}")
    print('pick x4:',[E("()=>__GROW.skPick(__DYC.human(),'riposte')") for _ in range(4)],E("()=>[__GROW.skLv(__DYC.human(),'riposte'),__DYC.human().sp]"))
    print('exclusive tower:',E("()=>__GROW.skPick(__DYC.human(),'tower')"))
    # 성장 창 열기(HUD 클릭) & 스크린샷
    pg.click('#hudL'); pg.wait_for_timeout(400); pg.screenshot(path='/tmp/sk1.png')
    print('modal open:',E("()=>__DYC.M.open"))
    # 버튼으로 선택 (정치 갈래 thrift)
    pg.click('button[data-s="thrift"]'); pg.wait_for_timeout(300); print('thrift via click:',E("()=>[__GROW.skLv(__DYC.human(),'thrift'),__DYC.human().sp]"))
    pg.click('button[data-s="thrift"]'); pg.click('button[data-s="thrift"]') if False else None
    pg.click('.btn.x'); pg.wait_for_timeout(200)
    # 구르기 반격: 구르기 후 공격 dmg 비교
    def pend(roll):
        return E("""(roll)=>{const D=__DYC,p=D.human(),c=D.CBT.cbOf(p);c.rollT=0;c.rollCd=0;c.atkT=0;c.stunT=0;c.sta=100;c.pend=null;c.ripT=0;
          if(roll){D.CBT.cbRoll(p);c.rollT=0;c.atkT=0;} D.CBT.cbAttack(p);return c.pend&&c.pend.dmg}""",roll)
    base=pend(False); rip=pend(True); print('riposte dmg: base',base,'after roll',rip,'(skill lv3 → +3)')
    # 비용 (절약 Lv1 = ×0.88)
    print('costs:',E("()=>{const p=__DYC.human();return ['banner','fence','wall','tower','house'].map(k=>{const c=__BLD.bldCost?0:0;return k})}"))
    E("()=>{window.__T=1}")
    # 침입 승리 흥정/박학다식/채집 효과는 수치로 확인
    E("()=>{const p=__DYC.human();p.skills={spoils:2,haul:0,quiz:2,sturdy:2,fixer:1,thrift:1,tower:0};p.coin=0;p.gather.timber=0;p.gather.stone=0}")
    # 박학다식: trainDone
    E("()=>{const p=__DYC.human();p.seen={};__DYC.GSM.dispatch('TRAIN_OK',{slot:0,stat:'mu',key:'k1',first:true})}")
    print('quiz bonus (wood 4, stone 2):',E("()=>{const p=__DYC.human();return [p.gather.timber,p.gather.stone]}"))
    # 건축: 터 만들고 깃발·목책 → 체력 +40%, 비용 -12%
    E("()=>{const D=__DYC,B=__BLD,p=D.human();for(let k=0;k<4000;k++){const tx=40+Math.floor(Math.random()*(B.GW-80)),ty=40+Math.floor(Math.random()*(B.GH-80));let ok=true;for(let dx=-6;dx<=6&&ok;dx++)for(let dy=-6;dy<=6;dy++){const i=(ty+dy)*B.GW+tx+dx;if(B.terr[i]!==2||B.blk[i]){ok=false;break}}if(ok&&!D.NODES.some(n=>Math.hypot(n.x-tx*32,n.y-ty*32)<500)){p.x=(tx+.5)*32;p.y=(ty+.5)*32;break}}p.gather.timber=50;p.gather.stone=30;__BLD.mode(true)}"); pg.wait_for_timeout(800)
    def tap(dx,dy,sel,tool='build'):
        E("([s,t])=>{__BLD.BLD.sel=s;__BLD.BLD.tool=t}",[sel,tool])
        c=E("""([dx,dy])=>{const p=__DYC.human(),c=__BLD.cam;const wx=(Math.floor(p.x/32)+dx+.5)*32,wy=(Math.floor(p.y/32)+dy+.5)*32;return [innerWidth/2+(wx-c.x)*c.z,innerHeight/2+(wy-c.y)*c.z]}""",[dx,dy]); E("([x,y])=>__BLD.tap(x,y)",c)
    tap(3,0,'banner'); w0=E("()=>__DYC.human().gather.timber"); tap(3,2,'tower')
    print('banner wood paid (3*0.88=2.64→3):',50-w0,' tower paid wood (4*.88=3.5→4)/stone(2*.88→2):',w0-E("()=>__DYC.human().gather.timber"),30-E("()=>__DYC.human().gather.stone"))
    print('hp/mx:',E("()=>__BLD.bld(__DYC.human()).parts.map(q=>[q.k,q.hp,q.mx])"),'(banner 20*1.4=28, tower 12*1.4=17)')
    # 수리 비용: 망루 HP를 깎고 수리 (fixer 1 = ×0.7)
    E("()=>{const q=__BLD.bld(__DYC.human()).parts[1];q.hp=2}"); w1=E("()=>__DYC.human().gather.timber"); s1=E("()=>__DYC.human().gather.stone"); tap(3,2,'tower','fix')
    print('fix paid wood/stone (tower half 2/1 ×0.7 → 2/1):',w1-E("()=>__DYC.human().gather.timber"),s1-E("()=>__DYC.human().gather.stone"),'hp after',E("()=>__BLD.bld(__DYC.human()).parts[1].hp"))
    # 침입 승리 흥정: 레벨2 승리 → 30*2*1.6=96
    E("()=>{const B=__BLD.BLD;B.ev.st='war';B.ev.lvl=2;B.ev.t=0;__DYC.human().coin=0;__DYC.CBT.CB.foes=[]}"); pg.wait_for_timeout(800)
    print('win coin (expect 96 ±버프):',E("()=>__DYC.human().coin"))
    print(errs[:5]); b.close()
