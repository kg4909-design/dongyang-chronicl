from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1200,'height':720},device_scale_factor=1.67); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("sessionStorage.dyc_rot='1'")
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(1000)
    for kind in ('camp','wolf','tiger'):
        r=pg.evaluate("""(kind)=>{const D=__DYC,p=D.human();let f;
          if(kind==='camp'){const c=D.CBT.CB.camps[0];f=c;p.x=c.x;p.y=c.y+120;}
          else{const d=D.FLD.FD.dens.find(d=>d.type===kind)||D.FLD.FD.dens[0];f=d;p.x=d.x;p.y=d.y+120;}
          return f?[Math.round(f.x),Math.round(f.y),f.type||kind]:null}""",kind)
        print(kind,r); pg.wait_for_timeout(1500); pg.screenshot(path=f'/tmp/na_foe_{kind}.png')
    print(errs[:5]); b.close()
