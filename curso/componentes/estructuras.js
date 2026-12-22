// Capítulo 3. Preguntas, particiones, complejo bar y versión cuántica por bloques.
import {C,PI,rn,clamp,lerp,ease,phase,h2,fmt,bits,natural,list,sum,hot,which,blend,txt,label,tag,mathText,rect,dot,path,chain,line,curve,op,move,halo,arrow,along,mid,node,brace,no,rgb,heat,onHeat,frame,axes,range,pick} from './dibujo.js';
import {scene} from './guion.js';
const near=(x,y,e=.006)=>Math.abs(x-y)<e;

// Cuatro cartas. Cada pregunta es una manera de agruparlas.
const ranks='AKAK',suits='♠♣♥♦';
function card(x,y,i,s=1){
 const c=i>1?C.heart:C.pip;
 return move(x,y,rect(-22,-30,44,60,C.card,C.gray,1.3,6)+label(-12,-13,ranks[i],c,15)+txt(0,17,suits[i],c,29),s);
}
const deck={palo:{at:[210,72],name:'Palo',groups:[[0],[1],[2],[3]]},color:{at:[92,160],name:'Color',groups:[[0,1],[2,3]]},valor:{at:[328,160],name:'Valor',groups:[[0,2],[1,3]]},nada:{at:[210,246],name:'Sin pregunta',groups:[[0,1,2,3]]}};
const couples=[['palo','color'],['color','valor'],['palo','valor']],colNames=[[...suits],['Negro','Rojo'],[...suits]],rowNames=[['Negro','Rojo'],['A','K'],['A','K']];
const cell=(k,i)=>[k===1?(i>1?1:0):i,k===0?(i>1?1:0):i%2];
const colX=(k,c)=>k===1?173+152*c:135+76*c,rowY=r=>124+82*r;
const variables=scene({
 params:[pick('pair','Dos preguntas',['Palo y color','Color y valor','Palo y valor'])],
 start:{pair:[1,0,0],show:0,deal:0,mark:0,prod:0},free:{show:1,deal:1,mark:1,prod:1},poster:2,
 beats:[
  {ms:1700,to:{show:1}},
  {ms:2400,to:{deal:1}},
  {ms:1500,to:{mark:1}},
  {ms:2600,to:{pair:[0,1,0]}},
  {ms:1700,to:{prod:1}},
  {ms:2600,to:{pair:[0,0,1]}}
 ],
 draw({pair,show,deal,mark,prod}){
  const k=which(pair),[one,two]=couples[k];
  let a='';
  const join=(p,q,on)=>{const [x,y]=deck[p].at,[X,Y]=deck[q].at;return arrow(x,y,X,Y,on?C.goldLine:C.gray,on?3.4:1.5,on?41:41,on?11:8)};
  const fixes=k!==1;
  a+=join('palo','color',mark>.5&&k===0)+join('palo','valor',mark>.5&&k===2)+join('color','nada')+join('valor','nada');
  for(const [id,{at:[x,y],name,groups}] of Object.entries(deck)){
   const first=id===one,second=id===two,o=deal>.5&&(first||second),edge=o?(first?C.blue:C.violet):C.line,gap=8,cw=17,w=groups.length*gap+4*cw+6;
   if(id==='palo')a+=op(prod,rect(x-w/2-9,y-32,w+18,60,'none',C.goldLine,2.6,15));
   a+=rect(x-w/2-3,y-26,w+6,48,C.paper,edge,o?2.6:1.3,11);
   let X=x-w/2+gap;
   for(const g of groups){
    a+=rect(X-3,y-21,g.length*cw+4,38,C.card,C.line,1,6);
    for(const i of g){a+=txt(X+cw/2-1,y-5,ranks[i],i>1?C.heart:C.pip,13)+txt(X+cw/2-1,y+12,suits[i],i>1?C.heart:C.pip,16);X+=cw}
    X+=gap;
   }
   a+=id==='nada'?txt(x,y+37,name,C.muted,14):tag(x+(id==='palo'?w/2+30:0),y+(id==='palo'?5:-34),name,o?(first?C.blue:C.vt):C.muted,16);
  }
  // Tabla de pares. Cada carta cae en la casilla que forman sus dos respuestas.
  let r='';
  const grid=op(deal,[0,1,2].map(m=>{
   const n=colNames[m].length,w=m===1?146:70;
   return op(pair[m],colNames[m].map((c,i)=>m===1?label(colX(m,i),72,c,i?C.red:C.ink,16):rect(colX(m,i)-14,50,28,28,C.card,'none',0,6)+label(colX(m,i),72,c,i>1?C.heart:C.pip,22)).join('')+rowNames[m].map((q,j)=>label(m===1?88:88,rowY(j)+6,q,m===0&&j?C.red:C.ink,16,'end')).join('')+colNames[m].map((c,i)=>[0,1].map(j=>{const full=list(4,z=>z).some(z=>{const [x,y]=cell(m,z);return x===i&&y===j});return rect(colX(m,i)-w/2,rowY(j)-38,w,76,full?C.b:C.light,'none',0,5)+(full?'':op(mark,mathText(colX(m,i),rowY(j)+8,'∅',C.gray,22)))}).join('')).join(''));
  }).join(''));
  r+=grid;
  r+=list(4,i=>{const x=blend(pair,m=>colX(m,cell(m,i)[0])),y=blend(pair,m=>rowY(cell(m,i)[1])),go=phase(deal,i*.12,i*.12+.6);return op(phase(show,i*.18,i*.18+.4),card(lerp(75+90*i,x,go),lerp(150,y,go),i,lerp(1.45,1.02,go)))}).join('');
  return [frame('Lo que distingue cada pregunta',a,''),frame(deal<.5?'Cuatro cartas':'Pares de respuestas',r,deal<.5?'Una de cada palo':`Ocurren 4 de ${colNames[k].length*2} pares`)];
 },
 read:({pair})=>['El palo determina el color. La segunda pregunta aporta <b>0 bits</b> una vez conocido el palo.','Ocurren las cuatro combinaciones. Si las cartas son equiprobables, el valor y el color son <b>independientes</b> y juntos equivalen al palo.','En esta baraja de cuatro cartas el palo también determina el valor. <b>Solo ocurren cuatro pares.</b>'][which(pair)],
 goal:({pair})=>pair[1]>.5
});

// Particiones de tres puntos, codificadas por las parejas que quedan unidas: 12, 13 y 23.
const parts=[[1,1,1],[1,0,0],[0,1,0],[0,0,1],[0,0,0]],partName=['1','A','B','C','0'],latt=[[210,60],[74,146],[210,146],[346,146],[210,232]];
const pairsOf=[[0,1],[0,2],[1,2]],pointAt=[[100,206],[320,206],[210,74]];
const meet=(p,q)=>p.map((x,i)=>Math.min(x,q[i])),union=(p,q)=>p.map((x,i)=>Math.max(x,q[i])),closure=e=>sum(e.map(x=>x>.5?1:0))>=2?[1,1,1]:e.map(x=>x>.5?1:0);
const find=e=>parts.findIndex(p=>p.every((x,i)=>x===e[i]));
const diamond=scene({
 params:[pick('P','Partición P',partName),pick('o','Operación',['∧ encuentro','∨ reunión']),pick('Q','Partición Q',partName)],
 start:{P:hot(1,5),Q:hot(2,5),o:[1,0],see:0,pq:0,res:0,side:0},free:{see:1,pq:1,res:1,side:0},poster:1,
 beats:[
  {ms:2200,to:{see:1}},
  {ms:3000,to:{pq:1,res:1},win:{pq:[0,.45],res:[.5,1]}},
  {ms:4200,to:{P:hot(2,5),Q:hot(3,5),o:[0,1],res:u=>u<.12?1-u/.12:ease((u-.35)/.65)},win:{P:[.1,.3],Q:[.1,.3],o:[.1,.12]}},
  {ms:3200,to:{P:hot(1,5),Q:hot(0,5),o:[1,0],side:1,res:u=>u<.12?1-u/.12:ease((u-.5)/.5)},win:{P:[.12,.45],Q:[.12,.45],o:[.1,.12],side:[.1,.12]}},
  {ms:3200,to:{P:hot(4,5),Q:hot(4,5),o:[0,1],side:2,res:u=>u<.12?1-u/.12:ease((u-.5)/.5)},win:{P:[.12,.45],Q:[.12,.45],o:[.1,.12],side:[.1,.12]}},
  {ms:1800,to:{side:3}}
 ],
 draw({P,Q,o,see,pq,res,side}){
  const p=which(P),q=which(Q),up=o[1]>.5,E=list(3,i=>blend(P,j=>parts[j][i])),F=list(3,i=>blend(Q,j=>parts[j][i]));
  const raw=up?union(parts[p],parts[q]):meet(parts[p],parts[q]),R=up?closure(raw):raw,z=find(R);
  const mini=(e,s,c)=>{const m=[[-10,8],[10,8],[0,-10]];return pairsOf.map(([i,j],n)=>op(e[n],line(m[i][0]*s,m[i][1]*s,m[j][0]*s,m[j][1]*s,c,4.5*s))).join('')+m.map(([x,y])=>dot(x*s,y*s,3.4*s,C.ink,C.paper,1)).join('')};
  let a='';
  for(const i of [1,2,3])for(const j of [0,4])a+=op(phase(see,.3,.9),line(...latt[i],...latt[j],C.line,1.6));
  latt.forEach(([x,y],i)=>{
   const isR=side>2.5?(i===1||i===4):i===z,w=side>2.5?1:res;
   a+=op(phase(see,i*.12,i*.12+.4),(isR?halo(x,y,38,C.yellow,.55*w):'')+dot(x,y,27,C.paper,C.gray,1.5)+move(x,y,mini(parts[i],1.05,C.goldLine))+label(x+45,y+6,partName[i],C.ink,18));
   if(pq&&side<2.5)a+=op(pq*P[i],`<circle cx="${x}" cy="${y}" r="29" fill="none" stroke="${C.blue}" stroke-width="3.4"/>`)+op(pq*Q[i],`<circle cx="${x}" cy="${y}" r="34" fill="none" stroke="${C.violet}" stroke-width="3.4"/>`);
  });
  let r='';
  if(side>2.5){
   [[0,[1,0,0],'Lado izquierdo','A'],[1,[0,0,0],'Lado derecho','0']].forEach(([i,e,t,n])=>{const x=110+200*i;r+=label(x,72,t,C.muted,16)+move(x,136,mini(e,3.1,C.yellow))+mathText(x,212,n,C.ink,30)});
   r+=mathText(210,150,'≠',C.red,40);
  }else{
   const off=(i,j,d)=>{const [x,y]=pointAt[i],[X,Y]=pointAt[j],l=Math.hypot(X-x,Y-y);return [[x+(Y-y)/l*d,y-(X-x)/l*d],[X+(Y-y)/l*d,Y-(X-x)/l*d]]};
   pairsOf.forEach(([i,j],n)=>{
    const forced=up&&R[n]&&!raw[n],w=R[n]?(forced?phase(res,.5,1):phase(res,0,.5)):0;
    r+=op(w?1:0,line(...pointAt[i],...mid(pointAt[i],pointAt[j],w),C.yellow,24));
    if(forced)r+=op(phase(res,.55,.75),tag(mid(pointAt[i],pointAt[j])[0],mid(pointAt[i],pointAt[j])[1]-20,'por transitividad',C.gold,15));
    r+=op(pq*E[n],chain(off(i,j,5),C.blue,4.2))+op(pq*F[n],chain(off(i,j,-5),C.violet,4.2));
   });
   r+=pointAt.map(([x,y],i)=>node(x,y,i+1,C.ink,C.paper,22,21)).join('');
   r+=op(pq,label(28,66,'P = '+partName[p],C.blue,16,'start')+label(392,66,'Q = '+partName[q],C.vt,16,'end'));
   r+=op(res,mathText(210,262,`${partName[p]} ${up?'∨':'∧'} ${partName[q]} = ${partName[z]}`,C.ink,24));
  }
  const text=side>2.5?'A ∧ (B ∨ C) ≠ (A ∧ B) ∨ (A ∧ C)':side>1.5?'(A ∧ B) ∨ (A ∧ C) = 0 ∨ 0':side>.5?'A ∧ (B ∨ C) = A ∧ 1':up?'La reunión une y encadena':'El encuentro conserva lo común';
  return [frame('Las cinco particiones de {1, 2, 3}',a,'Arriba todo unido, abajo todo separado'),frame(side>2.5?'Dos resultados distintos':'Parejas que quedan unidas',r,pq>.5?text:'')];
 },
 read({P,Q,o}){
  const p=which(P),q=which(Q),up=o[1]>.5,raw=up?union(parts[p],parts[q]):meet(parts[p],parts[q]),R=up?closure(raw):raw,z=find(R),say=['une los tres puntos','deja juntos a 1 y 2','deja juntos a 1 y 3','deja juntos a 2 y 3','separa los tres puntos'][z];
  return `<b>${partName[p]} ${up?'∨':'∧'} ${partName[q]} = ${partName[z]}</b>. El resultado ${say}.${up&&sum(R)>sum(raw)?' La unión de las dos relaciones no bastaba, faltaba cerrar por transitividad.':''}`;
 },
 goal:({P,Q,o})=>o[1]>.5&&P[0]<.5&&Q[0]<.5&&sum(closure(union(parts[which(P)],parts[which(Q)])))===3
});

// Dos bordes seguidos. Los seis términos se ordenan por columnas y se anulan de dos en dos.
const faceName=['Actuar','Combinar','Borrar'],faceTerm=['+ X·[Y]','− [XY]','+ [X]'];
const bar=scene({
 params:[pick('sel','Cara',[...faceName,'Todas'])],
 start:{sel:[0,0,0,1],f:[0,0,0],dd:0,can:0,ev:0},free:{f:[1,1,1],dd:1,can:0,ev:0},poster:3,
 beats:[
  {ms:1700,to:{f:[1,0,0]}},
  {ms:1700,to:{f:[1,1,0]}},
  {ms:1700,to:{f:[1,1,1]}},
  {ms:2600,to:{dd:1}},
  {ms:3400,to:{can:1}},
  {ms:3600,to:{ev:1}}
 ],
 draw({sel,f,dd,can,ev}){
  const cs=[C.blue,C.violet,C.goldLine],ink=[C.blue,C.vt,C.gold],bg=[C.b,C.v,C.y],X=[78,210,342];
  const dim=i=>.25+.75*Math.max(sel[3],sel[i]);
  let a='';
  for(let i=0;i<3;i++){
   const g=phase(f[i],0,.5),t=phase(f[i],.4,1),end=mid([210,74],[X[i],132],g);
   a+=op(dim(i),g>.02?path(`M210 74C210 ${rn(lerp(74,106,g))} ${rn(end[0])} ${rn(lerp(74,104,g))} ${rn(end[0])} ${rn(end[1])}`,cs[i],2.6):'')+op(dim(i)*t,rect(X[i]-58,132,116,54,bg[i],cs[i],1.6,12)+mathText(X[i],167,faceTerm[i],ink[i],23)+label(X[i],212,faceName[i].toLowerCase(),C.ink,16)+(i===1?txt(X[i],234,'pregunta las dos',C.muted,14)+txt(X[i],251,'a la vez',C.muted,14):i?txt(X[i],234,'olvida',C.muted,14)+txt(X[i],251,'la última',C.muted,14):txt(X[i],234,'responde X antes',C.muted,14)+txt(X[i],251,'de preguntar Y',C.muted,14)));
  }
  a+=rect(158,42,104,34,C.paper,C.ink,1.8,12)+mathText(210,66,'[X, Y]',C.ink,23);
  const cols=[96,210,324],rows=[96,148,200],cells=[[0,0,'+XY',1],[0,1,'−X',-1],[1,0,'−XY',-1],[1,2,'+1',1],[2,1,'+X',1],[2,2,'−1',-1]];
  let r=op((1-ev)*dd,['XY','X','1'].map((n,i)=>txt(cols[i],62,'columna '+n,C.muted,14)).join('')+[0,1,2].map(i=>op(dim(i),dot(30,rows[i],6,cs[i]))).join(''));
  r+=op(1-ev,cells.map(([i,j,n,s],z)=>{
   const mate=cells.find((c,w)=>w!==z&&c[1]===j)[0],meetY=(rows[i]+rows[mate])/2+(i<mate?-13:13)*(1-phase(can,.5,.85)),y=lerp(rows[i],meetY,phase(can,0,.45)),show=phase(dd,i*.22,i*.22+.5);
   return op(show*dim(i)*(1-phase(can,.6,.9)),move(lerp(30,cols[j],show),y,rect(-35,-18,70,36,bg[i],cs[i],1.4,18)+mathText(0,8,n,ink[i],23)));
  }).join(''));
  r+=op((1-ev)*phase(can,.75,1),cols.map(x=>mathText(x,164,'0',C.ink,34)).join('')+mathText(210,248,'0 + 0 + 0 = 0',C.ink,23));
  // La misma identidad con F = H. Son los números de la figura 2.4.
  const px=236,L=38,v=[1,.459],T=1.459;
  r+=op(ev,label(L,84,'H(X, Y)',C.ink,16,'start')+rect(L,94,T*px*phase(ev,.1,.5),30,C.yellow,C.goldLine,1.2,5)+label(L+T*px,84,'1,459 bits',C.ink,16,'end')
   +rect(L,150,v[0]*px*phase(ev,.4,.75),30,C.ink,'none',0,5)+rect(L+v[0]*px+2,150,(v[1]*px-2)*phase(ev,.65,1),30,C.violet,'none',0,5)
   +op(phase(ev,.6,1),label(L,204,'H(X) = 1,000',C.ink,16,'start')+label(L+T*px,204,'H(Y | X) = 0,459',C.vt,16,'end')+line(L+T*px,88,L+T*px,186,C.gray,1.3,'4 4')+mathText(210,250,'H(Y | X) − H(X, Y) + H(X) = 0',C.ink,20)));
  return [frame('Las tres caras de un par',a,''),frame(ev>.5?'Evaluado en la entropía':'Un segundo borde',r,ev>.5?'La regla de la cadena':can>.6?'∂₁ ∂₂ [X, Y] = 0':dd>.5?'Dos términos por cada cara':'')];
 },
 read({sel}){const k=which(sel);return ['Aplicar el primer borde a X·[Y] da <b>XY − X</b>.','El signo de la cara central invierte la diferencia y da <b>−XY + 1</b>.','La última cara conserva X y produce <b>X − 1</b>.','La suma de los seis términos es cero. Se cumple <b>∂₁ ∂₂ = 0</b>.'][k]},
 goal:({sel})=>sel[1]>.5
});

// Triángulo de leyes sobre tres puntos con curvas de nivel de la entropía.
const V=[[44,238],[376,238],[210,50]],mix3=(a,b,c)=>[a*V[0][0]+b*V[1][0]+c*V[2][0],a*V[0][1]+b*V[1][1]+c*V[2][1]],H3=p=>-sum(p.map(x=>x>0?x*Math.log2(x):0));
const levels=[.4,.8,1.1,1.35,1.52].map(h=>list(72,k=>{
 const t=2*PI*k/72,d=[Math.cos(t),Math.cos(t-2*PI/3),Math.cos(t+2*PI/3)];
 let a=0,z=Math.min(...d.map(x=>x<0?-1/3/x:9));
 for(let i=0;i<26;i++){const m=(a+z)/2;H3(d.map(x=>1/3+m*x))>h?a=m:z=m}
 return d.map(x=>1/3+a*x);
}).filter(p=>Math.min(...p)>-1e-6));
const conditional=scene({
 params:[range('p','Peso del grupo {1, 2}',0,1,.01),range('t','Fracción del punto 1',0,1,.01)],
 start:{p:.64,t:.37,gr:0,sp:0,b1:0,b2:0},free:{gr:1,sp:0,b1:1,b2:1},poster:3,
 beats:[
  {ms:1200,to:{sp:0}},
  {ms:2000,to:{gr:1}},
  {ms:3000,to:{sp:1}},
  {ms:3000,to:{b1:1,b2:1},win:{b1:[0,.45],b2:[.5,1]}},
  {ms:4600,still:.25,to:{t:u=>.37+.45*Math.sin(2*PI*u)}},
  {ms:3200,to:{p:0,sp:0},win:{sp:[0,.2]}}
 ],
 draw({p,t,gr,sp,b1,b2}){
  const m=[p*t,p*(1-t),1-p],P=mix3(...m),Lw=mix3(t,1-t,0),top=V[2];
  let a=chain(V,C.gray,1.6,C.faint)+levels.map((l,i)=>l.length>70?chain([...l,l[0]].map(q=>mix3(...q)),rgb(C.line,C.gray,.12*i),1.2):chain(l.map(q=>mix3(...q)),'none',0)).join('');
  a+=op(gr,line(...top,...Lw,C.muted,1.8,'5 5')+line(V[0][0],V[0][1],V[1][0],V[1][1],C.violet,3.6)+dot(...Lw,6.5,C.violet)+line(P[0],P[1],392,P[1],C.gray,1.1,'3 5')+tag(394,(P[1]+238)/2+5,'1 − p',C.muted,14,'end'));
  const gA=mid(P,Lw,sp),gB=mid(P,top,sp);
  a+=op(sp,dot(...gA,6+14*Math.sqrt(p),C.v,C.violet,2)+dot(...gB,6+14*Math.sqrt(1-p),C.b,C.blue,2)+txt(gA[0],gA[1]+5,p>.12?fmt(p):'',C.vt,13)+txt(gB[0],gB[1]+5,1-p>.12?fmt(1-p):'',C.blue,13));
  a+=dot(...P,8.5,C.yellow,C.ink,2)+tag(P[0]+(P[1]<78?-18:17),P[1]+(P[1]<78?4:-10),'P',C.ink,18);
  a+=label(28,254,'1',C.ink,17)+label(392,254,'2',C.ink,17)+label(240,58,'3',C.ink,17);
  // Condicionar es volver a escalar cada grupo para que sus columnas sumen uno.
  const S=112,by=170,X=[72,136,286],w=48,hs=[lerp(m[0],p>0?t:0,sp),lerp(m[1],p>0?1-t:0,sp),lerp(m[2],p<1?1:0,sp)];
  let r=line(40,by,350,by,C.muted,1.2)+line(40,by-S,350,by-S,C.line,1.1,'4 5')+txt(364,by-S+5,'1',C.muted,14);
  r+=hs.map((h,i)=>rect(X[i]-w/2,by-h*S,w,h*S,i<2?C.v:C.b,i<2?C.violet:C.blue,1.6)+label(X[i],by-h*S-7,fmt(h,3),i<2?C.vt:C.blue,14)+txt(X[i],by+17,i+1,C.ink,15)).join('');
  r+=op(gr,brace(48,160,by+22,C.vt)+brace(262,310,by+22,C.blue)+label(104,by+45,'peso '+fmt(p),C.vt,14)+label(286,by+45,'peso '+fmt(1-p),C.blue,14));
  const px=336/Math.log2(3),A=h2(p),B2=p*h2(t);
  r+=rect(42,232,336,20,C.light,'none',0,4)+rect(42,232,A*px*b1,20,C.ink,'none',0,4)+rect(42+A*px+2,232,Math.max(0,B2*px-2)*b2,20,C.violet,'none',0,4);
  r+=op(b1,label(42,271,'h₂(p) = '+fmt(A,3),C.ink,14,'start'))+op(b2,label(210,271,'+ p·h₂ = '+fmt(B2,3),C.vt,14)+label(378,271,'= '+bits(A+B2),C.ink,14,'end'));
  return [frame('Las leyes sobre tres resultados',a,'Las curvas unen leyes de igual entropía'),frame(sp>.5?'Cada grupo vuelve a sumar 1':'Masas de la ley P',r,'')];
 },
 read:({p,t})=>p>0?`El grupo pesa <b>${fmt(p)}</b> y su ley condicionada es (${fmt(t)}, ${fmt(1-t)}, 0). La entropía total es <b>${bits(h2(p)+p*h2(t))}</b>.`:'El grupo tiene masa cero. Su reparto interior es hipotético y su aporte ponderado vale <b>0</b>.',
 handles:[{panel:0,name:'Ley P',at:({p,t})=>mix3(p*t,p*(1-t),1-p),set(s,x,y){const p=clamp(1-(238-y)/188),l=210*(1-p);return p>.02?{p,t:clamp((376-(x-l)/p)/332)}:{p}},key:(s,dx,dy)=>({p:clamp(s.p-dy*.02),t:clamp(s.t-dx*.02)})}],
 goal:({p,t})=>h2(p)+p*h2(t)>1.5844
});
export const structures={variables,diamond,bar,conditional};

// Cada ventana liga un par de columnas con un par de filas. Lo que queda conectado comparte la misma constante.
const gx=i=>86+84*(i-1),gy=j=>214-66*(j-1),sub='₀₁₂₃₄';
const vertices=(c1,c2)=>[...list(c1,i=>[i+1,1]),...list(c2-c1+1,i=>[c1+i,2]),...list(5-c2,i=>[c2+i,3])];
const windowsOf=(c1,c2)=>vertices(c1,c2).map(([a,b],k)=>({a,b,k})).filter(w=>w.a<4&&w.b<3);
function linked(ws){
 const X=[0,0,0,0],Y=[0,0,0];
 if(!ws.length)return {X,Y};
 X[ws[0].a]=1;
 for(let n=0;n<6;n++)for(const {a,b} of ws)if(X[a]||Y[b]){X[a]=1;Y[b]=1}
 return {X,Y};
}
const windows=scene({
 params:[{...range('c1','Primer ascenso en la columna',1,4,1,natural),with:(s,v)=>s.c2<v?{c2:v}:{}},{...range('c2','Segundo ascenso en la columna',1,4,1,natural),with:(s,v)=>s.c1>v?{c1:v}:{}}],
 start:{c1:2,c2:4,pos:0,win:0,net:0},free:{pos:5,win:1,net:1},poster:3,
 beats:[
  {ms:2000,to:{win:1,net:1},win:{win:[0,.5],net:[.4,1]}},
  {ms:2000,to:{pos:1}},
  {ms:2000,to:{pos:2}},
  {ms:2000,to:{pos:3}},
  {ms:2200,to:{pos:5}},
  {ms:6200,to:{c1:1,c2:1,pos:u=>u<.12?5*(1-ease(u/.12)):5*(u-.12)/.88},win:{c1:[.08,.12],c2:[.08,.12]}}
 ],
 draw({c1,c2,pos,win,net}){
  const r1=Math.round(c1),r2=Math.max(r1,Math.round(c2)),route=[[1,1],[c1,1],[c1,2],[c2,2],[c2,3],[4,3]],walk=along(route,pos/5),ws=windowsOf(r1,r2),seen=ws.filter(w=>w.k<=pos+.02);
  let a='';
  for(let i=1;i<=4;i++)for(let j=1;j<=3;j++)a+=rect(gx(i)-39,gy(j)-30,78,60,C.light,'none',0,4);
  const [wx,wy]=[Math.min(walk[0],3),Math.min(walk[1],2)],inside2=1-clamp((walk[0]-3)*2)-clamp((walk[1]-2)*2),o=win*clamp(inside2);
  a+=op(o,[[0,0],[1,0],[0,1]].map(([i,j])=>rect(gx(wx+i)-39,gy(wy+j)-30,78,60,C.b,'none',0,4)).join('')+rect(gx(wx)-42,gy(wy+1)-33,168,132,'none',C.blue,3,9));
  a+=list(4,i=>txt(gx(i+1),264,'x'+sub[i+1],C.muted,16)).join('')+list(3,j=>txt(24,gy(j+1)+5,'y'+sub[j+1],C.muted,16)).join('');
  const line2=route.map(([i,j])=>[gx(i),gy(j)]);
  a+=chain(line2,C.gray,1.8,'none','4 5')+chain(partial2(line2,pos/5),C.ink,3.2)+vertices(r1,r2).map(([i,j])=>dot(gx(i),gy(j),4.5,C.gray)).join('');
  a+=dot(gx(walk[0]),gy(walk[1]),9,C.yellow,C.ink,2);
  const {X,Y}=linked(seen),nx=i=>[78+132*(i-1),92],ny=j=>[144+132*(j-1),204];
  let r=label(210,54,'Pares de columnas',C.muted,14)+label(210,252,'Pares de filas',C.muted,14);
  r+=op(net,ws.map(w=>{const g=w.k===0?1:phase(pos,w.k-.55,w.k),p=nx(w.a),q=ny(w.b);return g>.02?line(p[0],p[1]+22,...mid([p[0],p[1]+22],[q[0],q[1]-22],g),C.blue,4):''}).join(''));
  const pill=([x,y],name,on)=>rect(x-54,y-22,108,44,on?C.b:C.paper,on?C.blue:C.gray,on?2:1.4,22)+label(x-14,y+6,name,on?C.blue:C.muted,17)+(on?mathText(x+32,y+7,'λ',C.blue,22):txt(x+32,y+6,'¿?',C.red,16));
  r+=[1,2,3].map(i=>pill(nx(i),`x${sub[i]} x${sub[i+1]}`,net&&X[i])).join('')+[1,2].map(j=>pill(ny(j),`y${sub[j]} y${sub[j+1]}`,net&&Y[j])).join('');
  const miss=5-sum(X)-sum(Y);
  return [frame('Un camino sobre la tabla',a,seen.length&&o>.5?`Ventana con origen en (${seen.at(-1).a}, ${seen.at(-1).b})`:win<.5?'Empieza en la esquina (1, 1)':'El borde ya no tiene ventanas'),frame('Qué pares comparten constante',r,miss?(miss===1?'Falta comparar un par':`Faltan ${miss} pares`):'Los cinco pares llevan el mismo λ')];
 },
 read({c1,c2}){
  const ws=windowsOf(Math.round(c1),Math.max(Math.round(c1),Math.round(c2))),{X,Y}=linked(ws),out=[...[1,2,3].filter(i=>!X[i]).map(i=>`x${sub[i]}x${sub[i+1]}`),...[1,2].filter(j=>!Y[j]).map(j=>`y${sub[j]}y${sub[j+1]}`)];
  return out.length?`El camino abre ${ws.length} ${ws.length===1?'ventana':'ventanas'} y deja sin comparar <b>${out.join(', ')}</b>. Ahí caben cociclos distintos de Shannon.`:`Las ${ws.length} ventanas enlazan los cinco pares. Pasa por (3, 2) y queda <b>una sola constante</b>.`;
 },
 goal({c1,c2}){const {X,Y}=linked(windowsOf(Math.round(c1),Math.max(Math.round(c1),Math.round(c2))));return sum(X)+sum(Y)===4}
});
function partial2(ps,u){
 if(u<=0)return [];
 const l=[0];for(let i=1;i<ps.length;i++)l[i]=l[i-1]+Math.hypot((ps[i][0]-ps[i-1][0])/84,(ps[i][1]-ps[i-1][1])/66);
 const goal=u*l.at(-1),out=[ps[0]];
 for(let i=1;i<ps.length;i++){if(l[i]<=goal)out.push(ps[i]);else{const d=l[i]-l[i-1];out.push(mid(ps[i-1],ps[i],d?(goal-l[i-1])/d:0));break}}
 return out;
}

// En un cuadrado la forma está fijada. En la diagonal cualquier función nula en los extremos es admisible.
const sx=i=>140+51*i,sy=j=>224-51*j;
const freeCurve=(f1,f2,f3)=>{const q=[f1/.1875,f2/.25,f3/.1875];return p=>p*(1-p)*(q[0]*8*(p-.5)*(p-.75)-q[1]*16*(p-.25)*(p-.75)+q[2]*8*(p-.25)*(p-.5))};
const chartF=()=>axes({y1:2,yt:[0,.5,1,1.5,2],xt:[0,.25,.5,.75,1],xLabel:'p',margin:[46,48,384,229]});
const knob=(k,p,name,when)=>({panel:1,name,at:s=>when(s)?[46+338*p,229-90.5*s[k]]:null,set:(s,x,y)=>({[k]:clamp((229-y)/90.5,0,2)}),key:(s,dx,dy)=>({[k]:clamp(s[k]+(dx+dy)*.05,0,2)})});
const supports=scene({
 params:[range('l1','Escala λ₁',0,2,.05),range('l2','Escala λ₂',0,2,.05),pick('dg','Segundo bloque',['Cuadrado','Diagonal'])],loose:['f1','f2','f3'],
 start:{l1:1,l2:1.7,dg:[1,0],f1:1.2,f2:.5,f3:1.45,box:0,ell:0,cv:0},free:{box:1,ell:1,cv:1},poster:2,
 beats:[
  {ms:1700,to:{box:1}},
  {ms:1900,to:{ell:1}},
  {ms:2000,to:{cv:1}},
  {ms:4600,still:.25,to:{l1:u=>1+.6*Math.sin(2*PI*u),l2:u=>1.7-1.1*Math.sin(PI*u)**2}},
  {ms:2800,to:{dg:[0,1]}},
  {ms:5200,still:.5,to:{f1:u=>1.2-.9*Math.sin(PI*u)**2,f2:u=>.5+1.2*Math.sin(PI*u)**2,f3:u=>1.45-1.1*Math.sin(1.5*PI*u)**2*(1-u)}}
 ],
 draw({l1,l2,dg,f1,f2,f3,box,ell,cv}){
  const d=dg[1];let a='';
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=sx(i),y=sy(j),u=i<2&&j<2,v=i>1&&j>1,lost=v&&i!==j,o=u?phase(box,0,.5):v?phase(box,.4,1)*(lost?1-d:1):0;
   a+=rect(x-24,y-24,48,48,C.light,'none',0,4)+op(o,rect(x-24,y-24,48,48,u?C.b:C.y,'none',0,4)+dot(x,y,6,u?C.blue:C.goldLine));
   if(!i)a+=txt(x-38,y+6,'y'+sub[j+1],C.muted,16,'end');
   if(!j)a+=txt(x,y+44,'x'+sub[i+1],C.muted,16);
  }
  const L2=(i,j,c)=>path(`M${sx(i)-27} ${sy(j)-78}h54v51h51v54h-105z`,c,3);
  a+=op(ell,L2(0,0,C.blue)+op(1-d,L2(2,2,C.goldLine))+op(d,no(sx(2.5),sy(2.5),C.red,11)));
  const {x,y,art}=chartF(),free=freeCurve(f1,f2,f3),F=p=>(1-d)*l2*h2(p)+d*free(p);
  let r=art+op(cv,curve(p=>[x(p),y(l1*h2(p))],0,1,C.blue,3.4,100)+curve(p=>[x(p),y(F(p))],0,1,C.goldLine,3.4,100));
  r+=op(cv,dot(x(.5),y(l1),6,C.blue)+op(1-d,dot(x(.5),y(l2),6,C.yellow,C.goldLine,2))+op(d,[f1,f2,f3].map((f,i)=>dot(x(.25*(i+1)),y(f),6,C.yellow,C.goldLine,2)).join('')));
  r+=op(cv,tag(x(.5),y(l1)+25,'λ₁ h₂',C.blue,16)+op(1-d,tag(x(.5),y(l2)-14,'λ₂ h₂',C.gold,16))+op(d,tag(x(.5),y(1.86),'forma libre',C.gold,16)));
  return [frame('Leyes admitidas en cada bloque',a,''),frame('Funciones que cumplen la regla',r,d>.5?'Infinitos grados de libertad':'Dos constantes independientes')];
 },
 read:({l1,l2,dg})=>dg[1]>.5?'En la diagonal basta anularse en 0 y 1. Arrastra los tres puntos dorados y siempre obtienes un cociclo. Hay <b>infinitos grados de libertad</b>.':`Cada cuadrado fija la forma de la entropía binaria. Quedan <b>dos constantes independientes</b>, aquí ${fmt(l1)} y ${fmt(l2)}.`,
 handles:[knob('l1',.5,'Escala λ₁',()=>true),knob('l2',.5,'Escala λ₂',s=>s.dg[1]<.5),knob('f1',.25,'Valor en un cuarto',s=>s.dg[1]>.5),knob('f2',.5,'Valor en un medio',s=>s.dg[1]>.5),knob('f3',.75,'Valor en tres cuartos',s=>s.dg[1]>.5)],
 goal:({l1,l2,dg})=>dg[0]>.5&&Math.abs(l1-l2)<1e-9&&l1>0
});

// Matriz diagonal de cuatro casillas en dos bloques.
function blocks(v,x=60,y=54,q=48){
 let a='';
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const z=i===j?v[i]:0,same2=(i>>1)===(j>>1),fill=i===j?heat(z,i<2?C.blue:C.violet):same2?C.light:C.faint;
  a+=rect(x+q*j+1.5,y+q*i+1.5,q-3,q-3,fill,'none',0,3)+(same2?txt(x+q*j+q/2,y+q*i+q/2+5,z>.004?fmt(z,2):'0',z>.004?onHeat(fill):C.gray,14):'');
 }
 return a+[0,1].map(i=>rect(x+2*q*i,y+2*q*i,2*q,2*q,'none',i?C.violet:C.blue,2.4,5)).join('');
}
const HV=v=>-sum(v.map(x=>x>0?x*Math.log2(x):0));
const blocktrace=scene({
 params:[range('p','Peso del bloque A',0,1,.01),range('t','Reparto interno de A',0,1,.01)],
 start:{p:.6,t:1,tr:0,en:0},free:{tr:1,en:1},poster:3,
 beats:[
  {ms:1200,to:{p:.6}},
  {ms:2000,to:{tr:1}},
  {ms:1800,to:{en:1}},
  {ms:3400,to:{t:.5}},
  {ms:4800,still:.75,to:{t:u=>.5+.5*Math.sin(2*PI*u)*(u<.5?1:.7)}}
 ],
 draw({p,t,tr,en}){
  const v=[p*t,p*(1-t),1-p,0],S=HV(v),S0=h2(p),pur=sum(v.map(x=>x*x));
  let a=blocks(v);
  a+=op(tr,[0,1].map(i=>{const y=54+96*i,c=i?C.violet:C.blue,k=i?C.vt:C.blue;return path(`M262 ${y+6}h9v${84}h-9`,c,2.2)+label(284,y+38,'Tr '+'AB'[i],k,16,'start')+label(284,y+62,fmt(i?1-p:p),k,21,'start')}).join(''));
  const L=34,W2=352,row=(y,name,val,num,c,ink,o,ghost)=>op(o,txt(L,y,name,C.ink,16,'start')+label(L+W2,y,num,ink,16,'end')+rect(L,y+9,W2,15,C.light,'none',0,4)+rect(L,y+9,W2*val,15,c,c===C.yellow?C.goldLine:'none',1,4)+(ghost===undefined?'':line(L+W2*ghost,y+5,L+W2*ghost,y+28,C.red,2.4)));
  const r=row(64,'Traza del bloque A',p,fmt(p),C.blue,C.blue,.25+.75*tr)+row(114,'Traza del bloque B',1-p,fmt(1-p),C.violet,C.vt,.25+.75*tr)+row(178,'Entropía S(ρ)',S/2,bits(S),C.yellow,C.gold,.2+.8*en,S0/2)+row(228,'Pureza Tr ρ²',pur,fmt(pur,3),C.ink,C.ink,.2+.8*en,p*p+(1-p)*(1-p));
  return [frame('Un estado en dos bloques',a,'Fuera de los bloques no hay coherencias'),frame('Lo que se mide y lo que se pierde',r,en>.5?'En rojo, el estado sin reparto interno':'')];
 },
 read:({p,t})=>`Las dos trazas locales son <b>(${fmt(p)}, ${fmt(1-p)})</b> con cualquier reparto. La entropía aumentó <b>${bits(p*h2(t))}</b> respecto al estado sin reparto interno.`,
 goal:({p,t})=>near(p*h2(t),.5,.006)
});

const primitive=scene({
 params:[range('p','Peso del bloque A',0,1,.01),range('a','Reparto en A',0,1,.01),range('b','Reparto en B',0,1,.01)],
 start:{p:.45,a:1,b:1,sub:0},free:{sub:0},poster:2,
 beats:[
  {ms:1200,to:{sub:0}},
  {ms:2600,to:{a:.5}},
  {ms:2600,to:{b:.25}},
  {ms:3000,to:{sub:1}},
  {ms:5000,to:{a:u=>.5+.45*Math.sin(2*PI*u),b:u=>.25+.5*Math.sin(PI*u)**2}},
  {ms:4200,still:.25,to:{p:u=>.45+.45*Math.sin(2*PI*u)}}
 ],
 draw({p,a,b,sub}){
  const v=[p*a,p*(1-a),(1-p)*b,(1-p)*(1-b)],q=[h2(p),p*h2(a),(1-p)*h2(b)],S=sum(q),cs=[C.ink,C.blue,C.violet],ink=[C.ink,C.blue,C.vt],px=176,L=34;
  const left=blocks(v,112,54,48);
  let r=op(1-sub,label(L,60,'S(ρ)',C.ink,17,'start')+label(L+352,60,bits(S),C.ink,17,'end'))+op(sub,label(L,60,'S(ρ) − lo interno',C.ink,17,'start')+label(L+352,60,bits(q[0]),C.ink,17,'end'));
  r+=rect(L,72,352,30,C.light,'none',0,5);
  let x=L;
  q.forEach((h,i)=>{const w=h*px;r+=op(i?1-sub*.75:1,move(0,i?sub*46:0,rect(x+(i?1:0),72,Math.max(0,w-(i?2:0)),30,cs[i],'none',0,4)));x+=w});
  r+=op(sub*(q[0]*px>104?1:0),label(L,138,'se descuenta',C.muted,14,'start'));
  ['Pesos de los bloques','Dentro de A, ya ponderado','Dentro de B, ya ponderado'].forEach((n,i)=>{const y=182+32*i;r+=op(i?1-sub*.45:1,dot(L+7,y-5,6.5,cs[i])+txt(L+23,y,n,C.ink,16,'start')+label(L+352,y,bits(q[i]),ink[i],16,'end'))});
  return [frame('Estado por bloques',left,`Bloque A con peso ${fmt(p)}`),frame('De dónde viene la entropía',r,sub>.5?'Queda el coborde de −S':'La barra completa mide 2 bits')];
 },
 read({p,a,b}){const q=[h2(p),p*h2(a),(1-p)*h2(b)],S=sum(q);return `S(ρ) − Y·S(ρ) = ${fmt(S,3)} − ${fmt(q[1]+q[2],3)} ≈ <b>${bits(q[0])}</b>. Es el coborde de −S y solo depende de los pesos.`},
 goal:({p,a,b})=>h2(p)<1e-9&&p*h2(a)+(1-p)*h2(b)>.2
});
Object.assign(structures,{windows,supports,blocktrace,primitive});
