// Reproductor de escenas: explicación por pasos, controles directos y reto comprobable.
import {motion,setPlaying} from './portada.js';
import {C,xml,clamp,ease,W,H,valueAt,indexOf,which,hot} from './dibujo.js';
import {mix,same} from './guion.js';

const wait=ms=>Math.max(1700,900+ms);
const control=(name,p,S)=>{
 const id='mando-'+name+'-'+p.key;
 if(p.type==='range'){
  const i=indexOf(p,S[p.key]);
  return `<div class="lab-range"><label for="${id}">${xml(p.name)}</label><input id="${id}" data-key="${p.key}" type="range" min="0" max="${p.count}" step="1" value="${i}" aria-valuetext="${xml(p.print(S[p.key]))}" style="--filled:${100*i/p.count}%"><output for="${id}">${xml(p.print(S[p.key]))}</output></div>`;
 }
 const k=which(S[p.key]);
 return `<div class="lab-pick" role="group" aria-label="${xml(p.name)}"><span>${xml(p.name)}</span><div>${p.options.map((o,i)=>`<button type="button" data-key="${p.key}" data-i="${i}" aria-pressed="${i===k}">${xml(o)}</button>`).join('')}</div></div>`;
};

// HTML inicial. La lámina muestra el paso más representativo y el relato completo se puede leer sin JavaScript.
export function initialPanel(name,scene,{icons,question,script,challenge}){
 const S=scene.base,n=script.length;
 const art=scene.draw(S).map(svg=>`<div class="panel"><div class="tinta">${svg}</div></div>`).join('');
 const marks=script.map(({title},i)=>`<button type="button" class="tramo" aria-label="Paso ${i+1} de ${n}. ${title.plain}" title="${title.plain}"><i></i></button>`).join('');
 const told=script.map(({title,text,voice})=>`<li data-voz="${xml(voice)}"><strong>${title.html}</strong><span>${text}</span></li>`).join('');
 const knobs=scene.params.map(p=>control(name,p,S)).join('');
 const act=scene.action?`<button type="button" class="lanzar">${icons.play}<span>${xml(scene.action.name)}</span></button>`:'';
 return `<div class="lab-main"><div class="lab-art">${art}</div>
<div class="guion"><div class="mando"><button type="button" class="round prev" aria-label="Paso anterior">${icons.left}</button><button type="button" class="play-button" aria-label="Reproducir la explicación">${icons.pause}${icons.play}${icons.reset}</button><button type="button" class="round next" aria-label="Paso siguiente">${icons.right}</button></div>
<div class="relato"><div class="tramos" role="group" aria-label="Pasos de la explicación">${marks}</div><ol aria-live="polite"><li class="pregunta activo"><strong>${question}</strong><span>Pulsa ▶ para ver la explicación en ${n} pasos o avanza con las flechas a tu ritmo.</span></li>${told}</ol></div></div>
<div class="explora"><h4>Explora</h4><div class="mandos">${knobs}${act}<p class="lab-read" aria-live="off">${scene.read(S)}</p></div></div>
<div class="reto"><h4>Reto</h4><p><span class="meta">${challenge.text}</span> <span class="logro" hidden>${icons.check}${challenge.done}</span></p></div></div>`;
}

export function mount(catalogue,stopCover,store){
 const dialog=document.getElementById('visor'),slot=dialog.querySelector('.viewer-slot');
 const players=[],speeds=[1,1.5,.6];
 let active=null,viewer=null,speed=1,talk=false,voices=[];
 const synth=globalThis.speechSynthesis;
 const calm=()=>Boolean(motion?.matches);

 function player(el){
  const name=el.dataset.lab,scene=catalogue[name],{states,beats,params,open,action,handles,spots,goal}=scene;
  const card=el.querySelector('.lab-main'),n=beats.length;
  const inks=[...card.querySelectorAll('.tinta')],panels=[...card.querySelectorAll('.panel')];
  const marks=[...card.querySelectorAll('.tramo')],told=[...card.querySelectorAll('.relato li')];
  const play=card.querySelector('.play-button'),prev=card.querySelector('.prev'),next=card.querySelector('.next');
  const read=card.querySelector('.lab-read'),fire=card.querySelector('.lanzar'),challenge=card.querySelector('.reto');
  const sliders=params.filter(p=>p.type==='range').map(p=>{const input=card.querySelector('input[data-key="'+p.key+'"]');return {p,input,output:input.nextElementSibling,shown:null}});
  const picks=params.filter(p=>p.type==='pick').map(p=>({p,buttons:[...card.querySelectorAll('button[data-key="'+p.key+'"]')],shown:null}));
  const last=i=>calm()?scene.still(i):states[i];
  let S={...scene.base},k=-1,mode='reposo',job=null,req=0,due=0;

  // Puntos que se arrastran y zonas que se pulsan. Son botones estables encima del dibujo.
  const grips=handles.map(h=>{
   const b=document.createElement('button');b.type='button';b.className='asa';b.setAttribute('aria-label',h.name+'. Arrástralo o usa las flechas del teclado');
   panels[h.panel].append(b);
   let held=false;
   const place=e=>{
    const r=panels[h.panel].getBoundingClientRect();
    explore(snap(h.set(S,(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*(h.height||H))));
   };
   b.addEventListener('pointerdown',e=>{if(e.button)return;held=true;b.setPointerCapture?.(e.pointerId);b.classList.add('tomada');place(e);e.preventDefault();b.focus({preventScroll:true})});
   b.addEventListener('pointermove',e=>{if(held)place(e)});
   for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,()=>{held=false;b.classList.remove('tomada')});
   b.addEventListener('keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
    if(!d||e.ctrlKey||e.metaKey||e.altKey)return;
    e.preventDefault();e.stopPropagation();explore(snap(h.key(S,...d)));
   });
   return {h,b};
  });
  const zones=(spots?spots(S):[]).map((_,i)=>{
   const b=document.createElement('button');b.type='button';b.className='zona';
   b.addEventListener('click',()=>{const z=spots(S)[i];if(z.patch)explore(z.patch,480)});
   panels[spots(S)[i].panel].append(b);
   return b;
  });
  function snap(patch){
   const out={...patch};
   for(const {p} of sliders)if(p.key in out)out[p.key]=valueAt(p,indexOf(p,out[p.key]));
   return out;
  }

  // Al abrir la página el HTML ya trae el dibujo. Solo hay que colocar los puntos y las zonas.
  function paint(ready=false){
   if(!ready){
    const art=scene.draw(S);
    inks.forEach((x,i)=>{x.innerHTML=art[i]});
    read.innerHTML=scene.read(S);
   }
   for(const s of sliders){
    const i=indexOf(s.p,S[s.p.key]),exact=(S[s.p.key]-s.p.min)/s.p.step;
    if(s.shown!==exact){
     s.shown=exact;
     if(Number(s.input.value)!==i)s.input.value=String(i);
     s.input.style.setProperty('--filled',100*clamp(exact/s.p.count)+'%');
     const text=s.p.print(S[s.p.key]);s.output.value=text;s.input.setAttribute('aria-valuetext',text);
    }
   }
   for(const q of picks){
    const i=which(S[q.p.key]);
    if(q.shown!==i){q.shown=i;q.buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
   }
   for(const {h,b} of grips){
    const at=h.at(S);
    b.hidden=!at;
    if(at){b.style.left=at[0]/W*100+'%';b.style.top=at[1]/(h.height||H)*100+'%'}
   }
   if(spots)spots(S).forEach((z,i)=>{
    const b=zones[i];
    b.style.left=z.x/W*100+'%';b.style.top=z.y/H*100+'%';b.style.width=2*z.r/W*100+'%';
    if(b.getAttribute('aria-label')!==z.label)b.setAttribute('aria-label',z.label);
    if('on' in z)b.setAttribute('aria-pressed',String(Boolean(z.on)));
   });
  }

  // Un trabajo es una lista de tramos con duración. Solo hay uno a la vez.
  function tick(now){
   req=0;
   if(!job)return;
   job.t+=Math.min(60,now-(job.last??now));job.last=now;
   while(job){
    const p=job.list[job.i],len=typeof p.ms==='function'?p.ms():p.ms;
    if(p.hold&&p.hold()){job.t=Math.min(job.t,len-1)}
    const u=len<=0?1:clamp(job.t/len);
    p.step?.(u);
    if(u<1)break;
    job.t-=Math.max(0,len);job.i++;
    if(job.i>=job.list.length){const end=job.end;job=null;end?.();break}
   }
   if(job&&!req)req=requestAnimationFrame(tick);
  }
  function run(list,end){
   cancelAnimationFrame(req);job={list,i:0,t:0,end};
   req=requestAnimationFrame(tick);
  }
  function halt(){cancelAnimationFrame(req);req=0;job=null;fire?.classList.remove('activo')}
  function toward(target,keys,ms){
   const from=Object.fromEntries(keys.map(q=>[q,S[q]]));
   return {ms:calm()?0:ms,step(u){const e=ease(u);for(const q of keys)S[q]=mix(from[q],target[q],e);S={...S};paint()}};
  }
  const differ=(target,keys=Object.keys(target))=>keys.filter(q=>!same(S[q],target[q]));

  function show(i){
   told.forEach((x,j)=>x.classList.toggle('activo',j===i+1));
   marks.forEach((x,j)=>{x.classList.toggle('hecho',j<i);if(j!==i)x.style.setProperty('--u',0);if(j===i)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current')});
   prev.setAttribute('aria-disabled',String(i<=0));next.setAttribute('aria-disabled',String(i===n-1));
  }
  const fill=(i,u)=>marks[i].style.setProperty('--u',u);
  // Los puntos que se arrastran se esconden solo mientras la explicación avanza.
  function lamp(state){
   play.classList.toggle('fin',state==='fin');card.classList.toggle('andando',state==='si');
   setPlaying(play,state==='si',state==='fin'?'Repetir la explicación':'Reproducir la explicación');
  }
  function enter(i,auto){
   claim();halt();mode='guion';k=i;card.classList.add('en-guion');card.classList.remove('libre');
   read.setAttribute('aria-live','off');show(i);lamp(auto?'si':'no');
   const b=beats[i],gap=differ(scene.at(i,0)),length=told[i+1].getAttribute('data-voz').length*42;
   const ms=()=>calm()?0:b.ms/speed,rest=()=>wait(length)/speed;
   const list=[];
   if(gap.length)list.push(toward(scene.at(i,0),gap,360));
   let spoke=false;
   list.push({ms,step(u){
    if(!spoke){spoke=true;say(told[i+1])}
    S={...(u<1?scene.at(i,u):last(i))};paint();fill(i,auto?u*ms()/(ms()+rest()):u);
   }});
   if(auto)list.push({ms:rest,hold:()=>talk&&synth?.speaking,step:u=>fill(i,(ms()+u*rest())/(ms()+rest()))});
   run(list,()=>{
    fill(i,1);
    if(auto&&i<n-1)enter(i+1,true);
    else{lamp(i===n-1?'fin':'no');if(active===self)active=null}
   });
  }
  function pause(){
   if(!job)return;
   job.stopped=true;cancelAnimationFrame(req);req=0;lamp('no');synth?.cancel();
  }
  function toggle(){
   if(mode==='guion'&&job&&!job.stopped){pause();return}
   if(mode==='guion'&&job?.stopped){claim();job.stopped=false;job.last=undefined;lamp('si');req=requestAnimationFrame(tick);return}
   enter(mode==='guion'&&k<n-1?k+1:mode==='libre'&&k>0&&k<n-1?k:0,true);
  }
  // Avanzar durante un movimiento lo completa. Otra pulsación pasa al paso siguiente.
  function step(d){
   if(mode==='libre'){enter(Math.max(k,0),false);return}
   if(d>0&&k>=0&&job&&differ(last(k)).length){
    halt();synth?.cancel();S={...last(k)};paint();fill(k,1);lamp(k===n-1?'fin':'no');return;
   }
   const to=k+d;
   if(to>=0&&to<n)enter(to,false);
  }

  function loosen(){
   claim();synth?.cancel();
   if(mode==='libre')return;
   mode='libre';card.classList.add('libre');card.classList.remove('en-guion');
   read.setAttribute('aria-live','polite');lamp('no');
   if(k>=0)fill(k,1);
  }
  const done=()=>{if(active===self)active=null};
  function explore(patch,ms=0){
   loosen();clearTimeout(due);due=setTimeout(judge,ms+460);
   // Un arrastre continuo no reinicia la transición que completa la lámina.
   if(!ms&&job?.settling){S={...S,...patch};paint();return}
   halt();
   if(ms&&!calm()){
    const target={...open,...patch};
    run([toward(target,differ(target),ms)],done);
    return;
   }
   S={...S,...patch};paint();
   const hidden=differ(open).filter(q=>!(q in patch));
   if(hidden.length){run([toward(open,hidden,420)],done);job.settling=true}else done();
  }
  function judge(){
   if(mode!=='libre'||challenge.classList.contains('logrado')||!goal(S))return;
   achieve();store.challenge(name);
  }
  function achieve(){
   challenge.classList.add('logrado');challenge.querySelector('.logro').hidden=false;
  }
  function launch(){
   loosen();halt();
   const key=action.key,[a,z]=action.span||[0,1],rest=differ(open).filter(q=>q!==key),list=[];
   if(rest.length)list.push(toward(open,rest,300));
   list.push({ms:calm()?0:()=>action.ms/speed,step(u){S={...S,[key]:a+(z-a)*u};paint()}});
   fire.classList.add('activo');
   run(list,()=>{fire.classList.remove('activo');done()});
  }
  function reset(){
   halt();synth?.cancel();S={...scene.base};k=-1;mode='reposo';card.classList.remove('libre','en-guion');
   show(-1);marks.forEach(x=>x.style.setProperty('--u',0));lamp('no');paint();
  }
  function claim(){if(active&&active!==self)active.pause();stopCover();active=self}

  play.addEventListener('click',toggle);
  prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
  marks.forEach((x,i)=>{
   x.addEventListener('click',()=>enter(i,false));
   x.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const to={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:n-1}[e.key];
    if(typeof to==='number'&&to>=0&&to<n){e.preventDefault();e.stopPropagation();enter(to,false);marks[to].focus({preventScroll:true})}
   });
  });
  for(const s of sliders)s.input.addEventListener('input',()=>explore({[s.p.key]:valueAt(s.p,Number(s.input.value)),...(s.p.with?.(S,valueAt(s.p,Number(s.input.value)))||{})}));
  for(const q of picks)q.buttons.forEach((b,i)=>b.addEventListener('click',()=>explore({[q.p.key]:hot(i,q.p.options.length)},620)));
  fire?.addEventListener('click',launch);
  const self={el,name,card,pause,toggle,step,reset,paint,achieve};
  show(-1);paint(true);
  return self;
 }

 // Voz del navegador, solo si hay una voz en español instalada.
 function say(li){
  if(!talk||!synth||!voices.length)return;
  synth.cancel();
  const u=new SpeechSynthesisUtterance(li.getAttribute('data-voz').replace(/\bnegra\b/g,C.negra));
  u.voice=voices[0];u.lang=voices[0].lang;u.rate=clamp(speed,.7,1.4);synth.speak(u);
 }
 function findVoices(){
  const rank=v=>/es[-_]MX/i.test(v.lang)?0:/es[-_](US|419)/i.test(v.lang)?1:2;
  voices=(synth?.getVoices?.()||[]).filter(v=>/^es/i.test(v.lang)).sort((a,b)=>rank(a)-rank(b));
  for(const b of document.querySelectorAll('.voz'))b.hidden=!voices.length;
 }
 if(synth){findVoices();synth.addEventListener?.('voiceschanged',findVoices)}

 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const e of entries)if(!dialog.open&&!e.isIntersecting&&active?.el===e.target)active.pause();
 }):null;
 for(const el of document.querySelectorAll('[data-lab]')){
  if(!catalogue[el.dataset.lab])continue;
  const p=player(el);players.push(p);observer?.observe(el);
  if(store.challenges.has(p.name))p.achieve();
  el.querySelector('.zoom').addEventListener('click',()=>openViewer(p));
 }
 for(const b of document.querySelectorAll('.ritmo'))b.addEventListener('click',()=>{
  speed=speeds[(speeds.indexOf(speed)+1)%speeds.length];
  for(const x of document.querySelectorAll('.ritmo')){x.textContent=String(speed).replace('.',',')+'×';x.setAttribute('aria-label','Velocidad '+x.textContent+'. Cambiar')}
 });
 for(const b of document.querySelectorAll('.voz'))b.addEventListener('click',()=>{
  talk=!talk;if(!talk)synth?.cancel();
  for(const x of document.querySelectorAll('.voz')){x.setAttribute('aria-pressed',String(talk));x.title=talk?'Silenciar la narración':'Narrar en voz alta'}
 });

 // El visor traslada la figura completa y la devuelve a su lugar. No hay copias que sincronizar.
 function openViewer(p){
  if(dialog.open)return;
  const gap=document.createElement('div');gap.className='hueco';gap.style.height=p.card.offsetHeight+'px';
  const note=p.el.querySelector('.lab-note');
  p.card.replaceWith(gap);slot.replaceChildren(p.card,note);
  dialog.querySelector('h2').textContent=p.el.getAttribute('aria-label');
  dialog.querySelector('.viewer-number').textContent='Figura '+p.el.getAttribute('data-number');
  viewer={p,gap,note};dialog.showModal();slot.scrollTop=0;
 }
 function closeViewer(){
  if(!viewer)return;
  const {p,gap,note}=viewer;viewer=null;
  p.pause();gap.replaceWith(p.card);p.el.append(note);slot.replaceChildren();
 }
 dialog.addEventListener('close',closeViewer);
 dialog.querySelector('.restart').addEventListener('click',()=>viewer?.p.reset());
 dialog.addEventListener('keydown',e=>{
  if(!viewer||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,a'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();viewer.p.step(e.key==='ArrowLeft'?-1:1)}
  if(e.key===' '&&!e.target.matches('button')){e.preventDefault();viewer.p.toggle()}
 });

 const pauseAll=()=>{active?.pause();stopCover()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseAll()});
 window.addEventListener('beforeprint',()=>{pauseAll();if(dialog.open)dialog.close()});
 motion?.addEventListener('change',pauseAll);
 return {pauseAll,repaint:()=>players.forEach(p=>p.paint()),players};
}
