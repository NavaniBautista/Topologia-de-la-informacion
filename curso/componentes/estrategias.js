// Capítulo 4. Árboles de preguntas que se injertan, se podan y se comparan.
import {C,clamp,lerp,ease,phase,h2,fmt,bits,natural,list,sum,which,blend,txt,label,tag,rect,dot,line,curve,op,arrow,link,onLink,mid,node,chip,no,frame,axes,range,pick} from './dibujo.js';
import {scene} from './guion.js';

// Injerto. El ancho de cada salida crece con el número de hojas que recibe.
const graft=scene({
 params:[pick('pos','Se injerta en',['la primera','la segunda','la tercera']),range('s','Salidas de q',1,4,1,natural)],
 start:{pos:[0,1,0],s:2,p0:0,q0:0,ins:0,num:0},free:{p0:1,q0:1,ins:1,num:1},poster:3,
 beats:[
  {ms:1700,to:{p0:1}},
  {ms:1700,to:{q0:1}},
  {ms:3000,to:{ins:1}},
  {ms:2600,to:{num:1}},
  {ms:3000,to:{pos:[1,0,0]}},
  {ms:3200,to:{pos:[0,0,1],s:3}}
 ],
 draw({pos,s,p0,q0,ins,num}){
  const e=list(4,k=>clamp(s-k)),Wq=Math.max(1,sum(e)),wide=list(3,j=>1+(Wq-1)*pos[j]*ins),U=Math.min(112,336/sum(wide)),left=210-sum(wide)*U/2;
  const cx=list(3,j=>left+U*(sum(wide.slice(0,j))+wide[j]/2)),host=blend(pos,j=>cx[j]),k0=which(pos);
  const qx=lerp(210,host,ins),qy=lerp(188,136,ins),du=lerp(46,U,ins),leafY=lerp(246,226,ins);
  const qLeaf=list(4,k=>[qx+du*(sum(e.slice(0,k))+e[k]/2-sum(e)/2),leafY]);
  let a='';
  for(let j=0;j<3;j++){
   const g=phase(p0,j*.15,j*.15+.5),y=lerp(lerp(126,226,ins),136,pos[j]*ins),end=[cx[j],y-(pos[j]*ins>.5?14:0)];
   a+=op(g,link(210,70,...end,C.blue,2.6));
  }
  a+=op(q0,qLeaf.map((v,k)=>op(e[k],link(qx,qy+12,...v,C.violet,2.6))).join(''));
  const fresh=num>.5?1:0,shift=j=>Math.round(blend(pos,i=>j>i?s-1:0));
  for(let j=0;j<3;j++)a+=op(p0*(1-pos[j]*ins),node(cx[j],lerp(126,226,ins),j+1+(fresh?shift(j):0),C.blue,C.b,17,18));
  a+=op(q0,qLeaf.map((v,k)=>op(e[k],node(...v,k+1+(fresh?k0:0),C.violet,C.v,16,17))).join('')+node(qx,qy,'q',C.vt,C.paper,16,19));
  a+=op(p0,node(210,58,'p',C.blue,C.paper,18,20));
  // Correspondencia entre posiciones antiguas y nuevas.
  const n=2+Math.round(s),ry=i=>84+Math.min(38,176/Math.max(3,n-1))*i,ly=j=>98+58*j;
  let r=label(84,52,'antes',C.muted,15)+label(336,52,'después',C.muted,15);
  for(let j=0;j<3;j++){
   const hit=pos[j]>.5;
   if(hit)for(let k=0;k<Math.round(s);k++)r+=op(num,arrow(84,ly(j),336,ry(j+k),C.violet,2.2,19,9));
   else r+=op(num,arrow(84,ly(j),336,ry(j+shift(j)),C.blue,2.2,19,9));
   r+=node(84,ly(j),j+1,hit?C.vt:C.blue,hit?C.v:C.b,17,18)+(hit?label(48,ly(j)+6,'q',C.vt,19):'');
  }
  r+=op(num,list(n,i=>{const v=i>=k0&&i<k0+Math.round(s);return node(336,ry(i),i+1,v?C.vt:C.blue,v?C.v:C.b,14,16)}).join(''));
  return [frame('Los árboles p y q',a,ins>.5?`${n} hojas en total`:'Todavía son dos preguntas'),frame('Cómo cambia la numeración',r,num>.5?`3 + ${Math.round(s)} − 1 = ${n} posiciones`:'')];
 },
 read({pos,s}){const i=which(pos)+1,n=Math.round(s);return `${n===1?'La hoja de <b>q</b> ocupa ahora la posición':'Las hojas de <b>q</b> ocupan ahora las posiciones'} <b>${n===1?i:i+' a '+(i+n-1)}</b>. ${i<3?`La antigua tercera posición es la ${2+n}.`:'Las dos primeras conservan su número.'}`},
 goal:({pos,s})=>pos[2]<.5&&Math.round(s)===4
});

// Seis números bajan por el árbol. Cada ficha llega a la hoja que corresponde a sus respuestas.
const six=[1,2,3,4,5,6],tests=[n=>n>3,n=>n===2||n===3||n===5,n=>n%2===0],asks=['¿Mayor que 3?','¿Es primo?','¿Es par?'],mainX=[110,310],leafX=[58,162,258,362];
const leafOf=(n,k)=>(n%2?2:0)+(tests[k](n)?0:1);
const split=scene({
 params:[pick('qy','Si es par, pregunta',asks),pick('qn','Si es impar, pregunta',asks)],action:{name:'Soltar los números',key:'fall',ms:3600,span:[0,2]},
 start:{qy:[1,0,0],qn:[0,1,0],fall:0,see:0,ask:0,sums:0},free:{fall:2,see:1,ask:1,sums:1},poster:3,
 beats:[
  {ms:1500,to:{see:1}},
  {ms:2600,to:{fall:1}},
  {ms:1500,to:{ask:1}},
  {ms:3000,to:{fall:2,sums:1},win:{sums:[.6,1]}},
  {ms:2800,to:{qn:[1,0,0]}},
  {ms:2800,to:{qy:[0,0,1],qn:[0,0,1]}}
 ],
 draw({qy,qn,fall,see,ask,sums}){
  const q=n=>n%2?qn:qy,row=(items,n,gap)=>(items.indexOf(n)-(items.length-1)/2)*gap;
  const inLeaf=(l,k)=>six.filter(n=>(n%2?2:0)===(l>1?2:0)&&leafOf(n,k)===l);
  const weight=list(4,l=>blend(l>1?qn:qy,k=>inLeaf(l,k).length));
  let a='';
  for(const i of [0,1]){
   a+=op(.35+.65*clamp(fall*2),link(210,88,mainX[i],121,i?C.violet:C.blue,4))+label(i?292:128,96,i?'No':'Sí',i?C.vt:C.blue,15,i?'start':'end');
   for(const j of [0,1]){const l=2*i+j;a+=op(ask*(weight[l]>.05?1:.35),link(mainX[i],176,leafX[l],214,weight[l]>.05?(i?C.violet:C.blue):C.gray,1.2+weight[l]*1.2,weight[l]>.05?'':'4 5')+txt(leafX[l]+(j?13:-13),200,j?'No':'Sí',C.muted,14,j?'start':'end'))}
  }
  a+=line(210,60,210,88,C.gray,2)+chip(210,47,'¿Es par?',C.ink,C.y,16)+op(ask,[qy,qn].map((w,i)=>op(1,chip(mainX[i],165,asks[which(w)],i?C.vt:C.blue,i?C.v:C.b,14))).join(''));
  for(const n of six){
   const i=n%2?1:0,p0=[210+(n-3.5)*27,77],p1=[mainX[i]+row(six.filter(m=>m%2===n%2),n,26),135],p2=[blend(q(n),k=>leafX[leafOf(n,k)]+row(inLeaf(leafOf(n,k),k),n,25)),236],late=(n-1)*.05;
   const u=clamp((fall-late)/.75),v=clamp((fall-1-late)/.75),at=v>0?mid(p1,p2,ease(v)):mid(p0,p1,ease(u));
   a+=op(phase(see,(n-1)*.12,(n-1)*.12+.4),node(...at,n,C.ink,C.y,11.5,14));
  }
  a+=op(ask,[0,1,2,3].map(l=>weight[l]<.05?label(leafX[l],242,'∅',C.gray,18):'').join(''));
  let r='';const total=weight.map(w=>w/6),H=-sum(total.map(p=>p>0?p*Math.log2(p):0));
  [0,1,2,3].forEach(l=>{
   const y=48+46*l,k=which(l>1?qn:qy),items=inLeaf(l,k),c=l>1?C.violet:C.blue,ink=l>1?C.vt:C.blue;
   r+=label(30,y+18,items.length?'{'+items.join(', ')+'}':'∅',items.length?C.ink:C.gray,16,'start')+rect(132,y+3,214,20,C.light,'none',0,4)+rect(132,y+3,214*weight[l]/3*sums,20,c,'none',0,4)+op(sums,label(392,y+19,Math.round(weight[l])+'/6',ink,16,'end'));
  });
  const L=132,px=214/2;
  r+=op(sums,line(30,238,392,238,C.line,1.2)+label(30,262,'Entropía',C.ink,16,'start')+rect(L,247,214,20,C.light,'none',0,4)+rect(L,247,H*px,20,C.yellow,C.goldLine,1,4)+label(392,262,fmt(H,3),C.gold,16,'end'));
  const alive=weight.filter(w=>w>.5).length;
  return [frame('Seis números bajan por el árbol',a,ask>.5?`${alive} hojas con números`:'A la izquierda, las respuestas afirmativas'),frame('Peso de cada resultado',r,sums>.5?'':'Falta la segunda pregunta')];
 },
 read({qy,qn}){
  const k=[which(qy),which(qn)],n=list(4,l=>six.filter(m=>(m%2?2:0)===(l>1?2:0)&&leafOf(m,k[l>1?1:0])===l).length),H=-sum(n.map(x=>x?x/6*Math.log2(x/6):0));
  return `Se obtienen <b>${n.filter(Boolean).length} resultados</b> de masa positiva. Entropía final <b>${bits(H)}</b>.${n.filter(Boolean).length===2?' Repetir la primera pregunta no aportó nada.':''}`;
 },
 goal({qy,qn}){const k=[which(qy),which(qn)];return list(4,l=>six.some(m=>(m%2?2:0)===(l>1?2:0)&&leafOf(m,k[l>1?1:0])===l)).filter(Boolean).length===3}
});

// Rama muerta frente a rama de peso cero. Solo la primera se puede borrar.
const pruning=scene({
 params:[pick('q2','Segunda pregunta',['Repetir X','Preguntar Y']),range('z','Peso de «no» tras un «sí»',0,1,.125,v=>fmt(v,v*8%4?3:2)),pick('cut','Ramas',['Completas','Podadas'])],
 start:{q2:[1,0],z:0,cut:[1,0],fall:0,see:0,mark:0},free:{fall:2,see:1,mark:1},poster:2,
 beats:[
  {ms:2600,to:{see:1,fall:1},win:{see:[0,.3],fall:[.3,1]}},
  {ms:3000,to:{fall:2}},
  {ms:1500,to:{mark:1}},
  {ms:2400,to:{cut:[0,1]}},
  {ms:4200,to:{q2:[0,1],mark:u=>u<.2?1-u/.2:clamp((u-.85)/.15),fall:u=>u<.2?2:2*ease((u-.25)/.75)},win:{q2:[0,.2]}},
  {ms:3000,to:{z:.5}}
 ],
 draw({q2,z,cut,fall,see,mark}){
  const Y=q2[1],prune=cut[1],dead=l=>l===1||l===2?1-Y:0,gone=l=>dead(l)*prune;
  const w=[(1-Y)*.5+Y*.5*(1-z),Y*.5*z,Y*.25,(1-Y)*.5+Y*.25],X=[110,310];
  const lx=l=>lerp([58,162,258,362][l],X[l>1?1:0],l===0?gone(1):l===3?gone(2):0),ly=l=>222+44*gone(l);
  let a='';
  for(const i of [0,1]){
   a+=link(210,70,X[i],118,i?C.violet:C.blue,3.6)+label(i?276:144,98,i?'No':'Sí',i?C.vt:C.blue,15,i?'start':'end');
   for(const j of [0,1]){
    const l=2*i+j,c=i?C.violet:C.blue,empty=w[l]<.004;
    a+=op(1-gone(l),link(X[i],150,lx(l),ly(l)-9,empty?C.gray:c,1.6+w[l]*5,empty?'5 5':'')+txt(lerp((X[i]+lx(l))/2+(j?18:-18),lx(l)+(j?16:-16),.7),190,j?'No':'Sí',C.muted,14,j?'start':'end'));
   }
  }
  for(let l=0;l<4;l++){
   const c=l>1?C.violet:C.blue,empty=w[l]<.004;
   a+=op(1-gone(l),dot(lx(l),ly(l),9,empty?C.paper:c,empty?(dead(l)>.5?C.red:C.goldLine):C.paper,empty?2.2:1.5)+op(mark*(empty?1:0),dead(l)>.5?no(lx(l),ly(l),C.red,11)+label(lx(l),ly(l)+30,'imposible',C.red,14):label(lx(l),ly(l)+30,'0 por ahora',C.gold,14)));
  }
  for(let n=0;n<16;n++){
   const i=n%2,k=n>>1,second=Y>.5?(i?(k%2?3:2):(((k*5)%8+.5)/8<z?1:0)):(i?3:0),late=n*.018;
   const u=clamp((fall-late)/.7),v=clamp((fall-1-late)/.7),s0=[210+((n%8)-3.5)*11,38+(n>>3)*0];
   const at=v>0?(v<1?onLink(X[i],150,lx(second),ly(second)-9,ease(v)):[lx(second)+((k%4)-1.5)*11,ly(second)+15+(k>>2)*11]):u>0?(u<1?onLink(210,70,X[i],118,ease(u)):[X[i]+((k%4)-1.5)*11,163+(k>>2)*0]):null;
   if(at)a+=op(see,dot(...at,4.7,C.yellow,C.ink,1.2));
  }
  a+=node(210,57,'X',C.ink,C.y,18,19)+[0,1].map(i=>node(X[i],134,Y>.5?'Y':'X',i?C.vt:C.blue,C.paper,17,18)).join('');
  let r='';
  ['Sí, sí','Sí, no','No, sí','No, no'].forEach((name,l)=>{
   const y=52+46*l,c=l>1?C.violet:C.blue,ink=l>1?C.vt:C.blue,empty=w[l]<.004;
   r+=op(1-gone(l)*.85,label(30,y+18,name,C.ink,16,'start')+rect(98,y+3,200,20,C.light,'none',0,4)+rect(98,y+3,200*w[l]*clamp(fall-1),20,c,'none',0,4)+label(392,y+19,fall<1.5?'':empty?(mark>.5?(dead(l)>.5?'imposible':'0 por ahora'):'0'):fmt(w[l],3),empty&&mark>.5?(dead(l)>.5?C.red:C.gold):ink,15,'end'));
  });
  const H=-sum(w.map(p=>p>0?p*Math.log2(p):0));
  r+=op(clamp(fall-1),line(30,240,392,240,C.line,1.2)+label(30,265,'Entropía de la ley final',C.ink,16,'start')+label(392,265,bits(H),C.gold,16,'end'));
  return [frame(Y>.5?'Dos preguntas distintas':'La misma pregunta dos veces',a,prune>.5?(Y>.5?'La poda no encuentra nada que borrar':'Sin las ramas imposibles'):''),frame('Historias y pesos',r,'')];
 },
 read({q2,z,cut}){
  if(q2[1]<.5)return cut[1]>.5?'Quedan <b>dos hojas equiprobables</b>. Podar no cambió la ley y repetir X aporta 0 bits.':'Las historias contradictorias tienen <b>fibra vacía</b>. Ninguna ley puede darles peso.';
  return z===0||z===1?`La hoja «sí, ${z?'sí':'no'}» pesa cero con esta ley, pero otra ley podría alcanzarla. <b>No está muerta</b>.`:'Las cuatro historias son posibles. <b>No hay nada que podar</b>.';
 },
 goal:({q2,z,cut})=>q2[1]>.5&&(z===0||z===1)&&cut[1]>.5
});

// Dos árboles para las mismas cuatro hojas. La gráfica compara su costo medio con la entropía.
const root=[210,58],flat={I:[108,132],J:[312,132],A:[56,212],B:[160,212],C:[260,212],D:[364,212]},tall={I:[246,116],J:[302,170],A:[96,116],B:[186,170],C:[244,224],D:[360,224]};
const lucky=list(40,i=>((i+.5)*.6180339887)%1),costs=[()=>2,p=>2.5-1.5*p],floor=p=>h2(p)+1.5*(1-p);
const strategy=scene({
 params:[pick('tr','Árbol',['Equilibrado','Salida temprana']),range('p','Peso de A',0,1,1/60,v=>fmt(v,3))],action:{name:'Buscar 40 veces',key:'sim',ms:5200},
 start:{tr:[1,0],p:.5,sim:0,c1:0,c2:0,hh:0},free:{sim:0,c1:1,c2:1,hh:1},poster:4,
 beats:[
  {ms:5000,to:{sim:u=>u,c1:1},win:{c1:[.7,1]}},
  {ms:2600,to:{tr:[0,1],sim:0,c2:1},win:{sim:[0,.05],c2:[.6,1]}},
  {ms:5000,to:{sim:u=>u}},
  {ms:3400,to:{sim:0,p:.1},win:{sim:[0,.05],p:[.1,1]}},
  {ms:3000,to:{p:1/3}},
  {ms:4200,to:{hh:1,p:.5},win:{hh:[0,.5],p:[.5,1]}}
 ],
 draw({tr,p,sim,c1,c2,hh}){
  const t=tr[1],m=[p,(1-p)/2,(1-p)/4,(1-p)/4],at=Object.fromEntries(Object.keys(flat).map(k=>[k,mid(flat[k],tall[k],t)])),pa=mid(at.I,root,t),pj=mid(root,at.I,t);
  const edges=[[root,at.I,lerp(m[0]+m[1],1-m[0],t),C.blue],[pa,at.A,m[0],C.blue],[at.I,at.B,m[1],C.blue],[pj,at.J,m[2]+m[3],C.violet],[at.J,at.C,m[2],C.violet],[at.J,at.D,m[3],C.violet]];
  let a=edges.map(([[x,y],[X,Y],w,c])=>link(x,y,X,Y,w>.002?c:C.gray,1.4+6*w,w>.002?'':'4 5')).join('');
  a+=dot(...at.I,7,C.blue)+dot(...at.J,7,C.violet)+dot(...root,10,C.yellow,C.ink,2);
  a+=['A','B','C','D'].map((k,i)=>node(at[k][0],at[k][1]+2,k,i<2?C.blue:C.vt,i<2?C.b:C.v,15,16)+label(at[k][0],at[k][1]+35,fmt(m[i],3),i<2?C.blue:C.vt,14)).join('');
  const early=t>.5,routes={A:early?[root,at.A]:[root,at.I,at.A],B:[root,at.I,at.B],C:early?[root,at.I,at.J,at.C]:[root,at.J,at.C],D:early?[root,at.I,at.J,at.D]:[root,at.J,at.D]};
  let asked=0,done=0;
  if(sim>0)lucky.forEach((u,i)=>{
   const k=u<m[0]?'A':u<m[0]+m[1]?'B':u<m[0]+m[1]+m[2]?'C':'D',r=routes[k],s=(sim-i/40*.66)/.11;
   if(s<=0)return;
   const leg=Math.floor(s),n=r.length-1;
   if(s>=n){asked+=n;done++;return}
   a+=dot(...onLink(...r[leg],...r[leg+1],ease(s-leg)),5.4,C.yellow,C.ink,1.3);
  });
  const {x,y,art}=axes({y1:2.5,xt:[0,.25,.5,.75,1],yt:[0,.5,1,1.5,2,2.5],margin:[46,46,384,226],xLabel:'p'});
  const L=[2,costs[1](p)],Hh=floor(p);
  let r=art+line(x(p),y(0),x(p),y(2.5),C.gray,1.2,'5 5');
  r+=op(c1,curve(q=>[x(q),y(2)],0,1,C.blue,early?2.2:4,2)+tag(x(.86),y(2)-11,'equilibrado',C.blue,14));
  r+=op(c2,curve(q=>[x(q),y(costs[1](q))],0,1,C.violet,early?4:2.2,2)+tag(x(.8),y(costs[1](.8))-13,'temprana',C.vt,14));
  r+=op(hh,curve(q=>[x(q),y(floor(q))],0,1,C.ink,3,120)+tag(x(.17),y(floor(.17))+27,'entropía',C.ink,14)+dot(x(p),y(Hh),6,C.ink));
  r+=op(c1,dot(x(p),y(2),early?5:7,C.blue))+op(c2,dot(x(p),y(L[1]),early?7:5,C.violet));
  const now=L[early?1:0];
  return [frame(early?'Una salida temprana':'Árbol equilibrado',a,sim>0?`${done} búsquedas, ${done?fmt(asked/done):'0,00'} preguntas en promedio`:`${fmt(now,3)} preguntas en promedio`),frame('Costo medio según el peso de A',r,hh>.5?`Entropía ${fmt(Hh,3)}, costo ${fmt(now,3)}`:'Preguntas por búsqueda')];
 },
 read({p}){const L=costs[1](p),gap=Math.abs(2-L),nu=Math.abs(gap-1)<1e-9?'pregunta':'preguntas';return `Ambos árboles aportan <b>${bits(floor(p))}</b>. ${gap<1e-9?'Los dos requieren exactamente <b>2 preguntas en promedio</b>.':`La salida temprana ${L<2?'ahorra':'cuesta'} ${fmt(gap,3)} ${nu} ${L>2?'más ':''}en promedio.`}`},
 goal:({p,tr})=>tr[1]>.5&&Math.abs(p-.5)<1e-6
});
export const strategies={graft,split,pruning,strategy};
