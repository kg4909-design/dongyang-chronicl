import sys
sys_q = sys.argv[1] if len(sys.argv)>1 else 'high'
lodv = float(sys.argv[2]) if len(sys.argv)>2 else 0
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1280,'height':720}); e=[]
    pg.on('pageerror',lambda x:e.append(str(x))); pg.on('console',lambda m: e.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(8000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(2500)
    pg.evaluate("(q)=>{__G3.applyQ(q)}", sys_q)
    # 참나무(v!=1)가 많은 곳 찾기
    pos=pg.evaluate("""()=>{const g=__G3;let best=null,bn=0;for(let i=0;i<g.TREES.length;i+=7){const o=g.TREES[i];if(o.v===1)continue;let n=0;for(let j=Math.max(0,i-60);j<Math.min(g.TREES.length,i+60);j++){const q=g.TREES[j];if(q.v!==1&&Math.hypot(q.x-o.x,q.y-o.y)<32*10)n++}if(n>bn){bn=n;best=o}}return [best.x/32,best.y/32,bn]}""")
    print(pos)
    pg.evaluate("(p)=>{const g=__G3,G=g.G3;G.x=p[0]+3;G.z=p[1]+3;G.y=g.hgt(G.x,G.z);G.yaw=0.8;G.intro=1}",pos); pg.wait_for_timeout(3500)
    if lodv: pg.evaluate('(v)=>{__G3.G3.lod=v}', lodv); pg.wait_for_timeout(2500)
    pg.screenshot(path='/tmp/t1.png')
    print(pg.evaluate("()=>{const i=__G3.renderer.info.render;return [i.triangles,i.calls]}"), e[:5]); b.close()
