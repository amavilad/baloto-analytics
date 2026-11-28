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
function build(rows,used=[]){const a=analyze(rows), old=new Set(used), buckets=Array.from({length:9},()=>[]);let evaluated=0;
 for(let i=1;i<=39;i++)for(let j=i+1;j<=40;j++)for(let k=j+1;k<=41;k++)for(let l=k+1;l<=42;l++)for(let m=l+1;m<=43;m++){
 evaluated++;let n=[i,j,k,l,m],key=n.join('-');if(a.hist.has(key)||old.has(key))continue;let rec=n.filter(x=>a.seen.has(x)).length;if(rec>2)continue;let ev=n.filter(x=>x%2===0).length,low=n.filter(x=>x<=22).length,rc=Array(5).fill(0),ends=Array(10).fill(0);n.forEach(x=>{rc[a.range(x)]++;ends[x%10]++});let missing=rc.map((x,i)=>x===0?i:-1).filter(x=>x>=0);if(missing.length<1||missing.length>2||Math.max(...ends)>2)continue;let consecutive=n.slice(1).filter((x,i)=>x===n[i]+1).length;if(consecutive>1)continue;let level=0;if(missing.length===2)level=6;else if(missing[0]!==a.order[0])level=1;if(ends.filter(x=>x===2).length>1)level=Math.max(level,2);if(consecutive)level=Math.max(level,3);if(rec===2)level=Math.max(level,4);if(rec===2&&a.subsets(n,2).some(x=>a.blocked[0].has(x)))level=Math.max(level,5);if(ev<2||ev>3)level=Math.max(level,7);if(low<2||low>3)level=Math.max(level,8);
 let avg=f=>n.reduce((v,x)=>v+f(x),0)/5,div=0;for(let x=0;x<5;x++)for(let y=x+1;y<5;y++)div+=1/(1+a.pairs[n[x]][n[y]]);let score=.25*avg(x=>a.h[x])+.25*avg(x=>a.s[x])+.15*avg(x=>a.m[x])+.15*avg(x=>Math.max(0,a.s[x]-a.h[x]))+.10*div/10+.10*(1-(Math.abs(ev-2.5)+Math.abs(low-2.5))/5);buckets[level].push({n,score,missing,rec,level});
 }
 let level=buckets.findIndex(b=>b.length);if(level<0)return {evaluated,level,count:0,top:[],a};let pool=buckets[level].sort((x,y)=>y.score-x.score);return {evaluated,level,count:pool.length,top:pool.slice(0,Math.ceil(pool.length*.1)),a};}
function pick(result){let p=result.top[Math.floor(Math.random()*result.top.length)];if(!p)return null;let a=result.a,w=a.eligible.map(n=>a.sbCounts[n]+1),r=Math.random()*w.reduce((x,y)=>x+y,0),sb=a.eligible.find((n,i)=>(r-=w[i])<0)||a.eligible.at(-1);return {...p,sb};}
if(typeof module!=='undefined')module.exports={analyze,build,pick};
