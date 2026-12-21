import {C,seq,line,path,rect,dot,txt,label,mathText,chain,curve,arrow,tip,frame,node,axes,choice,controls,bars,unit,heat,onHeat,pct,link,rn} from './dibujo.js';
import {fmt,h2} from './portada.js';

const ink=C.ink,blue=C.blue,violet=C.violet,gray=C.muted;
const bits=v=>fmt(v,3)+' '+unit(v);
const variables=controls(['Palo y color','Color y valor','Palo y valor'],[],k=>{
 const ranks=['A','K','A','K'],suits=['♠','♣','♥','♦'],tone=['Negro','Negro','Rojo','Rojo'];
 const columns=k===1?['Negro','Rojo']:suits,rows=k===0?['Negro','Rojo']:['A','K'];
 const first=k===1?tone:suits,second=k===0?tone:ranks;
 let left='',right='';
 for(let i=0;i<4;i++){
  const x=64+97*i,y=64,c=i>1?violet:ink;
  left+=rect(x-38,y,76,111,'#fff','#93a1b1',1.25,7)+txt(x-22,y+24,ranks[i],c,19)+txt(x+22,y+100,ranks[i],c,19)+txt(x,y+69,suits[i],c,40);
  left+=line(x,183,x,203,C.line,1.5)+dot(x,202,4,i>1?violet:blue)+txt(x,228,first[i],c,k===1?16:22)+txt(x,251,second[i],c,16);
 }
 const dx=columns.length===2?112:73,cx=235-(columns.length-1)*dx/2;
 const pairs=new Set();
 rows.forEach((row,j)=>{
  right+=txt(cx-dx/2-12,130+76*j,row,ink,16,'end');
  columns.forEach((col,i)=>{
   const x=cx+i*dx,y=124+j*76,who=first.findIndex((v,m)=>v===col&&second[m]===row);
   if(!j)right+=txt(x,68,col,ink,k===1?17:23);
   if(who>=0)pairs.add(i+'-'+j);
   const active=who>=0,c=who>1?violet:blue;
   right+=rect(x-dx/2+2,y-36,dx-4,72,active?(who>1?C.v:C.b):'#f2f3f5','none',0,2);
   right+=txt(x,y+6,active?ranks[who]+suits[who]:'∅',active?c:'#7c8490',active?21:16);
  });
 });
 const full=columns.length*rows.length;
 return {art:[frame('Cuatro cartas posibles',left,'Debajo, las dos respuestas de cada carta'),frame('Resultados conjuntos',right,`${pairs.size} de ${full} pares posibles en esta baraja`)],msg:['El palo determina el color. La segunda pregunta aporta <b>0 bits</b> una vez conocido el palo.','Aparecen las cuatro combinaciones. Si las cartas son equiprobables, el valor y el color son <b>independientes</b>.','Con esta selección de cartas, el palo también determina el valor. <b>Solo aparecen cuatro pares.</b>'][k]};
});
const diamond=controls(['A, B y C','Lado izquierdo','Lado derecho'],[],k=>{
 const ps=[[210,49],[69,146],[210,146],[351,146],[210,238]],names=['1','A','B','C','0'];
 let left='';
 for(const i of [1,2,3])for(const j of [0,4]){
  const active=(k===1?j===0:k===2?j===4:false);
  left+=line(...ps[i],...ps[j],active?blue:C.line,active?2.4:1.5);
 }
 const selected=k===1?1:k===2?4:-1;
 ps.forEach(([x,y],i)=>{const c=selected===i?violet:i>0&&i<4?blue:gray;left+=node(x,y,names[i],c,i===selected?C.y:i>0&&i<4?C.b:'white',19,18)});
 let right='';
 const blocks=[[0,0,1],[0,1,0],[0,1,1]];
 if(k===0){
  for(let i=0;i<3;i++){
    const y=74+73*i;
    right+=label(53,y+6,'ABC'[i],ink,19);
    const xs=[109,202,295],t=blocks[i];
    right+=i===1?path('M109 147 Q202 80 295 147',blue,2.3):line(xs[t.indexOf(i===2?1:0)],y,xs[t.lastIndexOf(i===2?1:0)],y,C.blue,3);
    for(let j=0;j<3;j++){
     const pair=t.filter(a=>a===t[j]).length===2;
     right+=node(xs[j],y,j+1,pair?blue:gray,pair?C.b:'white',18);
    }
  }
 }else{
   const vals=k===1?['B ∨ C = 1','A ∧ 1 = A']:['A ∧ B = A ∧ C = 0','0 ∨ 0 = 0'];
   right+=mathText(210,70,vals[0],gray,22)+mathText(210,126,vals[1],ink,25);
   const xs=[112,210,308];
   if(k===1)right+=line(112,203,210,203,blue,3);
   xs.forEach((x,i)=>{const s=i===2||k===2;right+=node(x,203,i+1,s?gray:blue,s?'white':C.b,22,19)});
 }
 return {art:[frame('Particiones de {1, 2, 3}',left,'Arriba está la partición más gruesa'),frame(k===0?'Qué puntos representa cada bloque':k===1?'Encuentro con la reunión':'Reunión de los encuentros',right,k===2?'Los tres puntos quedan separados':'Cada línea une puntos del mismo bloque')],msg:['Compara los dos lados de <b>A ∧ (B ∨ C) = (A ∧ B) ∨ (A ∧ C)</b>.','A la izquierda queda <b>A = 12 | 3</b>.','A la derecha queda <b>0 = 1 | 2 | 3</b>. La igualdad falla.'][k]};
});
const bar=controls(['Actuar','Combinar','Borrar','Cancelar'],[],k=>{
 const x=210,ys=[111,172,233],cs=[blue,violet,C.gold];
 let left=mathText(x,62,'[X, Y]',ink,25),right='';
 for(let i=0;i<3;i++){
  const y=ys[i],active=i===k||k===3,c=active?cs[i]:'#818895';
  const a=49;
  left+=path(`M166 56 H${a+24-18*i} V${y-6} H121`,c,active?2:1)+tip(121,y-6,0,c,8)+mathText(x,y,['+ X [Y]','− [XY]','+ [X]'][i],c,24);
  left+=txt(321,y,['actuar','combinar','borrar'][i],c,16);
 }
 right+=label(210,59,'∂₁ (∂₂ [X, Y])',ink,19);
 const terms=[['+ XY','− X',''],['− XY','','+ 1'],['','+ X','− 1']];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const x=81+129*j,y=ys[i],c=i===k||k===3?cs[i]:'#89919d';
  if(terms[i][j])right+=mathText(x,y,terms[i][j],c,22);
 }
 if(k===3)for(const x of [81,210,339])right+=rect(x-49,81,98,165,'none',C.goldLine,1.4,12);
 return {art:[frame('Primer borde',left,'Signos de las caras   +   −   +'),frame('Segundo borde',right,k===3?'Cada columna suma cero':'Un coeficiente queda fuera del corchete')],msg:['Aplicar el primer borde a X [Y] da <b>XY − X</b>.','El signo de la segunda cara invierte la diferencia y da <b>−XY + 1</b>.','La última cara conserva X y produce <b>X − 1</b>.','La suma de los seis términos es cero. Se cumple <b>∂₁ ∂₂ = 0</b>.'][k]};
});
const conditional=controls([],[pct('Peso del grupo',64),pct('Fracción del punto 1',37)],(_, [n,z])=>{
 const p=n/100,t=z/100,prob=[p*t,p*(1-t),1-p];
 const vertices=[[46,227],[374,227],[210,53]];
 const A=vertices[0],B=vertices[1],D=vertices[2];
 const affine=(a,b,t)=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t];
 const L=affine(B,A,t),P=affine(D,L,p);
 let left=chain([A,B,D],gray,1.35,'#f4f7fc');
 for(let i=1;i<5;i++)for(let j=0;j<3;j++){
  const a=vertices[j],b=vertices[(j+1)%3],c=vertices[(j+2)%3];
  left+=chain([affine(a,b,i/5),affine(a,c,i/5)],C.line,.95);
 }
 left+=chain([D,L],violet,1.7,'none','4 4')+chain([A,B],blue,3)+dot(...L,7,blue)+dot(...P,7,violet);
 left+=txt(36,250,'1',gray)+txt(384,250,'2',gray)+txt(210,45,'3',gray);
 left+=txt(210,258,'('+prob.map(u=>fmt(u,3)).join('  ·  ')+')',ink,16);
 const right=bars([['Elección del grupo',h2(p),bits(h2(p)),violet],['Elección interior ponderada',p*h2(t),bits(p*h2(t)),blue],['Entropía total',h2(p)+p*h2(t),bits(h2(p)+p*h2(t)),ink]],Math.log2(3),66,66);
 return {art:[frame('Simplex de tres resultados',left,'Morado, ley original. Azul, reparto interior.'),frame('Regla de la cadena',right,'Máximo para tres puntos ≈ 1,585 bits')],msg:p?`La primera rama pesa <b>${fmt(p)}</b>. Su ley condicionada es (${fmt(t)}, ${fmt(1-t)}, 0).`:'El grupo tiene masa cero. El reparto azul es hipotético y su aporte ponderado vale <b>0</b>.'};
});
export const structures={variables,diamond,bar,conditional};

const windows=controls(['Primera L','Paso al este','Paso al norte','Última ventana','Camino incompleto'],[],k=>{
 const bad=k===4;
 const pathGood=[[1,1],[2,1],[2,2],[3,2],[4,2],[4,3]],pathBad=[[1,1],[1,2],[1,3],[2,3],[3,3],[4,3]];
 const ps=bad?pathBad:pathGood,[a,b]=ps[k];
 const X=i=>85+82*(i-1),Y=j=>202-65*(j-1);
 let left='',right='';
 for(let i=1;i<=4;i++)for(let j=1;j<=3;j++){
  const x=X(i),y=Y(j),seen=(i===a||i===a+1)&&(j===b||j===b+1)&&!bad;
  left+=rect(x-39,y-30,78,60,seen?C.b:C.light);
  if(j===1)left+=txt(x,252,['x₁','x₂','x₃','x₄'][i-1],gray,16);
  if(i===1)left+=txt(24,y+5,['y₁','y₂','y₃'][j-1],gray,16);
 }
 if(!bad)left+=rect(X(a)-40,Y(b+1)-32,162,129,'none',blue,1.8);
 else left+=rect(X(3)-40,Y(3)-32,162,129,'none',violet,1.8);
 left+=chain(ps.map(([i,j])=>[X(i),Y(j)]),bad?violet:blue,2.8);
 for(const [l,[i,j]] of ps.entries())left+=dot(X(i),Y(j),l===k?8:5,l===k?C.yellow:ink,l===k?ink:C.white);
 const vs=[[138,192],[282,192],[138,83],[282,83]];
 if(!bad)right+=chain([vs[1],vs[0],vs[2]],'none',0,'#fff0a2');
 for(let i=0;i<4;i++){
  const [x,y]=vs[i];
  const on=!bad&&i!==3;
  right+=rect(x-63,y-42,126,84,on?C.b:'none',on?blue:C.line,1.2,3);
  if(on)right+=txt(x,y+7,['p₁','p₂','p₃'][i],blue,23);
 }
 if(bad)right+=path('M105 80 L315 197 M105 197 L315 80',violet,2.5);
 return {art:[frame('Recorrido de la tabla',left,bad?'Se omite la esquina interior (3, 2)':'Ventana con origen en ('+a+', '+b+')'),frame(bad?'Comparación omitida':'Tres masas en forma de L',right,bad?'No se compara el par x₃, x₄':'p₁ + p₂ + p₃ = 1')],msg:['La primera ventana liga la escala de x₁ y x₂ con la de y₁ y y₂.','Al avanzar al este se conserva el par de filas. <b>La escala no cambia.</b>','Al avanzar al norte se conserva el par de columnas. <b>La escala no cambia.</b>','En (3, 2) quedan vinculados los dos pares finales. <b>Se cubrieron ambos ejes.</b>','Tocar el borde superior en la primera columna deja sin revisar los pares de columnas posteriores.'][k]};
});
const supports=controls(['Dos cuadrados','Cuadrado y diagonal'],[],k=>{
 let left='';
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const x=130+53*i,y=228-53*j,u=i<=1&&j<=1,v=i>1&&j>1&&(!k||i===j),c=u?blue:v?C.gold:C.light;
  left+=rect(x-25,y-25,50,50,u?C.b:v?C.y:C.light);
  if(u||v)left+=dot(x,y,7,c);
  if(!i)left+=txt(x-38,y+6,'y'+['₁','₂','₃','₄'][j],gray,16,'end');
  if(!j)left+=txt(x,y+43,'x'+['₁','₂','₃','₄'][i],gray,16);
 }
 const {x,y,art}=axes({y1:2,yt:[0,.5,1,1.5,2],xLabel:'p'});
 let right=art+curve(t=>[x(t),y(h2(t))],0,1,blue,2.8);
 if(k===0)right+=curve(t=>[x(t),y(1.7*h2(t))],0,1,C.gold,2.8);
 else for(const m of [1,2,3,5])right+=curve(t=>[x(t),y((m+1)*t**m*(1-t))],0,1,C.gold,2);
 return {art:[frame('Leyes admitidas en cada bloque',left),frame('Ejemplos de restricciones binarias',right,k?'En dorado, funciones nulas en 0 y 1':'Escalas 1 y 1,7 de la entropía binaria')],msg:k?'En la diagonal basta anularse en los extremos. Hay <b>infinitos grados de libertad</b>.':'Cada cuadrado fija la forma binaria. Quedan <b>dos constantes independientes</b>.'};
});
function matrix(values,title){
 const x=111,y=48,dx=50,cols=[blue,blue,violet,violet];
 let a='';
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const v=i===j?values[i]:0,c=cols[i];
  const fill=i===j?heat(v,c):Math.floor(i/2)===Math.floor(j/2)?'#edf0f3':'#fafafa';
  a+=rect(x+dx*i+1,y+dx*j+1,48,48,fill);
  a+=txt(x+dx*i+25,y+dx*j+30,v?fmt(v,2):'0',v?onHeat(fill):gray,15);
 }
 for(let i=0;i<2;i++)a+=rect(x+i*100,y+i*100,100,100,'none',i?violet:blue,1.6);
 const S=values.reduce((s,p)=>p?s-p*Math.log2(p):s,0);
 return frame(title,a,'S(ρ) = '+bits(S));
}
const blocktrace=controls([],[pct('Peso del bloque A',60),pct('Reparto interno de A',50)],(_, [n,m])=>{
 const p=n/100,t=m/100;
 return {art:[matrix([p,0,1-p,0],'Un autovalor por bloque con masa'),matrix([p*t,p*(1-t),1-p,0],'Redistribución en el bloque A')],msg:`Las dos trazas locales son <b>(${fmt(p)}, ${fmt(1-p)})</b>. La diferencia de entropías vale <b>${bits(p*h2(t))}</b>.`};
});
const primitive=controls([],[pct('Peso del bloque A',45),pct('Reparto en A',16),pct('Reparto en B',50)],(_, [n,v,w])=>{
 const p=n/100,a=v/100,b=w/100;
 const parts=[h2(p),p*h2(a),(1-p)*h2(b)],S=parts.reduce((x,y)=>x+y,0);
 const left=matrix([p*a,p*(1-a),(1-p)*b,(1-p)*(1-b)],'Estado por bloques');
 const cs=[ink,blue,violet];
 let right=label(31,58,'S(ρ)',ink,17,'start')+label(389,58,bits(S),ink,17,'end')+rect(31,71,358,25,C.light);
 let x=31;
 for(const [i,s] of parts.entries()){
  right+=rect(x,71,s*179,25,cs[i]);x+=s*179;
  const y=133+i*41;
  right+=dot(40,y-6,6,cs[i])+txt(57,y,['Entropía de los pesos','Aporte interno de A','Aporte interno de B'][i],ink,16,'start')+label(389,y,bits(s),cs[i],16,'end');
 }
 return {art:[left,frame('Descomposición de la entropía',right,'La barra completa representa 2 bits')],msg:`S(ρ) − Y · S(ρ) = ${fmt(S,3)} − ${fmt(parts[1]+parts[2],3)} ≈ <b>${bits(parts[0])}</b>. Es el coborde de −S.`};
});
Object.assign(structures,{windows,supports,blocktrace,primitive});
