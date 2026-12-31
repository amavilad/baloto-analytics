function analyze(rows){
 const sorted=[...rows].sort((a,b)=>b.date.localeCompare(a.date)||a.game.localeCompare(b.game)), groups=['B','R'].map(g=>sorted.filter(r=>r.game===g));
 if(groups.some(g=>g.length<10))throw Error('Se necesitan 10 resultados por modalidad');
 const recent=groups.flatMap(g=>g.slice(0,5)), seen=new Set(recent.flatMap(r=>r.n)), key=n=>n.join('-'), hist=new Set(rows.map(r=>key(r.n))), range=n=>n<10?0:n<20?1:n<30?2:n<40?3:4;
 const subsets=(n,k)=>{let out=[];function f(a,i){if(a.length===k){out.push(key(a));return}for(let j=i;j<n.length;j++)f([...a,n[j]],j+1)}f([],0);return out};
 const blocked=[2,3,4].map(k=>new Set(recent.flatMap(r=>subsets(r.n,k))));
 const freq=rs=>{let a=Array(44).fill(0);rs.forEach(r=>r.n.forEach(n=>a[n]++));return a.map(x=>x/rs.length)};
 const h=freq(sorted),s=freq(sorted.slice(0,40)),m=freq(sorted.slice(0,100)), pairs=Array.from({length:44},()=>Array(44).fill(0));rows.forEach(r=>{for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)pairs[r.n[i]][r.n[j]]++});
 const counts=(g,k)=>{let a=Array(5).fill(0);g.slice(0,k).forEach(r=>r.n.forEach(n=>a[range(n)]++));return a};
 const last=groups.map(g=>counts(g,1)), required=last[0].map((x,i)=>x===0||last[1][i]===0), concentrated=last[0].map((x,i)=>x>=2||last[1][i]>=2), totals=Array.from({length:5},(_,k)=>groups.map(g=>counts(g,k+1)).reduce((a,b)=>a.map((x,i)=>x+b[i])));
 const order=[0,1,2,3,4].sort((a,b)=>{let clean=i=>concentrated[i]&&!required[i]?2:!required[i]?1:0;return clean(b)-clean(a)||totals.reduce((v,t)=>v||t[b]-t[a],0)||a-b});
 // When concentration and inclusion conflict, compare combined counts among concentrated ranges.
 if(concentrated.some((x,i)=>x&&required[i])||concentrated.filter(Boolean).length>1)order.sort((a,b)=>Number(concentrated[b])-Number(concentrated[a])||totals.reduce((v,t)=>v||t[b]-t[a],0)||a-b);
 let sbWindow=10,eligible=[];while(sbWindow>=0){let used=new Set(groups.flatMap(g=>g.slice(0,sbWindow).map(r=>r.sb)));eligible=Array.from({length:16},(_,i)=>i+1).filter(n=>!used.has(n));if(eligible.length)break;sbWindow--}let sbCounts=Array(17).fill(0);rows.forEach(r=>sbCounts[r.sb]++);
 return {seen,hist,range,subsets,blocked,h,s,m,pairs,order,sbWindow,eligible,sbCounts,totals};
}
// Las reglas originales conservan sus exclusiones y niveles de flexibilización.
function ruleCheck(a,n,sb,used=new Set()){
 const key=n.join('-'), rec=n.filter(x=>a.seen.has(x)).length,ev=n.filter(x=>x%2===0).length,low=n.filter(x=>x<=22).length,rc=[0,0,0,0,0],ends=Array(10).fill(0);n.forEach(x=>{rc[a.range(x)]++;ends[x%10]++});
 const missing=rc.map((x,i)=>x===0?i:-1).filter(x=>x>=0), consecutive=n.slice(1).filter((x,i)=>x===n[i]+1).length,hard=[],notes=[];
 if(a.hist.has(key))hard.push('Combinación ya sorteada');if(used.has(key))hard.push('Combinación ya registrada');if(rec>2)hard.push('Más de dos números recientes');if(missing.length<1||missing.length>2)hard.push('Debe omitir una o dos franjas');if(Math.max(...ends)>2)hard.push('Más de dos terminaciones iguales');if(consecutive>1)hard.push('Más de una pareja consecutiva');
 let level=0;function mark(l,t){level=Math.max(level,l);notes.push(t)}
 if(missing.length===2)mark(6,'Dos franjas omitidas');else if(missing[0]!==a.order[0])mark(1,'Franja omitida alternativa');if(ends.filter(x=>x===2).length>1)mark(2,'Dos parejas de terminaciones');if(consecutive)mark(3,'Una pareja consecutiva');if(rec===2)mark(4,'Dos números recientes');if(rec===2&&a.subsets(n,2).some(x=>a.blocked[0].has(x)))mark(5,'Pareja reciente');if(ev<2||ev>3)mark(7,'Paridad fuera de 2–3');if(low<2||low>3)mark(8,'Altos/bajos fuera de 2–3');
 const sbOK=sb==null||a.eligible.includes(sb);if(!sbOK)notes.push('SB fuera de ventana original');
 return {level,missing,rec,hard,notes,sbOK,score:Math.max(0,100-7*level-18*hard.length-(sbOK?0:15))};
}
function model(rows,game='B',weight=65){return {a:analyze(rows),p:profile(rows,game),game,weight:Math.max(0,Math.min(100,weight))};}
function grade(m,n,sb,used=new Set()){const rules=ruleCheck(m.a,n,sb,used),history=describe(m.p,n,sb);return {rules,history,total:(m.weight*rules.score+(100-m.weight)*history.total)/100};}
function build(rows,used=[],game='B',weight=65){const m=model(rows,game,weight),a=m.a,old=new Set(used);let evaluated=0,level=9,pool=[];
 // Primero se conserva el mejor nivel original. Solo se puntúan candidatos de ese nivel.
 for(let i=1;i<=39;i++)for(let j=i+1;j<=40;j++)for(let k=j+1;k<=41;k++)for(let l=k+1;l<=42;l++)for(let v=l+1;v<=43;v++){
 evaluated++;const n=[i,j,k,l,v],key=n.join('-');if(a.hist.has(key)||old.has(key))continue;const r=ruleCheck(a,n,null);if(r.hard.length||r.level>level)continue;if(r.level<level){level=r.level;pool=[]}pool.push({n,...r});}
 if(!pool.length)return {evaluated,level:-1,count:0,top:[],a,m};
 const sb=a.eligible.reduce((best,x)=>sbScore(m.p,x)>sbScore(m.p,best)?x:best,a.eligible[0]);
 for(const p of pool){p.sb=sb;p.score=grade(m,p.n,sb).total;}
 pool.sort((x,y)=>y.score-x.score);const top=pool.slice(0,Math.ceil(pool.length*.1)),cutoff=top.at(-1).score;return {evaluated,level,count:pool.length,top,a,m,cutoff};}
function pick(result){if(!result.top.length)return null;const p=result.top[Math.floor(Math.random()*result.top.length)], options=result.a.eligible.map(sb=>({sb,score:p.score+(100-result.m.weight)/100*.10*(sbScore(result.m.p,sb)-sbScore(result.m.p,p.sb))})).filter(x=>x.score>=result.cutoff-1e-9);const chosen=options[Math.floor(Math.random()*options.length)]||{sb:p.sb,score:p.score};return {...p,...chosen};}
if(typeof module!=='undefined'){Object.assign(global,require('./stats.js'));module.exports={analyze,ruleCheck,model,grade,build,pick};}
