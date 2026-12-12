from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':1024,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("sessionStorage.setItem('dyc_rot','1')")
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(1500)
    pg.wait_for_timeout(1500)
    pg.wait_for_timeout(2000); pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    pg.screenshot(path='/tmp/b0.png')
    # 나무·산 가까운 빈 땅 찾기
    r=pg.evaluate("""()=>{const D=window.__DYC,W=D.WOBJ,p=D.human();
      let best=null,bd=1e9;
      for(const m of W){ if(m.k!=='mtn')continue; if(D.NODES.some(n=>Math.hypot(n.x-m.x,n.y-m.y)<500))continue;
        for(const t of W){ if(t.k!=='tree')continue; const d=Math.hypot(t.x-m.x,t.y-m.y); if(d<260&&d<bd){ bd=d; best=[m,t]; } } }
      if(!best) return 'none'; const [m,t]=best;
      // 플레이어: 나무 아래쪽 걷기 가능 칸
      for(let r=40;r<140;r+=8)for(let a=0;a<6.3;a+=0.5){const x=t.x+Math.cos(a)*r,y=t.y+Math.sin(a)*r+10;if(D.walkable(x,y)&&D.isLand(x,y)){p.x=x;p.y=y;p.dest=null;return [m.x,m.y,t.x,t.y,x,y]}}
      return 'nowalk'}""")
    print(r); pg.wait_for_timeout(800)
    # 나무 쪽 보고 공격 4번
    for i in range(6):
        pg.evaluate("""()=>{const D=window.__DYC,p=D.human(),c=D.CBT.CB; const W=D.WOBJ; let t=null,bd=1e9; for(const o of W){if(o.k!=='tree'||o.cutT>D.S.t)continue;const d=Math.hypot(o.x-p.x,o.y-12-p.y);if(d<bd){bd=d;t=o}} if(t){const cb=D.CBT.cbOf?D.CBT.cbOf(p):p.cb; const dx=t.x-p.x,dy=t.y-p.y,l=Math.hypot(dx,dy)||1; p.cb.aim={x:dx/l,y:dy/l}; p.x=t.x-dx/l*30; p.y=t.y-dy/l*30+0; } }""")
        pg.keyboard.press('j'); pg.wait_for_timeout(700)
    print('res', pg.evaluate("()=>{const D=window.__DYC,p=D.human();return [p.gather.timber,(p.gather||{}).stone]}"))
    print(errs[:5]); b.close()
