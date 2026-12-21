import {C,seq,line,path,rect,dot,txt,label,mathText,chain,curve,arrow,tip,frame,node,axes,choice,controls,bars,unit,heat,pct,link,rn} from './dibujo.js';
import {fmt,h2} from './portada.js';
const ink=C.ink,blue=C.blue,violet=C.violet,gray=C.muted;
const graft=controls(['Primera posición','Segunda posición','Tercera posición'],[],k=>{
 const incident=[86,210,334],ends=[55,158,262,365];
 let left='',right='',j=0;
 for(let i=0;i<3;i++){
  const x=incident[i];
  left+=link(210,55,x,132,i===k?violet:blue,2.3)+node(x,132,i+1,i===k?violet:blue,i===k?C.v:C.b,18);
  if(i===k){
   const c=(ends[j]+ends[j+1])/2;
   right+=link(210,55,c,130,blue,2.3);
   for(let z=0;z<2;z++){
    left+=link(x,188,x+87*(z-.5),235,violet,2)+dot(x+87*(z-.5),235,7,violet);
    right+=link(c,130,ends[j],222,violet,2.4)+node(ends[j],222,j+1,violet,C.v,18);
    j++;
   }
   right+=node(c,130,'q',violet,'white',17,20);
   left+=node(x,188,'q',violet,'white',15,18)+arrow(x,170,x,155,violet,1.3,0,7,'2 2');
  }else{
   right+=link(210,55,ends[j],222,blue,2.2)+node(ends[j],222,j+1,blue,C.b,18);j++;
  }
 }
 left+=node(210,55,'p',blue,'white',17,20);
 right+=node(210,55,'p',blue,'white',17,20);
 return {art:[frame('Operaciones separadas',left,'p tiene tres entradas y q tiene dos'),frame('Inserción en la posición '+(k+1),right,'Orden final de las cuatro hojas')],msg:`Las dos hojas de <b>q</b> ocupan ahora las posiciones <b>${k+1} y ${k+2}</b>.`};
},1);
const split=controls(['Preguntas distintas','Misma pregunta','Repetir paridad'],[],k=>{
 const nums=[1,2,3,4,5,6];
 const tests=[n=>n>3,n=>n===2||n===3||n===5,n=>n%2===0];
 const names=['Mayor que 3','Primo','Par'];
 const qs=[[0,1],[0,0],[2,2]][k],groups=[];
 let left='',right='';
 for(let i=0;i<2;i++){
  const m=nums.filter(n=>n%2===i),x=110+200*i,c=i?violet:blue;
  left+=link(210,56,x,128,c,3)+txt(x,94,i?'No':'Sí',c,16);
  left+=rect(x-64,110,128,36,'#fff',c,1.4,16)+label(x,134,names[qs[i]],c,16);
  for(let l=0;l<2;l++){
   const sub=m.filter(n=>Number(!tests[qs[i]](n))===l);
   const X=x+(l-.5)*98,on=sub.length>0;
   left+=link(x,147,X,218,on?c:C.line,1+sub.length);
   left+=txt(X,184,l?'No':'Sí',on?gray:'#848d97',15);
   left+=dot(X,218,6,on?c:C.line)+label(X,249,on?'{'+sub.join(', ')+'}':'∅',on?c:gray,16);
   groups.push(sub);
  }
 }
 left+=rect(152,39,116,33,'white',ink,1.5,16)+label(210,61,'¿Es par?',ink,17);
 right+=bars(groups.map((g,i)=>[g.length?'{'+g.join(', ')+'}':'∅',g.length/6,g.length+'/6',i>1?violet:blue]),.5,50,54);
 const H=groups.reduce((a,g)=>g.length?a-g.length/6*Math.log2(g.length/6):a,0);
 return {art:[frame('Árbol de decisiones',left,'Respuestas afirmativas a la izquierda'),frame('Peso de cada resultado',right,'La escala completa representa 3 de 6')],msg:`Se obtienen <b>${groups.filter(g=>g.length).length} resultados</b> de masa positiva. Entropía final <b>${fmt(H,3)} ${unit(H)}</b>.`};
});
const pruning=controls(['Árbol completo','Marcar imposibles','Podar'],[],k=>{
 let left='',right='',probs=[];
 for(let i=0;i<2;i++){
  const x=110+200*i,c=i?violet:blue;
  left+=link(210,59,x,135,c,3)+txt(x,94,i?'No':'Sí',c);
  left+=node(x,135,'X',c,'white',19,19);
  for(let j=0;j<2;j++){
   const alive=i===j,xl=x+94*(j-.5);
   if(!alive&&k===2)continue;
   const col=alive||!k?c:'#828996';
   left+=link(x,154,xl,221,col,alive?3:1.4);
   left+=txt(xl,185,j?'No':'Sí',col,16);
   left+=dot(xl,221,7,alive?c:'#c4c8ce');
   if(k===1&&!alive)left+=line(xl-12,209,xl+12,233,ink,2)+line(xl+12,209,xl-12,233,ink,2);
   left+=txt(xl,249,alive?(i?'No, no':'Sí, sí'):k?'∅':(i?'No, sí':'Sí, no'),col,16);
   probs.push([(i?'No':'Sí')+' → '+(j?'No':'Sí'),alive?.5:0,alive?'0,50':'0',alive?c:gray]);
  }
 }
 left+=node(210,59,'X',ink,C.y,19,19);
 right+=bars(probs,1,k===2?102:52,k===2?75:53);
 return {art:[frame('La misma pregunta dos veces',left,'Cada respuesta inicial tiene peso ½'),frame('Distribución sobre las historias',right,'La información final sigue siendo 1 bit')],msg:['Las dos preguntas tienen <b>cuatro historias formales</b>.','Las historias contradictorias tienen <b>fibra vacía</b> para cualquier ley.','Tras podar quedan <b>dos hojas equiprobables</b>. Repetir X aporta 0 bits.'][k]};
},1);
function decisionTree(mass,level){
 const xs=[59,160,261,362],depth=level?[2,2,2,2]:[1,2,3,3],heights=level?[209,209,209,209]:[109,166,223,223];
 const leaves=xs.map((x,i)=>[x,heights[i]]);
 let network='';
 function branch(x,y,a,b,w,c){
  network+=link(x,y,a,b,w===0?C.line:c,1+5*w);
 }
 if(level){
   for(let z=0;z<2;z++){
    const c=z?violet:blue,x=(xs[z*2]+xs[z*2+1])/2;
    branch(210,53,x,128,mass[z*2]+mass[z*2+1],c);
    for(let i=0;i<2;i++){const j=z*2+i;branch(x,128,...leaves[j],mass[j],c)}
    network+=dot(x,128,8,c);
   }
 }else{
   const middle=[[210,53],[257,109],[311.5,166]];
   for(let i=0;i<3;i++){
    const [x,y]=middle[i];
    branch(x,y,...leaves[i],mass[i],i<2?blue:violet);
    if(i<2)branch(x,y,...middle[i+1],mass.slice(i+1).reduce((a,b)=>a+b),violet);
    else branch(x,y,...leaves[3],mass[3],violet);
    if(i)network+=dot(x,y,8,violet);
   }
 }
 network+=dot(210,53,8,C.yellow,ink);
 leaves.forEach(([x,y],i)=>{
   const c=i<2?blue:violet;
   network+=node(x,y,'ABCD'[i],c,'white',15,16)+txt(x,y+36,fmt(mass[i],3),c,16);
 });
 const D=mass.reduce((s,m,i)=>s+m*depth[i],0);
 return frame(level?'Árbol equilibrado':'Una salida temprana',network,'Preguntas en promedio   '+fmt(D,3));
}
const strategy=controls([],[choice('Peso de A',0,300,1,150,n=>n===100?'1/3':fmt(n/300,3))],(_, [n])=>{
 const p=n/300,mass=[p,(1-p)/2,(1-p)/4,(1-p)/4];
 const L=2.5-1.5*p,H=h2(p)+1.5*(1-p);
 const gap=Math.abs(2-L),nu=gap===1?'pregunta':'preguntas';
 const comparison=L===2?'Los dos requieren exactamente <b>2 preguntas en promedio</b>.':`La salida temprana ${L<2?'ahorra':'cuesta'} ${fmt(gap,3)} ${nu} ${L>2?'más ':''}en promedio.`;
 return {art:[decisionTree(mass,true),decisionTree(mass,false)],msg:`Ambos árboles aportan <b>${fmt(H,3)} ${unit(H)}</b>. ${comparison}`};
});
export const strategies={graft,split,pruning,strategy};
