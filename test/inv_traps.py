
from playwright.sync_api import sync_playwright
exec(open('/home/claude/dongyang-chronicle/test/inv_waves.py').read().split("    E(\"()=>__BLD.force()\")")[0].replace("with sync_playwright() as P:","with sync_playwright() as P:",1)+"""
    E("()=>__BLD.force()"); pg.wait_for_timeout(1500); E("()=>{__BLD.BLD.ev.t=0.1}"); pg.wait_for_timeout(1500)
    r=E(\"\"\"()=>{const B=__BLD.BLD,b=__BLD.bld(__DYC.human()),C=__DYC.CBT.CB;const sp=b.parts.find(q=>q.k=='spike'),po=b.parts.find(q=>q.k=='pot');
      const f=C.foes.filter(f=>f.siege&&!f.dead);const a=f[0],c=f[1]||f[0];const hp0=[a.hp,c.hp];
      a.x=(sp.tx+.5)*32;a.y=(sp.ty+.5)*32;c.x=(po.tx+.5)*32;c.y=(po.ty+.5)*32;return {hp0,sp:sp.hp,n:b.parts.length}}\"\"\"); print('배치',r)
    pg.wait_for_timeout(1500)
    print('결과',E(\"\"\"()=>{const b=__BLD.bld(__DYC.human());return {parts:b.parts.map(q=>q.k+':'+q.hp).join(','),slow:__DYC.CBT.CB.foes.filter(f=>f.siege).map(f=>[f.hp,f.slowT>0,f.burn>0])}}\"\"\"))
    pg.screenshot(path='/tmp/trap.png'); print('errs',errs[:5]); b.close()
""")
