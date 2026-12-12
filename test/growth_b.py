from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1024,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    E=pg.evaluate; XP="()=>{const p=__DYC.human();return p.xp+(p.lv-1)*0+0}"
    tot="()=>{const p=__DYC.human();let t=p.xp;for(let l=1;l<p.lv;l++)t+=__GROW.lvNeed(l);return t}"
    print('start',E(tot))
    E("()=>__DYC.GSM.dispatch('FOE_DOWN',{slot:0,kind:'melee',fk:'bandit'})"); print('melee+7?',E(tot))
    E("()=>__DYC.GSM.dispatch('FOE_DOWN',{slot:0,kind:'brute',fk:'bandit'})"); print('brute+16 (=23)',E(tot))
    # 벌목 2회 → +3
    E("""()=>{const D=__DYC,B=__BLD,p=D.human();const t=D.WOBJ.find(o=>o.k==='tree'&&!D.NODES.some(n=>Math.hypot(n.x-o.x,n.y-o.y)<400));
      for(let r=40;r<120;r+=6)for(let a=0;a<6.3;a+=0.4){const x=t.x+Math.cos(a)*r,y=t.y+Math.sin(a)*r;if(D.walkable(x,y)){p.x=x;p.y=y;p.cb.aim={x:-Math.cos(a),y:-Math.sin(a)};return 1}}}""")
    b0=E(tot)
    for i in range(2): pg.keyboard.press('j'); pg.wait_for_timeout(700)
    print('tree +3?',E(tot)-b0)
    # 건축: 깃발 xp 4(val2*2), 허물고 재건 → 추가 없음
    E("()=>{const p=__DYC.human();p.gather.timber=60;p.gather.stone=40;__BLD.mode(true)}")
    def tap(dx,dy,sel,tool='build'):
        E("([s,t])=>{__BLD.BLD.sel=s;__BLD.BLD.tool=t}",[sel,tool])
        c=E("""([dx,dy])=>{const p=__DYC.human(),c=__BLD.cam;const wx=(Math.floor(p.x/32)+dx+.5)*32,wy=(Math.floor(p.y/32)+dy+.5)*32;return [innerWidth/2+(wx-c.x)*c.z,innerHeight/2+(wy-c.y)*c.z]}""",[dx,dy]); E("([x,y])=>__BLD.tap(x,y)",c)
    E("()=>{const D=__DYC,B=__BLD,p=D.human();for(let k=0;k<4000;k++){const tx=40+Math.floor(Math.random()*(B.GW-80)),ty=40+Math.floor(Math.random()*(B.GH-80));let ok=true;for(let dx=-6;dx<=6&&ok;dx++)for(let dy=-6;dy<=6;dy++){const i=(ty+dy)*B.GW+tx+dx;if(B.terr[i]!==2||B.blk[i]){ok=false;break}}if(ok&&!D.NODES.some(n=>Math.hypot(n.x-tx*32,n.y-ty*32)<500)){p.x=(tx+.5)*32;p.y=(ty+.5)*32;return 1}}}"); pg.wait_for_timeout(1000)
    b1=E(tot); tap(3,0,'banner'); print('banner +4?',E(tot)-b1)
    b2=E(tot); tap(3,2,'fence'); a2=E(tot)-b2; tap(3,2,'fence','remove'); tap(3,2,'fence'); print('fence +1 once, rebuild 0:',a2,E(tot)-b2)
    # HUD 겹침
    for w,h in [(1280,720),(1024,768),(844,390),(740,360)]:
        pg.set_viewport_size({'width':w,'height':h}); pg.wait_for_timeout(500)
        print(w,h,E("""()=>{const r=id=>{const e=document.getElementById(id);if(!e||e.hidden)return null;const q=e.getBoundingClientRect();return q.width?[q.left,q.top,q.right,q.bottom]:null};const o={hudL:r('hudL'),party:r('party'),top:r('top'),joy:r('joy'),hudR:r('hudR')};const ks=Object.keys(o).filter(k=>o[k]),bad=[];for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){const a=o[ks[i]],c=o[ks[j]];if(a[0]<c[2]&&c[0]<a[2]&&a[1]<c[3]&&c[1]<a[3])bad.push(ks[i]+'x'+ks[j])}return [o.hudL&&o.hudL[3],bad]}"""))
    pg.screenshot(path='/tmp/g1.png'); print(errs[:4]); b.close()
