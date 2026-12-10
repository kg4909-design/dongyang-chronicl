import asyncio, json
from playwright.async_api import async_playwright
URL = 'file:///home/claude/dongyang-chronicle/public/classic.html'
JS = """()=>{
 const D=window.__DYC, S=D.S; const res={};
 S.view=0; D.GSM.dispatch('SET_VIEW',{view:0});
 const p=S.players[0]; p.jobChosen=true;
 const A=D.NODEMAP.pyeongyang,B=D.NODEMAP.hanyang; p.x=A.x; p.y=A.y+60;
 let opened=null; D.UI.openNode=function(id){opened=id};
 D.GSM.dispatch('MOVE_TO',{slot:0,x:B.x,y:B.y+60,node:'hanyang'});
 let t=0; while(t<60&&opened===null){D.update(0.05);t+=0.05;}
 res.tapTravel={opened,sec:Math.round(t*10)/10,dist:Math.round(Math.hypot(A.x-B.x,A.y-B.y))};
 // 막힌 곳(나무) 눌러도 멈춤 없이 가까운 곳까지
 const tr=D.WOBJ.find(o=>o.k==='tree'&&Math.hypot(o.x-p.x,o.y-p.y)<900);
 D.GSM.dispatch('MOVE_TO',{slot:0,x:tr.x,y:tr.y-10});
 t=0; while(t<30&&p.dest){D.update(0.05);t+=0.05;}
 res.blockedTap={ended:!p.dest,sec:Math.round(t*10)/10};
 // 조이스틱으로 산에 돌진 → 못 뚫고 지나가야 함
 const m=D.WOBJ.find(o=>o.k==='mtn'&&o.x>0); p.x=m.x; p.y=m.y+80; p.joy={x:0,y:-1};
 for(let i=0;i<120;i++) D.update(0.05); res.mtnBlock={y:Math.round(p.y),mtnY:Math.round(m.y), blocked:p.y>m.y-60};
 p.joy=null;
 // AI 파티 3분 시뮬레이션: 멈춰 선 AI 수
 S.aiOn=true; S.players.forEach(q=>q.jobChosen=true);
 const pos0=S.players.map(q=>[q.x,q.y]); let stuckMax=0, moved=[0,0,0,0];
 for(let i=0;i<3600;i++){ D.update(0.05); }
 res.ai=S.players.map(q=>({x:Math.round(q.x),y:Math.round(q.y),prog:q.prog,dest:!!q.dest}));
 return res; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1280,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        r = await pg.evaluate(JS); print(json.dumps(r, ensure_ascii=False, indent=1)); print('errors',errs)
        # FPS
        fps = await pg.evaluate("()=>new Promise(r=>{let n=0;const t0=performance.now();function f(){n++;if(performance.now()-t0<2000)requestAnimationFrame(f);else r(n/2)}requestAnimationFrame(f)})")
        print('fps',fps)
        await b.close()
asyncio.run(main())
