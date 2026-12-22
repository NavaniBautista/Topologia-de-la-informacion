import {pintar} from './dibujo.js';
import {cover,pintarPortada} from './portada.js';
import {mount} from './figuras.js';
import {catalogue} from './catalogo.js';
import {mountStone} from './piedra.js';
import {mountMap} from './mapa.js';

const id=x=>document.getElementById(x);
const all=(q,at=document)=>[...at.querySelectorAll(q)];
const index=id('indice'),search=id('buscar'),query=id('q'),hits=id('hits');
const chapterLinks=all('.main-nav a'),toc=all('.toc a'),targets=toc.map(a=>id(a.hash.slice(1)));
const blocks=all('details.result'),exercises=all('form.exercise'),lines=all('.math-line');
const storageKey='curso-bestandji:v1';
const solved=new Set(),challenges=new Set();
const remember=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
const recall=key=>{try{return localStorage.getItem(key)}catch{return null}};
const recallList=key=>{try{const saved=JSON.parse(recall(key));return Array.isArray(saved)?saved:[]}catch{return []}};
const bookmarkKey=storageKey+':leccion';
let bookmark=recall(bookmarkKey)||'';
let updateMap=null,last='',scheduled=0,printClosed=[],filter='all',catalog=[];

function setupReferences(){
 // En el archivo autónomo hay una sola copia de cada PDF para todos los enlaces.
 for(const lang of ['es','fr']){
  const source=id('pdf-'+lang)?.getAttribute('href');
  if(!source?.startsWith('data:application/pdf;base64,'))continue;
  const refs=all('a[data-doc="'+lang+'"]');
  try{
   const raw=atob(source.slice(source.indexOf(',')+1)),data=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i);
   const url=URL.createObjectURL(new Blob([data],{type:'application/pdf'}));
   for(const ref of refs)ref.href=url+'#page='+ref.dataset.page;
  }catch{
   for(const ref of refs)ref.removeAttribute('target');
  }
 }
}
function progress(){
 id('count').textContent=`${solved.size} de ${exercises.length} ejercicios y ${challenges.size} de ${all('.reto').length} retos`;
 updateMap?.();
}
const store={challenges,challenge(name){challenges.add(name);remember(storageKey+':retos',JSON.stringify([...challenges]));progress()}};
function record(form,save){
 solved.add(form.id);
 form.classList.add('solved');
 index.querySelector(`[data-lesson="${form.closest('.lesson').id}"]`)?.classList.add('solved');
 if(save)remember(storageKey,JSON.stringify([...solved]));
 progress();
}
function setupExercises(){
 const history=recallList(storageKey);
 for(const form of exercises){
  const state=form.querySelector('small'),btn=form.querySelector('.solution-button'),why=form.querySelector('.why');
  const tip=form.querySelector('.hint-button'),hint=form.querySelector('.hint');
  function showHint(flag){hint.hidden=!flag;tip.setAttribute('aria-expanded',String(flag));tip.textContent=flag?'Ocultar pista':'Pista'}
  function explain(flag){why.hidden=!flag;btn.setAttribute('aria-expanded',String(flag));btn.textContent=flag?'Ocultar solución':'Ver solución';if(flag){showHint(false);measure()}}
  function clean(){state.textContent='';all('.choices label',form).forEach(x=>x.classList.remove('wrong','good'))}
  btn.addEventListener('click',()=>explain(why.hidden));
  tip.addEventListener('click',()=>{if(hint.hidden)explain(false);showHint(hint.hidden)});
  form.addEventListener('change',()=>{clean();explain(false)});
  form.addEventListener('submit',e=>{
   e.preventDefault();clean();
   const picked=form.querySelector('input:checked');
   if(!picked){state.textContent='Elige una opción antes de comprobar.';form.querySelector('input').focus();return}
   const right=picked.value===form.dataset.answer;
   picked.closest('label').classList.add(right?'good':'wrong');
   state.textContent=right?'Respuesta correcta.':'Revisa tu elección y vuelve a intentar.';
   if(right){record(form,true);explain(true)}
  });
  if(history.includes(form.id))record(form,false);
 }
 progress();
}
function setupProofs(){
 for(const root of all('.proof')){
  const steps=all('.proof-step',root);
  if(!steps.length)continue;
  const toggle=root.querySelector('.proof-toggle'),pages=root.querySelector('.proof-pages');
  const prev=pages.querySelector('.prev'),next=pages.querySelector('.next'),status=pages.querySelector('.proof-pos');
  let guided=false,step=0;
  function paint(){
   pages.hidden=!guided;
   toggle.setAttribute('aria-pressed',String(guided));
   toggle.querySelector('span').textContent=guided?'Ver todo':'Paso a paso';
   steps.forEach((x,i)=>x.hidden=guided&&i!==step);
   status.textContent=`Paso ${step+1} de ${steps.length}`;
   prev.setAttribute('aria-disabled',String(step===0));
   next.setAttribute('aria-disabled',String(step===steps.length-1));
   measure();
  }
  function go(n){
   if(!guided||n<0||n>=steps.length||n===step)return;
   step=n;paint();
  }
  toggle.addEventListener('click',()=>{guided=!guided;paint()});
  prev.addEventListener('click',()=>go(step-1));
  next.addEventListener('click',()=>go(step+1));
  root.querySelector('.proof-tools').addEventListener('keydown',e=>{
   if(!guided||e.ctrlKey||e.altKey||e.metaKey)return;
   const n={ArrowLeft:step-1,ArrowRight:step+1,Home:0,End:steps.length-1}[e.key];
   if(typeof n==='number'){e.preventDefault();go(n)}
  });
 }
}
function locationBar(){
 scheduled=0;
 const max=document.documentElement.scrollHeight-innerHeight;
 document.querySelector('.readbar').style.transform=`scaleX(${Math.min(1,Math.max(0,scrollY/Math.max(1,max)))})`;
 const cutoff=Math.min(innerHeight*.3,200);
 let k=0;
 for(let j=1;j<targets.length;j++){
   if(targets[j].getBoundingClientRect().top>cutoff)break;
   k=j;
 }
 if(max>0&&scrollY>=max-4)k=targets.length-1;
 const at=targets[k];
 if(last===at.id)return;
 last=at.id;
 if(at.matches('.lesson')&&bookmark!==last){
  bookmark=last;remember(bookmarkKey,bookmark);
 }
 const chapter=at.closest('.chapter')?.id;
 for(const link of toc.concat(chapterLinks)){
  if(link.hash.slice(1)===(link.closest('.toc')?last:chapter))link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current');
 }
}
function schedule(){if(!scheduled)scheduled=requestAnimationFrame(locationBar)}
function measure(){
 schedule();
 const widths=lines.map(x=>x.scrollWidth>x.clientWidth+3);
 lines.forEach((x,i)=>{
  if(widths[i]){x.tabIndex=0;x.setAttribute('role','group');x.setAttribute('aria-label','Fórmula desplazable con las flechas izquierda y derecha')}
  else if(x.hasAttribute('tabindex')){x.removeAttribute('tabindex');x.removeAttribute('role');x.removeAttribute('aria-label')}
 });
}
function reveal(hash=location.hash,focus=false){
 if(!hash||hash.length>110)return;
 const node=id(hash.slice(1));
 if(!node||node.closest('dialog'))return;
 for(let p=node;p;p=p.parentElement){if(p.tagName==='DETAILS')p.open=true}
 if(focus){
  const heading=node.matches('details')?node.querySelector('summary'):node.matches('section')?node.querySelector('h2,h3')||node:node;
  if(!heading.matches('summary'))heading.setAttribute('tabindex','-1');
  heading.focus({preventScroll:true});
 }
 if(node.id==='inicio')window.scrollTo(0,0);
 else node.scrollIntoView({block:'start',behavior:'instant'});
 schedule();
}
function openIndex(){
 pauseMedia();
 const resume=id('continuar');
 const saved=targets.find(x=>x.id===bookmark&&x.classList.contains('lesson'));
 resume.hidden=!saved;
 if(saved){resume.href='#'+saved.id;resume.textContent='Retomar la lección '+plain(saved.querySelector('h3'))}
 index.showModal();
 const current=index.querySelector('[aria-current]');
 // Se mueve solo la lista, nunca la página que está detrás.
 if(current){const list=index.querySelector('.toc'),a=current.getBoundingClientRect(),b=list.getBoundingClientRect();list.scrollTop+=a.top-b.top-(b.height-a.height)/2}
}
function plain(node){
 const clone=node.cloneNode(true);
 all('.katex-mathml,svg,.permalink,.source,.lab-main,.exercise,.proof-tools',clone).forEach(n=>n.remove());
 return clone.textContent.replace(/\s+/g,' ').trim();
}
function normal(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}
function readCatalogue(){
 const results=[];
 for(const target of all('.chapter, .lesson, details.result, #motivacion, figure[data-lab], details.proof')){
  const figure=target.matches('[data-lab]'),proof=target.matches('.proof');
  if(figure||proof){
   const term=target.closest('.result'),lesson=target.closest('.lesson');
   const section=lesson?plain(lesson.querySelector('h3')):'Problema de síntesis';
   const title=figure?target.getAttribute('aria-label'):term?plain(term.querySelector('summary')):plain(target.querySelector('summary'));
   const name=figure?'Figura '+target.getAttribute('data-number')+' · '+title:title;
   const desc=figure?section:all('.proof-step',target).length+' pasos · '+plain(target.querySelector('summary'));
   const body=figure?['figcaption','.lab-note','.relato ol'].map(q=>plain(target.querySelector(q))).join(' '):plain(target.querySelector('.proof-body'));
   results.push({target:target.id,name,title:normal(name),haystack:normal([section,name,body,desc].join(' ')),desc,n:'',type:figure?'figures':'proofs'});
   continue;
  }
  const term=target.classList.contains('result');
  const heading=target.querySelector(term?'summary':'h2,h3');
  const name=plain(heading),n=target.id.slice(1);
  const desc=term?'Enunciado · '+plain(target.closest('.lesson').querySelector('h3')):
   target.classList.contains('lesson')?'Lección · '+plain(target.closest('.chapter').querySelector('h2')):'Sección';
  const body=[...target.children].filter(x=>!x.matches('.lesson,.result,h2,h3,form,summary,.editions,.lesson-nav')).map(plain).join(' ');
  results.push({target:target.id,name,title:normal(name),haystack:normal(name+' '+body),desc,n:term?n:'',type:term?'terms':'lessons'});
 }
 return results;
}
function renderSearch(){
 if(!catalog.length)catalog=readCatalogue();
 const text=normal(query.value),tokens=text.split(' ');
 const found=catalog.filter(x=>(filter==='all'||filter===x.type)&&tokens.every(w=>x.haystack.includes(w)));
 const score=x=>x.n===text?0:x.title.includes(text)?1:2;
 if(text)found.sort((a,b)=>score(a)-score(b));
 id('nhits').textContent=found.length===1?'1 resultado':`${found.length} resultados`;
 const frag=document.createDocumentFragment();
 for(const r of found){
   const a=document.createElement('a'),sub=document.createElement('small'),label=document.createElement('span');
   a.href='#'+r.target;sub.textContent=r.desc;label.textContent=r.name;a.append(sub,label);frag.append(a);
 }
 if(!found.length){const p=document.createElement('p');p.textContent='Prueba con «Shannon», «gavilla» o el número de un enunciado.';frag.append(p)}
 hits.replaceChildren(frag);hits.scrollTop=0;
}
function chooseFilter(type){
 filter=type;
 for(const b of all('[data-filter]'))b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
 renderSearch();
}
function openSearch(type='all'){
 pauseMedia();
 if(index.open)index.close();
 if(!search.open)search.showModal();
 query.focus();query.select();chooseFilter(type);
}
function setupNavigation(){
 id('menuBtn').addEventListener('click',openIndex);
 document.querySelector('[data-menu]').addEventListener('click',openIndex);
 id('searchBtn').addEventListener('click',()=>openSearch());
 index.querySelector('.index-search').addEventListener('click',()=>openSearch('terms'));
 for(const b of all('[data-find]'))b.addEventListener('click',()=>{query.value='';openSearch(b.dataset.find)});
 for(const dialog of all('dialog')){
  dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
 }
 query.addEventListener('input',renderSearch);
 query.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();hits.querySelector('a')?.click()}
  if(e.key==='ArrowDown'){e.preventDefault();hits.querySelector('a')?.focus()}
 });
 hits.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();
   if(e.key==='ArrowUp')(e.target.previousElementSibling||query).focus();
   else e.target.nextElementSibling?.focus();
  }
 });
 for(const b of all('[data-filter]'))b.addEventListener('click',()=>chooseFilter(b.dataset.filter));
 document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.matches('input,textarea,[contenteditable=true]')&&!id('visor').open){e.preventDefault();openSearch()}
 });
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.defaultPrevented||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button||!id(a.hash.slice(1)))return;
  e.preventDefault();
  const dialog=a.closest('dialog');
  if(dialog)dialog.close();
  if(location.hash!==a.hash){try{history.pushState(null,'',a.hash)}catch{location.hash=a.hash}}
  reveal(a.hash,Boolean(dialog)||e.detail===0);
 });
 const expand=document.querySelector('.all-results');
 const buttonText=()=>{expand.textContent=blocks.every(x=>x.open)?'Plegar todos los enunciados':'Desplegar todos los enunciados'};
 expand.addEventListener('click',()=>{const open=!blocks.every(x=>x.open);blocks.forEach(x=>x.open=open);buttonText()});
 let pending=0;
 document.addEventListener('toggle',e=>{
  if(e.target.tagName!=='DETAILS'||pending)return;
  pending=requestAnimationFrame(()=>{pending=0;buttonText();measure()})
 },true);
 window.addEventListener('hashchange',()=>reveal());
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',measure);
 window.addEventListener('beforeprint',()=>{printClosed=all('details.result:not([open]),details.proof:not([open])');printClosed.forEach(d=>d.open=true)});
 window.addEventListener('afterprint',()=>{printClosed.forEach(d=>d.open=false);printClosed=[];measure()});
 if('ResizeObserver' in window)new ResizeObserver(schedule).observe(document.body);
}
// El modo noche cambia las variables de estilo y vuelve a dibujar las láminas con la otra paleta.
function setupTheme(){
 const button=id('temaBtn'),root=document.documentElement;
 const apply=first=>{
  const night=root.getAttribute('data-tema')==='noche';
  pintar(night);pintarPortada(night);button.setAttribute('aria-pressed',String(night));button.title=night?'Modo claro':'Modo noche';
  document.querySelector('meta[name=theme-color]').content=night?'#14142b':'#ffffff';
  for(const word of all('[data-noche]')){word.dataset.dia??=word.textContent;word.textContent=night?word.dataset.noche:word.dataset.dia}
  if(!first||night){figures.repaint();front.repaint();stone.repaint()}
  root.classList.add('listo');
 };
 button.addEventListener('click',()=>{
  const night=root.getAttribute('data-tema')!=='noche';
  if(night)root.setAttribute('data-tema','noche');else root.removeAttribute('data-tema');
  remember('curso-bestandji:tema',night?'noche':'claro');apply();
 });
 apply(true);
 // En papel siempre se usa el tema claro.
 let paper=false;
 window.addEventListener('beforeprint',()=>{if(root.getAttribute('data-tema')==='noche'){paper=true;root.removeAttribute('data-tema');apply()}});
 window.addEventListener('afterprint',()=>{if(paper){paper=false;root.setAttribute('data-tema','noche');apply()}});
}
recallList(storageKey+':retos').filter(name=>name in catalogue||name==='piedra').forEach(name=>challenges.add(name));
const front=cover(),stone=mountStone(store),figures=mount(catalogue,()=>stone.stop(),store),pauseMedia=figures.pauseAll;
updateMap=mountMap(solved,challenges);
setupTheme();
setupReferences();
setupNavigation();
setupExercises();
setupProofs();
const initial=location.hash;
reveal();
measure();
document.fonts.ready.then(()=>{measure();if(location.hash===initial&&initial&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')reveal()});

