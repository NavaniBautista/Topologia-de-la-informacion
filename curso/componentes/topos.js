// Capítulo 1. Cada escena declara su estado, los pasos de la explicación y un dibujo sin memoria.
import {C,PI,rn,clamp,lerp,ease,phase,fmt,natural,seq,list,sum,hot,which,blend,txt,label,mathText,mathTag,rect,dot,path,chain,line,curve,sample,op,move,halo,tip,arrow,along,partial,mid,node,chip,ok,no,rgb,frame,axes,range,pick} from './dibujo.js';
import {scene} from './guion.js';

const five=[-2,-1,0,1,2];
// El color identifica la suma x + y, que es lo único que conserva la primera coordenada de la imagen.
const tone=c=>c===0?C.violet:c<0?rgb(C.blue,C.b,(4+c)*.17):rgb(C.goldLine,C.yellow,(4-c)/3);
const L=(x,y)=>[210+x*46,152-y*46],R=(u,v)=>[210+u*43,152-v*46];
const kernel=scene({
 params:[range('t','Parámetro t',-1,1,.05)],loose:['px','py'],
 start:{t:.6,px:1,py:1,col:0,map:0,k:0,tra:0,quo:0},
 free:{col:1,map:1,k:0,tra:1,quo:0},poster:1,rest:{tra:1},
 beats:[
  {ms:1500,to:{col:1}},
  {ms:2600,to:{map:1}},
  {ms:2800,to:{t:0}},
  {ms:5200,to:{tra:1,k:u=>Math.sin(2*PI*ease(u))},win:{tra:[0,.12],k:[.14,1]}},
  {ms:2600,to:{tra:0,quo:1},win:{tra:[0,.2]}},
  {ms:3200,to:{quo:0,t:-.6},win:{quo:[0,.35],t:[.3,1]}}
 ],
 draw(s){
  const {t,col,map,quo,tra}=s,P=[s.px+s.k,s.py-s.k],c0=s.px+s.py;
  const left=(x,y)=>L(lerp(x,(x+y)/2,quo),lerp(y,(x+y)/2,quo));
  const right=(x,y)=>mid(L(x,y),R(x+y,t*y),map);
  const flat=1-clamp(Math.abs(t)/.12),shade=c=>rgb(C.gray,tone(c),col);
  const ends=c=>[[Math.max(-2,c-2),Math.min(2,c+2)],[Math.min(2,c+2),Math.max(-2,c-2)]];
  const grid=at=>five.map(i=>line(...at(i,-2),...at(i,2),C.line,1.2)+line(...at(-2,i),...at(2,i),C.line,1.2)).join('');
  const rays=at=>[-3,-2,-1,1,2,3,0].map(c=>line(...at(...ends(c)[0]),...at(...ends(c)[1]),tone(c),c?2:3.6)).join('');
  const dots=(at,grow)=>five.map(x=>five.map(y=>{const c=x+y;return dot(...at(x,y),5+grow*(5-Math.abs(c))*.95,shade(c),C.paper,1.3)}).join('')).join('');
  const frameAxes=(a,b)=>line(24,152,396,152,C.gray,1)+line(210,42,210,262,C.gray,1)+mathText(393,143,a,C.muted,17)+mathText(221,52,b,C.muted,17);
  let a=frameAxes('x','y')+op(1-quo,grid(left))+op(col*(1-quo),rays(left));
  a+=op(quo,line(...L(-2.35,-2.35),...L(2.35,2.35),C.gray,1.2,'4 5'));
  if(tra){const e=[[c0-2,2],[2,c0-2]].map(q=>L(...q));a+=op(tra*.55*(Math.abs(c0)<=4),line(...L(Math.max(-2,c0-2),Math.min(2,c0+2)),...L(Math.min(2,c0+2),Math.max(-2,c0-2)),C.yellow,11))}
  a+=dots(left,quo*.75);
  a+=op(tra,arrow(...L(0,0),...L(...P),C.ink,2.7,0,11)+dot(...L(...P),7,C.yellow,C.ink,1.8)+mathTag(L(...P)[0]+16,L(...P)[1]-12,'P',C.ink,20));
  let b=frameAxes('u','v')+grid(right)+op(col,rays(right));
  b+=dots(right,flat*map*.75);
  const Q=R(P[0]+P[1],t*P[1]);
  b+=op(tra,arrow(...R(0,0),...Q,C.ink,2.7,0,11)+dot(...Q,7,C.yellow,C.ink,1.8)+mathTag(Q[0]+4,Q[1]-15,'f(P)',C.ink,20));
  const low=Math.abs(t)<1e-9;
  return [frame('Dominio (x, y)',a,quo>.5?'Un punto por cada recta':'Un color, una suma x + y'),frame('Imagen (x + y, ty)',b,`Rango ${low?1:2}, núcleo de dimensión ${low?1:0}`)];
 },
 read:({t})=>Math.abs(t)<1e-9?'La recta morada se reduce al origen. El cociente por el núcleo tiene <b>dimensión 1</b>.':`El determinante vale <b>${fmt(t)}</b>. Cada punto conserva una imagen distinta.`,
 handles:[{panel:0,name:'Punto P',at:s=>s.tra>.5?L(s.px+s.k,s.py-s.k):null,
  set:(s,x,y)=>({px:clamp(Math.round((x-210)/11.5)/4,-2,2),py:clamp(Math.round((152-y)/11.5)/4,-2,2)}),
  key:(s,dx,dy)=>({px:clamp(s.px+dx/4,-2,2),py:clamp(s.py+dy/4,-2,2)})}],
 goal:s=>Math.abs(s.t)<1e-9
});

const trace=x=>1.5+.63*Math.sin(1.92*x-.9)+.21*x,lo=1.4,hi=2.65,bump=x=>Math.exp(-(((x-2.03)/.13)**2));
const glue=scene({
 params:[range('d','Diferencia Δ',-1,1,.1),pick('w','Dónde difieren',['En toda la franja','Solo en un tramo'])],
 start:{d:.6,w:[1,0],du:0,dv:0,rods:0},free:{du:1,dv:1,rods:1},poster:2,
 beats:[
  {ms:2200,to:{du:1}},
  {ms:2200,to:{dv:1}},
  {ms:1800,to:{rods:1}},
  {ms:2600,to:{d:0}},
  {ms:2400,to:{w:[0,1],d:.8},win:{w:[0,.05],d:[.05,1]}},
  {ms:2400,to:{d:0}}
 ],
 draw(s){
  const {d,du,dv,rods}=s,w=s.w[1],diff=x=>d*((1-w)+w*bump(x));
  const joined=1-clamp(Math.abs(d)/.05),U=trace,V=x=>trace(x)+diff(x);
  const {x,y,art,u,b}=axes({x1:4,y1:4,xt:[0,1,2,3,4],yt:[0,1,2,3,4]});
  const at=f=>t=>[x(t),y(f(t))];
  let a=op(clamp(dv*2),rect(x(lo),u,x(hi)-x(lo),b-u,C.y))+art;
  a+=op(joined,curve(at(U),0,4,C.yellow,11));
  a+=curve(at(U),0,hi*du,C.blue,3.2)+op(dv?1:0,curve(at(V),lo,lerp(lo,4,dv),C.violet,3,120,joined>.99?'9 7':''));
  a+=op(du,label(x(.42),y(2.42),'U',C.blue,19))+op(dv,label(x(3.12),y(3.28),'V',C.vt,19)+label(x((lo+hi)/2),y(.32),'U ∩ V',C.gold,16));
  const g=axes({x0:lo,x1:hi,y0:-1.2,y1:1.2,xt:[1.5,2,2.5],yt:[-1,0,1],margin:[60,48,388,229]});
  let r=g.art+line(g.l,g.y(0),g.r,g.y(0),C.ink,1.6);
  const n=15;
  r+=seq(n,i=>{const v=lerp(lo+.04,hi-.04,i/(n-1)),z=diff(v)*rods;return Math.abs(z)<.02?'':line(g.x(v),g.y(0),g.x(v),g.y(z),C.violet,2)+dot(g.x(v),g.y(z),3.2,C.violet,C.paper,1)});
  r+=op(rods,curve(v=>[g.x(v),g.y(diff(v))],lo,hi,joined>.99?C.goldLine:C.violet,joined>.99?4:2.6));
  r+=op(rods*joined,ok(g.r-14,g.u+16));
  r+=op(rods*(1-joined),no(g.r-14,g.u+16));
  return [frame('Dos registros locales',a,joined>.99&&dv>.99?'Una sola función en U ∪ V':dv<.05?'':'La franja es el solapamiento'),frame('Diferencia sobre U ∩ V',r,rods<.5?'Falta comparar los registros':joined>.99?'Vale 0 en cada punto':'Hay dos valores para un mismo punto')];
 },
 read:s=>Math.abs(s.d)<1e-9?'Las restricciones son iguales. Existe <b>una sola sección global</b>.':s.w[1]>.5?'La discrepancia ocupa un tramo breve y alcanza <b>'+fmt(s.d)+'</b>. Las secciones son incompatibles.':'La diferencia es constante e igual a <b>'+fmt(s.d)+'</b>. Las secciones son incompatibles.',
 goal:s=>Math.abs(s.d)<1e-9
});

// Escalera de alturas sobre un triángulo. El suelo está en la altura −2 para que nada quede bajo tierra.
const ground=[[88,244],[214,176],[338,236]],unitH=22,rise=(i,z)=>[ground[i%3][0],ground[i%3][1]-(z+2)*unitH];
const cycle=scene({
 params:[range('n','Último desnivel, de 3 a 1',-3,1,1,natural),range('c','Altura inicial',0,2,1,natural)],
 start:{n:-1,c:0,walk:0,tags:0},free:{walk:3,tags:1},poster:4,
 beats:[
  {ms:1300,to:{tags:1}},
  {ms:1900,to:{walk:1}},
  {ms:1700,to:{walk:2}},
  {ms:1900,to:{walk:3}},
  {ms:3400,to:{n:1,walk:u=>u<.35?3-ease(u/.35):2+ease((u-.35)/.65)},win:{n:[0,.35]}},
  {ms:4600,still:.5,to:{c:u=>2*Math.sin(PI*u)**2}}
 ],
 draw({n,c,walk,tags}){
  const g=[2,-1,n],z=[c,c+2,c+1,c+1+n],gap=1+n,closed=Math.abs(gap)<.02;
  const at=w=>{const i=Math.min(2,Math.floor(w)),t=w-i;return {i,t,z:lerp(z[i],z[i+1],t)}},now=at(walk);
  const wall=i=>{
   const t=clamp(walk-i);if(!t)return '';
   const p=ground[i],q=mid(ground[i],ground[(i+1)%3],t),top=lerp(z[i],z[i+1],t),c2=i===2?(closed?C.goldLine:C.red):C.blue,bg=i===2?(closed?C.y:C.r):C.b;
   return op(.72,chain([p,q,[q[0],q[1]-(top+2)*unitH],[p[0],p[1]-(z[i]+2)*unitH]],'none',0,bg))+line(p[0],p[1]-(z[i]+2)*unitH,q[0],q[1]-(top+2)*unitH,c2,3.4);
  };
  const post=(i,h,color=C.gray)=>line(...ground[i%3],...rise(i,h),color,2);
  let a=chain(ground,C.line,1.4,C.faint);
  a+=tags<.01?'':op(tags,[0,1,2].map(i=>{const p=ground[i],q=ground[(i+1)%3];return arrow(...p,...q,i===2?C.vt:C.gray,1.4,20,8)}).join(''));
  a+=wall(0)+post(1,z[1]*clamp(walk)-2*(1-clamp(walk)))+wall(1)+post(2,lerp(-2,z[2],clamp(walk-1)))+post(0,z[0])+wall(2);
  a+=op(clamp((walk-2.7)/.3)*(closed?0:1),line(...rise(0,z[0]),...rise(0,z[3]),C.red,3,'5 5')+dot(...rise(0,z[3]),6,C.red)+chip(rise(0,(z[0]+z[3])/2)[0]-38,rise(0,(z[0]+z[3])/2)[1],natural(gap),C.red,C.r,16));
  a+=dot(...rise(0,z[0]),6,C.blue)+op(clamp((walk-2.8)/.2)*(closed?1:0),halo(...rise(0,z[0]),15)+ok(rise(0,z[0])[0]-24,rise(0,z[0])[1]));
  a+=ground.map(([x,y],i)=>node(x,y+3,i+1,C.ink,C.paper,13,15)).join('');
  const tag=(i,x,y,color)=>op(tags,chip(x,y,(g[i]>0?'+':'')+natural(Math.round(g[i]*10)/10),color,C.light,16));
  a+=tag(0,140,226,C.blue)+tag(1,292,193,C.blue)+tag(2,214,262,C.vt);
  const base=mid(ground[now.i],ground[(now.i+1)%3],now.t),here=[base[0],base[1]-(now.z+2)*unitH];
  a+=halo(...here,13)+dot(...here,7.5,C.yellow,C.ink,1.8);
  const {x,y,art}=axes({x1:3,y0:-2,y1:4,xt:[0,1,2,3],yt:[-2,-1,0,1,2,3,4],xFmt:i=>'en '+[1,2,3,1][i],margin:[44,48,372,229]});
  let b=art+line(x(0),y(c),x(3),y(c),C.gray,1.3,'5 4');
  b+=[0,1,2].map(i=>{const t=clamp(walk-i);return t?line(x(i),y(z[i]),x(i+t),y(lerp(z[i],z[i+1],t)),i===2?(closed?C.goldLine:C.red):C.blue,3.2):''}).join('');
  b+=list(4,i=>walk>=i-.001?dot(x(i),y(z[i]),5.5,i===3?(closed?C.goldLine:C.red):C.blue):'').join('');
  b+=op(clamp((walk-2.8)/.2)*(closed?0:1),line(x(3)+14,y(c),x(3)+14,y(z[3]),C.red,2)+label(x(3)+22,y((c+z[3])/2)+6,natural(gap),C.red,17,'start'));
  b+=dot(x(walk),y(now.z),7.5,C.yellow,C.ink,1.8);
  return [frame('Un paseo con desniveles',a,'Recorrido 1 → 2 → 3 → 1'),frame('Altura acumulada',b,walk<2.99?'':closed?'Regresas a la altura inicial':'Mismo lugar, otra altura')];
 },
 read:s=>Math.abs(1+s.n)<1e-9?`Al volver a 1 recuperas la altura inicial. Las diferencias son el <b>coborde</b> de (${[0,2,1].map(v=>natural(v+s.c)).join(', ')}).`:`Al volver a 1 el sobrante es <b>${natural(1+s.n)}</b>. Ningún potencial tiene estas diferencias, aunque cambies la altura inicial.`,
 goal:s=>Math.abs(1+s.n)<1e-9
});

// Criba en el retículo de partes de {1, 2, 3}. Cada nodo se codifica con tres bits.
const names=['∅','1','2','12','3','13','23','123'],spot=[[210,250],[88,189],[210,189],[88,125],[332,189],[210,125],[332,125],[210,63]];
const members=v=>[1,2,4].filter(b=>b&v).map(b=>Math.log2(b)+1),size=v=>members(v).length,braces=v=>v?'{'+members(v).join(', ')+'}':'∅';
const flags=(...on)=>list(8,i=>on.includes(i)?1:0);
// La pertenencia baja por el diagrama un nivel a la vez.
const inside=(gen,v)=>Math.max(...gen.map((g,m)=>g&&(v&m)===v?phase(g,(size(m)-size(v))*.24,(size(m)-size(v))*.24+.28):0));
const sieve=scene({
 loose:['gen'],start:{gen:flags(),seen:0,miss:0},free:{seen:1,miss:0},poster:1,
 beats:[
  {ms:1500,to:{seen:1}},
  {ms:2100,to:{gen:flags(3)}},
  {ms:2100,to:{gen:flags(3,6)}},
  {ms:1500,to:{miss:1}},
  {ms:2200,to:{gen:flags(3,6,7),miss:0},win:{miss:[0,.25]}}
 ],
 draw({gen,seen,miss}){
  const f=list(8,v=>inside(gen,v));
  let a='';
  for(let v=0;v<8;v++)for(const b of [1,2,4])if(!(v&b)){
   const w=v|b,t=Math.min(f[v],f[w]);
   a+=op(seen,line(...spot[v],...spot[w],rgb(C.line,C.blue,t),1.5+1.2*t));
  }
  for(let v=0;v<8;v++){
   const g=gen[v],color=rgb(rgb(C.gray,C.blue,f[v]),C.vt,g),bg=rgb(rgb(C.paper,C.b,f[v]),C.v,g);
   a+=op(.35+.65*seen,node(...spot[v],names[v],color,bg,v===7?24:20,16)+(g>.02?`<circle cx="${spot[v][0]}" cy="${spot[v][1]}" r="${(v===7?24:20)+4}" fill="none" stroke="${C.violet}" stroke-width="${rn(2*g)}"/>`:''));
   if(v===5||v===7)a+=op(miss,`<circle cx="${spot[v][0]}" cy="${spot[v][1]}" r="${v===7?30:26}" fill="none" stroke="${C.red}" stroke-width="2.2" stroke-dasharray="5 5"/>`);
  }
  const lit=[1,2,4].map(b=>Math.max(...f.map((x,v)=>v&b?x:0))),all=lit.every(x=>x>.98);
  let r=label(210,58,'Unión de los elegidos',C.muted,16);
  r+=lit.map((x,i)=>{const X=95+115*i;return halo(X,122,44*x,C.yellow,.3*x)+dot(X,122,33,rgb(C.paper,C.b,x),rgb(C.gray,C.blue,x),2)+txt(X,130,i+1,rgb(C.gray,C.blue,x),24)}).join('');
  const on=gen.map((g,v)=>[g,v]).filter(([g])=>g>.3).map(([,v])=>v);
  r+=on.length?txt(210,198,'Generadores',C.muted,15)+label(210,224,on.map(braces).join('   '),C.vt,on.length>4?13:17):txt(210,212,'Todavía no eliges ninguno',C.muted,16);
  const count=f.filter(x=>x>.5).length;
  return [frame('Flechas hacia {1, 2, 3}',a,`${count} de 8 pertenecen a la criba`),frame('¿Cubre el conjunto?',r,all?'Los tres elementos quedan cubiertos':`${lit.filter(x=>x>.5).length} de 3 elementos cubiertos`)];
 },
 read({gen}){
  const f=list(8,v=>inside(gen,v)>.5),n=f.filter(Boolean).length,miss=[1,2,4].filter(b=>!f.some((x,v)=>x&&v&b)).map(b=>Math.log2(b)+1);
  if(!n)return 'La criba vacía no contiene flechas. Pulsa un subconjunto para usarlo como generador.';
  return `La criba tiene <b>${n} ${n===1?'flecha':'flechas'}</b> hacia {1, 2, 3}. ${miss.length?'Falta cubrir '+(miss.length>1?'los elementos ':'el elemento ')+miss.join(' y ')+'.':'Cubre el conjunto para la topología de uniones.'}`;
 },
 spots:s=>list(8,v=>({panel:0,x:spot[v][0],y:spot[v][1],r:v===7?26:23,on:s.gen[v]>.5,label:(s.gen[v]>.5?'Quitar ':'Añadir ')+braces(v)+' como generador',patch:{gen:s.gen.map((g,i)=>i===v?(g>.5?0:1):Math.round(g))}})),
 goal({gen}){const f=list(8,v=>inside(gen,v)>.5);return f[1]&&f[2]&&f[4]&&f.filter(Boolean).length===4}
});

const wave=x=>1.95+.72*Math.sin(1.55*x-.7)+.1*x;
const basis=scene({
 params:[range('b','Extremo derecho de B',1.9,3.4,.1,v=>fmt(v,1)),range('jump','Desplazar el trozo C',0,1,.1,v=>fmt(v,1))],
 start:{b:3.1,jump:0,cur:0,parts:0,sep:0,ov:0},free:{cur:1,parts:1,sep:0,ov:1},poster:2,
 beats:[
  {ms:2000,to:{cur:1}},
  {ms:2400,to:{parts:1,sep:1},win:{parts:[0,.5],sep:[.3,1]}},
  {ms:1700,to:{ov:1}},
  {ms:2300,to:{sep:0}},
  {ms:2200,to:{b:2.5}},
  {ms:2600,to:{jump:.8}}
 ],
 draw({b,jump,cur,parts,sep,ov}){
  const seg=[[0,1.8],[1.15,b],[2.5,4]],cs=[C.blue,C.violet,C.goldLine],ts=[C.blue,C.vt,C.gold],over=[[1.15,1.8],[2.5,b]];
  const base=axes({x1:4,xt:[0,1,2,3,4],yt:[],margin:[46,232,384,232],grid:false}),X=base.x;
  const bar=(p,q,y,c,w=4)=>line(X(p),y,X(q),y,c,w)+dot(X(p),y,5,C.paper,c,2)+dot(X(q),y,5,C.paper,c,2);
  let a=base.art;
  a+=op(ov,over.map(([p,q],i)=>q>p?rect(X(p),104+44*i,X(q)-X(p),62,C.y,'none',0,5):'').join(''));
  a+=bar(0,4,66,C.ink)+label(27,72,'U',C.ink,17);
  a+=seg.map(([p,q],i)=>op(phase(parts,i*.2,.6+i*.2),bar(p,q,112+44*i,cs[i])+label(27,118+44*i,'ABC'[i],ts[i],17))).join('');
  const hole=b<2.5+1e-9;
  a+=op(parts*(hole?1:0),line(X(2.5),54,X(2.5),232,C.red,1.6,'4 4')+(b>2.45?dot(X(2.5),66,5.5,C.red):line(X(b),66,X(2.5),66,C.red,5)));
  const {x,y,art,u,b:bottom}=axes({x1:4,y1:4,xt:[0,1,2,3,4],yt:[0,1,2,3,4],margin:[40,48,390,229]});
  const lift=[.85*sep,0,-.85*sep+jump],piece=i=>t=>[x(t),y(wave(t)+lift[i])];
  let r=op(ov,over.map(([p,q])=>q>p?rect(x(p),u,x(q)-x(p),bottom-u,C.y):'').join(''))+art;
  r+=op(1-parts,curve(t=>[x(t),y(wave(t))],0,4*cur,C.ink,3.4));
  r+=op(ov*sep,over.map(([p,q],i)=>q>p?[p+.08,(p+q)/2,q-.08].map(t=>line(...piece(i)(t),...piece(i+1)(t),C.ink,1.2,'3 4')).join(''):'').join(''));
  r+=op(parts,seg.map(([p,q],i)=>curve(piece(i),p,q,cs[i],i===1?4.6:3.4)+[p,q].filter(t=>t>0&&t<4).map(t=>dot(...piece(i)(t),3.8,C.paper,cs[i],1.8)).join('')).join(''));
  r+=op(parts,label(...((p)=>[p[0]-4,p[1]-16])(piece(0)(.62)),'A',ts[0],17)+label(...((p)=>[p[0]+16,p[1]-17])(piece(1)(1.98)),'B',ts[1],17)+label(...((p)=>[p[0],p[1]-14])(piece(2)(3.6)),'C',ts[2],17));
  const clash=!hole&&jump>.02;
  r+=op(parts*(clash?1:0),line(...piece(1)((2.5+b)/2),...piece(2)((2.5+b)/2),C.red,3)+no(piece(2)((2.5+b)/2)[0],piece(2)((2.5+b)/2)[1]-18));
  const foot=parts<.5?'Una función continua en U':sep>.5?'Tres trozos por separado':clash?'B y C se contradicen en la franja':hole?(jump>.02?'Trozos compatibles sin función continua':'Los intervalos ya no cubren U'):'Un único pegado';
  return [frame('Intervalos abiertos',a,'U = (0, 4)'),frame('Una sección por intervalo',r,foot)];
 },
 read({b,jump}){
  const hole=b<2.5+1e-9,point=Math.abs(b-2.5)<1e-9,m=jump>1e-9;
  if(!hole)return m?'El desplazamiento se detecta en <b>B ∩ C</b>. La familia no es compatible.':'La familia es compatible y cubre U. Existe <b>un solo pegado</b>.';
  return (point?'Falta <b>exactamente el punto 2,5</b>. ':`Falta el tramo de ${fmt(b,1)} a 2,5. `)+(m?'Nadie compara B con C y el salto pasa inadvertido.':'Mueve el trozo C y observa que ninguna franja lo impide.');
 },
 goal:s=>Math.abs(s.b-2.5)<1e-9&&s.jump>.05
});
export const topos={kernel,glue,cycle,sieve,basis};

// Grafo dirigido como dos funciones. Los extremos son pesos y por eso las flechas se reconectan sin saltos.
const place=[[88,106],[332,106],[210,198]],outward=[[-.8,-.6],[.8,-.6],[0,1]],bend=[36,30,30,12],letters='abcd',vertex='uvw';
const wires=(...k)=>k.flatMap(i=>hot(i,3));
function wire(i,src,dst){
 const p=[blend(src,j=>place[j][0]),blend(src,j=>place[j][1])],q=[blend(dst,j=>place[j][0]),blend(dst,j=>place[j][1])];
 const loop=sum(src.map((x,j)=>x*dst[j])),d=[blend(dst,j=>outward[j][0]),blend(dst,j=>outward[j][1])],len=Math.hypot(q[0]-p[0],q[1]-p[1]);
 const n=len>1?[(q[1]-p[1])/len,-(q[0]-p[0])/len]:[0,0],k=bend[i]*1.33*(1-loop),R=98*loop;
 const c1=[lerp(p[0],q[0],1/3)+n[0]*k+R*(d[0]*.8-d[1]*.75),lerp(p[1],q[1],1/3)+n[1]*k+R*(d[1]*.8+d[0]*.75)];
 const c2=[lerp(p[0],q[0],2/3)+n[0]*k+R*(d[0]*.8+d[1]*.75),lerp(p[1],q[1],2/3)+n[1]*k+R*(d[1]*.8-d[0]*.75)];
 const all=sample(t=>{const v=1-t;return [0,1].map(j=>v*v*v*p[j]+3*v*v*t*c1[j]+3*v*t*t*c2[j]+t*t*t*q[j])},0,1,44);
 let a=0,z=all.length-1;
 while(a<z-2&&Math.hypot(all[a][0]-p[0],all[a][1]-p[1])<24)a++;
 while(z>a+2&&Math.hypot(all[z][0]-q[0],all[z][1]-q[1])<26)z--;
 return all.slice(a,z+1);
}
const graph=scene({
 params:[pick('sel','Flecha',['a','b','c','d'])],loose:['src','dst'],
 start:{sel:[1,0,0,0],src:wires(0,1,2,0),dst:wires(1,2,0,2),draw:0,ps:0,pt:0,fly:0,hue:0},
 free:{draw:1,ps:1,pt:1,fly:0,hue:1},poster:2,
 beats:[
  {ms:2200,to:{draw:1}},
  {ms:2600,to:{ps:1,fly:-1}},
  {ms:3000,to:{pt:1,fly:1}},
  {ms:4200,to:{fly:0,draw:u=>u<.25?1-ease(u/.25):(u-.25)/.75},win:{fly:[0,.1]}},
  {ms:2600,to:{sel:hot(3,4),hue:1,src:wires(0,1,2,2),dst:wires(1,2,0,2)},win:{sel:[0,.2],hue:[0,.2],src:[.2,1]}}
 ],
 draw(s){
  const of=(v,i)=>v.slice(3*i,3*i+3),k=which(s.sel);
  let a='';
  for(let i=0;i<4;i++){
   const ps=wire(i,of(s.src,i),of(s.dst,i)),grow=phase(s.draw,i*.22,i*.22+.34),on=s.hue*s.sel[i],color=rgb(rgb(C.gray,C.ink,.25),C.violet,on);
   if(grow<=0)continue;
   const cut=partial(ps,grow),e=cut.at(-1),f=cut[Math.max(0,cut.length-4)],m=along(ps,.5),n0=along(ps,.44),n1=along(ps,.56),l=Math.hypot(n1[0]-n0[0],n1[1]-n0[1])||1;
   a+=chain(cut,color,2+1.8*on)+op(grow>.9?1:0,tip(e[0],e[1],Math.atan2(e[1]-f[1],e[0]-f[0]),color,11));
   a+=op(phase(grow,.5,1),dot(m[0]+(n1[1]-n0[1])/l*15,m[1]-(n1[0]-n0[0])/l*15,11,C.paper,'none',0)+mathText(m[0]+(n1[1]-n0[1])/l*15,m[1]-(n1[0]-n0[0])/l*15+6,letters[i],on>.5?C.vt:C.ink,21));
   if(s.fly){const q=along(ps,.5+s.fly*.5);a+=dot(...q,6.5,s.fly<0?C.blue:C.violet,C.paper,1.6)}
  }
  a+=place.map(([x,y],i)=>node(x,y,vertex[i],C.ink,C.y,21,21)).join('');
  let r=label(60,52,'Origen s',C.blue,16)+label(362,52,'Destino t',C.vt,16)+label(210,52,'Flecha',C.ink,16);
  const row=i=>88+48*i,col=w=>98+64*w;
  for(let i=0;i<4;i++){
   const on=s.hue*s.sel[i],soft=.28+.72*(s.hue?on:1),ys=blend(of(s.src,i),col),yt=blend(of(s.dst,i),col),gs=phase(s.ps,i*.16,i*.16+.5),gt=phase(s.pt,i*.16,i*.16+.5);
   const S=mid([190,row(i)],[82,ys],gs),T=mid([230,row(i)],[340,yt],gt);
   r+=op(soft,(gs>.05?arrow(190,row(i),...S,C.blue,1.6+1.6*on,0,8):'')+(gt>.05?arrow(230,row(i),...T,C.violet,1.6+1.6*on,0,8):''));
  }
  r+=seq(4,i=>node(210,row(i),letters[i],s.hue*s.sel[i]>.5?C.vt:C.ink,s.hue*s.sel[i]>.5?C.v:C.light,17));
  r+=seq(3,i=>node(60,col(i),vertex[i],C.ink,C.y,18)+node(362,col(i),vertex[i],C.ink,C.y,18));
  const o=which(of(s.src,k)),d=which(of(s.dst,k));
  return [frame('El grafo',a,'Vértices u, v, w'),frame('Las dos funciones',r,s.hue>.5?`s(${letters[k]}) = ${vertex[o]}   y   t(${letters[k]}) = ${vertex[d]}`:'Ambas salen del conjunto de flechas')];
 },
 read(s){const k=which(s.sel),o=which(s.src.slice(3*k,3*k+3)),d=which(s.dst.slice(3*k,3*k+3));return `La flecha <b>${letters[k]}</b> sale de <b>${vertex[o]}</b> y llega a <b>${vertex[d]}</b>.${o===d?' Es un lazo.':''} Pulsa un vértice de la derecha para cambiar su origen o su destino.`},
 spots(s){
  const k=which(s.sel),set=(v,j)=>v.map((x,i)=>i>=3*k&&i<3*k+3?(i-3*k===j?1:0):Math.round(x));
  return [0,1].flatMap(side=>list(3,j=>({panel:1,x:side?362:60,y:98+64*j,r:21,on:(side?s.dst:s.src)[3*k+j]>.5,label:`${side?'Destino':'Origen'} de ${letters[k]} en ${vertex[j]}`,patch:side?{dst:set(s.dst,j)}:{src:set(s.src,j)}})));
 },
 goal:s=>which(s.src.slice(0,3))===which(s.dst.slice(0,3))
});

// Abiertos del espacio de Sierpiński y un intervalo perforado que muestra el mismo efecto en la recta.
const heyting=scene({
 params:[pick('ex','Espacio',['Dos puntos','La recta']),pick('U','Abierto U',['Vacío','Intermedio','Todo'])],
 start:{ex:[1,0],U:[0,1,0],opens:0,comp:0,neg:0,twice:0,third:0},free:{opens:1,comp:0,neg:1,twice:1,third:1},poster:3,
 beats:[
  {ms:1700,to:{opens:1}},
  {ms:1500,to:{comp:1}},
  {ms:2000,to:{comp:0,neg:1}},
  {ms:2000,to:{twice:1}},
  {ms:1500,to:{third:1}},
  {ms:2200,to:{ex:[0,1]}}
 ],
 draw({ex,U,opens,comp,neg,twice,third}){
  const m=[U[1]+U[2],0,U[0]],r=[U[0],0,U[1]+U[2]],k=which(U),line2=ex[1];
  // Dos puntos: s es abierto por sí solo, t arrastra siempre a s.
  const blob=(x,w,color,bg)=>op(w[1],dot(x,122,25,bg,color,2.2))+op(w[2],rect(x-31,91,62,122,bg,color,2.2,31));
  const pts=x=>dot(x-5,122,5,C.ink)+txt(x+5,127,'s',C.ink,17,'start')+dot(x-5,182,5,C.ink)+txt(x+5,187,'t',C.ink,17,'start');
  let a=op(1-line2,label(210,58,'Los abiertos forman una cadena',C.muted,15)+[0,1,2].map(i=>{
   const x=80+130*i,w=hot(i,3),g=phase(opens,i*.25,i*.25+.5),on=k===i&&opens>.5;
   return op(g,(on?rect(x-52,76,104,176,C.faint,C.blue,1.6,14):'')+blob(x,w,C.blue,C.b)+pts(x)+mathText(x,240,['0 = ∅','a = {s}','1 = {s, t}'][i],on?C.blue:C.muted,17))+(i<2?op(g,mathText(x+65,158,'<',C.gray,24)):'');
  }).join(''));
  let b=op(1-line2,[[U,'U',1,C.blue,C.b],[m,'¬U',neg,C.violet,C.v],[r,'¬¬U',twice,C.goldLine,C.y]].map(([w,name,o,color,bg],i)=>{
   const x=78+132*i;
   return op(i&&!o&&!(i===1&&comp)?.25:1,label(x,62,name,C.ink,19)+rect(x-46,82,92,140,C.paper,C.line,1.4,18))+op(o,blob(x,w,color,bg))+(i===1?op(comp*U[1],`<circle cx="${x}" cy="182" r="25" fill="none" stroke="${C.red}" stroke-width="2" stroke-dasharray="5 5"/>`+label(x,242,'{t} no es abierto',C.red,14)):'')+op(i&&!o&&!(i===1&&comp)?.25:1,pts(x))+op(i===1?neg:o,op(1-comp*(i===1),mathText(x,244,['0','a','1'][which(w)],i===2?C.gold:i?C.vt:C.blue,20)));
  }).join(''));
  // La recta: U = (0,1) ∪ (1,2) deja fuera un solo punto que la doble negación recupera.
  const X=v=>lerp(74,394,(v+1)/4),row=(y,name,w,color,o)=>{
   const seg=(p,q)=>line(X(p),y,X(q),y,color,7),end=(v,full)=>dot(X(v),y,5.5,full?color:C.paper,color,2.2);
   const parts=[[],name==='U'?[[0,1],[1,2]]:[[0,2]],[[-1,3]]],out=[[-1,0],[2,3]];
   const body=name==='¬U'?op(U[0],seg(-1,3))+op(U[1],out.map(q=>seg(...q)).join('')+end(0)+end(2)):op(U[1],parts[1].map(q=>seg(...q)).join('')+end(0)+end(2)+(name==='U'?end(1):''))+op(U[2],seg(-1,3));
   return line(X(-1),y,X(3),y,C.line,1.5)+op(o,body);
  };
  if(line2){
   const ticks=y=>[0,1,2].map(v=>line(X(v),y+9,X(v),y+15,C.muted,1.1)+txt(X(v),y+32,v,C.muted,14)).join('');
   a+=op(line2,label(36,120,'U',C.blue,20)+row(114,'U',U,C.blue,1)+ticks(114)+op(U[1],txt(210,196,'El 1 no pertenece a U,',C.muted,16)+txt(210,218,'pero U llega tan cerca como quieras.',C.muted,16)));
   b+=op(line2,[['U',C.blue,C.blue],['¬U',C.violet,C.vt],['¬¬U',C.goldLine,C.gold]].map(([name,color,ink],i)=>{const y=84+62*i;return label(36,y+6,name,ink,19)+row(y,name,U,color,1)+(i===2?op(U[1],halo(X(1),y,15)+dot(X(1),y,5.5,C.yellow,C.ink,1.6)):'')}).join('')+[0,1,2].map(v=>txt(X(v),244,v,C.muted,14)).join(''));
  }
  const names2=['0','a','1'],same2=k!==1;
  const foot=third>.5?(line2>.5?(same2?'¬¬U = U':'¬¬U contiene además el punto 1'):`U ∨ ¬U = ${k===1?'a, no 1':'1'}`):twice>.5?`¬¬${names2[k]} = ${names2[which(r)]}`:neg>.5?`¬${names2[k]} = ${names2[which(m)]}`:'El mayor abierto que no toca a U';
  return [frame(line2>.5?'Un intervalo con un hueco':'El espacio de Sierpiński',a,line2>.5?'U abierto de la recta':'Dos puntos y tres abiertos'),frame('Negar y volver a negar',b,foot)];
 },
 read({ex,U}){
  const k=which(U),n=['0','a','1'][k];
  if(ex[1]>.5)return k===1?'U es (0, 1) ∪ (1, 2). La doble negación rellena el hueco y da <b>(0, 2)</b>.':'Este abierto coincide con su doble negación. <b>¬¬U = U</b>.';
  return k===1?'El mayor abierto disjunto de a es 0. Por eso <b>¬¬a = 1 ≠ a</b> y también a ∨ ¬a = a.':`La doble negación conserva este abierto. <b>¬¬${n} = ${n}</b> y además ${n} ∨ ¬${n} = 1.`;
 },
 goal:s=>s.ex[0]>.5&&s.U[1]<.5
});

const corners=[[66,222],[210,66],[354,222]],pairs=[[1,2],[0,2],[0,1]],arrowName=['g','g ∘ f','f'];
const nerve=scene({
 params:[pick('om','Vértice que se omite',['Ninguno','A','B','C'])],
 start:{om:[1,0,0,0],f:0,g:0,gf:0,sl:[0,0,0],tk:0,can:0},free:{f:1,g:1,gf:1,sl:[1,1,1],tk:1,can:0},poster:4,
 beats:[
  {ms:2600,to:{f:1,g:1,gf:1},win:{f:[0,.35],g:[.3,.65],gf:[.65,1]}},
  {ms:1900,to:{om:hot(1,4),sl:[1,0,0]},win:{om:[0,.5],sl:[.4,1]}},
  {ms:2300,to:{om:hot(2,4),sl:[1,1,0]},win:{om:[0,.6],sl:[.5,1]}},
  {ms:1900,to:{om:hot(3,4),sl:[1,1,1]},win:{om:[0,.5],sl:[.4,1]}},
  {ms:1700,to:{om:hot(0,4),tk:1},win:{om:[0,.4],tk:[.3,1]}},
  {ms:3000,to:{can:1}}
 ],
 draw({om,f,g,gf,sl,tk,can}){
  const drop=om.slice(1),B=mid(corners[1],[210,222],drop[1]*.94),P=[corners[0],B,corners[2]],grown=[g,gf,f];
  let a=op(Math.min(f,g,gf)*(1-Math.max(...drop)*.4),chain([...P,P[0]],'none',0,C.b));
  const tagAt=[[(P[1][0]+P[2][0])/2+20,(P[1][1]+P[2][1])/2-10],[210,252],[(P[0][0]+P[1][0])/2-20,(P[0][1]+P[1][1])/2-10]];
  for(const i of [1,0,2]){
   const [p,q]=pairs[i].map(j=>P[j]),on=drop[i],off=Math.max(...drop)-on,color=rgb(C.gray,C.blue,Math.max(on,om[0]));
   const end=mid(p,q,grown[i]);
   if(grown[i]<=.02)continue;
   a+=op(1-.72*off*(i===1||drop[1]<.5?1:.6),arrow(...p,...end,color,2+1.9*on,grown[i]>.95?24:8,11)+op(phase(grown[i],.5,1),mathText(...tagAt[i],arrowName[i],on>.5||om[0]>.5?C.blue:C.muted,22)));
  }
  a+=P.map(([x,y],i)=>op(1-.75*drop[i],node(x,y,'ABC'[i],drop[i]>.5?C.muted:C.ink,drop[i]>.5?C.paper:C.y,21,20))).join('');
  const slot=[76,210,344],sign=['+','−','+'],finish=[['C','B'],['C','A'],['B','A']];
  let r='';
  for(let i=0;i<3;i++){
   const x=slot[i],o=sl[i],[to,from]=finish[i],first=i===1;
   r+=op(o*(1-can*.55),label(x-54,103,sign[i],i===1?C.red:C.green,26)+arrow(x-33,95,x+45,95,C.blue,2.4,15,9)+node(x-33,95,from,C.ink,C.y,13,14)+node(x+45,95,to,C.ink,C.y,13,14)+mathText(x+6,76,arrowName[i],C.blue,19));
  }
  // Destino menos origen. Cada letra aparece dos veces con signos contrarios.
  const tokens=[[0,'C',1],[0,'B',-1],[1,'C',-1],[1,'A',1],[2,'B',1],[2,'A',-1]],lane={A:92,B:210,C:328};
  r+=op(tk,tokens.map(([i,v,s],j)=>{
   const from=[slot[i]+(j%2?30:-26),158],to=[lane[v]+(s>0?-15:15)*(1-phase(can,.55,.9)),218],q=mid(from,to,phase(can,0,.5)),gone=phase(can,.7,.95);
   return op(1-gone,chip(q[0],q[1],(s>0?'+':'−')+v,s>0?C.green:C.red,s>0?C.g:C.r,17));
  }).join(''));
  r+=op(phase(can,.8,1),mathText(210,226,'0',C.ink,34))+op(tk*(1-can),txt(210,206,'destino menos origen',C.muted,15));
  const k=which(om);
  return [frame('Dos flechas consecutivas',a,k?`Sin ${'ABC'[k-1]} queda ${arrowName[k-1]}`:'El triángulo se lee de A a C'),frame('El borde de [f, g]',r,can>.8?'El borde de un borde es cero':'[g] − [g ∘ f] + [f]')];
 },
 read({om}){const k=which(om);return k?`Omitir ${'ABC'[k-1]} da la cara <b>${['d₀','d₁','d₂'][k-1]}</b>. Aporta el término ${k===2?'<b>negativo</b> de la composición':'positivo de la flecha restante'}.`:'Elige un vértice para omitirlo y lee qué término aporta su cara en ∂[f, g].'},
 goal:s=>s.om[2]>.5
});
Object.assign(topos,{graph,heyting,nerve});
