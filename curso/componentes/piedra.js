// La piedra y las ocho cajas. Cada respuesta aporta −log₂ de su probabilidad y la suma no depende del camino.
import {C,clamp,lerp,ease,h2,fmt,bits,list,sum,txt,label,tag,rect,dot,path,line,op,halo,frame,chip,brace} from './dibujo.js';
import {motion} from './portada.js';

const X=i=>42+48*i,floorY=226,colH=120;
export const law=p=>list(8,i=>(i<4?p:1-p)/4);
const braces=a=>'{'+a.map(i=>i+1).join(', ')+'}';
export const fresh=()=>({alive:Array(8).fill(1),pick:Array(8).fill(0),mass:law(.5),found:0,rows:[]});
// v es el estado visible: pesos de 0 a 1 para poder pasar de un turno al siguiente sin saltos.
export function drawStone(v,stone,p){
 const top=Math.max(.5,...v.mass);
 let a=line(16,floorY,404,floorY,C.line,1.4);
 for(let i=0;i<8;i++){
  const x=X(i),on=v.alive[i],sel=v.pick[i],h=v.mass[i]/top*colH,c=i<4?C.blue:C.violet,bg=i<4?C.b:C.v,ink=i<4?C.blue:C.vt,dy=(1-on)*10;
  a+=op(on*(i===stone?1-.55*v.found:1),rect(x-17,floorY-48-h,34,h,sel>.5?c:bg,c,1.5,4)+(v.mass[i]>.004?tag(x,floorY-55-h,fmt(v.mass[i],v.mass[i]>=.995?0:3),ink,13):''));
  a+=op(.28+.72*on,rect(x-20,floorY-42+dy,40,40,sel>.5?C.y:C.paper,sel>.5?C.goldLine:C.gray,sel>.5?2.6:1.5,6)+path(`M${x-20} ${floorY-30+dy}h40`,sel>.5?C.goldLine:C.gray,1.2)+label(x,floorY-9+dy,i+1,on>.5?C.ink:C.muted,17));
  if(v.found&&i===stone)a+=halo(x,floorY-66,20*v.found,C.yellow,.5)+dot(x,floorY-20-46*v.found,10*v.found,C.yellow,C.ink,1.8);
 }
 a+=brace(X(0)-20,X(3)+20,floorY+8,C.blue)+brace(X(4)-20,X(7)+20,floorY+8,C.vt)+label((X(0)+X(3))/2,floorY+33,'mitad izquierda, '+fmt(p),C.blue,14)+label((X(4)+X(7))/2,floorY+33,'mitad derecha, '+fmt(1-p),C.vt,14);
 const L=30,W=360,max=Math.max(4.2,...v.rows.map(r=>sum(r.bits)+1.2)),px=W/max,done=v.rows.filter(r=>r.done),show=v.rows.slice(-4);
 let r=[0,1,2,3,4,5,6,7].filter(n=>n<=max).map(n=>line(L+n*px,54,L+n*px,238,C.line,1)+txt(L+n*px,256,n,C.muted,14)).join('');
 show.forEach((row,k)=>{
  const y=64+45*k;let x=L;
  row.bits.forEach((b,j)=>{const w=b*px*(row.grow?.[j]??1);r+=rect(x+(j?1:0),y,Math.max(1,w-(j?1:0)),26,j%2?C.violet:C.blue,'none',0,4);if(w>38)r+=label(x+w/2,y+18,fmt(b),C.paper,14);x+=w});
  if(!row.bits.length)r+=tag(L+6,y+18,'Partida en curso',C.muted,14,'start');
  if(row.done)r+=chip(x+8,y+13,'suma '+fmt(sum(row.bits)),C.ink,C.y,14,'start');
 });
 if(done.length>1&&done.every(q=>Math.abs(sum(q.bits)-sum(done[0].bits))<1e-6))r+=line(L+sum(done[0].bits)*px,50,L+sum(done[0].bits)*px,244,C.goldLine,2.4,'6 4');
 return [frame('¿Dónde está la piedra?',a,'La altura es la probabilidad de cada caja'),frame('Bits recibidos en cada partida',r,show.length?'Un tramo por cada respuesta':'Haz la primera pregunta')];
}
export function stonePanel(icons){
 const [a,b]=drawStone(fresh(),0,.5);
 return `<div class="lab-main"><div class="lab-art"><div class="panel"><div class="tinta">${a}</div></div><div class="panel"><div class="tinta">${b}</div></div></div>
<div class="juego"><p class="juego-voz" aria-live="polite">Pulsa las cajas por las que quieras preguntar o usa un atajo.</p>
<div class="juego-mando"><button type="button" class="ts-button preguntar" disabled>Preguntar</button><button type="button" class="lanzar" data-pide="mitad">La mitad</button><button type="button" class="lanzar" data-pide="una">Una sola</button><button type="button" class="lanzar otra">${icons.reset}<span>Esconder otra vez</span></button><button type="button" class="lanzar ejemplo">${icons.play}<span>Ver dos partidas</span></button></div></div>
<div class="explora"><h3>Explora</h3><div class="mandos"><div class="lab-range"><label for="piedra-p">Peso de la mitad izquierda</label><input id="piedra-p" type="range" min="4" max="96" step="1" value="50" style="--filled:50%"><output for="piedra-p">0,50</output></div><p class="lab-read" aria-live="off">Con las ocho cajas igual de probables, encontrar la piedra vale siempre 3 bits.</p></div></div>
<div class="reto"><h3>Reto</h3><p><span class="meta">Termina dos partidas con distinto número de preguntas y la misma suma de bits.</span> <span class="logro" hidden>${icons.check}El camino cambia cuántas preguntas haces, pero no cuánta información recibes. Eso es la regla de la cadena.</span></p></div></div>`;
}
export function mountStone(store){
 const root=document.getElementById('fig-piedra');
 if(!root)return {repaint(){},stop(){}};
 const inks=[...root.querySelectorAll('.tinta')],panel=root.querySelector('.panel'),say=root.querySelector('.juego-voz'),ask=root.querySelector('.preguntar'),slider=root.querySelector('input'),out=root.querySelector('output'),read=root.querySelector('.lab-read'),challenge=root.querySelector('.reto'),demo=root.querySelector('.ejemplo');
 let p=.5,stone=0,alive=[],pick=[],turns=0,over=false,v=fresh(),req=0,script=0;
 const mass=()=>{const w=law(p).map((x,i)=>alive[i]?x:0),t=sum(w);return w.map(x=>x/t)};
 const chance=()=>sum(mass().filter((_,i)=>pick[i]));
 const boxes=list(8,i=>{
  const b=document.createElement('button');b.type='button';b.className='zona caja';
  b.style.left=X(i)/420*100+'%';b.style.top=(floorY-22)/300*100+'%';
  b.addEventListener('click',()=>{halt();if(over)deal();if(alive[i]){pick[i]=pick[i]?0:1;sync()}});
  panel.append(b);return b;
 });
 function paint(){drawStone(v,stone,p).forEach((svg,i)=>{inks[i].innerHTML=svg})}
 function glide(to,ms,end){
  cancelAnimationFrame(req);
  const from={alive:v.alive,pick:v.pick,mass:v.mass,found:v.found},t0=performance.now(),quick=motion?.matches;
  const step=now=>{
   const u=quick?1:clamp((now-t0)/ms),e=ease(u),row=v.rows.at(-1);
   for(const k of ['alive','pick','mass'])v[k]=from[k].map((x,i)=>lerp(x,to[k][i],e));
   v.found=lerp(from.found,to.found,e);
   if(row?.grow&&row.grow.length)row.grow[row.grow.length-1]=e;
   paint();
   if(u<1)req=requestAnimationFrame(step);else end?.();
  };
  req=requestAnimationFrame(step);
 }
 const target=()=>({alive:[...alive],pick:[...pick],mass:mass(),found:over?1:0});
 function sync(ms=260){
  const q=chance(),n=pick.filter(Boolean).length;
  ask.disabled=over||!n||q>.9999;
  boxes.forEach((b,i)=>{b.disabled=!over&&!alive[i];b.setAttribute('aria-pressed',String(Boolean(pick[i])));b.setAttribute('aria-label',`Caja ${i+1}, ${alive[i]?'probabilidad '+fmt(mass()[i]):'descartada'}`)});
  if(!over&&n)say.innerHTML=q>.9999?'Esa pregunta ya tiene respuesta segura. No aportaría nada.':`¿Está en ${braces(list(8,i=>i).filter(i=>pick[i]))}? El «sí» tiene probabilidad ${fmt(q)}. Esperas <b>${bits(h2(q))}</b>.`;
  glide(target(),ms);
 }
 function deal(keep=false){
  if(!keep){let r=Math.random(),i=0;const w=law(p);while(i<7&&(r-=w[i])>0)i++;stone=i}
  alive=Array(8).fill(1);pick=Array(8).fill(0);turns=0;over=false;
  if(v.rows.at(-1)&&!v.rows.at(-1).done)v.rows.pop();
  v.rows.push({bits:[],grow:[],done:false});
  say.textContent='La piedra está escondida. Pulsa las cajas por las que quieras preguntar o usa un atajo.';
  sync(420);
 }
 function question(){
  const q=chance(),yes=Boolean(pick[stone]),got=-Math.log2(yes?q:1-q),row=v.rows.at(-1),asked=braces(list(8,i=>i).filter(i=>pick[i]));
  alive=alive.map((x,i)=>x&&Boolean(pick[i])===yes?1:0);pick=Array(8).fill(0);turns++;
  row.bits.push(got);row.grow.push(0);
  const left=sum(alive);over=left===1;row.done=over;row.turns=turns;
  say.innerHTML=over?`${yes?'Sí':'No'}. Era la caja <b>${stone+1}</b>. ${row.bits.map(b=>fmt(b)).join(' + ')} = <b>${bits(sum(row.bits),2)}</b> en ${turns} ${turns===1?'pregunta':'preguntas'}.`:`¿Está en ${asked}? <b>${yes?'Sí':'No'}</b>. Recibiste ${bits(got,2)} y quedan ${left} cajas.`;
  sync(620);
  if(over)judge();
 }
 function judge(){
  const done=v.rows.filter(r=>r.done);
  if(challenge.classList.contains('logrado'))return;
  if(done.some((a,i)=>done.some((b,j)=>j>i&&a.turns!==b.turns&&Math.abs(sum(a.bits)-sum(b.bits))<1e-6))&&!script){achieve();store.challenge('piedra')}
 }
 function achieve(){challenge.classList.add('logrado');challenge.querySelector('.logro').hidden=false}
 function choose(kind){
  const left=list(8,i=>i).filter(i=>alive[i]);
  pick=Array(8).fill(0);left.slice(0,kind==='una'?1:Math.ceil(left.length/2)).forEach(i=>{pick[i]=1});
 }
 function halt(){if(script){clearTimeout(script);script=0;demo.classList.remove('activo')}}
 // Ejemplo guiado: la misma piedra por mitades y luego caja por caja.
 function example(){
  halt();demo.classList.add('activo');v.rows=[];stone=4;let round=0;deal(true);
  const wait=(ms,f)=>{script=setTimeout(f,ms)};
  const turn=()=>{
   if(over){
    if(++round>1){script=0;demo.classList.remove('activo');say.innerHTML='Tres preguntas o cinco, la suma es la misma: <b>3,00 bits</b>. Ahora juega tú.';return}
    wait(1900,()=>{deal(true);wait(700,turn)});return;
   }
   choose(round?'una':'mitad');sync();wait(1250,()=>{question();wait(1450,turn)});
  };
  wait(800,turn);
 }
 ask.addEventListener('click',()=>{halt();question()});
 for(const b of root.querySelectorAll('[data-pide]'))b.addEventListener('click',()=>{halt();if(over)deal();choose(b.getAttribute('data-pide'));sync()});
 root.querySelector('.otra').addEventListener('click',()=>{halt();deal()});
 demo.addEventListener('click',()=>{if(script)halt();else example()});
 slider.addEventListener('input',()=>{
  halt();p=Number(slider.value)/100;out.value=fmt(p);slider.style.setProperty('--filled',(slider.value-4)/92*100+'%');slider.setAttribute('aria-valuetext',fmt(p));
  v.rows=[];deal();
  const a=-Math.log2(p/4),b=-Math.log2((1-p)/4);
  read.innerHTML=Math.abs(a-b)<1e-9?'Con las ocho cajas igual de probables, encontrar la piedra vale siempre 3 bits.':`Hallarla a la izquierda vale ${fmt(a)} bits y a la derecha ${fmt(b)}. En promedio son <b>${bits(h2(p)+2)}</b>.`;
 });
 if(store.challenges.has('piedra'))achieve();
 deal();
 return {repaint:paint,stop:halt};
}

