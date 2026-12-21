import assert from 'node:assert/strict';
import {catalogue as figs} from '../componentes/catalogo.js';
import {h2} from '../componentes/portada.js';
let evaluations=0;
const near=(x,y,err=1e-9)=>{assert(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=err,String(x)+' ≠ '+String(y));evaluations++};
function H(p){
 near(p.reduce((sum,w)=>sum+w,0),1);
 return p.reduce((sum,w)=>w===0?sum:sum-w*Math.log(w)/Math.LN2,0);
}
function shows(s,x,label){
 const r=(Math.abs(x)<.0005?0:x).toFixed(3).replace('.',',');
 assert(s.includes(r),label+' '+r+' | '+s.slice(0,155));evaluations++;
}
const draw=(name,arr,step=0)=>figs[name].draw(step,arr);
for(let n=0;n<=100;n++){
 const p=n/100,q=1-p,h=H([p,q]);
 near(h2(p),h);near(h2(q),h);
 near(H([p,p,p,p,q,q,q,q].map(t=>t/4)),h+2);
 const bin=draw('binary',[n]);shows(bin.art[1],h,'Bernoulli');
 const joint=[q/2,p/2,p/2,q/2];
 shows(draw('channel',[n]).msg,2-H(joint),'canal');
 const u=p/(p+.25),rate=H([(1-u)*q,(1-u)*p,u*.25,u*.75])-H([1-u,u]);
 near((1-u)*p+u*.75,u);
 shows(draw('markov',[n]).msg,rate,'Markov');
 const pair=draw('bell',[n]);
 shows(pair.msg,2*h,'Bell');shows(pair.art[1],-h,'entropía condicional');
 const l=[p,q/2,q/4,q/4];
 const tree=draw('strategy',[3*n]);shows(tree.msg,H(l),'estrategia');
 shows(tree.art[1],l[0]+2*l[1]+3*(l[2]+l[3]),'profundidad');
 for(let j=0;j<=100;j+=10){
  const t=j/100;
  const triple=[p*t,p*(1-t),q];
  near(H(triple),h+p*h2(t));
  shows(draw('conditional',[n,j]).art[1],H(triple),'regla de la cadena');
  const internal=H([p*t,p*(1-t),q,0]);
  shows(draw('blocktrace',[n,j]).msg,internal-h,'traza local');
  for(const b of [0,.35,.5,.75,1]){
   const total=H([p*t,p*(1-t),q*b,q*(1-b)]);
   near(total-p*h2(t)-q*h2(b),h);
   const panel=draw('primitive',[n,j,Math.round(b*100)]);
   shows(panel.msg,total,'espectro');shows(panel.msg,h,'coborde de −S');
  }
 }
 for(let a=0;a<=180;a++){
  const measured=(1+p*Math.cos(a*Math.PI/180))/2;
  const gap=H([measured,1-measured])-H([(1+p)/2,(1-p)/2]);
  assert(gap>=-1e-10&&gap<1.0000001);
  if(a%15===0)shows(draw('qubit',[n,a]).msg,gap,'Born');
 }
}
for(let s=0;s<3;s++)shows(draw('grouping',[],s).msg,H([.5,1/3,1/6]),'agrupamiento');
assert(draw('kernel',[0]).art[1].includes('Rango 1'));
for(const t of [-20,-1,1,20])assert(draw('kernel',[t]).art[1].includes('Rango 2'));
assert(draw('cycle',[-1]).art[1].includes('Cambio neto = 0'));
for(const [i,v] of [4,6,8].entries())assert(draw('sieve',[],i).msg.includes(v+' flechas'));
near(H([.5,.25,.125,.125]),7/4);
near(H([0,1]),0);
near(H([.5,.5]),1);
for(let i=0;i<=300;i++){
 const p=i/300,q=1-p;
 const t=draw('strategy',[i]);
 shows(t.msg,H([p,q/2,q/4,q/4]),'H de las cuatro hojas');
 shows(t.art[1],p+q+1.5*q,'profundidad');
 assert(t.msg.includes(i<100?'cuesta':i===100?'exactamente':'ahorra'));
}
console.log(evaluations,'comprobaciones numéricas independientes de las figuras.');
