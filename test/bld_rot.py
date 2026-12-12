from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1100,'height':680}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("sessionStorage.dyc_rot='1'")
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html?fx=0'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    # 넓은 풀밭 찾기(9x7)
    pos=pg.evaluate("""()=>{const D=__DYC,B=__BLD;for(let ty=20;ty<D.GH-20;ty+=3)for(let tx=20;tx<D.GW-20;tx+=3){let ok=true;for(let dy=0;dy<7&&ok;dy++)for(let dx=0;dx<9;dx++){const i=(ty+dy)*D.GW+tx+dx;if(D.terr[i]!==D.T.GRASS||D.blk[i]){ok=false;break}}
      if(ok&&!D.nearNode({x:(tx+4)*32,y:(ty+3)*32},300))return [tx,ty]}}""")
    print('spot',pos); tx,ty=pos
    pg.evaluate("""([tx,ty])=>{const D=__DYC,B=__BLD,p=D.human();p.x=(tx+4)*32+16;p.y=(ty+3)*32+8;const b=B.bld(p);b.parts=[];
      const add=(k,x,y,r)=>{const q={k,tx:tx+x,ty:ty+y,hp:10,mx:10,r:r||0};b.parts.push(q)};
      add('banner',4,3);
      for(let x=0;x<=8;x++){ if(x===4)add('gate',x,0,0); else add('fence',x,0)}
      for(let y=1;y<=5;y++){add('fence',0,y);add('wall',8,y)}
      add('gate',0,6,1);add('fence',1,6);add('wall',7,6);add('tower',8,6);
      add('house',2,2,0);add('house',6,2,2);add('house',2,4,3);add('house',6,4,1);
      add('fence',4,5,0);}""",[tx,ty]); pg.wait_for_timeout(1200)
    pg.evaluate("()=>{__BLD.mode(true)}"); pg.wait_for_timeout(300)
    pg.evaluate("()=>{const t=document.querySelector('#toast');if(t)t.style.display='none'}"); pg.wait_for_timeout(400); pg.screenshot(path='/tmp/bld_rot.png',clip={'x':250,'y':60,'width':600,'height':420})
    print('errs',errs); b.close()
