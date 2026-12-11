from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1000,'height':700}); e=[]
    pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('file:///home/claude/dongyang-chronicle/public/index.html?nocc=1'); pg.wait_for_timeout(8000)
    pg.click('button[data-act=job][data-j=mu]'); pg.wait_for_timeout(3500)
    pos=lambda: pg.evaluate("()=>[__G3.G3.x,__G3.G3.z]")
    def dist(a,b): return ((a[0]-b[0])**2+(a[1]-b[1])**2)**0.5
    a=pos()
    # 한글 입력 상태: key는 'ㅈ', code는 KeyW
    pg.evaluate("()=>dispatchEvent(new KeyboardEvent('keydown',{key:'ㅈ',code:'KeyW'}))"); pg.wait_for_timeout(1200)
    pg.evaluate("()=>dispatchEvent(new KeyboardEvent('keyup',{key:'ㅈ',code:'KeyW'}))"); pg.wait_for_timeout(500)
    b1=pos(); print('한글 W 이동 거리', round(dist(a,b1),2))
    # 키를 누른 채 창이 포커스를 잃으면(우클릭 메뉴 등) 멈춰야 함
    pg.evaluate("()=>dispatchEvent(new KeyboardEvent('keydown',{key:'w',code:'KeyW'}))"); pg.wait_for_timeout(500)
    pg.evaluate("()=>dispatchEvent(new Event('blur'))"); pg.wait_for_timeout(800); c=pos(); pg.wait_for_timeout(1000); d=pos()
    print('blur 뒤 계속 달린 거리(0이어야 함)', round(dist(c,d),3))
    # 입력칸에 글자 칠 때는 이동하지 않아야 함
    pg.evaluate("()=>{const i=document.createElement('input');i.id='tt';document.body.appendChild(i);i.focus()}"); e0=pos()
    pg.keyboard.type('wasd',delay=80); pg.wait_for_timeout(800); print('입력칸 타이핑 이동(0이어야 함)', round(dist(e0,pos()),3))
    print(e); b.close()
