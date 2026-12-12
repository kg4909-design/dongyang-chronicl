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

    E("()=>{const B=__BLD.BLD;B.ev.st='idle';B.ev.cd=74.5;B.ev.sp=null}"); pg.wait_for_timeout(1500)
    print('정찰',E("()=>{const e=__BLD.BLD.ev;return [e.st,e.sp&&e.sp.dir,!!document.querySelector('#modal:not([hidden])')]}"))
    pg.screenshot(path='/tmp/evw_modal.png')
    E("()=>{document.querySelectorAll('[data-act=close]').forEach(b=>b.click())}"); pg.wait_for_timeout(600)
    E("()=>{const p=__DYC.human(),s=__BLD.BLD.ev.sp;__BLD.BLD.ev.cd=40}"); pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/evw_near.png')
    # 먼 곳으로 플레이어 이동 → 가장자리 화살표
    E("()=>{const p=__DYC.human(),s=__BLD.BLD.ev.sp;p.x=s.bx-(s.x-s.bx)*1.0;p.y=s.by-(s.y-s.by)*1.0}"); pg.wait_for_timeout(1200)
    pg.screenshot(path='/tmp/evw_arrow.png')
    E("()=>{const b=document.getElementById('bMap');if(b)b.click();else if(window.__DYC.openMap)window.__DYC.openMap()}")
    pg.wait_for_timeout(500); pg.screenshot(path='/tmp/evw_map.png')
    print('errs',errs[:5]); b.close()
