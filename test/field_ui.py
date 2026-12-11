from playwright.sync_api import sync_playwright
sizes={'small':(667,375),'land':(844,390),'big':(932,430),'tab':(1180,820),'tabs':(1024,768)}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for k,(w,h) in sizes.items():
        ctx=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True); pg=ctx.new_page()
        pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(6500)
        pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(1500)
        pg.evaluate("()=>{const G=__G3.G3;G.x+=60;G.z+=60;const n=window.__DYC;}"); pg.wait_for_timeout(2500)
        r=pg.evaluate("""()=>{const ids=['hearts','tools','mmw3','clk3','joy','cbtns','bwj-badge','prompt3'];const rs=[];ids.forEach(i=>{const e=document.getElementById(i)||document.querySelector('.'+i);if(!e||e.hidden)return;const b=e.getBoundingClientRect();const cs=getComputedStyle(e);if(b.width<2||cs.display==='none')return;rs.push([i,b.left|0,b.top|0,b.right|0,b.bottom|0])});
        document.querySelectorAll('#bwj-root button,.bwj-fb,[class*=bwj] button').forEach((e,i)=>{const b=e.getBoundingClientRect();if(b.width>2&&getComputedStyle(e).position==='fixed')rs.push(['bwjb'+i,b.left|0,b.top|0,b.right|0,b.bottom|0])});
        const o=[];for(let a=0;a<rs.length;a++)for(let c=a+1;c<rs.length;c++){const A=rs[a],B=rs[c];if(A[1]<B[3]&&B[1]<A[3]&&A[2]<B[4]&&B[2]<A[4])o.push(A[0]+'x'+B[0])}return [rs.length,o,document.getElementById('cbtns').hidden]}""")
        print(k,r); pg.screenshot(path=f'/tmp/fu_{k}.png'); ctx.close()
    b.close()
