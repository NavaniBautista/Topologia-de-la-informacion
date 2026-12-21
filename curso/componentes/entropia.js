import {C,seq,line,path,rect,dot,txt,label,mathText,chain,curve,arrow,tip,frame,node,axes,choice,controls,bars,unit,heat,onHeat,pct,link,rn} from './dibujo.js';
import {fmt,h2,bornColor} from './portada.js';

const ink=C.ink,blue=C.blue,violet=C.violet,gray=C.muted;
const surprise=x=>x<=0?0:-x*Math.log2(x);
const bits=(x,n=3)=>fmt(x,n)+' '+unit(x);
const binary=controls([],[pct('Probabilidad p',31)],(_, [val])=>{
 const p=val/100;
 const {art,x,y,b}=axes({xLabel:'p'});
 const funcs=[surprise,t=>surprise(1-t),h2],cs=[blue,violet,ink];
 let left=art+line(x(p),y(0),x(p),y(1),gray,1,'5 5');
 for(const [i,f] of funcs.entries())left+=curve(t=>[x(t),y(f(t))],0,1,cs[i],i===2?3:2.1,150)+dot(x(p),y(f(p)),i===2?6.5:5.4,i===2?C.yellow:cs[i],i===2?ink:C.white);
 const right=bars(['−p log₂ p','−(1 − p) log₂ (1 − p)','h₂(p)'].map((name,i)=>[name,funcs[i](p),bits(funcs[i](p)),cs[i]]),1,72,67);
 return {art:[frame('Información media en bits',left,'La curva negra suma las dos contribuciones'),frame('Contribución de cada resultado',right,'La longitud completa representa 1 bit')],msg:p===.5?'La incertidumbre es <b>máxima</b>. Ambas caras son equiprobables.':p===0||p===1?'La ley está concentrada en un punto. Su entropía es <b>cero</b>.':`Antes de ver la moneda, la incertidumbre es <b>${bits(h2(p))}</b>.`};
});
const channel=controls([], [pct('Error ε',18)],(_, [n])=>{
 const e=n/100,a=(1-e)/2,b=e/2;
 let left=label(75,55,'Entrada X',ink,17)+label(345,55,'Salida Y',ink,17);
 for(const i of [0,1])for(const j of [0,1]){
   const y=101+114*i,z=101+114*j,w=i===j?1-e:e,c=i===j?blue:violet;
   left+=arrow(75,y,345,z,w===0?C.line:c,1+w*5,26,10,w?'':'4 4');
 }
 for(let i=0;i<2;i++){
  left+=node(75,101+i*114,i,ink,'#fff',23,20)+node(345,101+i*114,i,ink,'#fff',23,20);
  left+=label(210,i===0?89:240,fmt(1-e),blue,16);
 }
 left+=label(137,166,fmt(e),violet,16)+label(283,166,fmt(e),violet,16);
 let right=txt(195,57,'Y = 0',ink,16)+txt(279,57,'Y = 1',ink,16);
 for(let i=0;i<2;i++){
   right+=txt(136,113+i*84,'X = '+i,ink,16,'end');
   for(let j=0;j<2;j++){
    const x=195+84*j,y=107+84*i,w=i===j?a:b;
    const fill=heat(2*w,i===j?blue:violet);
    right+=rect(x-41,y-41,82,82,fill)+label(x,y+6,fmt(w,3),onHeat(fill),17);
   }
 }
 return {art:[frame('Canal simétrico',left,'Las probabilidades condicionales suman 1'),frame('Ley conjunta de X e Y',right,'Las cuatro celdas suman 1')],msg:`H(Y | X) = ${bits(h2(e))}. Información mutua <b>I(X ; Y) = ${bits(1-h2(e))}</b>.${e===1?' Basta invertir la salida.':''}`};
});
const markov=controls([],[choice('Salto a',0,100,1,16,v=>fmt(v/100))],(_, [v])=>{
 const a=v/100,b=.25,pi=a/(a+b),rate=(1-pi)*h2(a)+pi*h2(b);
 const vals=[0];
 for(let i=1;i<=16;i++)vals[i]=a+(1-a-b)*vals[i-1];
 const circles=[97,323];
 let left='';
 for(const i of [0,1]){
  const x=circles[i],y=150,t=i?b:a,sg=i?-1:1,c=i?violet:blue;
  left+=path(`M${x-19} 124 C${x-72} 33 ${x+72} 33 ${x+19} 124`,c,1+(1-t)*3,'none',t===1?'4 3':'')+tip(x+19,124,2.1,c);
  left+=label(x,44,fmt(1-t),c,16);
  const sx=x+28*sg,ex=circles[1-i]-28*sg;
  left+=path(`M${sx} ${y-14*sg}Q210 ${y-78*sg} ${ex} ${y-14*sg}`,c,1.5+4*t,'none',t?'':'4 4')+tip(ex,y-14*sg,i?-2.52:.62,c,10);
  left+=label(210,y-57*sg+4,fmt(t),c)+node(x,y,i,c,i?C.v:C.b,30,24);
  left+=txt(x,229,'π'+(i?'₁':'₀')+' = '+fmt(i?pi:1-pi,3),c);
 }
 const {x,y,art}=axes({x1:16,xt:[0,4,8,12,16],xLabel:'t'});
 const right=art+line(x(0),y(pi),x(16),y(pi),violet,2.4,'6 4')+chain(vals.map((q,i)=>[x(i),y(q)]),blue,2)+vals.map((q,i)=>dot(x(i),y(q),4.1,blue)).join('');
 return {art:[frame('Probabilidades de transición',left,'π es la distribución estacionaria'),frame('Probabilidad de estar en 1',right,'La línea morada indica el límite π₁')],msg:`Partimos de 0. La tasa estacionaria es <b>${bits(rate)} por transición</b>.`};
});
const grouping=controls(['Aislamos 1','Aislamos 2','Aislamos 3'],[],k=>{
 const mass=[1/2,1/3,1/6],names=['1/2','1/3','1/6'],i=k,j=(k+1)%3,l=(k+2)%3,b=mass[j]+mass[l];
 const early=h2(mass[i]),late=b*h2(mass[j]/b),total=early+late;
 let left=link(210,56,83,135,blue,2+mass[i]*4)+link(210,56,278,135,violet,2+b*4)+link(278,135,202,217,violet,2+mass[j]*4)+link(278,135,354,217,violet,2+mass[l]*4);
 left+=dot(210,56,8,C.yellow,ink)+node(83,135,i+1,blue,C.b,18)+dot(278,135,9,violet)+node(202,217,j+1,violet,C.v,18)+node(354,217,l+1,violet,C.v,18);
 left+=txt(83,179,names[i],blue,18)+txt(202,252,names[j],violet,18)+txt(354,252,names[l],violet,18);
 left+=txt(87,75,names[i],blue,17)+txt(308,80,fmt(b,3),violet,17)+txt(205,158,fmt(mass[j]/b,3),violet,16,'end')+txt(343,158,fmt(mass[l]/b,3),violet,16,'start');
 const right=bars([['Primera pregunta',early,bits(early),blue],['Segunda, ponderada',late,bits(late),violet],['Suma de ambas',total,bits(total),ink]],1.6,67,70);
 return {art:[frame('Preguntas sucesivas',left,'Cada hoja conserva su probabilidad'),frame('Información esperada',right,'La segunda pregunta se hace con peso '+fmt(b,3))],msg:`${fmt(early,4)} + ${fmt(late,4)} ≈ <b>${bits(total,4)}</b>. Cambia el orden y comprueba qué sumandos varían.`};
});
export const entropy={binary,channel,markov,grouping};

export function bloch(length,theta){
 const R=99,cx=210,cy=148,pi=Math.PI;
 const project=(x,y)=>[cx+R*x,cy-R*y];
 const polar=(a,r=1)=>project(Math.sin(a)*r,Math.cos(a)*r);
 const N=26;
 let art='';
 for(let i=0;i<N;i++){
  const y1=2*i/N-1,y2=2*(i+1)/N-1;
  const p=(y1+y2)*.5*length,c=bornColor(p);
  const at=(t,d)=>project(d*Math.sqrt(Math.max(0,1-t*t)),t);
  const side=d=>Array.from({length:6},(_,j)=>at(y1+j*(y2-y1)/5,d));
  art+=chain(side(1).concat(side(-1).reverse()),c,.7,c);
 }
 for(let i=-5;i<=5;i++){
  const v=Math.sin(i*pi/12),w=Math.cos(i*pi/12);
  art+=line(...project(-w,v),...project(w,v),'#434b566a',i===0?1.15:.7);
  art+=curve(t=>project(v*Math.cos(t),Math.sin(t)),-pi/2,pi/2,'#434b566a',.8,30);
 }
 art+=dot(cx,cy,R,'none',gray,1.25);
 art+=chain([polar(0,-1.09),polar(0,1.09)],ink,1.1,'none','3 5');
 art+=arrow(...polar(theta,-1.1),...polar(theta,1.1),ink,3.4,0,11,'5 4')+arrow(...polar(theta,-1.1),...polar(theta,1.1),C.yellow,1.9,0,9,'5 4');
 const [u,v]=polar(theta,1.1);
 art+=label(u+14,v+5,'n',C.gold,19);
 const r=polar(0,length),w=polar(theta,Math.cos(theta)*length);
 if(length>0){
  art+=chain([r,w],gray,1.35,'none','3 4');
  if(length>.08)art+=arrow(cx,cy,...r,ink,2.7,0,10);
  art+=dot(...r,4,ink);
  art+=txt(cx-15,r[1]+4,'r',ink,19,'end');
 }
 art+=dot(cx,cy,4,ink);
 if(theta>.2)art+=curve(t=>polar(t,.36),0,theta,ink,1.45,35);
 art+=label(31,88,'P(+)',gray,15,'start');
 for(let i=0;i<32;i++){
   const x=1-2*i/31;
   art+=rect(37,100+i*3.55,12,3.8,bornColor(x));
 }
 art+=txt(58,106,'1',gray,14,'start')+txt(58,162,'½',gray,14,'start')+txt(58,215,'0',gray,14,'start');
 return art;
}
const qubit=controls([],[pct('Longitud de r',81),choice('Ángulo θ',0,180,1,57,n=>n+'°')],(_, [l,angle])=>{
 const r=l/100,theta=angle*Math.PI/180,t=r*Math.cos(theta),p=(1+t)/2,v=(1+r)/2;
 const right=bars([['P(+ | n)',p,fmt(p,3),C.gold],['Entropía de la medición',h2(p),bits(h2(p)),violet],['Entropía del estado',h2(v),bits(h2(v)),blue]],1,62,65);
 return {art:[frame('Estado r y eje de medición n',bloch(r,theta),'El color indica la probabilidad de obtener +'),frame('Distribución y entropías',right,'Autovalores  '+fmt(v,3)+'   y   '+fmt(1-v,3))],msg:`La proyección r · n vale ${fmt(t,3)}. La medición añade <b>${bits(h2(p)-h2(v))}</b> de incertidumbre respecto al espectro.`};
});
const bell=controls([],[pct('Peso de |00⟩')],(_, [n])=>{
 const p=n/100,z=Math.sqrt(p*(1-p)),s=h2(p),states=['00','01','10','11'];
 let left='';
 for(let i=0;i<4;i++){
  const a=49.5,y=81+i*a;
  left+=txt(106,y+5,states[i],ink,16,'end')+txt(144+i*a,47,states[i],ink,16);
  for(let j=0;j<4;j++){
    const val=i===j?(i===0?p:i===3?1-p:0):(i===0&&j===3||i===3&&j===0)?z:0, x=144+a*j;
    const c=i===j?blue:violet,accent=i===j?val:2*val;
    const fill=heat(accent,c);
    left+=rect(x-a/2+1,y-a/2+1,a-2,a-2,fill)+txt(x,y+5,val?fmt(val,2):'0',val?onHeat(fill):gray,15);
  }
 }
 const right=bars([['Pareja S(AB)',0,'0 bits',ink],['Parte S(A)',s,bits(s),blue],['Parte S(B)',s,bits(s),violet]],1,68,65);
 return {art:[frame('Matriz densidad de la pareja',left,'Las esquinas moradas son las coherencias'),frame('Entropías de von Neumann',right,'S(A | B) = '+bits(-s))],msg:`La pareja es pura. <b>I(A ; B) = ${bits(2*s)}</b>. ${s===0?'El estado es producto.':p===.5?'El entrelazamiento es máximo.':'El estado está entrelazado.'}`};
});
Object.assign(entropy,{qubit,bell});
