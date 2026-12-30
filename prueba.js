// Prueba histórica: cada partido se predice solo con lo ocurrido antes.
const fs=require('fs'),M=require('./app/modelo.js');
const R=JSON.parse(fs.readFileSync('app/partidos.json')).filter(r=>r.hg!=null&&r.l<3);
const from='2024-08-01';
function run(opt){
  const out=[];let day,f,div={};
  for(const r of R){ if(r.d<from)continue;
    if(r.d!==day){day=r.d;div={};for(const x of R)if(x.s===r.s){div[x.h]=x.l;div[x.a]=x.l}f=M.fit(R,'g',day,{...opt,div});}
    const g=M.goals(f,r.h,r.a);out.push({r,p:[g.h,g.d,g.a],o:g.over[2.5],b:g.btts});}
  return out}
const res=r=>r.hg>r.ag?0:r.hg===r.ag?1:2;
const ll=(o,pf)=>o.reduce((s,x)=>s-Math.log(pf(x)[res(x.r)]),0)/o.length;
const brier=(o,pf)=>o.reduce((s,x)=>s+pf(x).reduce((t,p,i)=>t+(p-(res(x.r)===i))**2,0),0)/o.length;
if(process.argv[2]==='ajuste'){for(const half of[+process.argv[3]])for(const k of[+process.argv[4]]){const o=run({half,k,iter:20});console.log(half,k,ll(o,x=>x.p).toFixed(4),brier(o,x=>x.p).toFixed(4))}process.exit()}
const o=run({}),rep={};
for(const l of[0,1,2]){const a=o.filter(x=>!l||x.r.l===l);if(!a.length)continue;
  const base=[0,1,2].map(i=>a.filter(x=>res(x.r)===i).length/a.length);
  const q=a.filter(x=>x.r.q),mk=x=>{const v=x.r.q.map(z=>1/z),s=v[0]+v[1]+v[2];return v.map(z=>z/s)};
  const hit=(o,pf)=>o.filter(x=>{const p=pf(x);return p.indexOf(Math.max(...p))===res(x.r)}).length/o.length;
  const bins=[];for(let b=0;b<10;b++){let n=0,s=0,w=0;for(const x of a)x.p.forEach((p,i)=>{if(Math.min(9,Math.floor(p*10))===b){n++;s+=p;w+=res(x.r)===i}});if(n>=25)bins.push([s/n,w/n,n])}
  rep[l]={n:a.length,desde:a[0].r.d,hasta:a.at(-1).r.d,hit:hit(a,x=>x.p),hitCasa:base[0],brier:brier(a,x=>x.p),brierBase:brier(a,()=>base),
    mercado:q.length?{n:q.length,hit:hit(q,mk),brier:brier(q,mk),brierModelo:brier(q,x=>x.p),hitModelo:hit(q,x=>x.p)}:null,
    o25:a.filter(x=>(x.o>.5)===(x.r.hg+x.r.ag>2.5)).length/a.length,bins};}
fs.writeFileSync('app/fiabilidad.json',JSON.stringify(rep));console.log(JSON.stringify(rep,null,1));
// Córners y amarillas: ¿acierta la probabilidad de superar cada línea?
