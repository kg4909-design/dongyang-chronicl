// 데이터 정합성 검사: node test/data_check.js
const fs=require('fs');const vm=require('vm');
const code=fs.readFileSync('src/data.js','utf8')+';({ERAS,NODES,NODEMAP,QUIZ,QUESTS,GOODS,PROD,SKEYS})';
const D=vm.runInNewContext(code);let bad=0;const err=m=>{console.log('❌',m);bad++};
for(let e=1;e<=4;e++){
  const Q=D.QUIZ[e];D.SKEYS.forEach(k=>{const n=Q.filter(q=>q.s===k).length;if(n<2)err(`${e}시대 ${k} 문제 ${n}개(<2)`)});
  Q.forEach((q,i)=>{if(!q.c[q.a])err(`${e}시대 #${i} 정답 인덱스 오류`);if(new Set(q.c).size!==q.c.length)err(`${e}시대 #${i} 보기 중복`);if(!q.e)err(`${e}시대 #${i} 해설 없음`)});
  const p=D.PROD[e];['kr','cn','jp'].forEach(r=>{if(!p[r]||!p[r].length)err(`${e}시대 ${r} 특산물 없음`);p[r].forEach(g=>{if(!D.GOODS[g])err('없는 상품 '+g)})});
  const qs=D.QUESTS.filter(q=>q.era===e);if(qs.filter(q=>q.coop).length<1)err(`${e}시대 협동 의뢰 없음`);
  if(!D.NODEMAP[D.ERAS[e-1].crisis.node])err(`${e}시대 사건 장소 없음`);
}
const ids=new Set();D.QUESTS.forEach(q=>{if(ids.has(q.id))err('의뢰 id 중복 '+q.id);ids.add(q.id);
  if(!D.NODEMAP[q.at])err(q.id+' 받는 장소 없음');if(!D.NODEMAP[q.to])err(q.id+' 목적지 없음');
  if(D.NODEMAP[q.at].t!=='town')err(q.id+' 받는 곳이 마을이 아님');
  if(!q.coop&&!q.q)err(q.id+' 퀴즈 없음');if(q.q&&!q.q.c[q.q.a])err(q.id+' 퀴즈 정답 오류');if(q.coop&&!q.win)err(q.id+' 완료 문구 없음');});
// 노드 간 최소 거리(탭 구분)
const N=D.NODES;let min=1e9,pair='';for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const d=Math.hypot(N[i].x-N[j].x,N[i].y-N[j].y);if(d<min){min=d;pair=N[i].id+'-'+N[j].id}}
console.log('노드 최소 간격',Math.round(min),pair);if(min<120)err('노드가 너무 가까움');
console.log('퀴즈 수:',[1,2,3,4].map(e=>D.QUIZ[e].length).join('/'),' 의뢰 수:',D.QUESTS.length);
console.log(bad?`문제 ${bad}건`:'데이터 검사 통과');process.exit(bad?1:0);
