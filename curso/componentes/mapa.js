// Mapa de las 26 lecciones. Las líneas son capítulos y los arcos indican qué lección prepara a otra.
import {xml,rn} from './dibujo.js';
const brief={
 1:['Núcleos y|cocientes','Gavillas','Cohomología','Cribas y|sitios','Cambiar|de sitio','Topos','Puntos|y lógica','Nervio'],
 2:['Entropía','Información|compartida','Procesos','Por qué|el logaritmo','Matriz|densidad','Entrelazamiento'],
 3:['Preguntas','Particiones','Complejo|bar','Condicionar','Unicidad|de Shannon','Grados|superiores','Traza|local','La entropía|como coborde'],
 4:['Injertar|árboles','Una pregunta|por rama','Podar','Costo y|entropía']
};
const offset={1:0,2:2,3:0,4:3},rowY={1:46,2:152,3:258,4:364};
const needs=[['1.1','1.3'],['1.2','1.3'],['1.1','3.3'],['1.3','3.3'],['1.8','3.3'],['1.6','3.1'],['1.7','3.2'],['2.1','2.2'],['2.2','3.4'],['2.4','3.5'],['2.5','3.7'],['2.6','3.8'],['2.2','2.6'],['3.4','3.5'],['3.3','3.5'],['3.1','4.2'],['3.5','4.4'],['2.1','4.4'],['3.4','4.3']];
const routes=[
 {id:'calculo',name:'Empezar con un cálculo',text:'Parte de una moneda y llega al teorema central. Los topos quedan para una segunda vuelta.',stops:['2.1','2.2','2.4','3.1','3.4','3.3','3.5','4.4']},
 {id:'topos',name:'Entrar por los topos',text:'Para quien ya conoce álgebra lineal y quiere ver primero de dónde sale la cohomología.',stops:['1.1','1.2','1.3','1.8','3.1','3.3','3.5']},
 {id:'cuantico',name:'Ir a lo cuántico',text:'De la moneda al cúbit y del cúbit a la entropía como coborde.',stops:['2.1','2.5','2.6','3.1','3.4','3.7','3.8']},
 {id:'todo',name:'De principio a fin',text:'Las 26 lecciones en el orden de la tesis.',stops:null}
];
const spot=n=>{const [c,i]=n.split('.').map(Number);return [170+106*(offset[c]+i-1),rowY[c]]};
// Paso de una línea a otra por los huecos entre lecciones, como en un plano de metro.
function bridge(a,b){
 const [x,y]=spot(a),[X,Y]=spot(b);
 if(y===Y)return 'H'+X;
 const s=X>x?1:-1,m=x+53*s,c=Y-34,r=16,t=X>m?1:-1;
 return `H${m-r*s}Q${m} ${y} ${m} ${y+r}V${c-r}`+(Math.abs(X-m)<2*r?`Q${m} ${c} ${(m+X)/2} ${c}Q${X} ${c} ${X} ${c+r}`:`Q${m} ${c} ${m+r*t} ${c}H${X-r*t}Q${X} ${c} ${X} ${c+r}`)+`V${Y}`;
}
function arc(a,b){
 const [x,y]=spot(a),[X,Y]=spot(b);
 if(y===Y){const h=34+Math.abs(X-x)*.06;return `M${x} ${y-17}C${x} ${y-h} ${X} ${y-h} ${X} ${y-17}`}
 const bend=X===x?(Y-y>120?-46:0):0,y0=y+17,y1=Y-17;
 return `M${x} ${y0}C${rn(x+bend)} ${rn(y0+(y1-y0)*.5)} ${rn(X+bend)} ${rn(y0+(y1-y0)*.5)} ${X} ${y1}`;
}
export function mapMarkup(lessons,chapters){
 const by=Object.fromEntries(lessons.map(l=>[l.number,l]));
 for(const n of needs.flat().concat(routes.flatMap(r=>r.stops||[])))if(!by[n])throw Error('El mapa menciona una lección que no existe '+n);
 const lines=[1,2,3,4].map(c=>{const n=brief[c].length,[x]=spot(c+'.1'),[X]=spot(c+'.'+n);return `<path class="via v${c}" d="M${x} ${rowY[c]}H${X}"/><text class="via-nombre v${c}" x="0" y="${rowY[c]+7}">${xml(chapters[c-1].short)}</text>`}).join('');
 const arcs=needs.map(([a,b])=>`<path class="arco" data-a="${a}" data-b="${b}" d="${arc(a,b)}"/>`).join('');
 const stops=lessons.filter(l=>l.number).map(l=>{
  const [x,y]=spot(l.number),c=l.number[0],words=brief[c][l.number.split('.')[1]-1].split('|');
  return `<a class="parada v${c}" data-n="${l.number}" data-titulo="${xml(l.title)}" href="#${l.id}" aria-label="${l.number} ${words.join(' ')}. ${xml(l.title)}"><circle cx="${x}" cy="${y}" r="17"/><text class="num" x="${x}" y="${y+5}">${l.number}</text> <circle class="chispa" cx="${x+14}" cy="${y-14}" r="5"/>${words.map((w,i)=>`<text class="rotulo" x="${x}" y="${y+35+16*i}">${xml(w)}</text>`).join(' ')}</a>`;
 }).join('');
 const list=r=>(r.stops||lessons.filter(l=>l.number).map(l=>l.number)).map(n=>`<li><a href="#${by[n].id}"><span>${n}</span> ${xml(by[n].title)}</a></li>`).join('');
 return `<section id="mapa" class="mapa" aria-labelledby="mapa-titulo"><h3 id="mapa-titulo">¿Por dónde empiezo?</h3>
<p>El curso tiene 26 lecciones y no hace falta leerlas en orden. Elige una ruta según lo que ya sabes.</p>
<div class="rutas" role="group" aria-label="Rutas de estudio">${routes.map(r=>`<button type="button" data-ruta="${r.id}" aria-pressed="false">${r.name}</button>`).join('')}</div>
<svg class="plano" viewBox="0 0 1000 436" role="group" aria-label="Mapa de las lecciones por capítulo">${lines}${arcs}<path class="ruta-via" d=""/>${stops}</svg>
<p class="mapa-nota" aria-live="polite">Pasa el cursor por una lección para ver en qué se apoya y qué prepara.</p>
${routes.map(r=>`<ol class="ruta-lista" data-ruta="${r.id}" hidden>${list(r)}</ol>`).join('')}</section>`;
}
export function mountMap(solved,challenges){
 const root=document.getElementById('mapa');
 if(!root)return ()=>{};
 const stops=[...root.querySelectorAll('.parada')],arcs=[...root.querySelectorAll('.arco')],note=root.querySelector('.mapa-nota'),track=root.querySelector('.ruta-via'),buttons=[...root.querySelectorAll('.rutas button')],lists=[...root.querySelectorAll('.ruta-lista')];
 const say=note.textContent,name=a=>a.getAttribute('data-n')+'. '+a.getAttribute('data-titulo');
 let route=null;
 const words=l=>l.length>1?l.slice(0,-1).join(', ')+' y '+l.at(-1):l[0];
 function look(n){
  root.classList.toggle('mirando',Boolean(n));
  const from=needs.filter(([,b])=>b===n).map(([a])=>a),to=needs.filter(([a])=>a===n).map(([,b])=>b);
  for(const a of arcs)a.classList.toggle('activo',a.getAttribute('data-a')===n||a.getAttribute('data-b')===n);
  for(const s of stops){const m=s.getAttribute('data-n');s.classList.toggle('cerca',m===n||from.includes(m)||to.includes(m))}
  const s=stops.find(x=>x.getAttribute('data-n')===n);
  note.textContent=s?name(s)+'.'+(from.length?` Se apoya en ${words(from)}.`:'')+(to.length?` Prepara ${words(to)}.`:''):route?route.text:say;
 }
 function follow(r){
  route=route===r?null:r;
  const list=route?route.stops||stops.map(s=>s.getAttribute('data-n')):[];
  root.classList.toggle('con-ruta',Boolean(route));
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(routes[i]===route)));
  lists.forEach((l,i)=>{l.hidden=routes[i]!==route});
  for(const s of stops)s.classList.toggle('en-ruta',list.includes(s.getAttribute('data-n')));
  let d='';list.forEach((n,i)=>{const [x,y]=spot(n);d+=i?bridge(list[i-1],n):'M'+x+' '+y});
  track.setAttribute('d',d);
  if(d&&track.getTotalLength){const l=Math.ceil(track.getTotalLength());track.style.setProperty('--largo',String(l));track.classList.remove('trazar');void track.getBoundingClientRect();track.classList.add('trazar')}
  look(null);
 }
 for(const s of stops){
  const n=s.getAttribute('data-n');
  for(const [on,off] of [['mouseenter','mouseleave'],['focus','blur']]){s.addEventListener(on,()=>look(n));s.addEventListener(off,()=>look(null))}
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>follow(routes[i])));
 return ()=>{
  for(const s of stops){
   const id=s.getAttribute('href').slice(1),lab=document.getElementById(id)?.querySelector('[data-lab]')?.getAttribute('data-lab');
   s.classList.toggle('resuelta',solved.has('ej-'+id));s.classList.toggle('lograda',challenges.has(lab));
  }
 };
}
