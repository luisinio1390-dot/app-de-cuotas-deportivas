// Prueba histórica de Primera y Segunda Federación, desde octubre de 2026
const fs=require('fs'),M=require('./app/modelo.js');const R=JSON.parse(fs.readFileSync('app/partidos.json')).filter(r=>r.hg!=null&&r.l>1);
const tier=l=>l>9?Math.floor(l/10):l,div={};for(const r of R)if(r.s==='2026-27'){div[r.h]=tier(r.l);div[r.a]=tier(r.l)}
const res=r=>r.hg>r.ag?0:r.hg===r.ag?1:2,Q=R.filter(r=>r.l>9&&r.s==='2026-27'&&r.d>='2026-10-01').sort((a,b)=>a.d<b.d?-1:1);
function run(o){let day,f;return Q.map(r=>{if(r.d!==day){day=r.d;f={3:M.fit(R,'g',day,{div,k:20,half:150,...o}),4:M.fit(R,'g',day,{div,k:10,half:200,...o})}}const g=M.goals(f[tier(r.l)],r.h,r.a);return{r,p:[g.h,g.d,g.a],o:g.over[2.5]}})}
const br=(o,pf)=>o.reduce((s,x)=>s+pf(x).reduce((t,p,i)=>t+(p-(res(x.r)===i))**2,0),0)/o.length;
if(process.argv[2]){for(const k of process.argv[2].split(',').map(Number)){const o=run({k,half:+process.argv[3],iter:20}),f=t=>{const a=o.filter(x=>tier(x.r.l)===t),b=[.448,.27,.282];return br(a,x=>x.p).toFixed(4)+' (fijo '+br(a,()=>b).toFixed(4)+') acierto '+(a.filter(x=>x.p.indexOf(Math.max(...x.p))===res(x.r)).length/a.length).toFixed(3)};console.log('k',k,'half',process.argv[3],'| 1ªF',f(3),'| 2ªF',f(4))}process.exit()}
const o=run({}),rep={};for(const t of[3,4]){const a=o.filter(x=>tier(x.r.l)===t),base=[0,1,2].map(i=>a.filter(x=>res(x.r)===i).length/a.length),bins=[];
 for(let b=0;b<10;b++){let n=0,s=0,w=0;for(const x of a)x.p.forEach((p,i)=>{if(Math.min(9,Math.floor(p*10))===b){n++;s+=p;w+=res(x.r)===i}});if(n>=25)bins.push([s/n,w/n,n])}
 rep[t]={n:a.length,desde:a[0].r.d,hasta:a.at(-1).r.d,hit:a.filter(x=>x.p.indexOf(Math.max(...x.p))===res(x.r)).length/a.length,hitCasa:base[0],brier:br(a,x=>x.p),brierBase:br(a,()=>base),o25:a.filter(x=>(x.o>.5)===(x.r.hg+x.r.ag>2.5)).length/a.length,mediaO25:a.reduce((s,x)=>s+x.o,0)/a.length,realO25:a.filter(x=>x.r.hg+x.r.ag>2.5).length/a.length,mercado:null,bins}}
const F=JSON.parse(fs.readFileSync('app/fiabilidad.json'));Object.assign(F,rep);fs.writeFileSync('app/fiabilidad.json',JSON.stringify(F));console.log(JSON.stringify(rep));
