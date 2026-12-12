from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1024,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("sessionStorage.dyc_rot='1'")
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    E=pg.evaluate
    E("""()=>{const D=window.__DYC,B=window.__BLD,p=D.human();
      for(let k=0;k<4000;k++){const tx=40+Math.floor(Math.random()*(B.GW-80)),ty=40+Math.floor(Math.random()*(B.GH-80));let ok=true;
        for(let dx=-6;dx<=6&&ok;dx++)for(let dy=-6;dy<=6;dy++){const i=(ty+dy)*B.GW+tx+dx;if(B.terr[i]!==2||B.blk[i]){ok=false;break}}
        if(ok&&!D.NODES.some(n=>Math.hypot(n.x-tx*32,n.y-ty*32)<500)){p.x=(tx+.5)*32;p.y=(ty+.5)*32;
          const b=B.bld(p);b.parts=[];const T=Math.floor(p.x/32),U=Math.floor(p.y/32);
          [['banner',3,0],['wall',3,2],['tower',5,0],['house',3,-2],['fence',5,2],['fence',5,-2],['spike',1,0],['pot',1,2]].forEach(a=>b.parts.push({k:a[0],tx:T+a[1],ty:U+a[2],hp:12,mx:12,r:0}));
          b.parts.forEach(q=>{});return}}}""")
    pg.wait_for_timeout(800)
    st=lambda: E("()=>{const B=__BLD.BLD,C=__DYC.CBT.CB;const f=C.foes.filter(f=>f.siege&&!f.dead);return [B.ev.st,B.ev.wave,Math.round(B.ev.t),f.length,f.filter(x=>x.cmd).length]}")

    for era in (1,2,3,4):
        E("(e)=>{__DYC.S.era=e;const B=__BLD.BLD;B.ev.st='idle';B.ev.cd=0}",era) if False else E("([e])=>{__DYC.S.era=e;const B=__BLD.BLD;B.ev.st='idle';B.ev.cd=0;__DYC.CBT.CB.foes=[]}",[era])
        E("()=>__BLD.force()"); pg.wait_for_timeout(1200); E("()=>{__BLD.BLD.ev.t=0.1}"); pg.wait_for_timeout(1200)
        info=lambda: E("()=>{const B=__BLD.BLD,C=__DYC.CBT.CB;const al=C.foes.filter(f=>f.siege&&!f.dead);return {st:B.ev.st,w:B.ev.wave,n:al.filter(f=>!f.dep).length,eng:al.filter(f=>f.eng).length,dep:al.filter(f=>f.dep).length,cmd:al.filter(f=>f.cmd).map(f=>f.nm),mound:Math.round(B.ev.mound||0),cut:B.ev.cut||0,tot:Math.round(B.ev.tot||0)}}")
        kill=lambda pred: E("([k])=>{const C=__DYC.CBT.CB;C.foes.forEach(f=>{if(f.siege&&!f.dead&&(k=='all'||(k=='dep'&&f.dep)||(k=='eng'&&f.eng)||(k=='norm'&&!f.dep&&!f.eng&&!f.cmd)||(k=='cmd'&&f.cmd))){f.hp=0;f.dead=0.5;f.st='down'}})}",[pred])
        print('=== 시대',era,'1파',info())
        if era==4:
            kill('dep'); pg.wait_for_timeout(1000); print(' 창고 파괴',info())
        for w in (1,2):
            kill('norm'); kill('eng'); pg.wait_for_timeout(1200); st=info(); print(' 파도%d 처치'%w,st)
            E("()=>{__BLD.BLD.ev.t=0.1}"); pg.wait_for_timeout(1200); print(' 다음',info())
        if era==2:
            pg.wait_for_timeout(300); E("()=>{const B=__BLD.BLD,C=__DYC.CBT.CB,b=__BLD.bld(__DYC.human()),bn=b.parts.find(q=>q.k=='banner');C.foes.filter(f=>f.eng).forEach(f=>{f.x=(bn.tx+.5)*32+60;f.y=(bn.ty+.5)*32})}"); pg.wait_for_timeout(1800); print(' 공병 접근 후',info())
            kill('cmd'); pg.wait_for_timeout(1500); print(' 장수 처치(공병은 남아야 함)',info())
            kill('eng'); pg.wait_for_timeout(1500); print(' 공병 처치',info())
        elif era==1:
            kill('all'); pg.wait_for_timeout(1500); print(' 다 막음(시간 남음→대기)',info())
            E("()=>{__BLD.BLD.ev.tot=181}"); pg.wait_for_timeout(1500); print(' 시간 참',info())
        else:
            kill('cmd'); pg.wait_for_timeout(1500); print(' 장수 처치',info())
        print(' 모달', E("()=>{const m=document.querySelector('#modal:not([hidden])');return m?m.textContent.slice(0,120):null}"))
        E("()=>{document.querySelectorAll('[data-act=close]').forEach(b=>b.click())}")
    print('errs',errs[:5]); b.close()
