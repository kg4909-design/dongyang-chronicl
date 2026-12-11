from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':560}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else 0)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(7000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(1500)
    role=sys.argv[1] if len(sys.argv)>1 else 'tavern'
    pos=pg.evaluate("""(role)=>{const g=__G3,G=g.G3;G.intro=1;const n=g.NODES.find(n=>n.id==='pyeongyang');
      const B=g.BUILD||[];return [n.x/g.TS,n.y/g.TS,B.length]}""",role)
    print(pos)
    # 건물 목록은 노출 안 되어 있음 → WOBJ 에서
    door=pg.evaluate("""(role)=>{const D=window.__DYC,G=__G3.G3;const idx={tavern:1,train:2,market:3};
      const nodeId=role==='office'?(D.WOBJ.find(o=>o.k==='main')||{}).node:'pyeongyang';const hs=D.WOBJ.filter(o=>(o.k==='house'||o.k==='main')&&o.node===nodeId);
      let b=role==='office'?hs.find(o=>o.k==='main'):hs.find(o=>o.k==='house'&&o.slot===idx[role]); if(role==='home')b=hs.find(o=>o.k==='house'&&o.slot>3); if(!b)return null;
      G.x=b.x/32;G.z=b.y/32+(b.k==='main'?3.3:2.2);G.yaw=0;return [b.x/32,b.y/32,b.slot,b.k]}""",role)
    print('door',door)
    pg.wait_for_timeout(3500); pg.screenshot(path='/tmp/in_0.png')
    print(pg.evaluate("()=>{const e=document.getElementById('prompt3');return [e.hidden,e.textContent]}"))
    pg.click('#prompt3'); pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/in_1.png'); print('ERR1',errs[:4])
    pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/in_1.png')
    pg.evaluate("()=>{const G=__G3.G3,n=G.insNpc;G.x=n[0];G.z=n[1]+1.8}"); pg.wait_for_timeout(1200); pg.screenshot(path='/tmp/in_2.png')
    vis=pg.evaluate("()=>{const e=document.getElementById('prompt3');return [e.hidden,e.textContent]}"); print(vis)
    if not vis[0]:
        pg.click('#prompt3'); pg.wait_for_timeout(1800); pg.screenshot(path='/tmp/in_3.png')
        pg.click('#dlg'); pg.wait_for_timeout(300); pg.click('#dlg'); pg.wait_for_timeout(1200); pg.screenshot(path='/tmp/in_4.png')
    print(errs[:5]); b.close()
