// Capítulo 2. Entropía clásica y cuántica.
import {C,PI,rn,clamp,lerp,ease,phase,h2,fmt,bits,unit,seq,list,sum,hot,which,blend,txt,label,tag,mathText,rect,dot,path,chain,line,curve,op,move,halo,arrow,mid,node,chip,brace,rgb,heat,onHeat,frame,axes,bars,range,pick} from './dibujo.js';
import {scene} from './guion.js';

export const dec=v=>String(Math.round(v*1000)/1000).replace('.',',').replace('-','−');
const surprise=x=>x<=0?0:-x*Math.log2(x),near=(x,y,e=.006)=>Math.abs(x-y)<e;

// Cada resultado es una columna. El ancho es su probabilidad y la altura es su sorpresa. El área es su aporte.
const top=4.2,U=46,base=236,X0=56,WID=332;
const binary=scene({
 params:[range('p','Probabilidad p',0,1,.005,dec),pick('lv','Columnas',['Sorpresas','Niveladas'])],
 start:{p:.125,lv:[1,0],up:0,wide:0},free:{up:1,wide:1},poster:1,
 beats:[
  {ms:2000,to:{up:1}},
  {ms:1500,to:{wide:1}},
  {ms:2600,to:{lv:[0,1]}},
  {ms:3200,to:{p:.5}},
  {ms:3200,to:{p:.875}},
  {ms:2400,to:{p:1}}
 ],
 draw({p,lv,up,wide}){
  const g=axes({xLabel:'p'}),{x,y}=g,fs=[surprise,t=>surprise(1-t),h2],cs=[C.blue,C.violet,C.ink],H=h2(p),lev=lv[1];
  let a=g.art+line(x(p),y(0),x(p),y(1),C.gray,1.2,'5 5');
  a+=fs.map((f,i)=>curve(t=>[x(t),y(f(t))],0,1,cs[i],i===2?3.4:2.2,140)).join('');
  a+=fs.map((f,i)=>dot(x(p),y(f(p)),i===2?8:5.4,i===2?C.yellow:cs[i],i===2?C.ink:C.paper,1.7)).join('');
  a+=label(x(.86),y(.79),'h₂(p)',C.ink,16,'start');
  const w=[WID*p,WID*(1-p)],s=[p,1-p].map(q=>q>0?-Math.log2(q):99),left=[X0,X0+w[0]],tones=[[C.b,C.blue,C.blue],[C.v,C.violet,C.vt]];
  let r=[0,1,2,3,4].map(v=>line(X0,base-v*U,X0+WID,base-v*U,C.line,1)+txt(X0-9,base-v*U+5,v,C.muted,14,'end')).join('');
  [0,1].forEach(i=>{
   if(w[i]<.4)return;
   const h=lerp(Math.min(s[i],top),H,lev)*up,[bg,edge,ink]=tones[i],cx=left[i]+w[i]/2;
   r+=rect(left[i],base-h*U,w[i],h*U,bg,edge,1.6);
   if(s[i]>top&&lev<.5)r+=path(`M${rn(left[i]-4)} ${rn(base-h*U+9)}l${rn((w[i]+8)/2)} -6 ${rn((w[i]+8)/2)} 6`,C.paper,4);
   r+=op((1-lev)*up*(w[i]>16?1:0),chip(clamp(cx,X0+38,X0+WID-38),base-h*U-15,fmt(s[i],2)+' '+unit(s[i]),ink,C.paper,15));
   r+=op(wide*(w[i]>26?1:0),brace(left[i]+2,left[i]+w[i]-2,base+5,ink)+label(cx,base+29,fmt([p,1-p][i],3),ink,15));
  });
  r+=line(X0,base,X0+WID,base,C.muted,1.2);
  r+=op(lev,line(X0-4,base-H*U,X0+WID+4,base-H*U,C.ink,3)+chip(X0+WID/2,base-H*U-17,'promedio '+bits(H),C.ink,C.y,16));
  return [frame('Incertidumbre según el sesgo',a,`La curva ${C.negra} suma las otras dos`),frame(lev>.5?'La misma área, nivelada':'Sorpresa de cada cara, en bits',r,'')];
 },
 read({p}){const H=h2(p);return near(p,.5,1e-9)?'La incertidumbre es <b>máxima</b>. Ambas caras son equiprobables y la entropía vale 1,000 bit.':p<=0||p>=1?'La ley está concentrada en un punto. Su entropía es <b>cero</b>, 0,000 bits.':`Antes de ver la moneda, la incertidumbre es <b>${bits(H)}</b>. Aportan ${fmt(surprise(p),3)} y ${fmt(surprise(1-p),3)}.`},
 handles:[{panel:0,name:'Sesgo de la moneda',at:({p})=>[51+335*p,229-184*h2(p)],set:(s,x)=>({p:clamp((x-51)/335)}),key:(s,dx,dy)=>({p:clamp(s.p+(dx+dy)*.005)})}],
 goal:({p})=>near(h2(p),.5,.009)
});

// 48 bits atraviesan el canal. Una sucesión de baja discrepancia decide cuáles se invierten.
const M=48,flip=list(M,i=>((Math.floor(i/2)+.5)*.6180339887+(i%2)*.31)%1),yIn=[104,206];
const channel=scene({
 params:[range('e','Error ε',0,1,.01)],action:{name:'Enviar 48 bits',key:'sim',ms:5200},
 start:{e:0,sim:0},free:{sim:1},poster:1,
 beats:[
  {ms:4600,to:{sim:u=>u}},
  {ms:4800,to:{e:.18,sim:u=>u},win:{e:[0,.06],sim:[.08,1]}},
  {ms:4800,to:{e:.5,sim:u=>u},win:{e:[0,.06],sim:[.08,1]}},
  {ms:4800,to:{e:1,sim:u=>u},win:{e:[0,.06],sim:[.08,1]}},
  {ms:7000,to:{e:u=>1-ease(u)*.89}}
 ],
 draw({e,sim}){
  const tone=[C.blue,C.violet],pile=[0,0];
  let a=label(56,60,'Entrada X',C.ink,16)+label(262,60,'Salida Y',C.ink,16);
  for(const i of [0,1])for(const j of [0,1]){const w=i===j?1-e:e;a+=op(w>.004?1:.35,arrow(56,yIn[i],262,yIn[j],w>.004?C.gray:C.line,1.2+4.4*w,25,9,w>.004?'':'4 5'))}
  a+=chip(159,yIn[0]-15,fmt(1-e),C.ink,C.paper,14)+chip(159,yIn[1]+17,fmt(1-e),C.ink,C.paper,14)+chip(116,146,fmt(e),C.red,C.paper,14)+chip(116,178,fmt(e),C.red,C.paper,14);
  a+=[0,1].map(i=>node(56,yIn[i],i,tone[i],i?C.v:C.b,22,20)+node(262,yIn[i],i,C.ink,C.light,22,20)).join('');
  for(let i=0;i<M;i++){
   const x=i%2,y=flip[i]<e?1-x:x,k=pile[y]++,u=clamp((sim-i/M*.8)/.2);
   if(u<=0)continue;
   const slot=[302+(k%6)*18,yIn[y]-27+Math.floor(k/6)*18],q=u<.72?mid([56,yIn[x]],[262,yIn[y]],ease(u/.72)):mid([262,yIn[y]],slot,ease((u-.72)/.28));
   a+=dot(...q,6.6,tone[x],C.paper,1.3);
  }
  let r='';
  for(const y of [0,1]){
   const X=60+154*y,first=(y?e:1-e),H1=132*first;
   r+=label(X+73,50,'Y = '+y,C.ink,16);
   r+=rect(X,60,146,H1,C.b,C.blue,1.3)+rect(X,60+H1,146,132-H1,C.v,C.violet,1.3);
   const cell=(Y,name,v,ink)=>txt(X+12,Y+6,name,ink,15,'start')+label(X+134,Y+6,fmt(v,3),ink,15,'end');
   if(H1>19)r+=cell(60+H1/2,'X = 0',first/2,C.blue);
   if(132-H1>19)r+=cell(60+H1+(132-H1)/2,'X = 1',(1-first)/2,C.vt);
  }
  const I=1-h2(e);
  r+=rect(60,208,300,20,C.light,'none',0,4)+rect(60,208,300*I,20,C.yellow,C.goldLine,1,4);
  r+=label(60,250,'Y revela '+bits(I),C.gold,16,'start')+txt(360,250,'se pierden '+fmt(1-I,3),C.muted,16,'end');
  return [frame('Bits que cruzan el canal',a,'El color recuerda la entrada'),frame('Qué entrada hay detrás de cada salida',r,'Las cuatro áreas suman 1')];
 },
 read:({e})=>`H(Y | X) = ${bits(h2(e))}. Información mutua <b>I(X ; Y) = ${bits(1-h2(e))}</b>.${e>=1?' Basta invertir la salida.':near(e,.5,1e-9)?' La salida no dice nada de la entrada.':''}`,
 goal:({e})=>near(h2(e),.5,.009)
});

// Una población de 40 fichas representa la ley. Las llegadas ocupan los huecos para que se mueva lo menos posible.
const B=.25,N=40,T=16,spiral=list(N,k=>{const r=8.7*Math.sqrt(k+.6),t=k*2.39996;return [r*Math.cos(t),r*Math.sin(t)]}),home=[104,316],memo=new Map();
const law=(a,st)=>{const v=[st];for(let t=0;t<T;t++)v.push(v[t]*(1-B)+(1-v[t])*a);return v};
function crowd(a,st){
 const key=Math.round(a*1000)+'/'+st;
 if(memo.has(key))return memo.get(key);
 let lists=[[],[]];for(let i=0;i<N;i++)lists[st].push(i);
 const p=law(a,st),steps=[];
 const save=()=>{const at=[];lists.forEach((l,s)=>l.forEach((i,k)=>{at[i]=[s,k]}));steps.push(at)};
 save();
 for(let t=0;t<T;t++){
  const goal=Math.round(N*p[t+1]),n1=lists[1].length;
  let down=Math.round(n1*B),up=clamp(goal-n1+down,0,N-n1);down=clamp(n1+up-goal,0,n1);
  const choose=(l,n,s)=>[...l].sort((i,j)=>((i*37+t*53+s*11)%101)-((j*37+t*53+s*11)%101)).slice(0,n);
  const out=[choose(lists[0],up,0),choose(lists[1],down,1)];
  lists=lists.map((l,s)=>{
   const come=[...out[1-s]],next=l.map(i=>out[s].includes(i)?null:i);
   for(let k=0;k<next.length;k++)if(next[k]===null&&come.length)next[k]=come.shift();
   next.push(...come);
   for(let k=0;k<next.length;k++)while(k<next.length&&next[k]===null){const z=next.pop();if(k<next.length)next[k]=z}
   return next.filter(i=>i!==null&&i!==undefined);
  });
  save();
 }
 if(memo.size>400)memo.clear();
 memo.set(key,steps);return steps;
}
const markov=scene({
 params:[range('a','Salto de 0 a 1',0,1,.01)],action:{name:'Ver 16 pasos',key:'t',ms:7000,span:[0,T]},
 start:{a:.16,t:0,st:0,two:0,rate:0,born:0},free:{t:T,two:1,rate:0,born:1},poster:2,
 beats:[
  {ms:1800,to:{born:1}},
  {ms:4200,to:{t:u=>4*u}},
  {ms:6000,to:{t:u=>4+12*u}},
  {ms:6200,to:{st:1,two:1,t:u=>T*u},win:{st:[0,.01],two:[0,.05]}},
  {ms:1800,to:{rate:1}},
  {ms:4600,to:{a:.75,rate:0,st:0,t:u=>T*u},win:{a:[0,.05],rate:[0,.05],st:[0,.01]}}
 ],
 draw({a,t,st,two,rate,born}){
  const s=st>.5?1:0,pi=a/(a+B),k=Math.min(T-1,Math.floor(t)),f=ease(clamp((t-k-.12)/.76)),now=crowd(a,s),p=law(a,s),q=law(a,1-s);
  let d='';
  const arc=(up,w,name,color)=>{const Y=up?64:240,x=up?[142,278]:[278,142],y0=up?96:206;return path(`M${x[0]} ${y0}Q210 ${up?48:254} ${x[1]} ${y0}`,w?color:C.line,1.4+6*w,'none',w?'':'4 5')+move(x[1],y0,path('M-9 -5L0 0L-9 5Z',w?color:C.line,1,w?color:C.line),1.15,up?31:211)+chip(210,Y+(up?-2:2),name,color,C.paper,15)};
  d+=arc(true,a,fmt(a),C.blue)+arc(false,B,fmt(B),C.vt);
  d+=[0,1].map(i=>dot(home[i],150,61,i?C.v:C.b,i?C.violet:C.blue,1.8)+label(home[i]+(i?66:-66),96,i,i?C.vt:C.blue,22)).join('');
  const spotAt=([where,slot])=>[home[where]+spiral[slot][0],150+spiral[slot][1]];
  for(let i=0;i<N;i++){
   const u=now[k][i],v=now[k+1][i],[x0,y0]=spotAt(u),[x1,y1]=spotAt(v),jump=u[0]!==v[0];
   d+=dot(lerp(x0,x1,f),lerp(y0,y1,f)+(jump?(u[0]?1:-1)*58*Math.sin(PI*f):0),5*phase(born,i/N*.7,i/N*.7+.3),jump&&f>0&&f<1?C.yellow:C.ink,jump&&f>0&&f<1?C.ink:C.paper,1.2);
  }
  d+=op(rate,[0,1].map(i=>chip(home[i],150,fmt(h2(i?B:a),3)+' bits',i?C.vt:C.blue,C.paper,16)).join(''));
  const {x,y,art}=axes({x1:T,xt:[0,4,8,12,16],xLabel:'t'}),n=t>=T?T:Math.floor(t);
  const run=(v,c,o,end)=>op(o,chain(v.slice(0,Math.floor(end)+1).map((z,i)=>[x(i),y(z)]).concat(end<T?[[x(end),y(lerp(v[Math.floor(end)],v[Math.floor(end)+1],end%1))]]:[]),c,2.4)+v.slice(0,Math.floor(end)+1).map((z,i)=>dot(x(i),y(z),4,c)).join(''));
  let r=art+line(x(0),y(pi),x(T),y(pi),C.goldLine,2.2,'7 5')+tag(x(T)-3,y(pi)+(pi>.12?20:-9),'π₁ = '+fmt(pi,3),C.gold,15,'end');
  r+=run(q,s?C.blue:C.violet,two,T*(s?1:1))+run(p,s?C.violet:C.blue,1,t);
  const rt=(1-pi)*h2(a)+pi*h2(B);
  return [frame('Cuarenta fichas en dos estados',d,rate>.5?`${fmt(1-pi)} · ${fmt(h2(a),3)} + ${fmt(pi)} · ${fmt(h2(B),3)} = ${fmt(rt,3)}`:`${now[f>.5?k+1:k].filter(z=>z[0]===1).length} en el estado 1`),frame('Probabilidad de estar en 1',r,two>.5?'Dos inicios, un mismo límite':'Paso '+n+' de 16')];
 },
 read({a}){const pi=a/(a+B),rate=(1-pi)*h2(a)+pi*h2(B);return `El peso límite del estado 1 es ${fmt(pi,3)}. La tasa estacionaria es <b>${bits(rate)} por transición</b>.${near(a,.75,1e-9)?' Las dos filas coinciden y el equilibrio llega en un paso.':a>.75?' La desviación cambia de signo en cada paso.':a?'':' Sin salto, la trayectoria es constante.'}`},
 goal:({a})=>near(a,.75,1e-9)
});

// Aislar un resultado y preguntar después por los otros dos. Los sumandos cambian y el total no.
const masses=({w,q})=>[w,(1-w)*q,(1-w)*(1-q)];
const split=(m,i)=>{const r=1-m[i],j=[0,1,2].filter(k=>k!==i);return [h2(m[i]),r>1e-12?r*h2(m[j[0]]/r):0]};
const grouping=scene({
 params:[pick('iso','Primero aísla',['el 1','el 2','el 3']),range('w','Peso de 1',0,1,1/60,v=>fmt(v)),range('q','Reparto entre 2 y 3',0,1,1/60,v=>fmt(v))],
 start:{iso:[1,0,0],w:.5,q:2/3,q1:0,q2:0,rows:[0,0,0],all:0},free:{q1:1,q2:1,rows:[1,1,1],all:1},poster:4,
 beats:[
  {ms:900,to:{q1:0}},
  {ms:2200,to:{q1:1,rows:[.5,0,0]}},
  {ms:2200,to:{q2:1,rows:[1,0,0]}},
  {ms:2600,to:{iso:[0,1,0],rows:[1,1,0]}},
  {ms:2600,to:{iso:[0,0,1],rows:[1,1,1]}},
  {ms:6200,to:{all:1,w:u=>.5+.27*Math.sin(2*PI*u),q:u=>2/3-.3*Math.sin(2*PI*u)},win:{all:[0,.1]}}
 ],
 draw(s){
  const m=masses(s),{iso,q1,q2,rows,all}=s,tone=[C.blue,C.violet,C.goldLine],ink=[C.blue,C.vt,C.gold],bg=[C.b,C.v,C.y],span=228,left=96;
  // Cada resultado es una cinta de ancho proporcional a su masa.
  const at=k=>i=>{
   const o=[i,...[0,1,2].filter(z=>z!==i)],r=o.indexOf(k),before=sum(o.slice(0,r).map(z=>m[z]));
   // Las hojas se separan lo que permita el ancho de sus cintas.
   const solo=Math.max(86,6+span*m[i]/2),far=Math.min(248,span*(1-m[i])+63)/2;
   return {root:left+span*(before+m[k]/2),mid:r?300+span*(before-m[i]+m[k]/2-(1-m[i])/2):solo,leaf:r===0?solo:r===1?292-far+span*m[k]/2:Math.min(396,292+far-span*m[k]/2),down:r?1:0};
  };
  let a='';
  const spots=[0,1,2].map(k=>{const f=at(k);return Object.fromEntries(['root','mid','leaf','down'].map(z=>[z,blend(iso,i=>f(i)[z])]))});
  for(const k of [0,1,2]){
   const {root,mid:mm,leaf,down}=spots[k],w=Math.max(m[k]*span,m[k]>0?1.2:0),y1=lerp(74,150,q1),y2=lerp(y1,222,q2*down);
   if(!w)continue;
   const band=(x,y,X,Y)=>{const h=(y+Y)/2,v=w/2;return Y-y<1?'':path(`M${rn(x-v)} ${rn(y)}C${rn(x-v)} ${rn(h)} ${rn(X-v)} ${rn(h)} ${rn(X-v)} ${rn(Y)}H${rn(X+v)}C${rn(X+v)} ${rn(h)} ${rn(x+v)} ${rn(h)} ${rn(x+v)} ${rn(y)}Z`,tone[k],.9,bg[k])};
   a+=band(root,74,lerp(root,mm,q1),y1)+op(down*q1,band(mm,y1,lerp(mm,leaf,q2),y2));
   const end=[lerp(lerp(root,mm,q1),leaf,q2*down),lerp(y1,y2,down)];
   a+=node(end[0],end[1]+16,k+1,ink[k],C.paper,14,16)+label(end[0],end[1]+48,fmt(m[k],3),ink[k],15);
  }
  a+=rect(left,63,span,11,C.ink,'none',0,3);
  a+=op(q1,chip(210,49,`¿Es el ${which(iso)+1}?`,C.ink,C.light,14))+op(q2,chip(300,144,`¿${[0,1,2].filter(z=>z!==which(iso)).map(z=>z+1).join(' o ')}?`,C.ink,C.light,14));
  const H=sum(m.map(surprise)),px=250/Math.log2(3),x0=126;
  let r=op(Math.max(...rows)>.9?1:0,line(x0+H*px,60,x0+H*px,232,C.ink,1.6,'5 5'));
  [0,1,2].forEach(i=>{
   const y=70+58*i,[e,l]=split(m,i),g=clamp(rows[i]*2),v=clamp(rows[i]*2-1),on=iso[i];
   r+=op(.4+.6*Math.max(on,all),label(20,y+23,'Aísla '+(i+1),C.ink,16,'start')+rect(x0,y,252,32,C.light,'none',0,4)+rect(x0,y,e*px*g,32,C.ink,'none',0,4)+rect(x0+e*px+2,y,Math.max(0,l*px*v-2),32,C.violet,'none',0,4));
   r+=op(g*(e*px>44?1:0),label(x0+e*px/2,y+22,fmt(e,3),C.paper,15))+op(v*(l*px>44?1:0),label(x0+e*px+l*px/2,y+22,fmt(l,3),C.paper,15));
  });
  r+=op(clamp(rows[0]*2-1),label(clamp(x0+H*px,150,360),254,'total '+bits(H),C.ink,17));
  return [frame('Dos preguntas sucesivas',a,q2>.5?'El ancho de cada cinta es su probabilidad':'Las tres masas suman 1'),frame('Información de cada árbol',r,C.Negro+', primera pregunta. Morado, segunda ponderada')];
 },
 read(s){const m=masses(s),i=which(s.iso),[e,l]=split(m,i);return `Al aislar el ${i+1}, ${fmt(e,3)} + ${fmt(l,3)} = <b>${bits(e+l)}</b>. Los otros dos órdenes dan el mismo total.`},
 goal:s=>sum(masses(s).map(surprise))>1.5845
});
export const entropy={binary,channel,markov,grouping};

// Esfera vista desde un poco arriba. El color de cada dirección es la probabilidad de obtener + al medir ahí.
const EL=.36,CE=Math.cos(EL),SE=Math.sin(EL),RAD=86,CX=200,CY=154;
const shade=t=>t>=0?rgb(C.heat,'#2f63e0',Math.min(1,t*1.02)):rgb(C.heat,'#eab000',Math.min(1,-t*1.02));
const eye=(x,y,z)=>[CX+RAD*x,CY-RAD*(y*SE+z*CE)],facing=(x,y,z)=>z*SE-y*CE;
const mesh=(()=>{
 const out=[],rows=13,cols=26,pt=(i,j)=>{const a=PI*i/rows,b=2*PI*j/cols;return [Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a)]};
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const c=pt(i+.5,j+.5),f=facing(...c);
  if(f>-.06)out.push({z:c[2],f,ps:[pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j)].map(v=>eye(...v))});
 }
 return out;
})();
const luck=list(40,i=>((i+.5)*.6180339887)%1);
const qubit=scene({
 params:[range('r','Longitud de r',0,1,.01),range('th','Ángulo θ',0,180,1,v=>Math.round(v)+'°')],action:{name:'Medir 40 veces',key:'sim',ms:3600},
 start:{r:1,th:0,sim:0,proj:0,curve:0},free:{sim:0,proj:1,curve:1},poster:1,
 beats:[
  {ms:1600,to:{curve:1}},
  {ms:3600,to:{th:57,proj:1},win:{proj:[.2,.6]}},
  {ms:3000,to:{th:90}},
  {ms:3600,to:{sim:u=>u}},
  {ms:3600,to:{sim:0,th:0,r:.5},win:{sim:[0,.1],th:[0,.45],r:[.45,1]}},
  {ms:6000,still:.25,to:{th:u=>180*Math.sin(PI*u)**2}},
  {ms:2600,to:{r:0,th:57}}
 ],
 draw({r,th,sim,proj,curve:cv}){
  const t=th*PI/180,sn=Math.sin(t),cs=Math.cos(t),p=(1+r*cs)/2,v=(1+r)/2,tipAt=k=>eye(k*sn,0,k*cs);
  let a=mesh.map(({z,f,ps})=>{const c=rgb(shade(r*z),'#1c1932',(1-clamp(f))*.13);return chain(ps,c,.8,c)}).join('');
  a+=`<circle cx="${CX}" cy="${CY}" r="${RAD}" fill="none" stroke="${C.muted}" stroke-width="1.4"/>`;
  a+=curve(b=>eye(Math.cos(b),Math.sin(b),0),PI,2*PI,C.ink+'70',1.2,40)+curve(b=>eye(Math.cos(b),Math.sin(b),0),0,PI,C.ink+'38',1,40,'3 5');
  a+=line(...tipAt(-1.2),...tipAt(-1),C.goldLine,3)+line(...tipAt(-1),...tipAt(1),C.paper+'c0',2.4,'2 5')+arrow(...tipAt(1),...tipAt(1.26),C.goldLine,3,0,12);
  const n=tipAt(1.36);
  a+=label(n[0]+(sn>.3?6:14),n[1]+6,'n',C.gold,20)+label(...((q)=>[q[0]+(sn>.3?-8:14),q[1]+8])(tipAt(-1.32)),'−n',C.gold,16);
  if(r>.02){
   const tip2=eye(0,0,r),foot=tipAt(r*cs);
   a+=op(proj,line(...tip2,...foot,C.ink,1.5,'4 4')+line(CX,CY,...foot,C.yellow,6)+dot(...foot,5,C.yellow,C.ink,1.5));
   a+=arrow(CX,CY,...tip2,C.ink,3.4,0,12)+label(tip2[0]-15,tip2[1]+(r>.9?16:4),'r',C.ink,19);
  }
  a+=dot(CX,CY,4.4,C.ink,C.paper);
  const {x,y,art}=axes({xt:[0,.5,1],yt:[0,.5,1],margin:[46,44,388,172]});
  let g=art+curve(z=>[x(z),y(h2(z))],0,1,C.gray,2.4,110);
  g+=op(cv,line(x(v),y(h2(v)),x(p),y(h2(v)),C.gray,1.3,'4 4')+(h2(p)-h2(v)>.03?arrow(x(p),y(h2(v)),x(p),y(h2(p)),C.violet,2.2,7,9):''));
  g+=op(cv,dot(x(p),y(h2(p)),8,C.violet,C.paper,2)+dot(x(v),y(h2(v)),6.5,C.blue,C.paper,2));
  const both=near(p,v,.012)||near(1-p,v,.012);
  g+=op(cv,both?tag(clamp(x(p),130,316),y(h2(p))-(h2(p)>.8?-26:14),'ambas '+fmt(h2(p),3),C.ink,15):tag(clamp(x(p),110,330),y(h2(p))-(h2(p)>.86?-26:14),'medición '+fmt(h2(p),3),C.vt,15)+tag(clamp(x(v),100,336),y(h2(v))+(h2(v)>.35?24:-13),'estado '+fmt(h2(v),3),C.blue,15));
  const L=46,Wd=342;
  g+=rect(L,206,Wd*p,38,C.b,C.blue,1)+rect(L+Wd*p,206,Wd*(1-p),38,C.y,C.goldLine,1);
  const seen=[0,0];
  luck.forEach((u,i)=>{const s=u<p?0:1,k=seen[s];if(sim<=i/44)return;seen[s]++;const X=(s?L+Wd*p:L)+10+Math.floor(k/3)*24.6,Y=213+(k%3)*12,f=phase(sim,i/44,i/44+.09);g+=dot(X,lerp(196,Y,f),4.4,s?C.goldLine:C.blue,C.paper,1)});
  g+=label(L,263,'+  '+(sim?seen[0]+' veces':fmt(p,3)),C.blue,15,'start')+label(L+Wd,263,(sim?seen[1]+' veces':fmt(1-p,3))+'  −',C.gold,15,'end');
  return [frame('Estado r y eje de medición n',a,'Color: probabilidad de + en cada dirección'),frame('Entropía de la medición y del estado',g,'')];
 },
 read({r,th}){const t=r*Math.cos(th*PI/180),p=(1+t)/2,v=(1+r)/2;return `La proyección r · n vale ${fmt(t,3)} y P(+) = ${fmt(p,3)}. La medición añade <b>${bits(h2(p)-h2(v))}</b> de incertidumbre respecto al espectro.`},
 handles:[
  {panel:0,name:'Eje de medición n',at:({th})=>{const t=th*PI/180;return eye(1.13*Math.sin(t),0,1.13*Math.cos(t))},set:(s,x,y)=>({th:clamp(Math.atan2(Math.abs(x-CX),(CY-y)/CE)*180/PI,0,180)}),key:(s,dx,dy)=>({th:clamp(s.th+(dx-dy)*5,0,180)})},
  {panel:0,name:'Longitud del estado r',at:({r})=>eye(0,0,r),set:(s,x,y)=>({r:clamp((CY-y)/(RAD*CE))}),key:(s,dx,dy)=>({r:clamp(s.r+(dx+dy)*.05)})}
 ],
 goal:({r,th})=>r>.995&&near(th,90,1.5)
});

// La traza parcial suma la diagonal de cada bloque de 2 por 2. Las coherencias quedan fuera de esas diagonales.
const bell=scene({
 params:[range('p','Peso de |00⟩',0,1,.01),pick('tr','Ver',['La pareja','Solo la parte A'])],
 start:{p:1,tr:[1,0],cut:0,sab:0,sa:0},free:{cut:0,sab:1,sa:1},poster:5,
 beats:[
  {ms:1000,to:{p:1}},
  {ms:3000,to:{p:.5}},
  {ms:1500,to:{sab:1}},
  {ms:4400,to:{tr:[0,1],cut:1},win:{cut:[0,.25],tr:[.25,1]}},
  {ms:1700,to:{sa:1}},
  {ms:2600,to:{tr:[1,0],cut:0},win:{cut:[.7,1]}}
 ],
 draw({p,tr,cut,sab,sa}){
  const z=Math.sqrt(p*(1-p)),st=['00','01','10','11'],u=tr[1],q=48,x0=124,y0=60,s=h2(p);
  const val=(i,j)=>i===j?(i===0?p:i===3?1-p:0):(i+j===3&&Math.abs(i-j)===3)?z:0;
  const gone=phase(u,.02,.35),slide=phase(u,.3,.8),done=phase(u,.78,1);
  let a=op(1-done,st.map((n,i)=>txt(x0-10,y0+q*i+q/2+5,n,C.muted,15,'end')+txt(x0+q*i+q/2,y0-9,n,C.muted,15)).join(''));
  a+=op(done,[0,1].map(i=>txt(x0-12,y0+q*(2*i+1)+6,i,C.muted,17,'end')+txt(x0+q*(2*i+1),y0-9,i,C.muted,17)).join(''));
  for(const phaseCells of [0,1])for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const same=(i%2)===(j%2);
   if(same!==Boolean(phaseCells))continue;
   const bi=i>>1,bj=j>>1,v=val(i,j),off=i!==j,color=off?C.violet:C.blue,fill=heat(off?2*v:v,color);
   const cx=x0+q*j+q/2,cy=y0+q*i+q/2,tx=x0+q*(2*bj+1),ty=y0+q*(2*bi+1),X=same?lerp(cx,tx,slide):cx,Y=same?lerp(cy,ty,slide):cy;
   const o=same?1-done:1-gone;
   a+=op(o,rect(X-q/2+1.5,Y-q/2+1.5,q-3,q-3,fill,'none',0,3)+txt(X,Y+5,v>.004?fmt(v,2):'0',v>.004?onHeat(fill):C.gray,15));
  }
  a+=op(done,[0,1].map(i=>[0,1].map(j=>{const v=i===j?(i?1-p:p):0,fill=heat(v,C.blue);return rect(x0+2*q*j+2,y0+2*q*i+2,2*q-4,2*q-4,fill,'none',0,5)+txt(x0+q*(2*j+1),y0+q*(2*i+1)+8,v>.004?fmt(v,2):'0',v>.004?onHeat(fill):C.gray,23)}).join('')).join(''));
  a+=op(cut*(1-done),[0,1].map(i=>[0,1].map(j=>rect(x0+2*q*j-1,y0+2*q*i-1,2*q+2,2*q+2,'none',C.goldLine,2.4,6)).join('')).join(''));
  const r=bars([['La pareja, S(AB)',0,'0,000 bits',C.ink,.2+.8*sab],['La parte A, S(A)',s*Math.max(sa,.001),sa>.5?bits(s):'',C.blue,.2+.8*sa],['La parte B, S(B)',s*Math.max(sa,.001),sa>.5?bits(s):'',C.violet,.2+.8*sa]],1,62,58)+op(sa,label(210,246,`I(A ; B) = ${fmt(s,3)} + ${fmt(s,3)} − 0 = ${fmt(2*s,3)}`,C.ink,17));
  return [frame(u>.5?'Lo que queda al olvidar B':'Matriz densidad de la pareja',a,u>.5?'Las coherencias no estaban en ninguna diagonal':z>.004?'En morado, las coherencias':'Un solo resultado posible'),frame('Entropías de von Neumann',r,sa>.5?'S(A | B) = '+bits(-s):'')];
 },
 read({p}){const s=h2(p);return `La pareja es pura. <b>I(A ; B) = ${bits(2*s)}</b>. ${s===0?'El estado es producto.':near(p,.5,1e-9)?'El entrelazamiento es máximo.':'El estado está entrelazado.'}`},
 goal:({p})=>near(2*h2(p),1,.018)
});
Object.assign(entropy,{qubit,bell});
