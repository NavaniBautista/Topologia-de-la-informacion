import {C,seq,line,path,rect,dot,txt,label,mathText,chain,curve,arrow,tip,frame,node,axes,choice,controls} from './dibujo.js';
import {fmt} from './portada.js';

const ink=C.ink,blue=C.blue,violet=C.violet,gray=C.muted;
const natural=t=>String(t).replace('-','−');
const grid=[-2,-1,0,1,2];
function lattice(t,send=false){
 const proj=(x,y)=>[210+(send?x+y:x)*(send?42:49),144-(send?y*t:y)*42];
 let a=line(20,144,400,144,gray,1)+line(210,45,210,242,gray,1);
 a+=mathText(395,135,send?'u':'x',gray,16)+mathText(222,54,send?'v':'y',gray,16);
 for(const i of grid){
  a+=chain([proj(i,-2),proj(i,2)],C.line,1.35)+chain([proj(-2,i),proj(2,i)],C.line,1.35);
 }
 for(const k of [-1,0,1])a+=chain([proj(Math.max(-2,k-2),Math.min(2,k+2)),proj(Math.min(2,k+2),Math.max(-2,k-2))],k===0?violet:blue,k===0?2.7:1.5,'none',k===0?'':'5 4');
 for(const i of grid)for(const j of grid){
  const s=i+j;
  a+=dot(...proj(i,j),send&&t===0?3+1.1*(4-Math.abs(s)):s===0?6:4.6,s===0?violet:Math.abs(s)===1?blue:'#8894a0');
 }
 return frame(send?'Imagen · fₜ(x, y)':'Dominio · (x, y)',a,send?'Rango '+(t===0?'1':'2')+'   ·   dimensión del núcleo '+(t===0?'1':'0'):'En morado, la recta x + y = 0');
}
const kernel=controls([], [choice('Parámetro t',-20,20,1,12,n=>fmt(n/20))],(_, [n])=>{
 const t=n/20;
 return {art:[lattice(t),lattice(t,true)],msg:t===0?'La recta morada se reduce al origen. El cociente por el núcleo tiene <b>dimensión 1</b>.':`El determinante vale <b>${fmt(t)}</b>. Cada punto conserva una imagen distinta.`};
});
const trace=x=>1.5+.63*Math.sin(1.92*x-.9)+.21*x;
function registered(offset,compare){
 let {x,y,art,l,r,u,b}=axes({x1:4,y0:0,y1:4,xt:[0,1,2,3,4],yt:[0,1,2,3,4]});
 const start=1.4,end=2.65,d=offset;
 art=rect(x(start),u,x(end)-x(start),b-u,'#fff6c9')+art;
 const f=a=>[x(a),y(trace(a))],g=a=>[x(a),y(trace(a)+d)];
 if(!compare){
  art+=curve(f,0,end,blue,3)+curve(g,start,4,violet,2.6,90,d===0?'7 5':'');
  art+=label(x(.41),y(2.3),'U',blue,18)+label(x(3.45),y(3.62),'V',violet,18)+label(x(2.02),y(3.58),'U ∩ V',gray,16);
 }else{
  art+=curve(f,0,start,C.line,2)+curve(g,end,4,C.line,2);
  for(const s of [1.5,1.8,2.1,2.4,2.6])art+=chain([f(s),g(s)],ink,1.45);
  art+=curve(f,start,end,blue,3.6)+curve(g,start,end,violet,3,80,d===0?'6 6':'');
  art+=dot(...f(2.1),5.8,blue)+dot(...g(2.1),5,violet)+label(x(2),y(3.36),'Δ = '+fmt(d),d===0?C.gold:violet,16);
 }
 return frame(compare?'Sobre la intersección':'Secciones en U y en V',art,compare?(d===0?'Las dos restricciones coinciden':'Hay dos valores para un mismo punto'):'El sombreado delimita el solapamiento');
}
const glue=controls([],[choice('Diferencia Δ',-10,10,1,6,n=>fmt(n/10))],(_, [n])=>({
 art:[registered(n/10,false),registered(n/10,true)],
 msg:n===0?'Las restricciones son iguales. Existe <b>una sola sección global</b>.':'La diferencia es constante e igual a <b>'+fmt(n/10)+'</b>. Las secciones son incompatibles.'
}));
const cycle=controls([],[choice('Diferencia 3 → 1',-4,2,1,-1,natural)],(_, [n])=>{
 const vertices=[[80,211],[210,66],[340,211]],g=[2,-1,n],sum=1+n;
 const c=sum===0?C.gold:violet;
 let left=vertices.map(([x,y],i)=>arrow(x,y,...vertices[(i+1)%3],i===2?c:blue,2.2,22,11)).join('');
 left+=vertices.map(([x,y],i)=>node(x,y,i+1,ink,'white')).join('')+mathText(122,133,'2',blue,22)+mathText(294,133,'−1',blue,22)+mathText(210,239,natural(n),c,22);
 const {x,y,art}=axes({x1:3,y0:-3,y1:3,xt:[0,1,2,3],yt:[-3,-2,-1,0,1,2,3],xFmt:i=>['1','2','3','1'][i],margin:[44,51,371,224]});
 const vals=[0,2,1,sum];
 let right=art+line(x(0),y(0),x(3),y(0),gray,1.1,'5 3')+seq(3,i=>line(x(i),y(vals[i]),x(i+1),y(vals[i+1]),i===2?c:blue,2.6));
 right+=seq(4,i=>dot(x(i),y(vals[i]),6,i===3?c:blue));
 return {art:[frame('Diferencias sobre las aristas',left,'Orientación 1 → 2 → 3 → 1'),frame('Potencial acumulado',right,'Cambio neto = '+natural(sum))],msg:sum===0?'Al volver a 1 recuperas el valor inicial. Las diferencias son el <b>coborde</b> de (0, 2, 1).':`Al volver a 1 obtienes <b>${natural(sum)}</b> en lugar de 0. Ningún potencial tiene estas diferencias.`};
});
const parts=['∅','1','2','12','3','13','23','123'];
const vpos=[[210,239],[88,176],[210,176],[88,116],[332,176],[210,116],[332,116],[210,56]];
const bits=s=>[1,2,4].filter(n=>n&s).map(n=>Math.log2(n)+1);
const setname=s=>s?'{'+bits(s).join(', ')+'}':'∅';
const sieve=controls(['Un generador','Dos generadores','Criba máxima'],[],k=>{
 const gen=[[3],[3,6],[7]][k],under=v=>gen.some(g=>(v&g)===v),union=gen.reduce((a,b)=>a|b,0);
 let left='',right='';
 for(let i=0;i<8;i++)for(const j of [1,2,4]){
  if(i&j)continue;
  const to=i|j;
  left+=line(...vpos[i],...vpos[to],under(to)?blue:'#ced1d6',under(to)?2.1:1.35);
 }
 for(let v=0;v<8;v++){
  const g=gen.includes(v),c=g?violet:under(v)?blue:'#6e7379',bg=g?C.v:under(v)?C.b:'#fff';
  left+=node(...vpos[v],parts[v],c,bg,parts[v].length===3?23:20,16);
 }
 for(let p=0;p<3;p++){
  const on=(union&(1<<p))!==0;
  right+=node(103+p*107,114,p+1,on?blue:gray,on?C.b:'#fff',33,24);
 }
 for(const [i,s] of gen.entries()){
  const y=177+i*36;
  right+=txt(24,y+6,setname(s),violet,17,'start');
  for(const b of bits(s))right+=dot(103+(b-1)*107,y,7,violet);
  right+=line(89,y+14,339,y+14,C.line,1);
 }
 right+=label(210,59,'Unión '+setname(union),ink,17);
 const count=parts.filter((_,i)=>under(i)).length;
 return {art:[frame('Cierre por precomposición',left,'Los generadores aparecen en morado'),frame('Elementos cubiertos',right,bits(union).length+' de 3 elementos')],msg:`La criba tiene <b>${count} flechas</b> hacia {1, 2, 3}. ${union===7?'Cubre el conjunto para la topología de uniones.':'Falta cubrir el elemento 3.'}`};
});
const basis=controls(['Abierto','Cubierta','Intersecciones'],[],k=>{
 const segments=[[0,1.8],[1.15,3.1],[2.5,4]],cs=[blue,violet,C.gold];
 const {x,art}=axes({x1:4,xt:[0,1,2,3,4],yt:[],margin:[42,222,384,222]});
 const seg=(a,b,y,c)=>line(x(a),y,x(b),y,c,3)+dot(x(a),y,5,'white',c,1.8)+dot(x(b),y,5,'white',c,1.8);
 let left=art+seg(0,4,62,ink)+label(27,68,'U',ink,16);
 if(k>0)segments.forEach(([a,b],i)=>{const h=110+i*42;left+=seg(a,b,h,cs[i])+label(19,h+6,['A','B','C'][i],cs[i],16)});
 if(k===2)for(const [i,[a,b]] of [[1.15,1.8],[2.5,3.1]].entries()){
  const y=110+42*i;left=rect(x(a),y-12,x(b)-x(a),67,'#fff0a2')+left;
 }
 let right=node(210,64,'U',ink,'white',22);
 if(k>0){
  for(const [i,z] of [69,210,351].entries())right+=arrow(210,64,z,142,cs[i],1.7,24)+node(z,142,'ABC'[i],cs[i],['#dceaff',C.v,C.y][i],21);
 }
 if(k===2)for(const [i,z] of [140,280].entries()){
  for(const a of [69+141*i,210+141*i])right+=arrow(a,142,z,220,ink,1.4,27);
  right+=node(z,220,i?'B∩C':'A∩B',ink,'#fff4b8',29,16);
 }
 return {art:[frame('Intervalos abiertos',left,'U = (0, 4)'),frame('Restricciones de una sección',right,['Una sección sobre U','Tres secciones locales','Dos igualdades que comprobar'][k])],msg:['Partimos de una función continua en <b>todo U</b>.','Restringir a A, B y C conserva la continuidad. <b>Su unión es U</b>.','Compara las restricciones en A ∩ B y B ∩ C. <b>A y C son disjuntos</b>.'][k]};
},2);
export const topos={kernel,glue,cycle,sieve,basis};

const graph=controls(['Flecha a','Flecha b','Flecha c','Flecha d'],[],k=>{
 const nodes=[[83,87],[333,87],[210,220]],ends=[[0,1],[1,2],[2,0],[0,2]];
 const cs=[blue,violet,C.gold],tints=[C.b,C.v,C.y];
 const [o,d]=ends[k],paths=[
  ['M108 85 Q210 23 311 85',311,85,.54,210,46],
  ['M327 111 Q323 202 236 219',236,219,2.96,319,191],
  ['M186 229 Q61 220 78 112',78,112,-1.43,71,206],
  ['M104 103 Q180 135 201 196',201,196,1.25,169,135]
 ];
 let left=seq(4,i=>{
  const [p,x,y,a,tx,ty]=paths[i],c=k===i?blue:'#737f8d';
  return path(p,c,k===i?3.3:1.45)+tip(x,y,a,c,11)+mathText(tx,ty,'abcd'[i],c,23);
 });
 left+=nodes.map(([x,y],i)=>node(x,y,['u','v','w'][i],cs[i],tints[i],22,21)).join('');
 let right=label(62,60,'Origen',blue)+label(358,60,'Destino',violet)+label(210,60,'Flecha',ink);
 for(const i of [0,1,2,3].filter(i=>i!==k).concat([k])){
   const [s,t]=ends[i],active=i===k,y=91+47*i,ys=99+63*s,yt=99+63*t;
   right+=arrow(210,y,62,ys,active?blue:'#d5d9de',active?2.5:1.2,21)+arrow(210,y,358,yt,active?violet:'#d5d9de',active?2.5:1.2,21);
 }
 right+=seq(4,i=>node(210,91+47*i,'abcd'[i],i===k?ink:gray,i===k?'#e0e4eb':'white',17));
 right+=seq(3,i=>node(62,99+63*i,'uvw'[i],i===o?blue:gray,i===o?C.b:'white',19)+node(358,99+63*i,'uvw'[i],i===d?violet:gray,i===d?C.v:'white',19));
 return {art:[frame('Grafo dirigido',left,'Vértices u, v, w'),frame('Dos funciones al conjunto de vértices',right,'Ambas funciones tienen el mismo dominio')],msg:`La flecha <b>${'abcd'[k]}</b> sale de <b>${'uvw'[o]}</b> y llega a <b>${'uvw'[d]}</b>.`};
});
const heyting=controls(['Vacío','Abierto a','Espacio entero'],[],k=>{
 const names=['0','a','1'],neg=j=>j===0?2:0,m=neg(k),r=neg(m);
 const y=j=>215-76*j;
 let left=arrow(210,215,210,63,gray,1.8,24);
 for(let i=0;i<3;i++){
  const color=i===k?blue:gray;
  left+=node(210,y(i),names[i],color,i===k?C.b:'white',23,22);
  left+=mathText(253,y(i)+6,['∅','{s}','{s, t}'][i],color,20,'start');
  if(i===k)left+=label(159,y(i)+6,'U =',blue,19,'end');
 }
 let right='';
 const values=[k,m,r];
 values.forEach((v,i)=>{
  const x=78+i*132;
  right+=txt(x,66,['U','¬U','¬¬U'][i],ink,21);
  right+=rect(x-45,90,90,112,v===2?C.b:'white',gray,1.6,44);
  right+=dot(x,123,23,v===1?C.v:'none',v===1?violet:'none',1.55)+txt(x,129,'s',v===1?violet:ink,18)+txt(x,181,'t',ink,18);
  right+=label(x,236,names[v],blue,20);
  if(i!==2)right+=arrow(x+50,147,x+82,147,gray);
 });
 return {art:[frame('Cadena de abiertos',left,'0 ≤ a ≤ 1'),frame('Negación y doble negación',right,'Se colorean los abiertos de cada paso')],msg:k===1?'El mayor abierto disjunto de a es 0. Por eso <b>¬¬a = 1 ≠ a</b>.':`La doble negación conserva este abierto. <b>¬¬${names[k]} = ${names[k]}</b>.`};
},1);
const nerve=controls(['Cara d₀','Cara d₁','Cara d₂'],[],k=>{
 const ns=[[69,213],[210,64],[351,213]],idx=[[1,2],[0,2],[0,1]],words=['g','g ∘ f','f'],positions=[[303,130],[210,241],[115,130]];
 const [i,j]=idx[k];
 let tri=chain([...ns,ns[0]],'none',0,'#f3f7fc');
 for(let l=0;l<3;l++){
  const [a,b]=idx[l],c=l===k?blue:'#8290a2';
  tri+=arrow(...ns[a],...ns[b],c,l===k?3.5:1.5,25,10)+mathText(...positions[l],words[l],c,21);
 }
 tri+=seq(3,t=>node(...ns[t],'ABC'[t],t===k?gray:blue,t===k?'white':C.b,22,20));
 let right=node(70,144,'ABC'[i],blue,C.b,23,20)+node(350,144,'ABC'[j],blue,C.b,23,20);
 right+=arrow(70,144,350,144,blue,2.2,26,11)+mathText(210,128,words[k],blue,25)+mathText(210,207,['+ [g]','− [g ∘ f]','+ [f]'][k],violet,22);
 return {art:[frame('El 2-símplice (f, g)',tri,'A → B → C'),frame('Se omite el vértice '+('ABC'[k]),right,'Los signos alternan en el borde')],msg:`La cara <b>${['d₀','d₁','d₂'][k]}</b> aporta el término ${k===1?'negativo de la composición':'positivo de la flecha restante'} en ∂[f, g].`};
});
Object.assign(topos,{graph,heyting,nerve});
