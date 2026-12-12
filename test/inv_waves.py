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
    E("()=>__BLD.force()"); pg.wait_for_timeout(1500)
    E("()=>{__BLD.BLD.ev.t=0.1}"); pg.wait_for_timeout(1500); print('1파',st())
    kill=lambda keep_cmd: E("([k])=>{const C=__DYC.CBT.CB;C.foes.forEach(f=>{if(f.siege&&!f.dead&&!(k&&f.cmd)){f.hp=0;f.dead=0.5;f.st='down'}})}",[keep_cmd])
    for w in (1,2):
        kill(False); pg.wait_for_timeout(1500); print('파도%d 처치 후'%w,st())
        E("()=>{__BLD.BLD.ev.t=0.1}"); pg.wait_for_timeout(1500); print('다음 파도',st())
    print('3파',E("()=>{const f=__DYC.CBT.CB.foes.filter(f=>f.cmd);return f.map(x=>[x.nm,x.hp,x.hpMax,x.dm])}"))
    pg.screenshot(path='/tmp/inv3.png')
    kill(True); pg.wait_for_timeout(1500); print('호위 처치, 지휘관 남김',st())
    E("()=>{const f=__DYC.CBT.CB.foes.find(f=>f.cmd);f.hp=0;f.dead=0.5;f.st='down'}"); pg.wait_for_timeout(2000)
    print('지휘관 처치 후',st(),'cmdKill',E("()=>__BLD.BLD.ev.cmdKill"),'모달',E("()=>!!document.querySelector('#modal:not([hidden]) .rw')"))
    pg.screenshot(path='/tmp/inv_win.png'); print('errs',errs[:5]); b.close()
