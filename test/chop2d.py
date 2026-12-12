from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1024,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    E=pg.evaluate
    # 마을 밖 나무 하나 골라, 그 근처 걸을 수 있는 칸으로 텔레포트(5칸 떨어진 곳)한 뒤 실제 이동(MOVE_TO)으로 다가가기
    info=E("""()=>{const D=__DYC,p=D.human();const t=D.WOBJ.find(o=>o.k==='tree'&&!D.NODES.some(n=>Math.hypot(n.x-o.x,n.y-o.y)<450));
      for(let r=150;r<200;r+=8)for(let a=0;a<6.3;a+=0.4){const x=t.x+Math.cos(a)*r,y=t.y+Math.sin(a)*r;if(D.walkable(x,y)){p.x=x;p.y=y;return {tx:t.x,ty:t.y,sx:x,sy:y}}}}""")
    print(info)
    pg.wait_for_timeout(500)
    E("""([x,y])=>__DYC.GSM.dispatch('MOVE_TO',{slot:0,x:x,y:y})""",[info['tx'],info['ty']+10]); pg.wait_for_timeout(5000)
    print('pos', E("()=>{const p=__DYC.human();return [Math.round(p.x),Math.round(p.y),p.moving,JSON.stringify(p.cb&&p.cb.aim)]}"))
    print('dist', E("([x,y])=>{const p=__DYC.human();return Math.hypot(x-p.x,y-p.y)}",[info['tx'],info['ty']]))
    for i in range(4):
        pg.click('#bAtk'); pg.wait_for_timeout(600)
        print(i, E("()=>{const p=__DYC.human();return [p.gather.timber,p.xp,document.body.innerText.includes('나무')]}"))
    print(errs); b.close()
