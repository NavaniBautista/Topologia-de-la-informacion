/* Los tres dibujos usan la misma probabilidad y las mismas observaciones. Coordenadas en una lámina de 350 por 275. */
import {h2,fmt,clamp,lerp,ease} from './dibujo.js';
export const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const pi=Math.PI,yellow='#ffda24';
const day={paper:'#ffffff',ink:'#1c1932',soft:'#595e62',blue:'#1546ad',violet:'#9446fa',edge:'#ffffff',post:'#464c537d',grid:'#ffffffaa',off:'#c7c8cb'};
const night={paper:'#14142b',ink:'#f1f0fb',soft:'#b4b5cd',blue:'#6a8ffb',violet:'#c58dff',edge:'#14142b',post:'#b9bbe080',grid:'#14142b88',off:'#4b4d72'};
let K=day;
export const pintarPortada=dark=>{K=dark?night:day};
// Escalas de azul y violeta, de la probabilidad más alta hacia el centro y de regreso.
const palette=['#0d2c72','#12398f','#1546ad','#2f63c9','#6a94e6','#a3c0f5','#d6e4fd','#f7f8ff','#efe4ff','#dcc4ff','#c29bff','#ab72fd','#9446fa','#7a2fe0','#5b1fb0'];
const born=['#361872','#481da0','#5326c3','#5e46d3','#4e78ea','#8eb6ff','#c0ddff','#f3f5fe','#fff4ab','#ffe455','#ffd32e','#ffc70a','#efb500','#d39400','#aa7400'];
const spectrum=born.map(t=>[1,3,5].map(k=>parseInt(t.slice(k,k+2),16)));
function paperTools(canvas){
 const c=canvas.getContext('2d',{alpha:false});
 c.setTransform(canvas.width/350,0,0,canvas.height/275,0,0);
 c.fillStyle=K.paper;c.fillRect(0,0,350,275);
 c.lineCap='round';c.lineJoin='round';
 function path(points,stroke=K.ink,width=1,fill=null,dash=[]){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.setLineDash(dash);c.strokeStyle=stroke;c.lineWidth=width;c.stroke();c.setLineDash([])}
 }
 function dot(x,y,r,fill,stroke=K.paper,w=1.45){
  c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function text(x,y,t,size=15,fill=K.ink,font='LM',align='center'){
  c.font=`${size}px ${font},serif`;c.fillStyle=fill;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y);
 }
 function arrow(a,b,color=K.ink,w=1.2,tip=6){
  const z=Math.atan2(b[1]-a[1],b[0]-a[0]),end=t=>[b[0]-tip*Math.cos(z+t),b[1]-tip*Math.sin(z+t)];
  path([a,b],color,w);path([end(.43),b,end(-.43)],color,1,color);
 }
 return {c,path,dot,text,arrow};
}
// Una observación recorre tres respuestas. El instante t va de 0 a 1 en cada una de ellas.
const DROP=2600,legs=d=>{const s=d.age/DROP*3.35;return {leg:Math.min(3,Math.floor(s)),t:ease(clamp(s-Math.floor(s)))}};
export function plate(canvas,p,drops=[]){
 const {c,path,dot,text}=paperTools(canvas);
 const proj=(x,y,z)=>[172+x*85-y*66,194+x*32+y*30-z];
 const tile=(x,y,w,h,z)=>[proj(x,y,z),proj(x+w,y,z),proj(x+w,y+h,z),proj(x,y+h,z)];
 const pow=x=>x<0?p:1-p,col=x=>x<0?K.blue:K.violet;
 const tint=(x,t)=>palette[Math.max(0,Math.min(14,7+(x<0?-1:1)*Math.round(t*6)))];
 // La cara inferior contiene ocho cajas. La superior olvida el índice dentro de cada mitad.
 const facets=(x,y,w,h,z,dep,fill,stroke,side,edge)=>{
  const b=tile(x,y,w,h,z),u=tile(x,y,w,h,z-dep);
  path([b[1],b[2],u[2],u[1]],edge,.85,side);
  path([b[2],b[3],u[3],u[2]],edge,.85,side);
  path(b,stroke,1.15,fill);
 };
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  const x=-1+i*.5,y=-1+j,prob=pow(x),u=.015;
  facets(x+u,y+u,.47,.97,0,8,tint(x,.24+prob*.75),K.edge,tint(x,.46+prob*.54),K.edge);
  const [a,b]=proj(x+.25,y+.5,0);
  c.save();c.translate(a,b);c.transform(1,.36,-.86,.52,0,0);
  text(0,0,1+i%2+j*2+(i>1?4:0),20,Math.round((.24+prob*.75)*6)>=4?'#ffffff':'#1c1932');c.restore();
 }
 const height=x=>94+34*pow(x),upper=[],lower=[];
 for(const d of drops){
  const n=d.leaf,i=(n%4)%2+(n>3?2:0),j=(n%4)>>1,x=-1+i*.5+.25,y=-1+j+.5,{leg,t}=legs(d),h=height(x);
  if(leg<1)upper.push([...proj(x,y,lerp(h+74,h,t)),1]);
  else lower.push([...proj(x,y,leg<3?lerp(h-5,1,ease(clamp((leg-1+t)/1.2))):1),leg<3?1:1-t,x<0?-1:0]);
 }
 const mark=([x,y,o])=>{if(o>.05)dot(x,y,4.6*Math.min(1,o*1.6),yellow,'#1c1932',1.1)};
 for(const x of [-1,0]){
  const z=height(x),bot=tile(x+.012,-.986,.976,1.972,0),top=tile(x+.05,-.939,.9,1.878,z);
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   path([top[i],bot[i],bot[j],top[j]],null,0,(x<0?K.blue:K.violet)+'0c');
   path([top[i],bot[i]],K.post,.9,null,i===0?[3,3]:[]);
  }
  lower.filter(q=>q[3]===x).forEach(mark);
  facets(x+.05,-.939,.9,1.878,z,4,tint(x,.12+pow(x)*.46),col(x),tint(x,.3+pow(x)*.51),col(x));
  for(let i=0;i<=4;i++){const u=x+.05+i*.225;path([proj(u,-.939,z),proj(u,.939,z)],K.grid,.6)}
  for(let j=0;j<=8;j++){const v=-.939+j*.23475;path([proj(x+.05,v,z),proj(x+.95,v,z)],K.grid,.6)}
  path([...top,top[0]],col(x),1.15);
  const [a,b]=proj(x+.5,0,z),move=x<0?-1:1,xa=a+move*67,yt=b-32;
  const lead=[[a,b],[a+move*36,yt],[xa+move*14,yt]];path(lead,K.paper,2.8);path(lead,K.ink,.95);
  dot(a,b,4.2,K.ink,K.paper,1.2);
  text(xa,yt-11,fmt(pow(x)),16,K.ink,'Figtree');
 }
 upper.forEach(mark);
}
const sphereCache=new WeakMap();
export function sphere(canvas,p,drops=[],{polar=.54,el=.36,spin=0}={}){
 const {c,path,dot,text,arrow}=paperTools(canvas);
 const cx=174,cy=140,r=105,a=polar;
 const n=[Math.sin(a)*Math.cos(el),-Math.cos(a)*Math.cos(el),Math.sin(el)];
 const e=[Math.cos(a),Math.sin(a),0],f=[-Math.sin(a)*Math.sin(el),Math.cos(a)*Math.sin(el),Math.cos(el)];
 const point=(u,v,w)=>[cx+r*(u*e[0]+v*f[0]+w*n[0]),cy+r*(u*e[1]+v*f[1]+w*n[1]),r*(u*e[2]+v*f[2]+w*n[2])];
 let cache=sphereCache.get(canvas);
 // La distancia angular de cada píxel fija la probabilidad de Born en esa dirección.
 if(!cache||cache.a!==a||cache.el!==el){
  const d=canvas.width/350,R=Math.round(r*d),w=2*R,L=new Float32Array(w*w),g=new Float32Array(w*w);
  L.fill(-3);
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){
   const x=(i+.5)/R-1,y=(j+.5)/R-1,l=1-x*x-y*y;if(l<0)continue;
   const z=Math.sqrt(l),k=j*w+i;
   L[k]=x*n[0]+y*n[1]+z*n[2];g[k]=.9+.11*z-.055*y-.028*x;
  }
  cache={L,g,a,el,d,R,buf:cache?.buf||c.createImageData(w,w)};
  sphereCache.set(canvas,cache);
 }
 const {L,g,d,R,buf}=cache,raw=buf.data,amp=2*p-1,back=[1,3,5].map(k=>parseInt(K.paper.slice(k,k+2),16));
 for(let i=0,j=0;i<L.length;i++,j+=4){
  if(L[i]<-2){raw[j]=back[0];raw[j+1]=back[1];raw[j+2]=back[2];raw[j+3]=255;continue}
  const cc=spectrum[Math.round(7-7*L[i]*amp)];
  raw[j]=cc[0]*g[i];raw[j+1]=cc[1]*g[i];raw[j+2]=cc[2]*g[i];raw[j+3]=255;
 }
 c.putImageData(buf,Math.round(d*cx-R),Math.round(d*cy-R));
 function curve(at,style,wid,dash=[]){
  let v=[];for(let t=0;t<=90;t++){
   const [x,y,z]=at(2*pi*t/90);
   if(z>=-.35)v.push([x,y]);else{if(v.length>1)path(v,style,wid,null,dash);v=[]}
  }
  if(v.length>1)path(v,style,wid,null,dash);
 }
 for(let i=-5;i<=5;i++){const z=Math.sin(i*pi/12),rad=Math.cos(i*pi/12);curve(t=>point(rad*Math.cos(t),rad*Math.sin(t),z),i===0?'#363d45b0':'#222b363f',i===0?1.1:.7)}
 for(let i=0;i<12;i++){const z=i*pi/12+spin%(pi/12);curve(t=>point(Math.cos(t)*Math.cos(z),Math.cos(t)*Math.sin(z),Math.sin(t)),'#2029324a',.68)}
 c.beginPath();c.arc(cx,cy,r,0,2*pi);c.strokeStyle=K===day?'#3c4651':'#c9cbe6';c.lineWidth=1.32;c.stroke();
 const po=z=>point(0,0,z).slice(0,2),dark='#1c1932';
 path([po(-1),po(1)],dark+'c9',1.05,null,[4,4]);path([po(1),po(1.24)],K.ink,1.1,null,[4,4]);path([po(-1),po(-1.24)],K.ink,1.1,null,[4,4]);
 for(const sign of [-1,1]){
  // Cada medición enciende el polo de su resultado.
  for(const q of drops){const {leg,t}=legs(q);if((q.leaf<4)===(sign>0)&&leg===1){c.beginPath();c.arc(...po(sign),5+17*t,0,2*pi);c.strokeStyle=(K===day?'#b17d00':'#ffda24')+Math.round(255*(1-t)).toString(16).padStart(2,'0');c.lineWidth=2.6*(1-t)+.4;c.stroke()}}
  dot(...po(sign),4.8,yellow,dark,1.1);
  const [x,y]=po(1.29*sign);
  text(x+sign*12,y,sign>0?'|0⟩':'|1⟩',17);
 }
 for(const q of drops){const {leg,t}=legs(q);if(leg===0){const z=q.leaf<4?1:-1;dot(...po(amp+(z-amp)*t),4.4,yellow,dark,1.1)}}
 if(Math.abs(amp)>.02)arrow([cx,cy],po(amp),dark,2.7,9);
 dot(cx,cy,3.5,dark,'#ffffff',1.05);
 const [xx,yy]=po(amp);
 path([[xx,yy],[xx+18,yy-7],[xx+30,yy-7]],dark,.85);
 text(xx+39,yy-9,'ρ',18,dark,'KaTeX_Main');
}
export function tree(canvas,p,drops=[]){
 const {c,path,dot,text}=paperTools(canvas);
 const at=(depth,i)=>[175+(i-(2**depth-1)/2)*(318/2**depth),31+depth*62];
 for(let d=1;d<=3;d++)for(let i=0;i<2**d;i++){
  const [x,y]=at(d,i),[xp,yp]=at(d-1,i>>1),left=i<2**(d-1),prob=left?p:1-p;
  c.beginPath();c.moveTo(xp,yp);c.bezierCurveTo(xp,yp+29,x,y-32,x,y);
  c.strokeStyle=prob===0?K.off:left?K.blue:K.violet;c.lineWidth=1+prob*5/(d*.95);c.setLineDash(!prob?[3,4]:[]);c.stroke();c.setLineDash([]);
  if(d===1)text(xp+(x-xp)*.87,yp+17,fmt(prob),16,K.ink,'Figtree');
  if(d===2)text(x+(i%2?13:-13),y-26,'½',16,K.soft);
 }
 const hits=Array(8).fill(0);
 for(const q of drops){const {leg,t}=legs(q);if(leg===3)hits[q.leaf]=Math.max(hits[q.leaf],1-t)}
 for(let d=0;d<=3;d++)for(let i=0;i<2**d;i++){
  const [x,y]=at(d,i),left=i<2**(d-1),a=left?p:1-p;
  if(!d){dot(x,y,9,yellow,K===day?'#3c286c':'#14142b',1.4);continue}
  if(d===3&&hits[i])dot(x,y,8+7*hits[i],'#ffda24'+Math.round(170*hits[i]).toString(16).padStart(2,'0'),null);
  dot(x,y,d===3?8:9.5,K.paper,left?K.blue:K.violet,1.3);dot(x,y,d===3?5.6:6.8,palette[7+Math.round(a*6)*(left?-1:1)],null);
  if(d===3)text(x,y+21,i+1,15);
 }
 for(const j of [0,1]){
  const [x,y]=at(3,4*j);path([[x-8,y+33],[x-8,y+37],[x+127,y+37],[x+127,y+33]],j?K.violet:K.blue,1.15);
  text(x+59.5,264,j?'(1 − p) / 4':'p / 4',15,j?(K===day?'#7427dd':K.violet):K.blue);
 }
 for(const q of drops){
  const {leg,t}=legs(q);if(leg>2)continue;
  const [xp,yp]=at(leg,q.leaf>>(3-leg)),[x,y]=at(leg+1,q.leaf>>(2-leg)),v=1-t,k=[v*v*v,3*v*v*t,3*v*t*t,t*t*t];
  dot(k[0]*xp+k[1]*xp+k[2]*x+k[3]*x,k[0]*yp+k[1]*(yp+29)+k[2]*(y-32)+k[3]*y,4.6,yellow,'#1c1932',1.1);
 }
}
export function setPlaying(btn,state,label='Reproducir animación'){
 btn.classList.toggle('playing',state);
 btn.setAttribute('aria-label',state?'Pausar animación':label);
 btn.title=btn.getAttribute('aria-label');
}
export function cover(){
 const root=document.querySelector('.cover'),slider=root.querySelector('input'),play=root.querySelector('.play-button'),out=root.querySelector('output'),count=root.querySelector('.cover-count');
 const models=[...root.querySelectorAll('.model')],mobile=matchMedia('(max-width:560px)'),draws=[plate,sphere,tree];
 const buttons=document.createElement('div');buttons.className='mobile-cases';buttons.setAttribute('role','group');buttons.setAttribute('aria-label','Modelo de la portada');
 const select=i=>{models.forEach((m,j)=>{m.classList.toggle('shown',i===j);buttons.children[j].setAttribute('aria-pressed',i===j)})};
 models.forEach((m,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=m.querySelector('a').textContent;
  b.addEventListener('click',()=>{select(i);draw()});buttons.append(b);
 });
 root.prepend(buttons);select(0);
 const pose={polar:.54,el:.36,spin:0};
 let playing=false,visible=true,req=0,last=0,wait=0,drops=[],total=0,left=0;
 const p=()=>Number(slider.value)/100;
 function paint(all=false){
  models.forEach((m,i)=>{if(all||!mobile.matches||m.classList.contains('shown'))draws[i](m.querySelector('canvas'),p(),drops,pose)});
 }
 function tell(){count.textContent=total?`${total} ${total===1?'observación':'observaciones'}, ${Math.round(100*left/total)} % en la primera mitad`:'Sin observaciones'}
 function draw(){
  out.value=fmt(p());slider.style.setProperty('--filled',slider.value+'%');slider.setAttribute('aria-valuetext',fmt(p()));
  models.forEach((m,i)=>{
   const value=h2(p())+(i===2?2:0);
   m.querySelector('.cover-number').textContent=`= ${fmt(value)} ${Math.abs(value-1)<1e-7?'bit':'bits'}`;
  });
  paint();
 }
 function tick(now){
  req=0;
  if(!visible||document.hidden||!playing)return;
  const dt=Math.min(60,now-(last||now));last=now;
  pose.spin+=dt*.00012;wait-=dt;
  for(const d of drops)d.age+=dt;
  drops=drops.filter(d=>{
   if(!d.counted&&d.age>DROP*.9){d.counted=true;total++;if(d.leaf<4)left++;tell()}
   return d.age<DROP*1.18;
  });
  if(wait<=0){drops.push({age:0,leaf:(Math.random()<p()?0:4)+Math.floor(Math.random()*4)});wait=360}
  paint();req=requestAnimationFrame(tick);
 }
 function run(){cancelAnimationFrame(req);req=0;last=0;if(playing&&visible&&!document.hidden)req=requestAnimationFrame(tick)}
 function set(flag){playing=flag;setPlaying(play,flag,'Lanzar observaciones');run()}
 const clear=()=>{total=left=0;drops=[];tell()};
 slider.addEventListener('input',()=>{clear();draw()});
 play.addEventListener('click',()=>set(!playing));
 root.querySelector('.restart').addEventListener('click',()=>{slider.value=75;Object.assign(pose,{polar:.54,el:.36});clear();draw()});
 // La esfera se gira arrastrando. El desplazamiento vertical sigue moviendo la página en el celular.
 const globe=models[1].querySelector('canvas');let grab=null;
 globe.addEventListener('pointerdown',e=>{grab={x:e.clientX,y:e.clientY,polar:pose.polar,el:pose.el};globe.setPointerCapture?.(e.pointerId)});
 globe.addEventListener('pointermove',e=>{if(!grab)return;pose.polar=clamp(grab.polar+(e.clientX-grab.x)*.008,-1.3,1.3);pose.el=clamp(grab.el+(e.clientY-grab.y)*.006,-.2,1.1);if(!playing)paint()});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])globe.addEventListener(type,()=>{grab=null});
 motion?.addEventListener('change',()=>{if(motion.matches)set(false)});
 mobile.addEventListener('change',draw);
 if(typeof IntersectionObserver==='function')new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(root);
 document.addEventListener('visibilitychange',run);
 document.fonts.ready.then(draw);clear();draw();set(!motion?.matches);
 window.addEventListener('beforeprint',()=>{set(false);drops=[];paint(true)});
 return {stop:()=>{},pause:()=>set(false),repaint:draw};
}
