from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch()
    for w,h in [(1280,720),(1024,768),(844,390),(740,360)]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
        pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
        pg.evaluate("()=>{const D=window.__DYC,p=D.human(),B=window.__BLD;for(let k=0;k<4000;k++){const tx=40+Math.floor(Math.random()*(B.GW-80)),ty=40+Math.floor(Math.random()*(B.GH-80));if(B.terr[ty*B.GW+tx]===2&&!D.NODES.some(n=>Math.hypot(n.x-tx*32,n.y-ty*32)<500)){p.x=tx*32+16;p.y=ty*32+16;break}}window.__BLD.mode(true)}"); pg.wait_for_timeout(900)
        r=pg.evaluate("""()=>{const q=s=>{const e=document.querySelector(s);if(!e||e.hidden)return null;const r=e.getBoundingClientRect();if(!r.width)return null;return [r.left,r.top,r.right,r.bottom]};
          const ids=['#bldbar','#joy','#cbtns','#bwj-badge','.bwj-badge','#bwj-fab','#bwj-btn','#otherGames','#bottom'];const o={};ids.forEach(i=>{const v=q(i);if(v)o[i]=v});
          const ks=Object.keys(o),bad=[];for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){const a=o[ks[i]],c=o[ks[j]];if(a[0]<c[2]&&c[0]<a[2]&&a[1]<c[3]&&c[1]<a[3])bad.push(ks[i]+'x'+ks[j])}return [Object.keys(o),bad]}""")
        print(w,h,r); pg.screenshot(path=f'/tmp/ui_{w}.png'); pg.close()
    b.close()
