from playwright.sync_api import sync_playwright
import json
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1024,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    E=pg.evaluate
    print('spot',E("""()=>{const D=window.__DYC,B=window.__BLD,p=D.human();
      for(let k=0;k<4000;k++){const tx=40+Math.floor(Math.random()*(B.GW-80)),ty=40+Math.floor(Math.random()*(B.GH-80));let ok=true;
        for(let dx=-6;dx<=6&&ok;dx++)for(let dy=-6;dy<=6;dy++){const i=(ty+dy)*B.GW+tx+dx;if(B.terr[i]!==2||B.blk[i]){ok=false;break}}
        if(ok&&!D.NODES.some(n=>Math.hypot(n.x-tx*32,n.y-ty*32)<500)){p.x=(tx+.5)*32;p.y=(ty+.5)*32;return [tx,ty]}} return null}"""))
    pg.wait_for_timeout(1200)
    E("()=>{const p=window.__DYC.human();p.gather.timber=80;p.gather=p.gather||{};p.gather.stone=40;window.__BLD.mode(true)}")
    def tap(dx,dy,sel):
        E("(s)=>{window.__BLD.BLD.sel=s;window.__BLD.BLD.tool='build'}",sel)
        c=E("""([dx,dy])=>{const D=window.__DYC,p=D.human(),c=window.__BLD.cam;const wx=(Math.floor(p.x/32)+dx+.5)*32,wy=(Math.floor(p.y/32)+dy+.5)*32;return [innerWidth/2+(wx-c.x)*c.z,innerHeight/2+(wy-c.y)*c.z]}""",[dx,dy])
        E("([x,y])=>window.__BLD.tap(x,y)",c)
    tap(3,0,'banner'); tap(3,2,'wall'); tap(5,0,'tower'); tap(3,-2,'house'); tap(5,2,'fence'); tap(5,-2,'fence')
    print('parts',E("()=>window.__BLD.bld(window.__DYC.human()).parts.map(p=>p.k)"))
    print('res',E("()=>{const p=window.__DYC.human();return [p.gather.timber,p.gather.stone]}"))
    E("()=>window.__BLD.force()")
    for i in range(14):
        pg.wait_for_timeout(1500)
        st=E("()=>{const B=window.__BLD.BLD,D=window.__DYC;return [B.ev.st,Math.round(B.ev.t),D.CBT?0:0,window.__BLD.bld(D.human()).parts.map(p=>p.hp).join(',')]}")
        print(st)
        if i==4: pg.screenshot(path='/tmp/b2.png')
    E("()=>{window.__BLD.BLD.ev.t=0.5}"); pg.wait_for_timeout(1500); print('foes',E("()=>window.__DYC.CBT.CB.foes.filter(f=>f.siege).map(f=>[f.type,Math.round(f.x),Math.round(f.y),f.st,f.dead,!!f.tp,f.stag,f.cd])")); print('bn',E("()=>window.__BLD.bld(window.__DYC.human()).parts.slice(0,1).map(q=>[q.tx*32,q.ty*32])"))
    for i in range(40):
        pg.wait_for_timeout(4000)
        print(E("()=>window.__DYC.CBT.CB.foes.filter(f=>f.siege).map(f=>[f.type,Math.round(f.x),Math.round(f.y),f.tp&&[f.tp.k,f.tp.tx*32,f.tp.ty*32],f.st,f.dead])")); print(E("()=>{const B=window.__BLD.BLD;return [B.ev.st,Math.round(B.ev.t),window.__DYC.CBT.CB.foes.filter(f=>f.siege&&f.dead===0).length,window.__BLD.bld(window.__DYC.human()).parts.map(p=>p.hp).join(','),window.__DYC.M.open?1:0]}"))
        if i==6: pg.screenshot(path='/tmp/b3.png')
    print(errs[:6]); b.close()
