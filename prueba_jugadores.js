const fs=require('fs'),M=require('./app/modelo.js'),J=require('./app/jugadores.js');const rd=f=>JSON.parse(fs.readFileSync('app/'+f+'.json'));
const R=rd('partidos').filter(r=>r.hg!=null&&r.l<3),G=rd('goles'),by={};for(const r of R)if(r.s==='2026-27')by[r.h+'|'+r.a]=r;const dt=m=>by[m.h+'|'+m.a].d;
const div={};for(const r of Object.values(by)){div[r.h]=r.l;div[r.a]=r.l}
const O=[];let day,f;for(const m of [...G].sort((a,b)=>dt(a)<dt(b)?-1:1)){const d=dt(m);if(d<'2026-10-01')continue;if(d!==day){day=d;f=M.fit(R,'g',d,{div})}
 const L=M.rate(f,m.h,m.a);[m.h,m.a].forEach((t,i)=>{const s=J.scorers(G,dt,t,d);for(const p of s.list)O.push([L[i],p.g,s.total,+m.g[i].some(x=>x[0]===p.n&&!x[1].includes('(pp)'))])})}
for(const c of[0,1.5,3,6,10]){let b=0,l=0,s=0;for(const[x,g,t,w]of O){const p=J.prob(x,g,t,c);b+=(p-w)**2;l-=w?Math.log(p):Math.log(1-p);s+=p}console.log('c',c,'brier',(b/O.length).toFixed(5),'logloss',(l/O.length).toFixed(5),'previsto',s.toFixed(0),'real',O.reduce((a,x)=>a+x[3],0),'n',O.length)}
const bins=[];for(const[a,z]of[[0,.05],[.05,.1],[.1,.15],[.15,.2],[.2,.3],[.3,.4],[.4,1]]){let n=0,s=0,w=0;for(const[x,g,t,y]of O){const p=J.prob(x,g,t);if(p>=a&&p<z){n++;s+=p;w+=y}}if(n)bins.push([s/n,w/n,n])}
console.log(bins.map(b=>b.map(x=>+x.toFixed(3))));fs.writeFileSync('app/fiabilidad_jugadores.json',JSON.stringify({n:O.length,bins}));
