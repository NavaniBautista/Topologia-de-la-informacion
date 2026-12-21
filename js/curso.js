'use strict';
(()=>{const mod={};
mod.portada=(()=>{
/* Los tres dibujos usan la misma probabilidad. Coordenadas en una lámina de 350 por 275. */
const h2 = p => (p<=0 || p>=1) ? 0 : -p*Math.log2(p)-(1-p)*Math.log2(1-p);
const fmt = (v,n=2)=> (Math.abs(v)<.5*10**(-n)?0:v).toFixed(n).replace('.',',');
const motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const ramp = (el) => el.style.setProperty('--filled',100*(+el.value-Number(el.min))/(+el.max-Number(el.min))+'%');
const ink='#1c1932', blue='#1d52c8', violet='#7237cc', yellow='#ffda24', pi=Math.PI;
const palette=['#102682','#1338b0','#2354d4','#2867d8','#649af4','#93bdff','#cfe4fe','#f7f8ff','#e7ddff','#c8afff','#ad85fa','#834bd9','#7436cd','#6023ac','#421c78'];
// Probabilidad de Born. El blanco marca el centro de la escala.
const born=['#361872','#481da0','#5326c3','#5e46d3','#4e78ea','#8eb6ff','#c0ddff','#f3f5fe','#fff4ab','#ffe455','#ffd32e','#ffc70a','#efb500','#d39400','#aa7400'];
const spectrum=born.map(t=>[1,3,5].map(k=>parseInt(t.slice(k,k+2),16)));
const bornColor=t=>born[Math.max(0,Math.min(14,Math.round(7-7*t)))];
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
function plate(canvas,p){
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
function sphere(canvas,p,polar=.54){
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
function tree(canvas,p){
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
function setPlaying(btn,state){
 btn.classList.toggle('playing',state);
 btn.setAttribute('aria-label',state?'Pausar animación':'Reproducir animación');
 btn.title=btn.getAttribute('aria-label');
}
function cover(){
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

return {h2,fmt,motion,ramp,bornColor,plate,sphere,tree,setPlaying,cover};
})();
mod.dibujo=(()=>{
// Dibujo en coordenadas de la lámina. Cada panel cabe en un ancho de 420 unidades.
const C={ink:'#1c1932',muted:'#53556c',line:'#d1d6e5',light:'#edeff7',blue:'#1d52c8',b:'#dceaff',violet:'#722fc3',v:'#ede1ff',gold:'#805600',goldLine:'#b17d00',yellow:'#ffda24',y:'#fff1a3',gray:'#eef0f5',white:'#fff'};
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rn=x=>Math.round(x*100)/100;
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const txt=(x,y,s,color=C.ink,size=17,anchor='middle',extra='')=>`<text x="${rn(x)}" y="${rn(y)}" fill="${color}" text-anchor="${anchor}" font-size="${size}" ${extra}>${xml(s)}</text>`;
const label=(x,y,s,color=C.ink,size=17,anchor='middle')=>txt(x,y,s,color,size,anchor,'font-weight="600"');
const mathText=(x,y,s,color=C.ink,size=21,anchor='middle')=>txt(x,y,s,color,size,anchor,'class="rm"');
const rect=(x,y,w,h,fill=C.white,stroke='none',sw=1,r=0)=>`<rect x="${rn(x)}" y="${rn(y)}" width="${rn(w)}" height="${rn(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const dot=(x,y,r=4,fill=C.ink,stroke=C.white,w=1.5)=>`<circle cx="${rn(x)}" cy="${rn(y)}" r="${rn(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const path=(d,stroke=C.ink,width=1.5,fill='none',dash='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" fill="${fill}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
const chain=(ps,c=C.ink,w=1.5,fill='none',dash='')=>path('M'+ps.map(([x,y])=>rn(x)+' '+rn(y)).join('L')+(fill==='none'?'':'Z'),c,w,fill,dash);
const line=(x,y,X,Y,c,w,dash='')=>chain([[x,y],[X,Y]],c,w,'none',dash);
const curve=(fn,a,b,c=C.blue,w=2.7,n=90,dash='')=>chain(Array.from({length:n+1},(_,i)=>fn(a+(b-a)*i/n)),c,w,'none',dash);
function arrow(x,y,a,b,c=C.ink,w=1.6,margin=0,head=8,dash=''){
 const t=Math.atan2(b-y,a-x),cos=Math.cos(t),sin=Math.sin(t);
 x+=margin*cos;y+=margin*sin;a-=margin*cos;b-=margin*sin;
 return line(x,y,a-cos*2,b-sin*2,c,w,dash)+tip(a,b,t,c,head);
}
function tip(x,y,t,c=C.ink,head=8){
 const wing=d=>[x-head*Math.cos(t+d),y-head*Math.sin(t+d)];
 return chain([wing(.42),[x,y],wing(-.42)],c,.9,c);
}
const link=(x,y,a,b,c=C.ink,w=1.6)=>path(`M${rn(x)} ${rn(y)}C${rn(x)} ${rn((b+y)*.5)} ${rn(a)} ${rn((b+y)*.5)} ${rn(a)} ${rn(b)}`,c,w);
const frame=(title,body,foot='',h=290)=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${xml(title+(foot?'. '+foot:''))}" viewBox="0 0 420 ${h}"><title>${xml(title)}</title>${label(210,23,title,C.ink,18)}${body}${foot?txt(210,h-11,foot,C.muted,16):''}</svg>`;
const node=(x,y,name,color=C.blue,bg=C.b,r=19,size=18)=>dot(x,y,r,bg,color,1.6)+txt(x,y+size*.34,name,color,size);
function rgb(a,b,t){
 const comp=k=>Math.round((1-t)*parseInt(a.slice(k,k+2),16)+t*parseInt(b.slice(k,k+2),16)).toString(16).padStart(2,'0');
 return '#'+[1,3,5].map(comp).join('');
}
const heat=(amount,c=C.blue)=>rgb('#f4f6f8',c,Math.max(0,Math.min(1,amount)));
// Elegir el contraste sobre el color resultante, incluso en una mezcla intermedia.
function onHeat(fill){
 const l=[.2126,.7152,.0722].reduce((s,w,i)=>{
  const v=parseInt(fill.slice(2*i+1,2*i+3),16)/255;
  return s+w*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 },0);
 return l<.179?'#ffffff':l<.236?'#000000':C.ink;
}
function axes({x0=0,x1=1,y0=0,y1=1,xt=[0,.25,.5,.75,1],yt=[0,.25,.5,.75,1],margin=[51,45,386,223],xLabel='',yLabel='',xFmt=axisNum,yFmt=axisNum}={}){
 const [l,u,r,b]=margin;
 const x=v=>l+(v-x0)*(r-l)/(x1-x0),y=v=>b-(v-y0)*(b-u)/(y1-y0);
 let art='';
 for(const t of yt)art+=line(l,y(t),r,y(t),C.line,1)+txt(l-9,y(t)+5,yFmt(t),C.muted,14,'end');
 for(const t of xt)art+=line(x(t),b,x(t),b+5,C.muted,1)+txt(x(t),b+22,xFmt(t),C.muted,14);
 art+=line(l,b,r,b,C.muted,1.1)+line(l,u,l,b,C.muted,1.1);
 if(xLabel)art+=txt(r+12,b+6,xLabel,C.ink,15,'start');
 if(yLabel)art+=txt(l,u-12,yLabel,C.ink,15);
 return {x,y,art,l,r,u,b};
}
const axisNum=t=>String(rn(t)).replace('.',',');
function bars(entries,top=1,from=60,spacing=64){
 const l=30,r=391;let art='';
 for(const [i,[name,num,value,c=C.blue]] of entries.entries()){
  const y=from+i*spacing;
  const fill=c===C.gold?C.yellow:c;
  art+=txt(l,y,name,C.ink,16,'start')+label(r,y,value,c,16,'end')+rect(l,y+10,r-l,14,C.light,'none',0,2)+rect(l,y+10,Math.max(0,(r-l)*num/top),14,fill,fill===C.yellow&&num>0?C.goldLine:'none',.88,2);
 }
 return art;
}
const unit=(n,one='bit',many='bits')=>Math.abs(n-1)<1e-9?one:many;
const choice=(name,min,max,step,value,print)=>({name,min,max,step,value,print});
const pct=(name='Probabilidad p',initial=50)=>choice(name,0,100,1,initial,n=>String((n/100).toFixed(2)).replace('.',','));
const controls=(steps,ranges,draw,start=0)=>({steps,ranges,draw,start});

return {C,seq,rn,xml,txt,label,mathText,rect,dot,path,chain,line,curve,arrow,tip,link,frame,node,rgb,heat,onHeat,axes,bars,unit,choice,pct,controls};
})();
mod.topos=(()=>{
const {C,seq,line,path,rect,dot,txt,label,mathText,chain,curve,arrow,tip,frame,node,axes,choice,controls}=mod.dibujo;
const {fmt}=mod.portada;

const ink=C.ink,blue=C.blue,violet=C.violet,gray=C.muted;
const natural=t=>String(t).replace('-','−');
const grid=[-2,-1,0,1,2];
function lattice(t,send=false){
 const proj=(x,y)=>[210+(send?x+y:x)*(send?42:49),144-(send?y*t:y)*42];
 let a=line(20,144,400,144,gray,1)+line(210,45,210,242,gray,1);
 a+=mathText(395,135,send?'u':'x',gray,16)+mathText(222,54,send?'v':'y',gray,16);
 for(const i of grid){
  a+=chain([proj(i,-2),proj(i,2)],C.line,1.35)+chain([proj(-2,i),proj(2,i)],C.line,1.35);
 }
 for(const k of [-1,0,1])a+=chain([proj(Math.max(-2,k-2),Math.min(2,k+2)),proj(Math.min(2,k+2),Math.max(-2,k-2))],k===0?violet:blue,k===0?2.7:1.5,'none',k===0?'':'5 4');
 for(const i of grid)for(const j of grid){
  const s=i+j;
  a+=dot(...proj(i,j),send&&t===0?3+1.1*(4-Math.abs(s)):s===0?6:4.6,s===0?violet:Math.abs(s)===1?blue:'#8894a0');
 }
 return frame(send?'Imagen · fₜ(x, y)':'Dominio · (x, y)',a,send?'Rango '+(t===0?'1':'2')+'   ·   dimensión del núcleo '+(t===0?'1':'0'):'En morado, la recta x + y = 0');
}
const kernel=controls([], [choice('Parámetro t',-20,20,1,12,n=>fmt(n/20))],(_, [n])=>{
 const t=n/20;
 return {art:[lattice(t),lattice(t,true)],msg:t===0?'La recta morada se reduce al origen. El cociente por el núcleo tiene <b>dimensión 1</b>.':`El determinante vale <b>${fmt(t)}</b>. Cada punto conserva una imagen distinta.`};
});
const trace=x=>1.5+.63*Math.sin(1.92*x-.9)+.21*x;
function registered(offset,compare){
 let {x,y,art,l,r,u,b}=axes({x1:4,y0:0,y1:4,xt:[0,1,2,3,4],yt:[0,1,2,3,4]});
 const start=1.4,end=2.65,d=offset;
 art=rect(x(start),u,x(end)-x(start),b-u,'#fff6c9')+art;
 const f=a=>[x(a),y(trace(a))],g=a=>[x(a),y(trace(a)+d)];
 if(!compare){
  art+=curve(f,0,end,blue,3)+curve(g,start,4,violet,2.6,90,d===0?'7 5':'');
  art+=label(x(.41),y(2.3),'U',blue,18)+label(x(3.45),y(3.62),'V',violet,18)+label(x(2.02),y(3.58),'U ∩ V',gray,16);
 }else{
  art+=curve(f,0,start,C.line,2)+curve(g,end,4,C.line,2);
  for(const s of [1.5,1.8,2.1,2.4,2.6])art+=chain([f(s),g(s)],ink,1.45);
  art+=curve(f,start,end,blue,3.6)+curve(g,start,end,violet,3,80,d===0?'6 6':'');
  art+=dot(...f(2.1),5.8,blue)+dot(...g(2.1),5,violet)+label(x(2),y(3.36),'Δ = '+fmt(d),d===0?C.gold:violet,16);
 }
 return frame(compare?'Sobre la intersección':'Secciones en U y en V',art,compare?(d===0?'Las dos restricciones coinciden':'Hay dos valores para un mismo punto'):'El sombreado delimita el solapamiento');
}
const glue=controls([],[choice('Diferencia Δ',-10,10,1,6,n=>fmt(n/10))],(_, [n])=>({
 art:[registered(n/10,false),registered(n/10,true)],
 msg:n===0?'Las restricciones son iguales. Existe <b>una sola sección global</b>.':'La diferencia es constante e igual a <b>'+fmt(n/10)+'</b>. Las secciones son incompatibles.'
}));
const cycle=controls([],[choice('Diferencia 3 → 1',-4,2,1,-1,natural)],(_, [n])=>{
 const vertices=[[80,211],[210,66],[340,211]],g=[2,-1,n],sum=1+n;
 const c=sum===0?C.gold:violet;
 let left=vertices.map(([x,y],i)=>arrow(x,y,...vertices[(i+1)%3],i===2?c:blue,2.2,22,11)).join('');
 left+=vertices.map(([x,y],i)=>node(x,y,i+1,ink,'white')).join('')+mathText(122,133,'2',blue,22)+mathText(294,133,'−1',blue,22)+mathText(210,239,natural(n),c,22);
 const {x,y,art}=axes({x1:3,y0:-3,y1:3,xt:[0,1,2,3],yt:[-3,-2,-1,0,1,2,3],xFmt:i=>['1','2','3','1'][i],margin:[44,51,371,224]});
 const vals=[0,2,1,sum];
 let right=art+line(x(0),y(0),x(3),y(0),gray,1.1,'5 3')+seq(3,i=>line(x(i),y(vals[i]),x(i+1),y(vals[i+1]),i===2?c:blue,2.6));
 right+=seq(4,i=>dot(x(i),y(vals[i]),6,i===3?c:blue));
 return {art:[frame('Diferencias sobre las aristas',left,'Orientación 1 → 2 → 3 → 1'),frame('Potencial acumulado',right,'Cambio neto = '+natural(sum))],msg:sum===0?'Al volver a 1 recuperas el valor inicial. Las diferencias son el <b>coborde</b> de (0, 2, 1).':`Al volver a 1 obtienes <b>${natural(sum)}</b> en lugar de 0. Ningún potencial tiene estas diferencias.`};
});
const parts=['∅','1','2','12','3','13','23','123'];
const vpos=[[210,239],[88,176],[210,176],[88,116],[332,176],[210,116],[332,116],[210,56]];
const bits=s=>[1,2,4].filter(n=>n&s).map(n=>Math.log2(n)+1);
const setname=s=>s?'{'+bits(s).join(', ')+'}':'∅';
const sieve=controls(['Un generador','Dos generadores','Criba máxima'],[],k=>{
 const gen=[[3],[3,6],[7]][k],under=v=>gen.some(g=>(v&g)===v),union=gen.reduce((a,b)=>a|b,0);
 let left='',right='';
 for(let i=0;i<8;i++)for(const j of [1,2,4]){
  if(i&j)continue;
  const to=i|j;
  left+=line(...vpos[i],...vpos[to],under(to)?blue:'#ced1d6',under(to)?2.1:1.35);
 }
 for(let v=0;v<8;v++){
  const g=gen.includes(v),c=g?violet:under(v)?blue:'#6e7379',bg=g?C.v:under(v)?C.b:'#fff';
  left+=node(...vpos[v],parts[v],c,bg,parts[v].length===3?23:20,16);
 }
 for(let p=0;p<3;p++){
  const on=(union&(1<<p))!==0;
  right+=node(103+p*107,114,p+1,on?blue:gray,on?C.b:'#fff',33,24);
 }
 for(const [i,s] of gen.entries()){
  const y=177+i*36;
  right+=txt(24,y+6,setname(s),violet,17,'start');
  for(const b of bits(s))right+=dot(103+(b-1)*107,y,7,violet);
  right+=line(89,y+14,339,y+14,C.line,1);
 }
 right+=label(210,59,'Unión '+setname(union),ink,17);
 const count=parts.filter((_,i)=>under(i)).length;
 return {art:[frame('Cierre por precomposición',left,'Los generadores aparecen en morado'),frame('Elementos cubiertos',right,bits(union).length+' de 3 elementos')],msg:`La criba tiene <b>${count} flechas</b> hacia {1, 2, 3}. ${union===7?'Cubre el conjunto para la topología de uniones.':'Falta cubrir el elemento 3.'}`};
});
const basis=controls(['Abierto','Cubierta','Intersecciones'],[],k=>{
 const segments=[[0,1.8],[1.15,3.1],[2.5,4]],cs=[blue,violet,C.gold];
 const {x,art}=axes({x1:4,xt:[0,1,2,3,4],yt:[],margin:[42,222,384,222]});
 const seg=(a,b,y,c)=>line(x(a),y,x(b),y,c,3)+dot(x(a),y,5,'white',c,1.8)+dot(x(b),y,5,'white',c,1.8);
 let left=art+seg(0,4,62,ink)+label(27,68,'U',ink,16);
 if(k>0)segments.forEach(([a,b],i)=>{const h=110+i*42;left+=seg(a,b,h,cs[i])+label(19,h+6,['A','B','C'][i],cs[i],16)});
 if(k===2)for(const [i,[a,b]] of [[1.15,1.8],[2.5,3.1]].entries()){
  const y=110+42*i;left=rect(x(a),y-12,x(b)-x(a),67,'#fff0a2')+left;
 }
 let right=node(210,64,'U',ink,'white',22);
 if(k>0){
  for(const [i,z] of [69,210,351].entries())right+=arrow(210,64,z,142,cs[i],1.7,24)+node(z,142,'ABC'[i],cs[i],['#dceaff',C.v,C.y][i],21);
 }
 if(k===2)for(const [i,z] of [140,280].entries()){
  for(const a of [69+141*i,210+141*i])right+=arrow(a,142,z,220,ink,1.4,27);
  right+=node(z,220,i?'B∩C':'A∩B',ink,'#fff4b8',29,16);
 }
 return {art:[frame('Intervalos abiertos',left,'U = (0, 4)'),frame('Restricciones de una sección',right,['Una sección sobre U','Tres secciones locales','Dos igualdades que comprobar'][k])],msg:['Partimos de una función continua en <b>todo U</b>.','Restringir a A, B y C conserva la continuidad. <b>Su unión es U</b>.','Compara las restricciones en A ∩ B y B ∩ C. <b>A y C son disjuntos</b>.'][k]};
},2);
const topos={kernel,glue,cycle,sieve,basis};

const graph=controls(['Flecha a','Flecha b','Flecha c','Flecha d'],[],k=>{
 const nodes=[[83,87],[333,87],[210,220]],ends=[[0,1],[1,2],[2,0],[0,2]];
 const cs=[blue,violet,C.gold],tints=[C.b,C.v,C.y];
 const [o,d]=ends[k],paths=[
  ['M108 85 Q210 23 311 85',311,85,.54,210,46],
  ['M327 111 Q323 202 236 219',236,219,2.96,319,191],
  ['M186 229 Q61 220 78 112',78,112,-1.43,71,206],
  ['M104 103 Q180 135 201 196',201,196,1.25,169,135]
 ];
 let left=seq(4,i=>{
  const [p,x,y,a,tx,ty]=paths[i],c=k===i?blue:'#737f8d';
  return path(p,c,k===i?3.3:1.45)+tip(x,y,a,c,11)+mathText(tx,ty,'abcd'[i],c,23);
 });
 left+=nodes.map(([x,y],i)=>node(x,y,['u','v','w'][i],cs[i],tints[i],22,21)).join('');
 let right=label(62,60,'Origen',blue)+label(358,60,'Destino',violet)+label(210,60,'Flecha',ink);
 for(const i of [0,1,2,3].filter(i=>i!==k).concat([k])){
   const [s,t]=ends[i],active=i===k,y=91+47*i,ys=99+63*s,yt=99+63*t;
   right+=arrow(210,y,62,ys,active?blue:'#d5d9de',active?2.5:1.2,21)+arrow(210,y,358,yt,active?violet:'#d5d9de',active?2.5:1.2,21);
 }
 right+=seq(4,i=>node(210,91+47*i,'abcd'[i],i===k?ink:gray,i===k?'#e0e4eb':'white',17));
 right+=seq(3,i=>node(62,99+63*i,'uvw'[i],i===o?blue:gray,i===o?C.b:'white',19)+node(358,99+63*i,'uvw'[i],i===d?violet:gray,i===d?C.v:'white',19));
 return {art:[frame('Grafo dirigido',left,'Vértices u, v, w'),frame('Dos funciones al conjunto de vértices',right,'Ambas funciones tienen el mismo dominio')],msg:`La flecha <b>${'abcd'[k]}</b> sale de <b>${'uvw'[o]}</b> y llega a <b>${'uvw'[d]}</b>.`};
});
const heyting=controls(['Vacío','Abierto a','Espacio entero'],[],k=>{
 const names=['0','a','1'],neg=j=>j===0?2:0,m=neg(k),r=neg(m);
 const y=j=>215-76*j;
 let left=arrow(210,215,210,63,gray,1.8,24);
 for(let i=0;i<3;i++){
  const color=i===k?blue:gray;
  left+=node(210,y(i),names[i],color,i===k?C.b:'white',23,22);
  left+=mathText(253,y(i)+6,['∅','{s}','{s, t}'][i],color,20,'start');
  if(i===k)left+=label(159,y(i)+6,'U =',blue,19,'end');
 }
 let right='';
 const values=[k,m,r];
 values.forEach((v,i)=>{
  const x=78+i*132;
  right+=txt(x,66,['U','¬U','¬¬U'][i],ink,21);
  right+=rect(x-45,90,90,112,v===2?C.b:'white',gray,1.6,44);
  right+=dot(x,123,23,v===1?C.v:'none',v===1?violet:'none',1.55)+txt(x,129,'s',v===1?violet:ink,18)+txt(x,181,'t',ink,18);
  right+=label(x,236,names[v],blue,20);
  if(i!==2)right+=arrow(x+50,147,x+82,147,gray);
 });
 return {art:[frame('Cadena de abiertos',left,'0 ≤ a ≤ 1'),frame('Negación y doble negación',right,'Se colorean los abiertos de cada paso')],msg:k===1?'El mayor abierto disjunto de a es 0. Por eso <b>¬¬a = 1 ≠ a</b>.':`La doble negación conserva este abierto. <b>¬¬${names[k]} = ${names[k]}</b>.`};
},1);
const nerve=controls(['Cara d₀','Cara d₁','Cara d₂'],[],k=>{
 const ns=[[69,213],[210,64],[351,213]],idx=[[1,2],[0,2],[0,1]],words=['g','g ∘ f','f'],positions=[[303,130],[210,241],[115,130]];
 const [i,j]=idx[k];
 let tri=chain([...ns,ns[0]],'none',0,'#f3f7fc');
 for(let l=0;l<3;l++){
  const [a,b]=idx[l],c=l===k?blue:'#8290a2';
  tri+=arrow(...ns[a],...ns[b],c,l===k?3.5:1.5,25,10)+mathText(...positions[l],words[l],c,21);
 }
 tri+=seq(3,t=>node(...ns[t],'ABC'[t],t===k?gray:blue,t===k?'white':C.b,22,20));
 let right=node(70,144,'ABC'[i],blue,C.b,23,20)+node(350,144,'ABC'[j],blue,C.b,23,20);
 right+=arrow(70,144,350,144,blue,2.2,26,11)+mathText(210,128,words[k],blue,25)+mathText(210,207,['+ [g]','− [g ∘ f]','+ [f]'][k],violet,22);
 return {art:[frame('El 2-símplice (f, g)',tri,'A → B → C'),frame('Se omite el vértice '+('ABC'[k]),right,'Los signos alternan en el borde')],msg:`La cara <b>${['d₀','d₁','d₂'][k]}</b> aporta el término ${k===1?'negativo de la composición':'positivo de la flecha restante'} en ∂[f, g].`};
});
Object.assign(topos,{graph,heyting,nerve});

return {topos};
})();
mod.entropia=(()=>{
const {C,seq,line,path,rect,dot,txt,label,mathText,chain,curve,arrow,tip,frame,node,axes,choice,controls,bars,unit,heat,onHeat,pct,link,rn}=mod.dibujo;
const {fmt,h2,bornColor}=mod.portada;

const ink=C.ink,blue=C.blue,violet=C.violet,gray=C.muted;
const surprise=x=>x<=0?0:-x*Math.log2(x);
const bits=(x,n=3)=>fmt(x,n)+' '+unit(x);
const binary=controls([],[pct('Probabilidad p',31)],(_, [val])=>{
 const p=val/100;
 const {art,x,y,b}=axes({xLabel:'p'});
 const funcs=[surprise,t=>surprise(1-t),h2],cs=[blue,violet,ink];
 let left=art+line(x(p),y(0),x(p),y(1),gray,1,'5 5');
 for(const [i,f] of funcs.entries())left+=curve(t=>[x(t),y(f(t))],0,1,cs[i],i===2?3:2.1,150)+dot(x(p),y(f(p)),i===2?6.5:5.4,i===2?C.yellow:cs[i],i===2?ink:C.white);
 const right=bars(['−p log₂ p','−(1 − p) log₂ (1 − p)','h₂(p)'].map((name,i)=>[name,funcs[i](p),bits(funcs[i](p)),cs[i]]),1,72,67);
 return {art:[frame('Información media en bits',left,'La curva negra suma las dos contribuciones'),frame('Contribución de cada resultado',right,'La longitud completa representa 1 bit')],msg:p===.5?'La incertidumbre es <b>máxima</b>. Ambas caras son equiprobables.':p===0||p===1?'La ley está concentrada en un punto. Su entropía es <b>cero</b>.':`Antes de ver la moneda, la incertidumbre es <b>${bits(h2(p))}</b>.`};
});
const channel=controls([], [pct('Error ε',18)],(_, [n])=>{
 const e=n/100,a=(1-e)/2,b=e/2;
 let left=label(75,55,'Entrada X',ink,17)+label(345,55,'Salida Y',ink,17);
 for(const i of [0,1])for(const j of [0,1]){
   const y=101+114*i,z=101+114*j,w=i===j?1-e:e,c=i===j?blue:violet;
   left+=arrow(75,y,345,z,w===0?C.line:c,1+w*5,26,10,w?'':'4 4');
 }
 for(let i=0;i<2;i++){
  left+=node(75,101+i*114,i,ink,'#fff',23,20)+node(345,101+i*114,i,ink,'#fff',23,20);
  left+=label(210,i===0?89:240,fmt(1-e),blue,16);
 }
 left+=label(137,166,fmt(e),violet,16)+label(283,166,fmt(e),violet,16);
 let right=txt(195,57,'Y = 0',ink,16)+txt(279,57,'Y = 1',ink,16);
 for(let i=0;i<2;i++){
   right+=txt(136,113+i*84,'X = '+i,ink,16,'end');
   for(let j=0;j<2;j++){
    const x=195+84*j,y=107+84*i,w=i===j?a:b;
    const fill=heat(2*w,i===j?blue:violet);
    right+=rect(x-41,y-41,82,82,fill)+label(x,y+6,fmt(w,3),onHeat(fill),17);
   }
 }
 return {art:[frame('Canal simétrico',left,'Las probabilidades condicionales suman 1'),frame('Ley conjunta de X e Y',right,'Las cuatro celdas suman 1')],msg:`H(Y | X) = ${bits(h2(e))}. Información mutua <b>I(X ; Y) = ${bits(1-h2(e))}</b>.${e===1?' Basta invertir la salida.':''}`};
});
const markov=controls([],[choice('Salto a',0,100,1,16,v=>fmt(v/100))],(_, [v])=>{
 const a=v/100,b=.25,pi=a/(a+b),rate=(1-pi)*h2(a)+pi*h2(b);
 const vals=[0];
 for(let i=1;i<=16;i++)vals[i]=a+(1-a-b)*vals[i-1];
 const circles=[97,323];
 let left='';
 for(const i of [0,1]){
  const x=circles[i],y=150,t=i?b:a,sg=i?-1:1,c=i?violet:blue;
  left+=path(`M${x-19} 124 C${x-72} 33 ${x+72} 33 ${x+19} 124`,c,1+(1-t)*3,'none',t===1?'4 3':'')+tip(x+19,124,2.1,c);
  left+=label(x,44,fmt(1-t),c,16);
  const sx=x+28*sg,ex=circles[1-i]-28*sg;
  left+=path(`M${sx} ${y-14*sg}Q210 ${y-78*sg} ${ex} ${y-14*sg}`,c,1.5+4*t,'none',t?'':'4 4')+tip(ex,y-14*sg,i?-2.52:.62,c,10);
  left+=label(210,y-57*sg+4,fmt(t),c)+node(x,y,i,c,i?C.v:C.b,30,24);
  left+=txt(x,229,'π'+(i?'₁':'₀')+' = '+fmt(i?pi:1-pi,3),c);
 }
 const {x,y,art}=axes({x1:16,xt:[0,4,8,12,16],xLabel:'t'});
 const right=art+line(x(0),y(pi),x(16),y(pi),violet,2.4,'6 4')+chain(vals.map((q,i)=>[x(i),y(q)]),blue,2)+vals.map((q,i)=>dot(x(i),y(q),4.1,blue)).join('');
 return {art:[frame('Probabilidades de transición',left,'π es la distribución estacionaria'),frame('Probabilidad de estar en 1',right,'La línea morada indica el límite π₁')],msg:`Partimos de 0. La tasa estacionaria es <b>${bits(rate)} por transición</b>.`};
});
const grouping=controls(['Aislamos 1','Aislamos 2','Aislamos 3'],[],k=>{
 const mass=[1/2,1/3,1/6],names=['1/2','1/3','1/6'],i=k,j=(k+1)%3,l=(k+2)%3,b=mass[j]+mass[l];
 const early=h2(mass[i]),late=b*h2(mass[j]/b),total=early+late;
 let left=link(210,56,83,135,blue,2+mass[i]*4)+link(210,56,278,135,violet,2+b*4)+link(278,135,202,217,violet,2+mass[j]*4)+link(278,135,354,217,violet,2+mass[l]*4);
 left+=dot(210,56,8,C.yellow,ink)+node(83,135,i+1,blue,C.b,18)+dot(278,135,9,violet)+node(202,217,j+1,violet,C.v,18)+node(354,217,l+1,violet,C.v,18);
 left+=txt(83,179,names[i],blue,18)+txt(202,252,names[j],violet,18)+txt(354,252,names[l],violet,18);
 left+=txt(87,75,names[i],blue,17)+txt(308,80,fmt(b,3),violet,17)+txt(205,158,fmt(mass[j]/b,3),violet,16,'end')+txt(343,158,fmt(mass[l]/b,3),violet,16,'start');
 const right=bars([['Primera pregunta',early,bits(early),blue],['Segunda, ponderada',late,bits(late),violet],['Suma de ambas',total,bits(total),ink]],1.6,67,70);
 return {art:[frame('Preguntas sucesivas',left,'Cada hoja conserva su probabilidad'),frame('Información esperada',right,'La segunda pregunta se hace con peso '+fmt(b,3))],msg:`${fmt(early,4)} + ${fmt(late,4)} ≈ <b>${bits(total,4)}</b>. Cambia el orden y comprueba qué sumandos varían.`};
});
const entropy={binary,channel,markov,grouping};

function bloch(length,theta){
 const R=99,cx=210,cy=148,pi=Math.PI;
 const project=(x,y)=>[cx+R*x,cy-R*y];
 const polar=(a,r=1)=>project(Math.sin(a)*r,Math.cos(a)*r);
 const N=26;
 let art='';
 for(let i=0;i<N;i++){
  const y1=2*i/N-1,y2=2*(i+1)/N-1;
  const p=(y1+y2)*.5*length,c=bornColor(p);
  const at=(t,d)=>project(d*Math.sqrt(Math.max(0,1-t*t)),t);
  const side=d=>Array.from({length:6},(_,j)=>at(y1+j*(y2-y1)/5,d));
  art+=chain(side(1).concat(side(-1).reverse()),c,.7,c);
 }
 for(let i=-5;i<=5;i++){
  const v=Math.sin(i*pi/12),w=Math.cos(i*pi/12);
  art+=line(...project(-w,v),...project(w,v),'#434b566a',i===0?1.15:.7);
  art+=curve(t=>project(v*Math.cos(t),Math.sin(t)),-pi/2,pi/2,'#434b566a',.8,30);
 }
 art+=dot(cx,cy,R,'none',gray,1.25);
 art+=chain([polar(0,-1.09),polar(0,1.09)],ink,1.1,'none','3 5');
 art+=arrow(...polar(theta,-1.1),...polar(theta,1.1),ink,3.4,0,11,'5 4')+arrow(...polar(theta,-1.1),...polar(theta,1.1),C.yellow,1.9,0,9,'5 4');
 const [u,v]=polar(theta,1.1);
 art+=label(u+14,v+5,'n',C.gold,19);
 const r=polar(0,length),w=polar(theta,Math.cos(theta)*length);
 if(length>0){
  art+=chain([r,w],gray,1.35,'none','3 4');
  if(length>.08)art+=arrow(cx,cy,...r,ink,2.7,0,10);
  art+=dot(...r,4,ink);
  art+=txt(cx-15,r[1]+4,'r',ink,19,'end');
 }
 art+=dot(cx,cy,4,ink);
 if(theta>.2)art+=curve(t=>polar(t,.36),0,theta,ink,1.45,35);
 art+=label(31,88,'P(+)',gray,15,'start');
 for(let i=0;i<32;i++){
   const x=1-2*i/31;
   art+=rect(37,100+i*3.55,12,3.8,bornColor(x));
 }
 art+=txt(58,106,'1',gray,14,'start')+txt(58,162,'½',gray,14,'start')+txt(58,215,'0',gray,14,'start');
 return art;
}
const qubit=controls([],[pct('Longitud de r',81),choice('Ángulo θ',0,180,1,57,n=>n+'°')],(_, [l,angle])=>{
 const r=l/100,theta=angle*Math.PI/180,t=r*Math.cos(theta),p=(1+t)/2,v=(1+r)/2;
 const right=bars([['P(+ | n)',p,fmt(p,3),C.gold],['Entropía de la medición',h2(p),bits(h2(p)),violet],['Entropía del estado',h2(v),bits(h2(v)),blue]],1,62,65);
 return {art:[frame('Estado r y eje de medición n',bloch(r,theta),'El color indica la probabilidad de obtener +'),frame('Distribución y entropías',right,'Autovalores  '+fmt(v,3)+'   y   '+fmt(1-v,3))],msg:`La proyección r · n vale ${fmt(t,3)}. La medición añade <b>${bits(h2(p)-h2(v))}</b> de incertidumbre respecto al espectro.`};
});
const bell=controls([],[pct('Peso de |00⟩')],(_, [n])=>{
 const p=n/100,z=Math.sqrt(p*(1-p)),s=h2(p),states=['00','01','10','11'];
 let left='';
 for(let i=0;i<4;i++){
  const a=49.5,y=81+i*a;
  left+=txt(106,y+5,states[i],ink,16,'end')+txt(144+i*a,47,states[i],ink,16);
  for(let j=0;j<4;j++){
    const val=i===j?(i===0?p:i===3?1-p:0):(i===0&&j===3||i===3&&j===0)?z:0, x=144+a*j;
    const c=i===j?blue:violet,accent=i===j?val:2*val;
    const fill=heat(accent,c);
    left+=rect(x-a/2+1,y-a/2+1,a-2,a-2,fill)+txt(x,y+5,val?fmt(val,2):'0',val?onHeat(fill):gray,15);
  }
 }
 const right=bars([['Pareja S(AB)',0,'0 bits',ink],['Parte S(A)',s,bits(s),blue],['Parte S(B)',s,bits(s),violet]],1,68,65);
 return {art:[frame('Matriz densidad de la pareja',left,'Las esquinas moradas son las coherencias'),frame('Entropías de von Neumann',right,'S(A | B) = '+bits(-s))],msg:`La pareja es pura. <b>I(A ; B) = ${bits(2*s)}</b>. ${s===0?'El estado es producto.':p===.5?'El entrelazamiento es máximo.':'El estado está entrelazado.'}`};
});
Object.assign(entropy,{qubit,bell});

return {entropy,bloch};
})();
mod.estructuras=(()=>{
const {C,seq,line,path,rect,dot,txt,label,mathText,chain,curve,arrow,tip,frame,node,axes,choice,controls,bars,unit,heat,onHeat,pct,link,rn}=mod.dibujo;
const {fmt,h2}=mod.portada;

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
const structures={variables,diamond,bar,conditional};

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

return {structures};
})();
mod.estrategias=(()=>{
const {C,seq,line,path,rect,dot,txt,label,mathText,chain,curve,arrow,tip,frame,node,axes,choice,controls,bars,unit,heat,pct,link,rn}=mod.dibujo;
const {fmt,h2}=mod.portada;
const ink=C.ink,blue=C.blue,violet=C.violet,gray=C.muted;
const graft=controls(['Primera posición','Segunda posición','Tercera posición'],[],k=>{
 const incident=[86,210,334],ends=[55,158,262,365];
 let left='',right='',j=0;
 for(let i=0;i<3;i++){
  const x=incident[i];
  left+=link(210,55,x,132,i===k?violet:blue,2.3)+node(x,132,i+1,i===k?violet:blue,i===k?C.v:C.b,18);
  if(i===k){
   const c=(ends[j]+ends[j+1])/2;
   right+=link(210,55,c,130,blue,2.3);
   for(let z=0;z<2;z++){
    left+=link(x,188,x+87*(z-.5),235,violet,2)+dot(x+87*(z-.5),235,7,violet);
    right+=link(c,130,ends[j],222,violet,2.4)+node(ends[j],222,j+1,violet,C.v,18);
    j++;
   }
   right+=node(c,130,'q',violet,'white',17,20);
   left+=node(x,188,'q',violet,'white',15,18)+arrow(x,170,x,155,violet,1.3,0,7,'2 2');
  }else{
   right+=link(210,55,ends[j],222,blue,2.2)+node(ends[j],222,j+1,blue,C.b,18);j++;
  }
 }
 left+=node(210,55,'p',blue,'white',17,20);
 right+=node(210,55,'p',blue,'white',17,20);
 return {art:[frame('Operaciones separadas',left,'p tiene tres entradas y q tiene dos'),frame('Inserción en la posición '+(k+1),right,'Orden final de las cuatro hojas')],msg:`Las dos hojas de <b>q</b> ocupan ahora las posiciones <b>${k+1} y ${k+2}</b>.`};
},1);
const split=controls(['Preguntas distintas','Misma pregunta','Repetir paridad'],[],k=>{
 const nums=[1,2,3,4,5,6];
 const tests=[n=>n>3,n=>n===2||n===3||n===5,n=>n%2===0];
 const names=['Mayor que 3','Primo','Par'];
 const qs=[[0,1],[0,0],[2,2]][k],groups=[];
 let left='',right='';
 for(let i=0;i<2;i++){
  const m=nums.filter(n=>n%2===i),x=110+200*i,c=i?violet:blue;
  left+=link(210,56,x,128,c,3)+txt(x,94,i?'No':'Sí',c,16);
  left+=rect(x-64,110,128,36,'#fff',c,1.4,16)+label(x,134,names[qs[i]],c,16);
  for(let l=0;l<2;l++){
   const sub=m.filter(n=>Number(!tests[qs[i]](n))===l);
   const X=x+(l-.5)*98,on=sub.length>0;
   left+=link(x,147,X,218,on?c:C.line,1+sub.length);
   left+=txt(X,184,l?'No':'Sí',on?gray:'#848d97',15);
   left+=dot(X,218,6,on?c:C.line)+label(X,249,on?'{'+sub.join(', ')+'}':'∅',on?c:gray,16);
   groups.push(sub);
  }
 }
 left+=rect(152,39,116,33,'white',ink,1.5,16)+label(210,61,'¿Es par?',ink,17);
 right+=bars(groups.map((g,i)=>[g.length?'{'+g.join(', ')+'}':'∅',g.length/6,g.length+'/6',i>1?violet:blue]),.5,50,54);
 const H=groups.reduce((a,g)=>g.length?a-g.length/6*Math.log2(g.length/6):a,0);
 return {art:[frame('Árbol de decisiones',left,'Respuestas afirmativas a la izquierda'),frame('Peso de cada resultado',right,'La escala completa representa 3 de 6')],msg:`Se obtienen <b>${groups.filter(g=>g.length).length} resultados</b> de masa positiva. Entropía final <b>${fmt(H,3)} ${unit(H)}</b>.`};
});
const pruning=controls(['Árbol completo','Marcar imposibles','Podar'],[],k=>{
 let left='',right='',probs=[];
 for(let i=0;i<2;i++){
  const x=110+200*i,c=i?violet:blue;
  left+=link(210,59,x,135,c,3)+txt(x,94,i?'No':'Sí',c);
  left+=node(x,135,'X',c,'white',19,19);
  for(let j=0;j<2;j++){
   const alive=i===j,xl=x+94*(j-.5);
   if(!alive&&k===2)continue;
   const col=alive||!k?c:'#828996';
   left+=link(x,154,xl,221,col,alive?3:1.4);
   left+=txt(xl,185,j?'No':'Sí',col,16);
   left+=dot(xl,221,7,alive?c:'#c4c8ce');
   if(k===1&&!alive)left+=line(xl-12,209,xl+12,233,ink,2)+line(xl+12,209,xl-12,233,ink,2);
   left+=txt(xl,249,alive?(i?'No, no':'Sí, sí'):k?'∅':(i?'No, sí':'Sí, no'),col,16);
   probs.push([(i?'No':'Sí')+' → '+(j?'No':'Sí'),alive?.5:0,alive?'0,50':'0',alive?c:gray]);
  }
 }
 left+=node(210,59,'X',ink,C.y,19,19);
 right+=bars(probs,1,k===2?102:52,k===2?75:53);
 return {art:[frame('La misma pregunta dos veces',left,'Cada respuesta inicial tiene peso ½'),frame('Distribución sobre las historias',right,'La información final sigue siendo 1 bit')],msg:['Las dos preguntas tienen <b>cuatro historias formales</b>.','Las historias contradictorias tienen <b>fibra vacía</b> para cualquier ley.','Tras podar quedan <b>dos hojas equiprobables</b>. Repetir X aporta 0 bits.'][k]};
},1);
function decisionTree(mass,level){
 const xs=[59,160,261,362],depth=level?[2,2,2,2]:[1,2,3,3],heights=level?[209,209,209,209]:[109,166,223,223];
 const leaves=xs.map((x,i)=>[x,heights[i]]);
 let network='';
 function branch(x,y,a,b,w,c){
  network+=link(x,y,a,b,w===0?C.line:c,1+5*w);
 }
 if(level){
   for(let z=0;z<2;z++){
    const c=z?violet:blue,x=(xs[z*2]+xs[z*2+1])/2;
    branch(210,53,x,128,mass[z*2]+mass[z*2+1],c);
    for(let i=0;i<2;i++){const j=z*2+i;branch(x,128,...leaves[j],mass[j],c)}
    network+=dot(x,128,8,c);
   }
 }else{
   const middle=[[210,53],[257,109],[311.5,166]];
   for(let i=0;i<3;i++){
    const [x,y]=middle[i];
    branch(x,y,...leaves[i],mass[i],i<2?blue:violet);
    if(i<2)branch(x,y,...middle[i+1],mass.slice(i+1).reduce((a,b)=>a+b),violet);
    else branch(x,y,...leaves[3],mass[3],violet);
    if(i)network+=dot(x,y,8,violet);
   }
 }
 network+=dot(210,53,8,C.yellow,ink);
 leaves.forEach(([x,y],i)=>{
   const c=i<2?blue:violet;
   network+=node(x,y,'ABCD'[i],c,'white',15,16)+txt(x,y+36,fmt(mass[i],3),c,16);
 });
 const D=mass.reduce((s,m,i)=>s+m*depth[i],0);
 return frame(level?'Árbol equilibrado':'Una salida temprana',network,'Preguntas en promedio   '+fmt(D,3));
}
const strategy=controls([],[choice('Peso de A',0,300,1,150,n=>n===100?'1/3':fmt(n/300,3))],(_, [n])=>{
 const p=n/300,mass=[p,(1-p)/2,(1-p)/4,(1-p)/4];
 const L=2.5-1.5*p,H=h2(p)+1.5*(1-p);
 const gap=Math.abs(2-L),nu=gap===1?'pregunta':'preguntas';
 const comparison=L===2?'Los dos requieren exactamente <b>2 preguntas en promedio</b>.':`La salida temprana ${L<2?'ahorra':'cuesta'} ${fmt(gap,3)} ${nu} ${L>2?'más ':''}en promedio.`;
 return {art:[decisionTree(mass,true),decisionTree(mass,false)],msg:`Ambos árboles aportan <b>${fmt(H,3)} ${unit(H)}</b>. ${comparison}`};
});
const strategies={graft,split,pruning,strategy};

return {strategies};
})();
mod.catalogo=(()=>{
const {topos}=mod.topos;
const {entropy}=mod.entropia;
const {structures}=mod.estructuras;
const {strategies}=mod.estrategias;
const catalogue={...topos,...entropy,...structures,...strategies};

// Cada caso fija todos los controles. Siempre se puede volver al estado del artículo.
const presets={
 kernel:[['Rango dos',12],['Colapso',0],['Inversión',-12]],
 glue:[['Por encima',6],['Coincidencia',0],['Por debajo',-6]],
 cycle:[['Exceso',1],['Cierre',-1],['Déficit',-3]],
 binary:[['Certeza',0],['Sesgo',31],['Equilibrio',50],['Simetría',69]],
 channel:[['Copia',0],['Ruido',18],['Independencia',50],['Inversión',100]],
 markov:[['Sin salto',0],['Convergencia',16],['Filas iguales',75],['Oscilación',100]],
 qubit:[['Ejes alineados',100,0],['Ejes a 90°',100,90],['Estado mixto',81,57],['Centro',0,90]],
 bell:[['Producto',0],['Entrelazado',20],['Bell',50],['Otro producto',100]],
 conditional:[['Grupo sin masa',0,50],['Dos mitades',50,50],['Reparto desigual',64,37],['Un solo grupo',100,50]],
 blocktrace:[['Mismo estado',60,100],['A dividido',60,50],['Bloque sin masa',0,50]],
 primitive:[['Bloques puros',45,100,100],['Mezclas',45,16,50],['Máxima entropía',50,50,50],['Solo A',100,50,50]],
 strategy:[['A poco probable',60],['Empate',100],['Salida temprana',150],['A segura',300]]
};
for(const [name,series] of Object.entries(presets)){
 catalogue[name].cases=series.map(([label,...values])=>({label,values}));
}

return {catalogue};
})();
mod.figuras=(()=>{
const {motion,ramp,setPlaying}=mod.portada;
const {xml}=mod.dibujo;

function chosen(cases,values){
 return cases.findIndex(c=>c.values.every((v,i)=>v===values[i]));
}
function initialPanel(name,definition,button,zoom){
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

function mount(catalogue,stopCover){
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

return {initialPanel,mount};
})();
mod.curso=(()=>{
const {cover}=mod.portada;
const {mount}=mod.figuras;
const {catalogue}=mod.catalogo;

const id=x=>document.getElementById(x);
const all=(q,at=document)=>[...at.querySelectorAll(q)];
const index=id('indice'),search=id('buscar'),query=id('q'),hits=id('hits');
const chapterLinks=all('.main-nav a'),toc=all('.toc a'),targets=toc.map(a=>id(a.hash.slice(1)));
const blocks=all('details.result'),exercises=all('form.exercise'),lines=all('.math-line');
const storageKey='curso-bestandji:v1';
const solved=new Set();
const bookmarkKey=storageKey+':leccion';
let bookmark='';
try{bookmark=localStorage.getItem(bookmarkKey)||''}catch{}
let last='',scheduled=0,printClosed=[],filter='all',catalog=[];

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
 const total=exercises.length,n=solved.size;
 id('count').textContent=`${n} de ${total} ejercicios resueltos`;
}
function record(form,save){
 solved.add(form.id);
 form.classList.add('solved');
 index.querySelector(`[data-lesson="${form.closest('.lesson').id}"]`)?.classList.add('solved');
 if(save)try{localStorage.setItem(storageKey,JSON.stringify([...solved]))}catch{}
 progress();
}
function setupExercises(){
 let history=[];
 try{const saved=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(saved))history=saved}catch{}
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
  bookmark=last;
  try{localStorage.setItem(bookmarkKey,bookmark)}catch{}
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
 current?.scrollIntoView({block:'center',behavior:'instant'});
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
   const body=figure?[plain(target.querySelector('figcaption')),plain(target.querySelector('.lab-note'))].join(' '):plain(target.querySelector('.proof-body'));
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
const pauseMedia=mount(catalogue,cover());
setupReferences();
setupNavigation();
setupExercises();
setupProofs();
const initial=location.hash;
reveal();
measure();
document.fonts.ready.then(()=>{measure();if(location.hash===initial&&initial&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')reveal()});


return {};
})();
})();
