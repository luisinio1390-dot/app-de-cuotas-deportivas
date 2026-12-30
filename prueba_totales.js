const fs=require('fs'),M=require('./app/modelo.js');
const R=JSON.parse(fs.readFileSync('app/partidos.json')).filter(r=>r.hg!=null&&r.l<3);
const [key,L]=[process.argv[2],process.argv[3].split(',').map(Number)];let day,f,o=[];
for(const r of R){if(r.d<'2024-08-01')continue;if(r.d!==day){day=r.d;const div={};for(const x of R)if(x.s===r.s){div[x.h]=x.l;div[x.a]=x.l}f=M.fit(R,key,day,{div,iter:20})}
 if(r['h'+key]==null)continue;const[a,b]=M.rate(f,r.h,r.a);o.push([a+b,r['h'+key]+r['a'+key],L.map(l=>M.overTotal(a+b,f.disp,l))])}
console.log(key,'n',o.length,'disp',f.disp.toFixed(2),'media prevista',(o.reduce((s,x)=>s+x[0],0)/o.length).toFixed(2),'real',(o.reduce((s,x)=>s+x[1],0)/o.length).toFixed(2));
L.forEach((l,i)=>{const w=o.map(x=>+(x[1]>l)),b=w.reduce((s,x)=>s+x)/w.length;console.log(' +'+l,'previsto',(o.reduce((s,x)=>s+x[2][i],0)/o.length).toFixed(3),'real',b.toFixed(3),'brier',(o.reduce((s,x,j)=>s+(x[2][i]-w[j])**2,0)/o.length).toFixed(4),'base',(b*(1-b)).toFixed(4))})
