/* Los tres dibujos usan la misma probabilidad. Coordenadas en una lámina de 350 por 275. */
export const h2 = p => (p<=0 || p>=1) ? 0 : -p*Math.log2(p)-(1-p)*Math.log2(1-p);
export const fmt = (v,n=2)=> (Math.abs(v)<.5*10**(-n)?0:v).toFixed(n).replace('.',',');
export const motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export const ramp = (el) => el.style.setProperty('--filled',100*(+el.value-Number(el.min))/(+el.max-Number(el.min))+'%');
const ink='#1c1932', blue='#1d52c8', violet='#7237cc', yellow='#ffda24', pi=Math.PI;
const palette=['#102682','#1338b0','#2354d4','#2867d8','#649af4','#93bdff','#cfe4fe','#f7f8ff','#e7ddff','#c8afff','#ad85fa','#834bd9','#7436cd','#6023ac','#421c78'];
// Probabilidad de Born. El blanco marca el centro de la escala.
const born=['#361872','#481da0','#5326c3','#5e46d3','#4e78ea','#8eb6ff','#c0ddff','#f3f5fe','#fff4ab','#ffe455','#ffd32e','#ffc70a','#efb500','#d39400','#aa7400'];
const spectrum=born.map(t=>[1,3,5].map(k=>parseInt(t.slice(k,k+2),16)));
export const bornColor=t=>born[Math.max(0,Math.min(14,Math.round(7-7*t)))];
function paperTools(canvas){
 const c=canvas.getContext('2d',{alpha:false});
 c.setTransform(canvas.width/350,0,0,canvas.height/275,0,0);
 c.fillStyle='#fff';c.fillRect(0,0,350,275);
 c.lineCap='round';c.lineJoin='round';
 function path(points,stroke=ink,width=1,fill=null,dash=[]){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.setLineDash(dash);c.strokeStyle=stroke;c.lineWidth=width;c.stroke();c.setLineDash([])}
 }
 function dot(x,y,r,fill,stroke='#fff',w=1.45){
  c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function text(x,y,t,size=15,fill=ink,font='LM',align='center'){
  c.font=`${size}px ${font},serif`;c.fillStyle=fill;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y);
 }
 function arrow(a,b,color=ink,w=1.2,tip=6){
  const z=Math.atan2(b[1]-a[1],b[0]-a[0]), end=t=>[b[0]-tip*Math.cos(z+t),b[1]-tip*Math.sin(z+t)];
  path([a,b],color,w);path([end(.43),b,end(-.43)],color,1,color);
 }
 return {c,path,dot,text,arrow};
}
export function plate(canvas,p){
 const {c,path,dot,text}=paperTools(canvas);
 const proj=(x,y,z)=>[172 + x*85-y*66,194 + x*32+y*30-z];
 const tile=(x,y,w,h,z)=>[proj(x,y,z),proj(x+w,y,z),proj(x+w,y+h,z),proj(x,y+h,z)];
 const pow=x=>x<0?p:1-p;
 const col=x=>x<0?blue:violet;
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
  facets(x+u,y+u,.47,.97,0,8,tint(x,.24+prob*.75),'#fff',tint(x,.46+prob*.54),'#ffffff');
  const [a,b]=proj(x+.25,y+.5,0);
  c.save();c.translate(a,b);c.transform(1,.36,-.86,.52,0,0);
  text(0,0,1+i%2+j*2+(i>1?4:0),20,Math.round((.24+prob*.75)*6)>=4?'#fff':ink);c.restore();
 }
 for(const x of [-1,0]){
  const z=94+34*pow(x), bot=tile(x+.012,-.986,.976,1.972,0),top=tile(x+.05,-.939,.9,1.878,z);
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   path([top[i],bot[i],bot[j],top[j]],null,0,(x<0?blue:violet)+'08');
   path([top[i],bot[i]],'#464c537d',.9,null, i===0?[3,3]:[]);
  }
  facets(x+.05,-.939,.9,1.878,z,4,tint(x,.12+pow(x)*.46),col(x),tint(x,.3+pow(x)*.51),col(x));
  for(let i=0;i<=4;i++){
   const u=x+.05+i*.225;
   path([proj(u,-.939,z),proj(u,.939,z)],'#ffffffaa',.6);
  }
  for(let j=0;j<=8;j++){
   const v=-.939+j*.23475;
   path([proj(x+.05,v,z),proj(x+.95,v,z)],'#ffffffaa',.6);
  }
  path([...top,top[0]],col(x),1.15);
  const [a,b]=proj(x+.5,0,z);
  dot(a,b,5.7,yellow,ink,1.2);
  const move=x<0?-1:1,xa=a+move*67,yt=b-32;
  path([[a,b],[a+move*36,yt],[xa+move*14,yt]],ink,.95);
  text(xa,yt-11,fmt(pow(x)),16,ink,'Figtree');
 }
}
const sphereCache = new WeakMap();
export function sphere(canvas,p,polar=.54){
 const {c,path,dot,text,arrow}=paperTools(canvas);
 const cx=174,cy=140,r=105,a=polar,el=.36;
 const n=[Math.sin(a)*Math.cos(el),-Math.cos(a)*Math.cos(el),Math.sin(el)];
 const e=[Math.cos(a),Math.sin(a),0], f=[-Math.sin(a)*Math.sin(el),Math.cos(a)*Math.sin(el),Math.cos(el)];
 const point=(u,v,w)=>[cx+r*(u*e[0]+v*f[0]+w*n[0]),cy+r*(u*e[1]+v*f[1]+w*n[1]),r*(u*e[2]+v*f[2]+w*n[2])];
 let cache=sphereCache.get(canvas);
 // La distancia angular de cada píxel fija la probabilidad de Born en esa dirección.
 if(!cache || cache.angle!==a){
  const d=canvas.width/350, R=Math.round(r*d),w=2*R,L=new Float32Array(w*w),g=new Float32Array(w*w);
  L.fill(-3);
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){
   let x=(i+.5)/R-1,y=(j+.5)/R-1,l=1-x*x-y*y;if(l<0)continue;
   let z=Math.sqrt(l),k=j*w+i;
   L[k]=x*n[0]+y*n[1]+z*n[2];g[k]=.9+.11*z-.055*y-.028*x;
  }
  cache={L,g,w,angle:a,d,R,buf:c.createImageData(w,w)};
  sphereCache.set(canvas,cache);
 }
 const {L,g,w,d,R,buf}=cache;
 const raw=buf.data;
 const amp=2*p-1;
 for(let i=0,j=0;i<L.length;i++,j+=4){
  if(L[i]<-2){raw[j]=raw[j+1]=raw[j+2]=raw[j+3]=255;continue}
  const t=L[i]*amp,k=Math.round(7-7*t),cc=spectrum[k];
  raw[j]=cc[0]*g[i];raw[j+1]=cc[1]*g[i];raw[j+2]=cc[2]*g[i];raw[j+3]=255;
 }
 c.putImageData(buf,Math.round(d*cx-R),Math.round(d*cy-R));
 function curve(at,style,wid,dash=[]){
  let v=[];for(let t=0;t<=180;t++){
   let [x,y,z]=at(2*pi*t/180);
   if(z>=-.35)v.push([x,y]);else{if(v.length>1)path(v,style,wid,null,dash);v=[]}
  }
  if(v.length>1)path(v,style,wid,null,dash);
 }
 for(let i=-5;i<=5;i++){
  let z=Math.sin(i*pi/12),rad=Math.cos(i*pi/12);
  curve(t=>point(rad*Math.cos(t),rad*Math.sin(t),z),i===0?'#363d45b0':'#222b363f',i===0?1.1:.7);
 }
 for(let i=0;i<12;i++){
  let z=i*pi/12;
  curve(t=>point(Math.cos(t)*Math.cos(z),Math.cos(t)*Math.sin(z),Math.sin(t)),'#2029324a',.68)
 }
 c.beginPath();c.arc(cx,cy,r,0,2*pi);c.strokeStyle='#3c4651';c.lineWidth=1.32;c.stroke();
 const po=z=>point(0,0,z).slice(0,2);
 path([po(-1.24),po(1.24)],'#27272bc9',1.05,null,[4,4]);
 for(const sign of [-1,1]){
  dot(...po(sign),4.5,yellow,ink,1.1);
  const [x,y]=po(1.29*sign);
  text(x+sign*12,y,sign>0?'|0⟩':'|1⟩',17);
 }
 const east=point(1.23,0,0),west=point(-1.21,0,0);
 path([west,east], '#2a303b81',1,null,[4,4]);
 if(Math.abs(amp)>.02)arrow([cx,cy],po(amp),ink,2.7,9);
 dot(cx,cy,3.5,ink,'white',1.05);
 const [xx,yy]=po(amp);
 path([[xx,yy],[xx+18,yy-7],[xx+34,yy-7]],'#292d35',.85);
 text(xx+43,yy-9,'ρ',18,ink,'KaTeX_Main');
}
export function tree(canvas,p){
 const {c,path,dot,text}=paperTools(canvas);
 const at=(depth,i)=>[175+(i-(2**depth-1)/2)*(318/2**depth),31+depth*62];
 for(let d=1;d<=3;d++){
  for(let i=0;i<2**d;i++){
   const [x,y]=at(d,i),[xp,yp]=at(d-1,i>>1);
   const left=i<2**(d-1),prob=left?p:1-p,color=left?blue:violet;
   const stroke=prob===0?'#c7c8cb':color;
   const w=1+prob*5/(d*.95);
   c.beginPath();c.moveTo(xp,yp);c.bezierCurveTo(xp,yp+29,x,y-32,x,y);
   c.strokeStyle=stroke;c.lineWidth=w;c.setLineDash(!prob?[3,4]:[]);c.stroke();c.setLineDash([]);
   if(d===1)text(xp+(x-xp)*.87, yp+17,fmt(prob),16,ink,'Figtree');
   if(d===2)text(x+(i%2?13:-13),y-26,'½',16,'#595e62');
  }
 }
 for(let d=0;d<=3;d++)for(let i=0;i<2**d;i++){
  const [x,y]=at(d,i),left=i<2**(d-1),a=left?p:1-p;
  if(!d){dot(x,y,9,yellow,'#3c286c',1.4);continue}
  const col=left?blue:violet,shade=palette[7+Math.round(a*6)*(left?-1:1)];
  dot(x,y,d===3?8:9.5,'#fff',col,1.3);dot(x,y,d===3?5.6:6.8,shade,null);
  if(d===3)text(x,y+21,i+1,15);
 }
 for(const j of [0,1]){
  let [x,y]=at(3,4*j);path([[x-8,y+33],[x-8,y+37],[x+127,y+37],[x+127,y+33]],j?violet:blue,1.15);
  text(x+59.5,264,j?'(1 − p) / 4':'p / 4',15,j?violet:blue);
 }
}
export function setPlaying(btn,state){
 btn.classList.toggle('playing',state);
 btn.setAttribute('aria-label',state?'Pausar animación':'Reproducir animación');
 btn.title=btn.getAttribute('aria-label');
}
export function cover(){
 const root=document.querySelector('.cover'), slider=root.querySelector('input'), play=root.querySelector('.play-button'),out=root.querySelector('output');
 const models=[...root.querySelectorAll('.model')],mobile=matchMedia('(max-width:560px)');
 const buttons=document.createElement('div');buttons.className='mobile-cases';buttons.setAttribute('role','group');buttons.setAttribute('aria-label','Modelo de la portada');
 const select=i=>{models.forEach((m,j)=>{m.classList.toggle('shown',i===j);buttons.children[j].setAttribute('aria-pressed',i===j)})};
 models.forEach((m,i)=>{
  const b=document.createElement('button');b.textContent=m.querySelector('a').textContent;
  b.addEventListener('click',()=>{select(i);draw()});buttons.append(b);
 });
 root.prepend(buttons);select(0);
 let playing=false,visible=true,req,angle=0,prior=0,prev=-1;
 function draw(){
  let p=Number(slider.value)/100;out.value=fmt(p);ramp(slider);
  slider.setAttribute('aria-valuetext',fmt(p));
  models.forEach((m,i)=>{
   const value=h2(p)+(i===2?2:0);
   m.querySelector('.cover-formula .cover-number').textContent=`= ${fmt(value)} ${Math.abs(value-1)<1e-7?'bit':'bits'}`;
   if(!mobile.matches||m.classList.contains('shown'))[plate,sphere,tree][i](m.querySelector('canvas'),p);
  });
 }
 function tick(t){
  if(!visible||document.hidden||!playing)return;
  angle+=Math.min(90,t-(prior||t))*.00037;prior=t;
  const n=Math.round(50+50*Math.cos(angle));
  if(n!==prev){slider.value=n;prev=n;draw()}
  req=requestAnimationFrame(tick);
 }
 function run(){cancelAnimationFrame(req);prior=0;if(playing&&visible&&!document.hidden)req=requestAnimationFrame(tick)}
 function set(flag){prev=-1;playing=flag;setPlaying(play,flag);angle=Math.acos(Math.max(-1,Math.min(1,(+slider.value-50)/50)));run()}
 slider.addEventListener('input',()=>{set(false);draw()});slider.addEventListener('pointerdown',()=>set(false));
 play.addEventListener('click',()=>set(!playing));
 root.querySelector('.restart').addEventListener('click',()=>{set(false);slider.value=75;draw()});
 motion.addEventListener('change',()=>{if(motion.matches)set(false)});
 mobile.addEventListener('change',draw);
 if (typeof IntersectionObserver==="function")new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(root);
 document.addEventListener('visibilitychange',run);
 document.fonts.ready.then(draw);draw();set(false);
 window.addEventListener('beforeprint',()=>{set(false);models.forEach((m,i)=>[plate,sphere,tree][i](m.querySelector('canvas'),+slider.value/100))});
 return ()=>{if(playing)set(false)};
}
