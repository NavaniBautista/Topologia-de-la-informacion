// Vuelve a calcular por otro camino los números que muestran las figuras.
import assert from 'node:assert/strict';
import {catalogue as figs} from '../componentes/catalogo.js';
import {h2,hot} from '../componentes/dibujo.js';
let evaluations=0;
const near=(x,y,err=1e-9)=>{assert(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=err,String(x)+' ≠ '+String(y));evaluations++};
function H(p){
 near(p.reduce((sum,w)=>sum+w,0),1);
 return p.reduce((sum,w)=>w===0?sum:sum-w*Math.log(w)/Math.LN2,0);
}
const text=(x,n=3)=>(Math.abs(x)<.5*10**-n?0:x).toFixed(n).replace('.',',').replace('-','−');
function shows(s,x,label,n=3){
 assert(s.includes(text(x,n)),label+' '+text(x,n)+' | '+s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,260));evaluations++;
}
const draw=(name,patch={})=>{const f=figs[name],S={...f.base,...f.open,...patch};return {art:f.draw(S),msg:f.read(S)}};
for(let n=0;n<=100;n++){
 const p=n/100,q=1-p,h=H([p,q]);
 near(h2(p),h);near(h2(q),h);
 near(H([p,p,p,p,q,q,q,q].map(t=>t/4)),h+2);
 shows(draw('binary',{p}).msg,h,'Bernoulli');
 // Canal: la información se obtiene de la ley conjunta y no de la fórmula cerrada.
 const joint=[q/2,p/2,p/2,q/2],canal=draw('channel',{e:p});
 shows(canal.msg,2-H(joint),'canal');shows(canal.art[1],2-H(joint),'barra del canal');
 // Cadena de dos estados: ley estacionaria y tasa a partir de la entropía conjunta de dos pasos.
 const u=p/(p+.25),rate=H([(1-u)*q,(1-u)*p,u*.25,u*.75])-H([1-u,u]);
 near((1-u)*p+u*.75,u);
 shows(draw('markov',{a:p}).msg,rate,'Markov');
 const pair=draw('bell',{p});
 shows(pair.msg,2*h,'Bell');shows(pair.art[1],-h,'entropía condicional');
 for(let j=0;j<=100;j+=10){
  const t=j/100;
  near(H([p*t,p*(1-t),q]),h+p*h2(t));
  shows(draw('conditional',{p,t}).art[1],H([p*t,p*(1-t),q]),'regla de la cadena');
  const internal=H([p*t,p*(1-t),q,0]),block=draw('blocktrace',{p,t});
  shows(block.msg,internal-h,'traza local');shows(block.art[1],internal,'entropía del estado');
  shows(block.art[1],(p*t)**2+(p*(1-t))**2+q*q,'pureza');
  for(const b of [0,.35,.5,.75,1]){
   const total=H([p*t,p*(1-t),q*b,q*(1-b)]);
   near(total-p*h2(t)-q*h2(b),h);
   const panel=draw('primitive',{p,a:t,b});
   shows(panel.msg,total,'espectro');shows(panel.msg,h,'coborde de −S');
  }
 }
 for(let a=0;a<=180;a++){
  const measured=(1+p*Math.cos(a*Math.PI/180))/2,gap=H([measured,1-measured])-H([(1+p)/2,(1-p)/2]);
  assert(gap>=-1e-10&&gap<1.0000001);
  if(a%15===0)shows(draw('qubit',{r:p,th:a}).msg,gap,'Born');
 }
}
// Agrupar tres masas cualesquiera da el mismo total en los tres órdenes.
for(let i=0;i<=60;i+=3)for(let j=0;j<=60;j+=5){
 const w=i/60,q=j/60,law=[w,(1-w)*q,(1-w)*(1-q)];
 for(let s=0;s<3;s++)shows(draw('grouping',{w,q,iso:hot(s,3)}).msg,H(law),'agrupamiento');
}
// Topos y combinatoria.
for(let k=0;k<=40;k++){
 const t=Math.round((-1+k*.05)*100)/100,{art}=draw('kernel',{t});
 assert(art[1].includes(t===0?'Rango 1':'Rango 2'));evaluations++;
}
for(let n=-3;n<=1;n++)for(let c=0;c<=2;c++){const {msg}=draw('cycle',{n,c});assert.equal(msg.includes('coborde'),2-1+n===0);evaluations++}
for(let mask=0;mask<256;mask++){
 // La criba es el conjunto de partes contenidas en algún generador.
 const gen=Array.from({length:8},(_,i)=>mask>>i&1),count=gen.map((_,v)=>gen.some((g,m)=>g&&(v&m)===v)).filter(Boolean).length,cover=gen.reduce((a,g,m)=>g?a|m:a,0)===7,{msg}=draw('sieve',{gen});
 if(count){assert(msg.includes(`<b>${count} flecha`),msg);assert.equal(msg.includes('Cubre'),cover)}else assert(msg.includes('vacía'));
 evaluations++;
}
// Las cinco particiones de tres puntos, comparadas con el cierre de relaciones de equivalencia.
const rel=[[[0,1,2]],[[0,1],[2]],[[0,2],[1]],[[1,2],[0]],[[0],[1],[2]]].map(p=>[0,1,2].map(i=>[0,1,2].map(j=>p.some(b=>b.includes(i)&&b.includes(j)))));
const close=r=>{const a=r.map(x=>x.slice());for(let k=0;k<3;k++)for(let i=0;i<3;i++)for(let j=0;j<3;j++)a[i][j]||=a[i][k]&&a[k][j];return a};
const names=['1','A','B','C','0'],code=r=>names[rel.findIndex(x=>JSON.stringify(x)===JSON.stringify(r))];
for(let i=0;i<5;i++)for(let j=0;j<5;j++)for(const o of [0,1]){
 const r=rel[i].map((row,a)=>row.map((x,b)=>o?x||rel[j][a][b]:x&&rel[j][a][b])),z=code(o?close(r):r);
 assert(draw('diamond',{P:hot(i,5),Q:hot(j,5),o:hot(o,2)}).msg.includes(`${names[i]} ${o?'∨':'∧'} ${names[j]} = ${z}<`));evaluations++;
}
// Un camino conecta los cinco pares exactamente cuando pasa por la casilla (3, 2).
for(let c1=1;c1<=4;c1++)for(let c2=c1;c2<=4;c2++){
 const through=c1<=3&&c2>=3;
 assert.equal(draw('windows',{c1,c2}).msg.includes('una sola constante'),through,c1+' '+c2);evaluations++;
}
// Estrategias.
near(H([.5,.25,.125,.125]),7/4);near(H([0,1]),0);near(H([.5,.5]),1);
for(let i=0;i<=60;i++){
 const p=i/60,q=1-p,law=[p,q/2,q/4,q/4],cost=p+2*q/2+3*q/2,t=draw('strategy',{p,tr:[0,1]});
 shows(t.msg,H(law),'H de las cuatro hojas');shows(t.art[0],cost,'profundidad');
 assert(cost>=H(law)-1e-9,'La entropía es una cota inferior');
 assert(t.msg.includes(i<20?'cuesta':i===20?'exactamente':'ahorra'));
}
const six=[1,2,3,4,5,6],ask=[n=>n>3,n=>[2,3,5].includes(n),n=>n%2===0];
for(let a=0;a<3;a++)for(let b=0;b<3;b++){
 const leaves=new Map();for(const n of six){const k=n%2+'/'+ask[n%2?b:a](n);leaves.set(k,(leaves.get(k)||0)+1/6)}
 const {msg}=draw('split',{qy:hot(a,3),qn:hot(b,3)});
 shows(msg,H([...leaves.values()]),'preguntas por rama');assert(msg.includes(`<b>${leaves.size} resultados`));
}
for(let s=1;s<=4;s++)for(let i=0;i<3;i++){
 const leaves=[1,2,3].flatMap(j=>j===i+1?Array.from({length:s},()=>'q'):['p'+j]),{art,msg}=draw('graft',{pos:hot(i,3),s});
 assert(art[1].includes(`= ${leaves.length} posiciones`));if(i<2)assert(msg.includes(`tercera posición es la ${leaves.indexOf('p3')+1}.`),msg);evaluations+=2;
}
for(const [patch,h] of [[{q2:[1,0]},1],[{q2:[0,1],z:0},1.5],[{q2:[0,1],z:.5},2],[{q2:[0,1],z:.25},H([.375,.125,.25,.25])]])shows(draw('pruning',patch).art[1],h,'poda');
console.log(evaluations,'comprobaciones numéricas independientes de las figuras.');
