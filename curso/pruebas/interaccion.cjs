/* Prueba el JS de entrega contra el HTML compilado. El DOM de prueba no simula el diseño ni sustituye a un navegador. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {parseDocument}=require('htmlparser2'),css=require('css-select'),utils=require('domutils');
const {Document,Element,Text}=require('domhandler');
const input=process.argv[2]||'dist/index.html';
const source=fs.readFileSync(input,'utf8');
const html=source.replace(/<noscript>[\s\S]*?<\/noscript>/gi,'');
const js=input==='dist/index.html'?fs.readFileSync('dist/js/curso.js','utf8'):html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Events{
 listeners={};
 addEventListener(name,callback){(this.listeners[name]??=[]).push(callback)}
 emit(type,more={}){
  const e=Object.assign({type,target:this,button:0,detail:1,defaultPrevented:false,preventDefault(){this.defaultPrevented=true}},more);
  for(let n=this;n;n=n.parentElement||n.owner){
   for(const callback of (n.listeners[type]||[]))callback.call(n,e);
  }
  return e;
 }
}
const canvas={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})};
const drawing=new Proxy(canvas,{get:(obj,key)=>key in obj?obj[key]:(()=>{})});
function simulate({mobile=false,deny=false,storage=new Map(),hash=''}={}){
 const mem=new WeakMap(),timers=new Map(),frames=new Map(),observers=[];
 let nid=0,doc;
 function wrap(raw){
  if(!raw)return null;
  if(!mem.has(raw))mem.set(raw,new E(raw));
  return mem.get(raw);
 }
 class E extends Events{
  constructor(raw){super();this.raw=raw;if(!raw.attribs)raw.attribs={}}
  get id(){return this.getAttribute('id')||''}
  get tagName(){return this.raw.name?.toUpperCase()}
  get className(){return this.getAttribute('class')||''}
  set className(s){this.setAttribute('class',s)}
  get classList(){
   const tokens=()=>new Set(this.className.split(/\s+/).filter(Boolean));
   const set=(name,flag)=>{const ts=tokens();if(flag)ts.add(name);else ts.delete(name);this.className=[...ts].join(' ');return flag};
   return {contains:n=>tokens().has(n),add:(...ns)=>ns.forEach(n=>set(n,true)),remove:(...ns)=>ns.forEach(n=>set(n,false)),toggle:(n,f)=>set(n,f??!tokens().has(n))};
  }
  matches(q){return css.is(this.raw,q)}
  querySelector(q){return wrap(css.selectOne(q,this.raw))}
  querySelectorAll(q){return css.selectAll(q,this.raw).map(wrap)}
  closest(q){for(let n=this;n;n=n.parentElement)if(n.matches(q))return n;return null}
  get dataset(){return Object.fromEntries(Object.entries(this.raw.attribs).filter(([k])=>k.startsWith('data-')).map(([k,v])=>[k.slice(5),v]))}
  getAttribute(k){return this.raw.attribs[k]??null}
  hasAttribute(k){return k in this.raw.attribs}
  setAttribute(k,v){this.raw.attribs[k]=String(v)}
  removeAttribute(k){delete this.raw.attribs[k]}
  get children(){return this.raw.children.filter(utils.isTag).map(wrap)}
  get parentElement(){return utils.isTag(this.raw.parent||{})?wrap(this.raw.parent):null}
  get owner(){return this!==doc&&this.raw.parent?.type==='root'?doc:null}
  get nextElementSibling(){return wrap(utils.nextElementSibling(this.raw))}
  get previousElementSibling(){return wrap(utils.prevElementSibling(this.raw))}
  cloneNode(deep){return wrap(this.raw.cloneNode(deep))}
  remove(){utils.removeElement(this.raw)}
  append(...nodes){
   for(const n of nodes){
    if(n.raw?.type==='root'){this.append(...n.children);continue}
    utils.appendChild(this.raw,typeof n==='string'?new Text(n):n.raw);
   }
  }
  prepend(n){utils.prependChild(this.raw,n.raw)}
  replaceChildren(...args){this.raw.children=[];this.append(...args)}
  get textContent(){return utils.textContent(this.raw)}
  set textContent(s){this.replaceChildren(String(s))}
  set innerHTML(s){const subtree=parseDocument(s);this.replaceChildren(...subtree.children.slice().map(wrap))}
  get innerHTML(){return utils.getInnerHTML(this.raw)}
  get href(){return this.getAttribute('href')}
  set href(s){this.setAttribute('href',s)}
  get hash(){return this.href?.startsWith('#')?this.href:''}
  get width(){return +this.getAttribute('width')}
  get height(){return +this.getAttribute('height')}
  get min(){return this.getAttribute('min')}
  get max(){return this.getAttribute('max')}
  get value(){return this._value??this.getAttribute('value')??''}
  set value(s){this._value=String(s);if(this.tagName==='OUTPUT')this.textContent=s}
  get open(){return this.hasAttribute('open')}
  set open(s){if(s)this.setAttribute('open','');else this.removeAttribute('open')}
  get hidden(){return this.hasAttribute('hidden')}
  set hidden(s){if(s)this.setAttribute('hidden','');else this.removeAttribute('hidden')}
  showModal(){this.open=true}
  close(){if(this.open){this.open=false;this.emit('close')}}
  style={setProperty(k,v){this[k]=v}};
  scrollWidth=600;clientWidth=mobile?300:700;scrollHeight=30000;
  getBoundingClientRect(){return {top:this.id==='inicio'?0:500,bottom:1100,left:10,right:400}}
  scrollIntoView(){doc.scrolled=this}
  focus(){doc.activeElement=this}
  select(){}
  getContext(){return drawing}
  click(){return this.emit('click')}
 }
 doc=wrap(parseDocument(html));
 doc.documentElement=doc.querySelector('html');doc.body=doc.querySelector('body');
 doc.getElementById=n=>wrap(utils.getElementById(n,doc.raw.children));
 doc.createElement=n=>wrap(new Element(n,{}));
 doc.createDocumentFragment=()=>wrap(new Document([]));
 doc.fonts={ready:Promise.resolve()};
 const location={hash},history={pushState:(_,__,v)=>{location.hash=v}};
 const add=(bag,fn)=>{bag.set(++nid,fn);return nid};
 const media=[];
 const win=Object.assign(new Events(),{document:doc,location,history,innerHeight:840,scrollY:0,console,atob,Blob,URL,scrollTo(){},
   localStorage:{getItem(k){if(deny)throw Error('Privado');return storage.get(k)||null},setItem(k,v){if(deny)throw Error('Privado');storage.set(k,v)}},
   matchMedia:q=>{const event=Object.assign(new Events(),{matches:q.includes('width')?mobile:true});media.push(event);return event},
   performance:{getEntriesByType:()=>[]},
   setTimeout:f=>add(timers,f),clearTimeout:i=>timers.delete(i),
   requestAnimationFrame:f=>add(frames,f),cancelAnimationFrame:i=>frames.delete(i),
   IntersectionObserver:class{constructor(cb){this.cb=cb;observers.push(this)} observe(){}}
 });
 win.window=win;
 new vm.Script(js,{filename:'curso-entregado.js'}).runInNewContext(win);
 const run=(map,now=0)=>{for(const [i,f] of [...map])if(map.delete(i))f(now)};
 run(frames);
 return {doc,win,storage,location,media,run,frames,timers,observers,$:q=>doc.querySelector(q),all:q=>doc.querySelectorAll(q)};
}
function assertCover(ctx){
 const {doc,win,$,all,run,frames,media}=ctx;
 const p=$('#coverP'),play=$('.cover .play-button');
 assert.equal(all('.cover-formula .katex').length,3);
 for(const [v,answers] of [[0,['0,00 bits','0,00 bits','2,00 bits']],[50,['1,00 bit','1,00 bit','3,00 bits']],[75,['0,81 bits','0,81 bits','2,81 bits']],[100,['0,00 bits','0,00 bits','2,00 bits']]]){
  p.value=v;p.emit('input');
  assert.equal(p.getAttribute('aria-valuetext'),(v/100).toFixed(2).replace('.',','));
  assert.deepEqual(all('.cover-number').map(x=>x.textContent),answers.map(a=>'= '+a));
  assert.equal(all('.cover-formula .katex').length,3);
 }
 $('.cover .restart').click();assert.equal(p.value,'75');
 assert.equal(all('.mobile-cases button').length,3);
 all('.mobile-cases button').forEach((b,i)=>{b.click();assert.equal($('.model.shown').dataset.case,''+i)});
 assert(!play.classList.contains('playing'));
 play.click();assert(play.classList.contains('playing'));run(frames,1);run(frames,89);run(frames,157);
 assert.notEqual(p.value,'75');
 media[0].emit('change');assert(!play.classList.contains('playing'));
 play.click();p.emit('pointerdown');assert(!play.classList.contains('playing'));
}
function assertNavigation(ctx){
 const {doc,$,all,win,location,frames,run}=ctx;
 $('#menuBtn').click();assert($('#indice').open);
 $('.index-search').click();assert(!$('#indice').open&&$('#buscar').open);
 const q=$('#q');
 function search(v){q.value=v;q.emit('input');return all('#hits a')}
 assert.equal(search('3.32')[0].hash,'#r3.32');
 q.emit('keydown',{key:'Enter'});
 assert(!$('#buscar').open);assert.equal(location.hash,'#r3.32');assert(doc.getElementById('r3.32').open);
 doc.body.emit('keydown',{key:'/'});assert($('#buscar').open);
 assert(search('entropia').length>12);
 assert.equal(search('óPerAda')[0].hash,search('operada')[0].hash);
 assert.equal(search('<img onerror="x">').length,0);assert.equal(all('#hits img').length,0);
 search('');assert.equal(all('#hits a').length,264);
 $('[data-filter="figures"]').click();assert.equal(all('#hits a').length,26);
 assert.equal(search('Bernoulli')[0].hash,'#fig-binary');
 $('[data-filter="proofs"]').click();assert.equal(search('').length,46);
 assert.equal(search('3.29')[0].hash,'#pr-3.29');
 q.emit('keydown',{key:'Enter'});
 assert(doc.getElementById('pr-3.29').open&&doc.getElementById('r3.29').open);
 assert(location.hash==='#pr-3.29');
 doc.body.emit('keydown',{key:'/'});search('');
 for(const link of all('.source a[data-doc]')){
  const u=link.href;
  assert(u.endsWith('#page='+link.dataset.page),u);
  assert(u.startsWith(input==='dist/index.html'?'./lecturas/':'blob:'));
 }
 $('[data-filter="terms"]').click();assert.equal(all('#hits a').length,159);
 $('[data-filter="lessons"]').click();assert.equal(all('#hits a').length,33);
 search('particiones');q.emit('keydown',{key:'ArrowDown'});assert.equal(doc.activeElement,$('#hits a'));
 doc.activeElement.emit('keydown',{key:'ArrowUp'});assert.equal(doc.activeElement,q);
 $('#buscar .close').click();
 for(const [type,n] of [['figures',26],['proofs',46]]){
  $('#menuBtn').click();$('[data-find="'+type+'"]').click();assert($('#buscar').open);
  assert.equal(all('#hits a').length,n);$('#buscar .close').click();
 }
 for(const section of all('.lesson')){
  const links=section.querySelectorAll('.lesson-nav a');assert.equal(links.length,3);
  for(const link of links){link.click();assert.equal(doc.scrolled.id,link.hash.slice(1))}
 }
 $('#menuBtn').click();$('#indice').emit('click',{clientX:2,clientY:2});assert(!$('#indice').open);
 $('.all-results').click();assert.equal(all('.result[open]').length,159);
 $('.all-results').click();assert.equal(all('.result[open]').length,0);
 location.hash='#r3.47';win.emit('hashchange');assert(doc.getElementById('r3.47').open);
 win.emit('beforeprint');assert.equal(all('.result[open]').length,159);assert.equal(all('.proof[open]').length,all('.proof').length);
 win.emit('afterprint');assert.equal(all('.result[open]').length,1);run(frames);
}
function assertLabs(ctx){
 const {doc,win,$,all,timers,run,observers}=ctx;
 let n=0;
 for(const f of all('[data-lab]')){
  const art=f.querySelector('.lab-art'),opts=f.querySelectorAll('.lab-options button'),play=f.querySelector('.play-button');
  const inputs=f.querySelectorAll('input[type="range"]');
  const base=art.innerHTML,first=opts.findIndex(x=>x.getAttribute('aria-pressed')==='true');
  assert(first>=0);
  assert.equal(art.querySelectorAll('svg').length,2);
  if(opts.length){
   for(const b of opts){
    b.click();assert.equal(b.getAttribute('aria-pressed'),'true');assert.equal(f.querySelectorAll('[aria-pressed="true"]').length,1);n++;
   }
   play.click();assert(play.classList.contains('playing'));assert.equal(timers.size,1);run(timers);
   assert.equal(opts[0].getAttribute('aria-pressed'),'true');assert.equal(timers.size,1);
   observers.at(-1).cb([{isIntersecting:false,target:f}]);assert.equal(timers.size,0);assert(!play.classList.contains('playing'));
   play.click();doc.hidden=true;doc.emit('visibilitychange');doc.hidden=false;assert.equal(timers.size,0);
  }
  opts[first].click();
  for(const s of inputs){
   const o=f.querySelector('output[for="'+s.id+'"]');assert(o);
   const states=[];
   for(const v of [s.min,s.max]){
    s.value=v;s.emit('input');assert.equal(o.value,s.getAttribute('aria-valuetext'));assert(o.value.length>0);n++;
    assert(!/NaN|Infinity|undefined/.test(art.innerHTML));
    states.push(art.innerHTML);
   }
   assert(states[0]!==states[1],f.dataset.lab+" "+s.id);s.value=s.getAttribute("value");s.emit("input");
  }
  const last=opts.length-1;
  opts[0].emit('keydown',{key:'ArrowLeft'});
  assert.equal(doc.activeElement,opts[last]);
  assert.equal(opts[last].getAttribute('aria-pressed'),'true');
  opts[last].emit('keydown',{key:'Home'});assert.equal(doc.activeElement,opts[0]);
  opts[0].emit('keydown',{key:'End'});assert.equal(doc.activeElement,opts[last]);
  if(inputs.length){
   const s=inputs[0];s.value=+s.min+(f.dataset.lab==='cycle'?2:1);s.emit('input');
   assert.equal(f.querySelectorAll('.lab-options [aria-pressed=true]').length,0);
   play.click();assert.equal(opts[0].getAttribute('aria-pressed'),'true');play.click();assert.equal(timers.size,0);
  }
  opts[first].click();
  f.querySelector('.zoom').click();
  const dialog=$('#visor');
  assert(dialog.open);assert.equal($('#viewer-title').textContent,f.getAttribute('aria-label'));
  assert.equal($('#visor .zoom'),null);
  assert.equal($('#visor .lab-art').innerHTML,art.innerHTML);
  const ids=all('[id]').map(node=>node.id);
  assert.equal(new Set(ids).size,ids.length);
  for(const s of all('#visor input')){
   assert(s.id.startsWith('visor-'));assert($('#visor label[for="'+s.id+'"]'));
   s.value=s.min;s.emit('input');
   assert.equal(doc.getElementById(s.id.slice(6)).value,s.value);
   assert(!s.emit('keydown',{key:'ArrowRight'}).defaultPrevented);
  }
  $('#visor .restart').click();
  assert.equal(art.innerHTML,base);
  dialog.emit('keydown',{key:'ArrowRight'});
  const now=(first+1)%opts.length;
  assert.equal(opts[now].getAttribute('aria-pressed'),'true');
  assert.equal($('#visor .lab-art').innerHTML,art.innerHTML);
  assert.notEqual(art.innerHTML,base);
  $('#visor .play-button').click();assert.equal(timers.size,1);run(timers);
  observers.at(-1).cb([{isIntersecting:false,target:f}]);assert.equal(timers.size,1);
  const saved=art.innerHTML;
  $('#visor .close').click();assert(!dialog.open);assert.equal(timers.size,0);
  assert.equal($('#visor .lab-main'),null);assert.equal(art.innerHTML,saved);
  f.querySelector('.zoom').click();assert.equal($('#visor .lab-art').innerHTML,saved);
  const dest=$('#visor .lab-note a');dest.click();
  assert.equal(win.location.hash,dest.hash);assert(doc.getElementById(dest.hash.slice(1)).open);
  assert(!dialog.open);
  n+=14;
 }
 assert(n>=70);
 return n;
}
function assertProofs(ctx){
 const {win,doc,all,run,frames}=ctx;
 let count=0;
 const paths=all('.proof');
 for(const proof of paths){
  const steps=proof.querySelectorAll('.proof-step');
  if(!steps.length)continue;
  const toggle=proof.querySelector('.proof-toggle'),pages=proof.querySelector('.proof-pages');
  const a=proof.querySelector('.prev'),b=proof.querySelector('.next');
  const check=i=>{
   assert.equal(pages.hidden,false);
   assert.deepEqual(steps.map(s=>!s.hidden),steps.map((_,j)=>i===j));
   assert.equal(pages.querySelector('.proof-pos').textContent,'Paso '+(i+1)+' de '+steps.length);
   assert.equal(a.getAttribute('aria-disabled'),String(i===0));
   assert.equal(b.getAttribute('aria-disabled'),String(i===steps.length-1));
  };
  assert(pages.hidden);assert(steps.every(x=>!x.hidden));
  proof.open=true;toggle.click();check(0);a.click();check(0);
  for(let i=1;i<steps.length;i++){b.click();check(i)}
  b.click();check(steps.length-1);
  b.emit('keydown',{key:'Home'});check(0);
  a.emit('keydown',{key:'ArrowRight'});check(1);
  b.emit('keydown',{key:'ArrowLeft'});check(0);
  a.emit('keydown',{key:'End'});check(steps.length-1);
  a.click();check(steps.length-2);
  toggle.click();assert(pages.hidden);assert(steps.every(x=>!x.hidden));
  toggle.click();check(steps.length-2);toggle.click();
  proof.open=false;count+=steps.length;
 }
 return count;
}
function assertExercises(ctx){
 const {all,$}=ctx;
 let attempts=0;
 for(const f of all('form.exercise')){
  const solution=f.querySelector('.solution-button'),why=f.querySelector('.why'),status=f.querySelector('small'),radios=f.querySelectorAll('input');
  const hint=f.querySelector('.hint'),tip=f.querySelector('.hint-button');
  assert(hint.hidden);tip.click();assert(!hint.hidden);assert.equal(tip.getAttribute('aria-expanded'),'true');
  assert(why.hidden);solution.click();assert(!why.hidden&&hint.hidden);solution.click();assert(why.hidden);
  tip.click();tip.click();assert(hint.hidden);
  assert(f.emit('submit').defaultPrevented);assert.match(status.textContent,/Elige una/);
  assert.equal(radios.length,3);
  const answer=+f.dataset.answer;
  for(let i=1;i<=3;i++){
   const r=radios[(answer+i)%3];radios.forEach(x=>x.removeAttribute('checked'));r.setAttribute('checked','');r.emit('change');
   f.emit('submit');attempts++;
   const ok=i===3;
   assert.equal(f.classList.contains('solved'),ok,f.id);assert.equal(why.hidden,!ok);
   assert.equal(r.closest('label').classList.contains(ok?'good':'wrong'),true);
   if(ok)assert.equal(status.textContent,'Respuesta correcta.');
  }
 }
 assert.equal($('.dialog-foot span').textContent,'26 de 26 ejercicios resueltos');
 assert.equal(all('.toc .solved').length,26);
 return attempts;
}
(async()=>{
 let ctx=simulate({hash:'#r1.3'});await Promise.resolve();
 assert.equal(ctx.doc.scrolled.id,'r1.3');assertCover(ctx);assertNavigation(ctx);
 const n=assertLabs(ctx),m=assertExercises(ctx),z=assertProofs(ctx),storage=ctx.storage;
 ctx=simulate({mobile:true,storage});await Promise.resolve();
 assert.equal(ctx.all('.exercise.solved').length,26);
 ctx.$('#menuBtn').click();assert(ctx.$('#continuar').hidden);ctx.$('#indice .close').click();
 ctx.$('#unicidad').getBoundingClientRect=()=>({top:0});
 const read=ctx.all('.toc a').map(a=>ctx.doc.getElementById(a.hash.slice(1)));
 for(const item of read){item.getBoundingClientRect=()=>({top:0});if(item.id==='unicidad')break}
 ctx.win.emit('scroll');ctx.run(ctx.frames);assert.equal(storage.get('curso-bestandji:v1:leccion'),'unicidad');
 ctx.$('#menuBtn').click();assert.equal(ctx.$('#continuar').hash,'#unicidad');ctx.$('#continuar').click();assert.equal(ctx.location.hash,'#unicidad');
 assert.equal(ctx.doc.scrolled.id,'unicidad');
 assert(ctx.all('.math-line').every(e=>e.tabIndex===0));assertCover(ctx);
 ctx=simulate({mobile:true,deny:true});await Promise.resolve();
 assert.equal(ctx.all('.exercise.solved').length,0);
 assertExercises(ctx);
 console.log('Documento y eventos simulados en',input,'· búsquedas, índice, impresión, movimiento reducido,',n,'acciones en figuras,',z,'pasos de argumentos,',m,'respuestas con y sin almacenamiento.');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
