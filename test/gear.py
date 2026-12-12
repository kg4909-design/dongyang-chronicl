import base64
from playwright.sync_api import sync_playwright
with sync_playwright() as P:
    b=P.chromium.launch(); pg=b.new_page(viewport={'width':1100,'height':680}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("sessionStorage.dyc_rot='1'")
    pg.goto('file:///home/claude/dongyang-chronicle/public/classic.html?fx=0'); pg.wait_for_timeout(2500)
    pg.click('[data-view="0"]'); pg.wait_for_timeout(300); pg.click('#mc [data-j="mu"]'); pg.wait_for_timeout(800)
    G=lambda s:pg.evaluate(s)
    print('초기 입은것',G("()=>{const g=__GEAR.gearEq(__DYC.human());return [g.head&&g.head.id,g.body&&g.body.id,g.orn&&g.orn.id]}"))
    # 침입 방어 보상 시뮬: 8번 → 전부 얻고 9번째는 null
    print('보상',G("()=>{const p=__DYC.human();const a=[];for(let i=0;i<9;i++){const g=__GEAR.gearGrant(p);a.push(g?g.id:null)}return a}"))
    print('Lv1 최고',G("()=>{const g=__GEAR.gearEq(__DYC.human());return [g.head.id,g.body.id]}"))
    G("()=>{const p=__DYC.human();p.lv=15;p.titles=[1,2,3,4,5,6].map(i=>({era:1,name:'t'+i}))}")
    print('Lv15 칭호6',G("()=>{const g=__GEAR.gearEq(__DYC.human());return [g.head.id,g.body.id,g.orn.id]}"))
    # 4직업×4방향 장비 스프라이트 시트
    for lvl in (1,5,9,15):
        G("(l)=>{const p=__DYC.human();p.lv=l;p.titles=l>=15?[1,2,3,4,5,6].map(i=>({era:1,name:'t'+i})):[]}".replace("(l)=>","()=>").replace("p.lv=l","p.lv="+str(lvl)).replace("l>=15","%d>=15"%lvl))
        r=G("""()=>{const p=__DYC.human(),o=document.createElement('canvas');o.width=16*8*4+30;o.height=24*8*4+30;const g=o.getContext('2d');g.fillStyle='#8a9a50';g.fillRect(0,0,o.width,o.height);g.imageSmoothingEnabled=false;
        ['mu','ji','jeong','mae'].forEach((j,ji)=>{const q=Object.assign({},p,{job:j});for(let d=0;d<4;d++)g.drawImage(__GEAR.pSpr(q,d,0),d*(16*8+8),ji*(24*8+8),16*8,24*8)});return o.toDataURL()}""")
        open('/tmp/gear_lv%d.png'%lvl,'wb').write(base64.b64decode(r.split(',')[1]))
    # UI: 성장 창 장비 탭
    G("()=>{const p=__DYC.human();p.lv=15}")
    pg.click('#hudL'); pg.wait_for_timeout(400); pg.click('[data-act="gtab"][data-t="gear"]'); pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/gear_ui.png')
    pg.click('[data-act="gwear"][data-g="h2"]'); pg.wait_for_timeout(300)
    print('수동 투구',G("()=>{const p=__DYC.human();return [p.gear.auto,__GEAR.gearEq(p).head.id]}"))
    pg.click('[data-act="gauto"]'); pg.wait_for_timeout(200)
    print('자동 복귀',G("()=>{const p=__DYC.human();return [p.gear.auto,__GEAR.gearEq(p).head.id]}"))
    # 저장 복원
    print('저장',G("()=>{__DYC.GSM.saveNow();return localStorage.length}"))
    print('errs',errs[:5]); b.close()
