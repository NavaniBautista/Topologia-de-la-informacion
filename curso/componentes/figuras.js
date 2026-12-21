import {motion,ramp,setPlaying} from './portada.js';
import {xml} from './dibujo.js';

function chosen(cases,values){
 return cases.findIndex(c=>c.values.every((v,i)=>v===values[i]));
}
export function initialPanel(name,definition,button,zoom){
 const {steps,ranges,draw,start,cases=[]}=definition;
 const values=ranges.map(x=>x.value);
 const {art,msg}=draw(start,values);
 const labels=cases.length?cases.map(c=>c.label):steps;
 const first=cases.length?chosen(cases,values):start;
 const selects=labels.map((step,i)=>`<button type="button" aria-pressed="${i===first}"><span class="step">${i+1}</span>${xml(step)}</button>`).join('');
 const top=`<div class="lab-top"><div class="lab-options" role="group" aria-label="${cases.length?'Ejemplos de la figura':'Pasos de la figura'}">${selects}</div><div class="lab-tools">${button}${zoom}</div></div>`;
 const sliders=ranges.map(({name:title,min,max,step,value,print},i)=>{
  const id='valor-'+name+i;
  return `<div class="lab-range"><label for="${id}">${xml(title)}</label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output for="${id}">${xml(print(value))}</output></div>`;
 }).join('');
 return `${top}<div class="lab-art dual">${art.join('')}</div>${sliders}<div class="lab-read" aria-live="polite" aria-atomic="true">${msg}</div>`;
}

export function mount(catalogue,stopCover){
 let playing=null,viewer=null;
 const dialog=document.getElementById('visor'),slot=dialog.querySelector('.viewer-slot');
 const pauseAll=()=>{playing?.stop();stopCover()};
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver((entries)=>{
  for(const e of entries)if(!dialog.open&&!e.isIntersecting&&e.target===playing?.el)playing.stop();
 }):null;
 dialog.querySelector('.restart').addEventListener('click',()=>viewer?.reset());
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  viewer?.finish();viewer=null;slot.replaceChildren();
 });
 dialog.addEventListener('keydown',e=>{
  if(!e.defaultPrevented&&!e.target.matches('input,a')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();viewer?.turn(e.key==='ArrowLeft'?-1:1)}
  }
 });
 for(const el of document.querySelectorAll('[data-lab]')){
  const spec=catalogue[el.dataset.lab];
  if(!spec)continue;
  const {steps,ranges,draw,start,cases=[]}=spec;
  const len=cases.length||steps.length;
  const card=el.querySelector('.lab-main'),zoom=card.querySelector('.zoom');
  const initial=ranges.map(r=>r.value);
  let values=initial.slice(),k=cases.length?chosen(cases,values):start,timer=null,large=null;
  function panel(root){
   const buttons=[...root.querySelectorAll('.lab-options button')];
   const play=root.querySelector('.play-button'),inputs=[...root.querySelectorAll('input')];
   const outputs=root.querySelectorAll('output'),read=root.querySelector('.lab-read'),art=root.querySelector('.lab-art');
   const view={buttons,play,read,update(result){
    inputs.forEach((x,i)=>{
     const n=values[i],v=ranges[i].print(n);
     if(Number(x.value)!==n)x.value=String(n);
     x.setAttribute('aria-valuetext',v);ramp(x);outputs[i].value=v;
    });
    buttons.forEach((x,i)=>x.setAttribute('aria-pressed',String(i===k)));
    if(result){art.innerHTML=result.art.join('');read.innerHTML=result.msg}
   }};
   setPlaying(play,false);
   play.addEventListener('click',()=>{
    if(timer!==null){stop();return}
    pauseAll();playing={el,stop};
    setPlaying(play,true);read.setAttribute('aria-live','off');
    if(k<0)pick(0);
    cycle(view);
   });
   buttons.forEach((b,i)=>{
    b.addEventListener('click',()=>{stop();pick(i)});
    b.addEventListener('keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return;
     const to={ArrowRight:(i+1)%len,ArrowLeft:(i+len-1)%len,Home:0,End:len-1}[e.key];
     if(typeof to==='number'){e.preventDefault();stop();pick(to);buttons[to].focus({preventScroll:true})}
    });
   });
   inputs.forEach((x,i)=>{
    x.addEventListener('input',()=>{stop();values[i]=Number(x.value);k=chosen(cases,values);render()});
    x.addEventListener('pointerdown',stop);
   });
   return view;
  }
  const small=panel(card);
  function render(){
   const result=draw(cases.length?start:k,values);
   small.update(result);large?.update(result);
  }
  function pick(index){
   k=index;
   if(cases.length)values=cases[k].values.slice();
   render();
  }
  function stop(){
   clearTimeout(timer);timer=null;
   if(playing?.el===el)playing=null;
   for(const view of [small,large])if(view){
    view.buttons[k]?.classList.remove('timed');
    view.read.setAttribute('aria-live','polite');setPlaying(view.play,false);
   }
  }
  function cycle(view){
   view.buttons[k].classList.add('timed');
   timer=setTimeout(()=>{view.buttons[k].classList.remove('timed');pick((k+1)%len);cycle(view)},4600);
  }
  function reset(){
   stop();values=initial.slice();k=cases.length?chosen(cases,values):start;render();
  }
  zoom.addEventListener('click',()=>{
   if(dialog.open)return;
   pauseAll();viewer?.finish();
   const copy=card.cloneNode(true);
   copy.querySelector('.zoom').remove();
   for(const item of copy.querySelectorAll('input[id],label[for],output[for]')){
    const attr=item.matches('input')?'id':'for';
    item.setAttribute(attr,'visor-'+item.getAttribute(attr));
   }
   dialog.querySelector('h2').textContent=el.getAttribute('aria-label');
   dialog.querySelector('.viewer-number').textContent='Lección '+el.getAttribute('data-number');
   slot.replaceChildren(copy);
   large=panel(copy);large.update();
   viewer={
    reset,
    turn(delta){stop();pick(k<0?(delta===1?0:len-1):(k+delta+len)%len)},
    finish(){stop();large=null}
   };
   dialog.showModal();slot.scrollTop=0;
  });
  observer?.observe(el);small.update();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseAll()});
 window.addEventListener('beforeprint',pauseAll);
 motion?.addEventListener('change',pauseAll);
 return pauseAll;
}
