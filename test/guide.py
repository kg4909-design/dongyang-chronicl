from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':900,'height':560}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(9000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(4000)
    print(pg.evaluate("""()=>{const W=__G3,N=W.NODES.filter(n=>n.t==='town');
      // 도시 연결: 길 타일 BFS 로 이어진 마을 수
      return JSON.stringify({towns:N.length,names:N.map(n=>n.id).join(',')})}"""))
    # 마을 사이 연결 확인: 각 마을의 길 타일에서 BFS 로 다른 마을 도달 여부
    print(pg.evaluate("""()=>{const W=__G3,N=W.NODES.filter(n=>n.t==='town'),GW=W.GW,GH=W.GH,terr=W.terr;if(!terr)return 'no terr';
      const R=(t)=>t===4||t===8;const seen=new Uint8Array(GW*GH);const st=[];const c0={x:Math.floor(N[0].x/32),y:Math.floor(N[0].y/32)};
      // 시작: 마을 중심 주변 길 타일
      for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const id=(c0.y+dy)*GW+c0.x+dx;if(R(terr[id])&&!seen[id]){seen[id]=1;st.push(id)}}
      while(st.length){const u=st.pop(),x=u%GW,y=(u/GW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const id=ny*GW+nx;if(!seen[id]&&R(terr[id])){seen[id]=1;st.push(id)}}}
      return JSON.stringify(N.map(n=>{const c={x:Math.floor(n.x/32),y:Math.floor(n.y/32)};let ok=0;for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++)if(seen[(c.y+dy)*GW+c.x+dx])ok=1;return [n.id,ok]}))}"""))
    pg.evaluate("()=>{const G=__G3.G3,W=__G3;const n=W.NODES.find(n=>n.t==='town');G.x=n.x/32+22;G.z=n.y/32-14;G.y=W.hgt(G.x,G.z);G.intro=1;G.inv=9999;window.__guide()}")
    for i in range(8):
        pg.wait_for_timeout(2500); print(pg.evaluate("()=>{const G=__G3.G3;return [+G.x.toFixed(1),+G.z.toFixed(1),!!G.auto,G.auto&&G.auto.i,G.auto&&G.auto.pts.length]}"))
    print(errs[:3]); b.close()
