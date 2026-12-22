'use strict';
(()=>{const mod={};
mod.dibujo=(()=>{
// Dibujo en coordenadas de la lámina. Cada panel mide 420 por 300 unidades y devuelve texto SVG.
// El azul y el violeta se eligieron para que también los distingan lectores con daltonismo.
const claro={paper:'#ffffff',ink:'#1c1932',muted:'#53556c',line:'#d1d6e5',light:'#edeff7',faint:'#f7f8fc',blue:'#1546ad',b:'#dbe7ff',violet:'#9446fa',vt:'#7427dd',v:'#efe4ff',gold:'#805600',goldLine:'#b17d00',yellow:'#ffda24',y:'#fff1a3',gray:'#8791a5',red:'#bf2c48',r:'#ffe6ea',green:'#1e7b4f',g:'#e0f4e9',heat:'#f4f6fa',card:'#ffffff',pip:'#1c1932',heart:'#bf2c48',negra:'negra',Negro:'Negro'};
const oscuro={paper:'#14142b',ink:'#f1f0fb',muted:'#b4b5cd',line:'#393b60',light:'#24254a',faint:'#1a1b36',blue:'#6a8ffb',b:'#1a2654',violet:'#e0b0ff',vt:'#e3b9ff',v:'#40245e',gold:'#f0c75a',goldLine:'#d9a520',yellow:'#ffda24',y:'#4b3f16',gray:'#8b8fb4',red:'#ff8398',r:'#4b1d2e',green:'#6cd6a0',g:'#173f31',heat:'#23244a',card:'#f1f0fb',pip:'#1c1932',heart:'#bf2c48',negra:'blanca',Negro:'Blanco'};
// La tinta principal es negra de día y blanca de noche. Los textos que la nombran cambian con ella.
const C={...claro};
const pintar=noche=>Object.assign(C,noche?oscuro:claro);
const W=420;
const H=300;
const PI=Math.PI;

// Números y texto
const rn=x=>Math.round(x*100)/100;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<=0?0:t>=1?1:t<.5?4*t*t*t:1-((2-2*t)**3)/2;
const phase=(u,a,b)=>ease((u-a)/(b-a));
const h2=p=>p<=0||p>=1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p);
const fmt=(v,n=2)=>(Math.abs(v)<.5*10**(-n)?0:v).toFixed(n).replace('.',',').replace('-','−');
const natural=t=>String(rn(t)).replace('-','−').replace('.',',');
const unit=(n,one='bit',many='bits')=>Math.abs(n-1)<5e-4?one:many;
const bits=(x,n=3)=>fmt(x,n)+' '+unit(x);
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const sum=a=>a.reduce((x,y)=>x+y,0);
const hot=(k,n)=>list(n,i=>i===k?1:0);
const which=w=>w.reduce((k,x,i)=>x>w[k]?i:k,0);
const blend=(w,fn)=>w.reduce((s,x,i)=>x?s+x*fn(i):s,0);

// Trazos
const txt=(x,y,s,color=C.ink,size=17,anchor='middle',extra='')=>`<text x="${rn(x)}" y="${rn(y)}" fill="${color}" text-anchor="${anchor}" font-size="${size}"${extra?' '+extra:''}>${xml(s)}</text>`;
const label=(x,y,s,color=C.ink,size=17,anchor='middle')=>txt(x,y,s,color,size,anchor,'font-weight="600"');
// Rótulo con borde del color del papel, para leerlo encima de una curva.
const tag=(x,y,s,color=C.ink,size=16,anchor='middle')=>txt(x,y,s,color,size,anchor,`font-weight="600" stroke="${C.paper}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
const mathText=(x,y,s,color=C.ink,size=21,anchor='middle')=>txt(x,y,s,color,size,anchor,'class="rm"');
const mathTag=(x,y,s,color=C.ink,size=21,anchor='middle')=>txt(x,y,s,color,size,anchor,`class="rm" stroke="${C.paper}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
const rect=(x,y,w,h,fill=C.paper,stroke='none',sw=1,r=0)=>w<=0||h<=0?'':`<rect x="${rn(x)}" y="${rn(y)}" width="${rn(w)}" height="${rn(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const dot=(x,y,r=4,fill=C.ink,stroke=C.paper,w=1.5)=>r<=0?'':`<circle cx="${rn(x)}" cy="${rn(y)}" r="${rn(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const path=(d,stroke=C.ink,width=1.5,fill='none',dash='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${rn(width)}" stroke-linejoin="round" stroke-linecap="round" fill="${fill}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
const chain=(ps,c=C.ink,w=1.5,fill='none',dash='')=>ps.length<2?'':path('M'+ps.map(([x,y])=>rn(x)+' '+rn(y)).join('L')+(fill==='none'?'':'Z'),c,w,fill,dash);
const line=(x,y,X,Y,c=C.ink,w=1.5,dash='')=>chain([[x,y],[X,Y]],c,w,'none',dash);
const sample=(fn,a,b,n=60)=>list(n+1,i=>fn(a+(b-a)*i/n));
const curve=(fn,a,b,c=C.blue,w=2.7,n=90,dash='')=>b<=a?'':chain(sample(fn,a,b,n),c,w,'none',dash);
const op=(o,body)=>o<=.004||!body?'':o>=.996?body:`<g opacity="${rn(o)}">${body}</g>`;
const move=(x,y,body,s=1,r=0)=>`<g transform="translate(${rn(x)} ${rn(y)})${s===1?'':' scale('+Math.round(s*1000)/1000+')'}${r?' rotate('+rn(r)+')':''}">${body}</g>`;
const halo=(x,y,r,c=C.yellow,o=.32)=>o<=.004||r<=0?'':`<circle cx="${rn(x)}" cy="${rn(y)}" r="${rn(r)}" fill="${c}" opacity="${rn(o)}"/>`;
function tip(x,y,t,c=C.ink,head=8){
 const wing=d=>[x-head*Math.cos(t+d),y-head*Math.sin(t+d)];
 return chain([wing(.42),[x,y],wing(-.42)],c,.9,c);
}
function arrow(x,y,a,b,c=C.ink,w=1.6,margin=0,head=8,dash=''){
 const l=Math.hypot(a-x,b-y);
 if(l<2*margin+2)return '';
 const t=Math.atan2(b-y,a-x),cos=Math.cos(t),sin=Math.sin(t);
 x+=margin*cos;y+=margin*sin;a-=margin*cos;b-=margin*sin;
 return line(x,y,a-cos*Math.min(3,l/3),b-sin*Math.min(3,l/3),c,w,dash)+tip(a,b,t,c,Math.min(head,l*.6));
}
const link=(x,y,a,b,c=C.ink,w=1.6,dash='')=>path(`M${rn(x)} ${rn(y)}C${rn(x)} ${rn((b+y)*.5)} ${rn(a)} ${rn((b+y)*.5)} ${rn(a)} ${rn(b)}`,c,w,'none',dash);
// Punto a la fracción u de la misma curva que dibuja link.
function onLink(x,y,a,b,u){
 const m=(y+b)/2,v=1-u,k=[v*v*v,3*v*v*u,3*v*u*u,u*u*u];
 return [k[0]*x+k[1]*x+k[2]*a+k[3]*a,k[0]*y+k[1]*m+k[2]*m+k[3]*b];
}
const lengths=ps=>{const l=[0];for(let i=1;i<ps.length;i++)l[i]=l[i-1]+Math.hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]);return l};
function along(ps,u){
 const l=lengths(ps),goal=clamp(u)*l.at(-1);
 let i=1;while(i<ps.length-1&&l[i]<goal)i++;
 const t=l[i]===l[i-1]?0:(goal-l[i-1])/(l[i]-l[i-1]);
 return [lerp(ps[i-1][0],ps[i][0],t),lerp(ps[i-1][1],ps[i][1],t)];
}
function partial(ps,u){
 if(u>=1)return ps;
 if(u<=0)return [];
 const l=lengths(ps),goal=u*l.at(-1);
 return ps.filter((_,i)=>l[i]<goal).concat([along(ps,u)]);
}
const mid=(p,q,t=.5)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)];
const node=(x,y,name,color=C.blue,bg=C.b,r=19,size=18)=>dot(x,y,r,bg,color,1.6)+txt(x,y+size*.34,name,color,size);
function chip(x,y,s,color=C.ink,bg=C.light,size=15,anchor='middle'){
 const w=String(s).length*size*.53+20,h=size+13,l=anchor==='start'?x:anchor==='end'?x-w:x-w/2;
 return rect(l,y-h/2,w,h,bg,'none',0,h/2)+label(l+w/2,y+size*.35,s,color,size);
}
const ok=(x,y,c=C.green,r=11)=>dot(x,y,r,c,C.paper,1.5)+path(`M${rn(x-r*.42)} ${rn(y)}l${rn(r*.32)} ${rn(r*.34)} ${rn(r*.52)} ${rn(-r*.66)}`,C.paper,2.1);
const no=(x,y,c=C.red,r=11)=>dot(x,y,r,c,C.paper,1.5)+path(`M${rn(x-r*.35)} ${rn(y-r*.35)}l${rn(r*.7)} ${rn(r*.7)}m0 ${rn(-r*.7)}l${rn(-r*.7)} ${rn(r*.7)}`,C.paper,2.1);
// Corchete horizontal bajo un grupo.
const brace=(x,X,y,c=C.muted,h=6)=>path(`M${rn(x)} ${rn(y)}v${h}H${rn(X)}v${-h}`,c,1.3);

// Color
function rgb(a,b,t){
 const comp=k=>Math.round((1-t)*parseInt(a.slice(k,k+2),16)+t*parseInt(b.slice(k,k+2),16)).toString(16).padStart(2,'0');
 return '#'+[1,3,5].map(comp).join('');
}
const heat=(amount,c=C.blue)=>rgb(C.heat,c,clamp(amount));
// Elige el contraste sobre el color resultante, incluso en una mezcla intermedia.
const lum=fill=>[.2126,.7152,.0722].reduce((s,w,i)=>{const v=parseInt(fill.slice(2*i+1,2*i+3),16)/255;return s+w*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)},0);
function onHeat(fill){
 const l=lum(fill),dark=(l+.05)/.05,light=1.05/(l+.05),soft=(l+.05)/(lum('#1c1932')+.05);
 return soft>=4.6?'#1c1932':light>=dark?'#ffffff':'#000000';
}

// Panel, ejes y barras
const frame=(title,body,foot='',h=H)=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${xml(title+(foot?'. '+foot:''))}" viewBox="0 0 420 ${h}">${label(210,22,title,C.ink,18)}${body}${foot?txt(210,h-10,foot,C.muted,16):''}</svg>`;
const axisNum=t=>String(rn(t)).replace('.',',').replace('-','−');
function axes({x0=0,x1=1,y0=0,y1=1,xt=[0,.25,.5,.75,1],yt=[0,.25,.5,.75,1],margin=[51,45,386,229],xLabel='',yLabel='',xFmt=axisNum,yFmt=axisNum,grid=true}={}){
 const [l,u,r,b]=margin;
 const x=v=>l+(v-x0)*(r-l)/(x1-x0),y=v=>b-(v-y0)*(b-u)/(y1-y0);
 let art='';
 for(const t of yt)art+=(grid?line(l,y(t),r,y(t),C.line,1):'')+txt(l-9,y(t)+5,yFmt(t),C.muted,14,'end');
 for(const t of xt)art+=line(x(t),b,x(t),b+5,C.muted,1)+txt(x(t),b+21,xFmt(t),C.muted,14);
 art+=line(l,b,r,b,C.muted,1.1)+line(l,u,l,b,C.muted,1.1);
 if(xLabel)art+=txt(r+8,b+6,xLabel,C.ink,15,'start');
 if(yLabel)art+=txt(l,u-10,yLabel,C.ink,15);
 return {x,y,art,l,r,u,b};
}
function bars(entries,top=1,from=60,spacing=64){
 const l=30,r=391;
 return entries.map(([name,num,value,c=C.blue,o=1],i)=>{
  const y=from+i*spacing,ink=c===C.violet?C.vt:c===C.yellow?C.gold:c;
  return op(o,txt(l,y,name,C.ink,16,'start')+label(r,y,value,ink,16,'end')+rect(l,y+10,r-l,14,C.light,'none',0,3)+rect(l,y+10,(r-l)*clamp(num/top),14,c,c===C.yellow?C.goldLine:'none',.88,3));
 }).join('');
}

// Controles de una escena. Los deslizadores guardan el índice entero y así no acumulan redondeo.
const range=(key,name,min,max,step,print=v=>fmt(v))=>({type:'range',key,name,min,max,step,print,count:Math.round((max-min)/step)});
const pick=(key,name,options)=>({type:'pick',key,name,options});
const valueAt=(p,i)=>Math.round((p.min+i*p.step)*1e9)/1e9;
const indexOf=(p,v)=>clamp(Math.round((v-p.min)/p.step),0,p.count);

return {C,pintar,W,H,PI,rn,clamp,lerp,ease,phase,h2,fmt,natural,unit,bits,xml,seq,list,sum,hot,which,blend,txt,label,tag,mathText,mathTag,rect,dot,path,chain,line,sample,curve,op,move,halo,tip,arrow,link,onLink,along,partial,mid,node,chip,ok,no,brace,rgb,heat,onHeat,frame,axes,bars,range,pick,valueAt,indexOf};
})();
mod.portada=(()=>{
/* Los tres dibujos usan la misma probabilidad y las mismas observaciones. Coordenadas en una lámina de 350 por 275. */
const {h2,fmt,clamp,lerp,ease}=mod.dibujo;
const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const pi=Math.PI,yellow='#ffda24';
const day={paper:'#ffffff',ink:'#1c1932',soft:'#595e62',blue:'#1546ad',violet:'#9446fa',edge:'#ffffff',post:'#464c537d',grid:'#ffffffaa',off:'#c7c8cb'};
const night={paper:'#14142b',ink:'#f1f0fb',soft:'#b4b5cd',blue:'#6a8ffb',violet:'#c58dff',edge:'#14142b',post:'#b9bbe080',grid:'#14142b88',off:'#4b4d72'};
let K=day;
const pintarPortada=dark=>{K=dark?night:day};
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
function plate(canvas,p,drops=[]){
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
function sphere(canvas,p,drops=[],{polar=.54,el=.36,spin=0}={}){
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
function tree(canvas,p,drops=[]){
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
function setPlaying(btn,state,label='Reproducir animación'){
 btn.classList.toggle('playing',state);
 btn.setAttribute('aria-label',state?'Pausar animación':label);
 btn.title=btn.getAttribute('aria-label');
}
function cover(){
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

return {motion,pintarPortada,plate,sphere,tree,setPlaying,cover};
})();
mod.guion=(()=>{
// Una escena es una función pura del estado. El guion solo dice a qué estado se llega en cada paso.
// Así cada cuadro se puede recorrer, imprimir y comprobar sin ejecutar la animación.
const {lerp,clamp,ease}=mod.dibujo;

const mix=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>lerp(x,b[i],t)):lerp(a,b,t);
const same=(a,b)=>Array.isArray(a)?a.every((x,i)=>Math.abs(x-b[i])<1e-6):Math.abs(a-b)<1e-6;

function scene(def){
 const {start,beats,poster,rest={},free={},params=[],loose=[]}=def;
 const states=[];
 let last=start;
 for(const [i,b] of beats.entries()){
  const next={...last};
  for(const [k,v] of Object.entries(b.to)){
   if(!(k in start))throw Error('Estado desconocido '+k+' en el paso '+i);
   next[k]=typeof v==='function'?v(1):v;
  }
  states.push(next);last=next;
 }
 for(const k of [...Object.keys(rest),...Object.keys(free),...params.map(p=>p.key),...loose])if(!(k in start))throw Error('Falta el valor inicial de '+k);
 const before=i=>i>0?states[i-1]:start;
 // Estado en la fracción u del paso i. Cada clave puede ocupar solo una ventana del paso.
 function at(i,u){
  if(u>=1)return states[i];
  const {to,win={},lin}=beats[i],from=before(i),s={...from};
  for(const [k,v] of Object.entries(to)){
   const [a,z]=win[k]||[0,1],t=clamp((u-a)/(z-a));
   s[k]=typeof v==='function'?v(t):mix(from[k],v,lin?t:ease(t));
  }
  return s;
 }
 // Un paso que termina donde empezó muestra un cuadro intermedio cuando se pide reducir el movimiento.
 const still=i=>beats[i].still===undefined?states[i]:at(i,beats[i].still);
 const touched=new Set([...params.map(p=>p.key),...loose]);
 const base={...states[poster],...rest};
 // Al explorar, lo que no depende de un control pasa a una vista completa.
 const open={};
 for(const k of Object.keys(start))if(!touched.has(k))open[k]=k in free?free[k]:base[k];
 return {params,loose,handles:[],...def,states,before,at,still,base,open};
}

return {mix,same,scene};
})();
mod.topos=(()=>{
// Capítulo 1. Cada escena declara su estado, los pasos de la explicación y un dibujo sin memoria.
const {C,PI,rn,clamp,lerp,ease,phase,fmt,natural,seq,list,sum,hot,which,blend,txt,label,mathText,mathTag,rect,dot,path,chain,line,curve,sample,op,move,halo,tip,arrow,along,partial,mid,node,chip,ok,no,rgb,frame,axes,range,pick}=mod.dibujo;
const {scene}=mod.guion;

const five=[-2,-1,0,1,2];
// El color identifica la suma x + y, que es lo único que conserva la primera coordenada de la imagen.
const tone=c=>c===0?C.violet:c<0?rgb(C.blue,C.b,(4+c)*.17):rgb(C.goldLine,C.yellow,(4-c)/3);
const L=(x,y)=>[210+x*46,152-y*46],R=(u,v)=>[210+u*43,152-v*46];
const kernel=scene({
 params:[range('t','Parámetro t',-1,1,.05)],loose:['px','py'],
 start:{t:.6,px:1,py:1,col:0,map:0,k:0,tra:0,quo:0},
 free:{col:1,map:1,k:0,tra:1,quo:0},poster:1,rest:{tra:1},
 beats:[
  {ms:1500,to:{col:1}},
  {ms:2600,to:{map:1}},
  {ms:2800,to:{t:0}},
  {ms:5200,to:{tra:1,k:u=>Math.sin(2*PI*ease(u))},win:{tra:[0,.12],k:[.14,1]}},
  {ms:2600,to:{tra:0,quo:1},win:{tra:[0,.2]}},
  {ms:3200,to:{quo:0,t:-.6},win:{quo:[0,.35],t:[.3,1]}}
 ],
 draw(s){
  const {t,col,map,quo,tra}=s,P=[s.px+s.k,s.py-s.k],c0=s.px+s.py;
  const left=(x,y)=>L(lerp(x,(x+y)/2,quo),lerp(y,(x+y)/2,quo));
  const right=(x,y)=>mid(L(x,y),R(x+y,t*y),map);
  const flat=1-clamp(Math.abs(t)/.12),shade=c=>rgb(C.gray,tone(c),col);
  const ends=c=>[[Math.max(-2,c-2),Math.min(2,c+2)],[Math.min(2,c+2),Math.max(-2,c-2)]];
  const grid=at=>five.map(i=>line(...at(i,-2),...at(i,2),C.line,1.2)+line(...at(-2,i),...at(2,i),C.line,1.2)).join('');
  const rays=at=>[-3,-2,-1,1,2,3,0].map(c=>line(...at(...ends(c)[0]),...at(...ends(c)[1]),tone(c),c?2:3.6)).join('');
  const dots=(at,grow)=>five.map(x=>five.map(y=>{const c=x+y;return dot(...at(x,y),5+grow*(5-Math.abs(c))*.95,shade(c),C.paper,1.3)}).join('')).join('');
  const frameAxes=(a,b)=>line(24,152,396,152,C.gray,1)+line(210,42,210,262,C.gray,1)+mathText(393,143,a,C.muted,17)+mathText(221,52,b,C.muted,17);
  let a=frameAxes('x','y')+op(1-quo,grid(left))+op(col*(1-quo),rays(left));
  a+=op(quo,line(...L(-2.35,-2.35),...L(2.35,2.35),C.gray,1.2,'4 5'));
  if(tra){const e=[[c0-2,2],[2,c0-2]].map(q=>L(...q));a+=op(tra*.55*(Math.abs(c0)<=4),line(...L(Math.max(-2,c0-2),Math.min(2,c0+2)),...L(Math.min(2,c0+2),Math.max(-2,c0-2)),C.yellow,11))}
  a+=dots(left,quo*.75);
  a+=op(tra,arrow(...L(0,0),...L(...P),C.ink,2.7,0,11)+dot(...L(...P),7,C.yellow,C.ink,1.8)+mathTag(L(...P)[0]+16,L(...P)[1]-12,'P',C.ink,20));
  let b=frameAxes('u','v')+grid(right)+op(col,rays(right));
  b+=dots(right,flat*map*.75);
  const Q=R(P[0]+P[1],t*P[1]);
  b+=op(tra,arrow(...R(0,0),...Q,C.ink,2.7,0,11)+dot(...Q,7,C.yellow,C.ink,1.8)+mathTag(Q[0]+4,Q[1]-15,'f(P)',C.ink,20));
  const low=Math.abs(t)<1e-9;
  return [frame('Dominio (x, y)',a,quo>.5?'Un punto por cada recta':'Un color, una suma x + y'),frame('Imagen (x + y, ty)',b,`Rango ${low?1:2}, núcleo de dimensión ${low?1:0}`)];
 },
 read:({t})=>Math.abs(t)<1e-9?'La recta morada se reduce al origen. El cociente por el núcleo tiene <b>dimensión 1</b>.':`El determinante vale <b>${fmt(t)}</b>. Cada punto conserva una imagen distinta.`,
 handles:[{panel:0,name:'Punto P',at:s=>s.tra>.5?L(s.px+s.k,s.py-s.k):null,
  set:(s,x,y)=>({px:clamp(Math.round((x-210)/11.5)/4,-2,2),py:clamp(Math.round((152-y)/11.5)/4,-2,2)}),
  key:(s,dx,dy)=>({px:clamp(s.px+dx/4,-2,2),py:clamp(s.py+dy/4,-2,2)})}],
 goal:s=>Math.abs(s.t)<1e-9
});

const trace=x=>1.5+.63*Math.sin(1.92*x-.9)+.21*x,lo=1.4,hi=2.65,bump=x=>Math.exp(-(((x-2.03)/.13)**2));
const glue=scene({
 params:[range('d','Diferencia Δ',-1,1,.1),pick('w','Dónde difieren',['En toda la franja','Solo en un tramo'])],
 start:{d:.6,w:[1,0],du:0,dv:0,rods:0},free:{du:1,dv:1,rods:1},poster:2,
 beats:[
  {ms:2200,to:{du:1}},
  {ms:2200,to:{dv:1}},
  {ms:1800,to:{rods:1}},
  {ms:2600,to:{d:0}},
  {ms:2400,to:{w:[0,1],d:.8},win:{w:[0,.05],d:[.05,1]}},
  {ms:2400,to:{d:0}}
 ],
 draw(s){
  const {d,du,dv,rods}=s,w=s.w[1],diff=x=>d*((1-w)+w*bump(x));
  const joined=1-clamp(Math.abs(d)/.05),U=trace,V=x=>trace(x)+diff(x);
  const {x,y,art,u,b}=axes({x1:4,y1:4,xt:[0,1,2,3,4],yt:[0,1,2,3,4]});
  const at=f=>t=>[x(t),y(f(t))];
  let a=op(clamp(dv*2),rect(x(lo),u,x(hi)-x(lo),b-u,C.y))+art;
  a+=op(joined,curve(at(U),0,4,C.yellow,11));
  a+=curve(at(U),0,hi*du,C.blue,3.2)+op(dv?1:0,curve(at(V),lo,lerp(lo,4,dv),C.violet,3,120,joined>.99?'9 7':''));
  a+=op(du,label(x(.42),y(2.42),'U',C.blue,19))+op(dv,label(x(3.12),y(3.28),'V',C.vt,19)+label(x((lo+hi)/2),y(.32),'U ∩ V',C.gold,16));
  const g=axes({x0:lo,x1:hi,y0:-1.2,y1:1.2,xt:[1.5,2,2.5],yt:[-1,0,1],margin:[60,48,388,229]});
  let r=g.art+line(g.l,g.y(0),g.r,g.y(0),C.ink,1.6);
  const n=15;
  r+=seq(n,i=>{const v=lerp(lo+.04,hi-.04,i/(n-1)),z=diff(v)*rods;return Math.abs(z)<.02?'':line(g.x(v),g.y(0),g.x(v),g.y(z),C.violet,2)+dot(g.x(v),g.y(z),3.2,C.violet,C.paper,1)});
  r+=op(rods,curve(v=>[g.x(v),g.y(diff(v))],lo,hi,joined>.99?C.goldLine:C.violet,joined>.99?4:2.6));
  r+=op(rods*joined,ok(g.r-14,g.u+16));
  r+=op(rods*(1-joined),no(g.r-14,g.u+16));
  return [frame('Dos registros locales',a,joined>.99&&dv>.99?'Una sola función en U ∪ V':dv<.05?'':'La franja es el solapamiento'),frame('Diferencia sobre U ∩ V',r,rods<.5?'Falta comparar los registros':joined>.99?'Vale 0 en cada punto':'Hay dos valores para un mismo punto')];
 },
 read:s=>Math.abs(s.d)<1e-9?'Las restricciones son iguales. Existe <b>una sola sección global</b>.':s.w[1]>.5?'La discrepancia ocupa un tramo breve y alcanza <b>'+fmt(s.d)+'</b>. Las secciones son incompatibles.':'La diferencia es constante e igual a <b>'+fmt(s.d)+'</b>. Las secciones son incompatibles.',
 goal:s=>Math.abs(s.d)<1e-9
});

// Escalera de alturas sobre un triángulo. El suelo está en la altura −2 para que nada quede bajo tierra.
const ground=[[88,244],[214,176],[338,236]],unitH=22,rise=(i,z)=>[ground[i%3][0],ground[i%3][1]-(z+2)*unitH];
const cycle=scene({
 params:[range('n','Último desnivel, de 3 a 1',-3,1,1,natural),range('c','Altura inicial',0,2,1,natural)],
 start:{n:-1,c:0,walk:0,tags:0},free:{walk:3,tags:1},poster:4,
 beats:[
  {ms:1300,to:{tags:1}},
  {ms:1900,to:{walk:1}},
  {ms:1700,to:{walk:2}},
  {ms:1900,to:{walk:3}},
  {ms:3400,to:{n:1,walk:u=>u<.35?3-ease(u/.35):2+ease((u-.35)/.65)},win:{n:[0,.35]}},
  {ms:4600,still:.5,to:{c:u=>2*Math.sin(PI*u)**2}}
 ],
 draw({n,c,walk,tags}){
  const g=[2,-1,n],z=[c,c+2,c+1,c+1+n],gap=1+n,closed=Math.abs(gap)<.02;
  const at=w=>{const i=Math.min(2,Math.floor(w)),t=w-i;return {i,t,z:lerp(z[i],z[i+1],t)}},now=at(walk);
  const wall=i=>{
   const t=clamp(walk-i);if(!t)return '';
   const p=ground[i],q=mid(ground[i],ground[(i+1)%3],t),top=lerp(z[i],z[i+1],t),c2=i===2?(closed?C.goldLine:C.red):C.blue,bg=i===2?(closed?C.y:C.r):C.b;
   return op(.72,chain([p,q,[q[0],q[1]-(top+2)*unitH],[p[0],p[1]-(z[i]+2)*unitH]],'none',0,bg))+line(p[0],p[1]-(z[i]+2)*unitH,q[0],q[1]-(top+2)*unitH,c2,3.4);
  };
  const post=(i,h,color=C.gray)=>line(...ground[i%3],...rise(i,h),color,2);
  let a=chain(ground,C.line,1.4,C.faint);
  a+=tags<.01?'':op(tags,[0,1,2].map(i=>{const p=ground[i],q=ground[(i+1)%3];return arrow(...p,...q,i===2?C.vt:C.gray,1.4,20,8)}).join(''));
  a+=wall(0)+post(1,z[1]*clamp(walk)-2*(1-clamp(walk)))+wall(1)+post(2,lerp(-2,z[2],clamp(walk-1)))+post(0,z[0])+wall(2);
  a+=op(clamp((walk-2.7)/.3)*(closed?0:1),line(...rise(0,z[0]),...rise(0,z[3]),C.red,3,'5 5')+dot(...rise(0,z[3]),6,C.red)+chip(rise(0,(z[0]+z[3])/2)[0]-38,rise(0,(z[0]+z[3])/2)[1],natural(gap),C.red,C.r,16));
  a+=dot(...rise(0,z[0]),6,C.blue)+op(clamp((walk-2.8)/.2)*(closed?1:0),halo(...rise(0,z[0]),15)+ok(rise(0,z[0])[0]-24,rise(0,z[0])[1]));
  a+=ground.map(([x,y],i)=>node(x,y+3,i+1,C.ink,C.paper,13,15)).join('');
  const tag=(i,x,y,color)=>op(tags,chip(x,y,(g[i]>0?'+':'')+natural(Math.round(g[i]*10)/10),color,C.light,16));
  a+=tag(0,140,226,C.blue)+tag(1,292,193,C.blue)+tag(2,214,262,C.vt);
  const base=mid(ground[now.i],ground[(now.i+1)%3],now.t),here=[base[0],base[1]-(now.z+2)*unitH];
  a+=halo(...here,13)+dot(...here,7.5,C.yellow,C.ink,1.8);
  const {x,y,art}=axes({x1:3,y0:-2,y1:4,xt:[0,1,2,3],yt:[-2,-1,0,1,2,3,4],xFmt:i=>'en '+[1,2,3,1][i],margin:[44,48,372,229]});
  let b=art+line(x(0),y(c),x(3),y(c),C.gray,1.3,'5 4');
  b+=[0,1,2].map(i=>{const t=clamp(walk-i);return t?line(x(i),y(z[i]),x(i+t),y(lerp(z[i],z[i+1],t)),i===2?(closed?C.goldLine:C.red):C.blue,3.2):''}).join('');
  b+=list(4,i=>walk>=i-.001?dot(x(i),y(z[i]),5.5,i===3?(closed?C.goldLine:C.red):C.blue):'').join('');
  b+=op(clamp((walk-2.8)/.2)*(closed?0:1),line(x(3)+14,y(c),x(3)+14,y(z[3]),C.red,2)+label(x(3)+22,y((c+z[3])/2)+6,natural(gap),C.red,17,'start'));
  b+=dot(x(walk),y(now.z),7.5,C.yellow,C.ink,1.8);
  return [frame('Un paseo con desniveles',a,'Recorrido 1 → 2 → 3 → 1'),frame('Altura acumulada',b,walk<2.99?'':closed?'Regresas a la altura inicial':'Mismo lugar, otra altura')];
 },
 read:s=>Math.abs(1+s.n)<1e-9?`Al volver a 1 recuperas la altura inicial. Las diferencias son el <b>coborde</b> de (${[0,2,1].map(v=>natural(v+s.c)).join(', ')}).`:`Al volver a 1 el sobrante es <b>${natural(1+s.n)}</b>. Ningún potencial tiene estas diferencias, aunque cambies la altura inicial.`,
 goal:s=>Math.abs(1+s.n)<1e-9
});

// Criba en el retículo de partes de {1, 2, 3}. Cada nodo se codifica con tres bits.
const names=['∅','1','2','12','3','13','23','123'],spot=[[210,250],[88,189],[210,189],[88,125],[332,189],[210,125],[332,125],[210,63]];
const members=v=>[1,2,4].filter(b=>b&v).map(b=>Math.log2(b)+1),size=v=>members(v).length,braces=v=>v?'{'+members(v).join(', ')+'}':'∅';
const flags=(...on)=>list(8,i=>on.includes(i)?1:0);
// La pertenencia baja por el diagrama un nivel a la vez.
const inside=(gen,v)=>Math.max(...gen.map((g,m)=>g&&(v&m)===v?phase(g,(size(m)-size(v))*.24,(size(m)-size(v))*.24+.28):0));
const sieve=scene({
 loose:['gen'],start:{gen:flags(),seen:0,miss:0},free:{seen:1,miss:0},poster:1,
 beats:[
  {ms:1500,to:{seen:1}},
  {ms:2100,to:{gen:flags(3)}},
  {ms:2100,to:{gen:flags(3,6)}},
  {ms:1500,to:{miss:1}},
  {ms:2200,to:{gen:flags(3,6,7),miss:0},win:{miss:[0,.25]}}
 ],
 draw({gen,seen,miss}){
  const f=list(8,v=>inside(gen,v));
  let a='';
  for(let v=0;v<8;v++)for(const b of [1,2,4])if(!(v&b)){
   const w=v|b,t=Math.min(f[v],f[w]);
   a+=op(seen,line(...spot[v],...spot[w],rgb(C.line,C.blue,t),1.5+1.2*t));
  }
  for(let v=0;v<8;v++){
   const g=gen[v],color=rgb(rgb(C.gray,C.blue,f[v]),C.vt,g),bg=rgb(rgb(C.paper,C.b,f[v]),C.v,g);
   a+=op(.35+.65*seen,node(...spot[v],names[v],color,bg,v===7?24:20,16)+(g>.02?`<circle cx="${spot[v][0]}" cy="${spot[v][1]}" r="${(v===7?24:20)+4}" fill="none" stroke="${C.violet}" stroke-width="${rn(2*g)}"/>`:''));
   if(v===5||v===7)a+=op(miss,`<circle cx="${spot[v][0]}" cy="${spot[v][1]}" r="${v===7?30:26}" fill="none" stroke="${C.red}" stroke-width="2.2" stroke-dasharray="5 5"/>`);
  }
  const lit=[1,2,4].map(b=>Math.max(...f.map((x,v)=>v&b?x:0))),all=lit.every(x=>x>.98);
  let r=label(210,58,'Unión de los elegidos',C.muted,16);
  r+=lit.map((x,i)=>{const X=95+115*i;return halo(X,122,44*x,C.yellow,.3*x)+dot(X,122,33,rgb(C.paper,C.b,x),rgb(C.gray,C.blue,x),2)+txt(X,130,i+1,rgb(C.gray,C.blue,x),24)}).join('');
  const on=gen.map((g,v)=>[g,v]).filter(([g])=>g>.3).map(([,v])=>v);
  r+=on.length?txt(210,198,'Generadores',C.muted,15)+label(210,224,on.map(braces).join('   '),C.vt,on.length>4?13:17):txt(210,212,'Todavía no eliges ninguno',C.muted,16);
  const count=f.filter(x=>x>.5).length;
  return [frame('Flechas hacia {1, 2, 3}',a,`${count} de 8 pertenecen a la criba`),frame('¿Cubre el conjunto?',r,all?'Los tres elementos quedan cubiertos':`${lit.filter(x=>x>.5).length} de 3 elementos cubiertos`)];
 },
 read({gen}){
  const f=list(8,v=>inside(gen,v)>.5),n=f.filter(Boolean).length,miss=[1,2,4].filter(b=>!f.some((x,v)=>x&&v&b)).map(b=>Math.log2(b)+1);
  if(!n)return 'La criba vacía no contiene flechas. Pulsa un subconjunto para usarlo como generador.';
  return `La criba tiene <b>${n} ${n===1?'flecha':'flechas'}</b> hacia {1, 2, 3}. ${miss.length?'Falta cubrir '+(miss.length>1?'los elementos ':'el elemento ')+miss.join(' y ')+'.':'Cubre el conjunto para la topología de uniones.'}`;
 },
 spots:s=>list(8,v=>({panel:0,x:spot[v][0],y:spot[v][1],r:v===7?26:23,on:s.gen[v]>.5,label:(s.gen[v]>.5?'Quitar ':'Añadir ')+braces(v)+' como generador',patch:{gen:s.gen.map((g,i)=>i===v?(g>.5?0:1):Math.round(g))}})),
 goal({gen}){const f=list(8,v=>inside(gen,v)>.5);return f[1]&&f[2]&&f[4]&&f.filter(Boolean).length===4}
});

const wave=x=>1.95+.72*Math.sin(1.55*x-.7)+.1*x;
const basis=scene({
 params:[range('b','Extremo derecho de B',1.9,3.4,.1,v=>fmt(v,1)),range('jump','Desplazar el trozo C',0,1,.1,v=>fmt(v,1))],
 start:{b:3.1,jump:0,cur:0,parts:0,sep:0,ov:0},free:{cur:1,parts:1,sep:0,ov:1},poster:2,
 beats:[
  {ms:2000,to:{cur:1}},
  {ms:2400,to:{parts:1,sep:1},win:{parts:[0,.5],sep:[.3,1]}},
  {ms:1700,to:{ov:1}},
  {ms:2300,to:{sep:0}},
  {ms:2200,to:{b:2.5}},
  {ms:2600,to:{jump:.8}}
 ],
 draw({b,jump,cur,parts,sep,ov}){
  const seg=[[0,1.8],[1.15,b],[2.5,4]],cs=[C.blue,C.violet,C.goldLine],ts=[C.blue,C.vt,C.gold],over=[[1.15,1.8],[2.5,b]];
  const base=axes({x1:4,xt:[0,1,2,3,4],yt:[],margin:[46,232,384,232],grid:false}),X=base.x;
  const bar=(p,q,y,c,w=4)=>line(X(p),y,X(q),y,c,w)+dot(X(p),y,5,C.paper,c,2)+dot(X(q),y,5,C.paper,c,2);
  let a=base.art;
  a+=op(ov,over.map(([p,q],i)=>q>p?rect(X(p),104+44*i,X(q)-X(p),62,C.y,'none',0,5):'').join(''));
  a+=bar(0,4,66,C.ink)+label(27,72,'U',C.ink,17);
  a+=seg.map(([p,q],i)=>op(phase(parts,i*.2,.6+i*.2),bar(p,q,112+44*i,cs[i])+label(27,118+44*i,'ABC'[i],ts[i],17))).join('');
  const hole=b<2.5+1e-9;
  a+=op(parts*(hole?1:0),line(X(2.5),54,X(2.5),232,C.red,1.6,'4 4')+(b>2.45?dot(X(2.5),66,5.5,C.red):line(X(b),66,X(2.5),66,C.red,5)));
  const {x,y,art,u,b:bottom}=axes({x1:4,y1:4,xt:[0,1,2,3,4],yt:[0,1,2,3,4],margin:[40,48,390,229]});
  const lift=[.85*sep,0,-.85*sep+jump],piece=i=>t=>[x(t),y(wave(t)+lift[i])];
  let r=op(ov,over.map(([p,q])=>q>p?rect(x(p),u,x(q)-x(p),bottom-u,C.y):'').join(''))+art;
  r+=op(1-parts,curve(t=>[x(t),y(wave(t))],0,4*cur,C.ink,3.4));
  r+=op(ov*sep,over.map(([p,q],i)=>q>p?[p+.08,(p+q)/2,q-.08].map(t=>line(...piece(i)(t),...piece(i+1)(t),C.ink,1.2,'3 4')).join(''):'').join(''));
  r+=op(parts,seg.map(([p,q],i)=>curve(piece(i),p,q,cs[i],i===1?4.6:3.4)+[p,q].filter(t=>t>0&&t<4).map(t=>dot(...piece(i)(t),3.8,C.paper,cs[i],1.8)).join('')).join(''));
  r+=op(parts,label(...((p)=>[p[0]-4,p[1]-16])(piece(0)(.62)),'A',ts[0],17)+label(...((p)=>[p[0]+16,p[1]-17])(piece(1)(1.98)),'B',ts[1],17)+label(...((p)=>[p[0],p[1]-14])(piece(2)(3.6)),'C',ts[2],17));
  const clash=!hole&&jump>.02;
  r+=op(parts*(clash?1:0),line(...piece(1)((2.5+b)/2),...piece(2)((2.5+b)/2),C.red,3)+no(piece(2)((2.5+b)/2)[0],piece(2)((2.5+b)/2)[1]-18));
  const foot=parts<.5?'Una función continua en U':sep>.5?'Tres trozos por separado':clash?'B y C se contradicen en la franja':hole?(jump>.02?'Trozos compatibles sin función continua':'Los intervalos ya no cubren U'):'Un único pegado';
  return [frame('Intervalos abiertos',a,'U = (0, 4)'),frame('Una sección por intervalo',r,foot)];
 },
 read({b,jump}){
  const hole=b<2.5+1e-9,point=Math.abs(b-2.5)<1e-9,m=jump>1e-9;
  if(!hole)return m?'El desplazamiento se detecta en <b>B ∩ C</b>. La familia no es compatible.':'La familia es compatible y cubre U. Existe <b>un solo pegado</b>.';
  return (point?'Falta <b>exactamente el punto 2,5</b>. ':`Falta el tramo de ${fmt(b,1)} a 2,5. `)+(m?'Nadie compara B con C y el salto pasa inadvertido.':'Mueve el trozo C y observa que ninguna franja lo impide.');
 },
 goal:s=>Math.abs(s.b-2.5)<1e-9&&s.jump>.05
});
const topos={kernel,glue,cycle,sieve,basis};

// Grafo dirigido como dos funciones. Los extremos son pesos y por eso las flechas se reconectan sin saltos.
const place=[[88,106],[332,106],[210,198]],outward=[[-.8,-.6],[.8,-.6],[0,1]],bend=[36,30,30,12],letters='abcd',vertex='uvw';
const wires=(...k)=>k.flatMap(i=>hot(i,3));
function wire(i,src,dst){
 const p=[blend(src,j=>place[j][0]),blend(src,j=>place[j][1])],q=[blend(dst,j=>place[j][0]),blend(dst,j=>place[j][1])];
 const loop=sum(src.map((x,j)=>x*dst[j])),d=[blend(dst,j=>outward[j][0]),blend(dst,j=>outward[j][1])],len=Math.hypot(q[0]-p[0],q[1]-p[1]);
 const n=len>1?[(q[1]-p[1])/len,-(q[0]-p[0])/len]:[0,0],k=bend[i]*1.33*(1-loop),R=98*loop;
 const c1=[lerp(p[0],q[0],1/3)+n[0]*k+R*(d[0]*.8-d[1]*.75),lerp(p[1],q[1],1/3)+n[1]*k+R*(d[1]*.8+d[0]*.75)];
 const c2=[lerp(p[0],q[0],2/3)+n[0]*k+R*(d[0]*.8+d[1]*.75),lerp(p[1],q[1],2/3)+n[1]*k+R*(d[1]*.8-d[0]*.75)];
 const all=sample(t=>{const v=1-t;return [0,1].map(j=>v*v*v*p[j]+3*v*v*t*c1[j]+3*v*t*t*c2[j]+t*t*t*q[j])},0,1,44);
 let a=0,z=all.length-1;
 while(a<z-2&&Math.hypot(all[a][0]-p[0],all[a][1]-p[1])<24)a++;
 while(z>a+2&&Math.hypot(all[z][0]-q[0],all[z][1]-q[1])<26)z--;
 return all.slice(a,z+1);
}
const graph=scene({
 params:[pick('sel','Flecha',['a','b','c','d'])],loose:['src','dst'],
 start:{sel:[1,0,0,0],src:wires(0,1,2,0),dst:wires(1,2,0,2),draw:0,ps:0,pt:0,fly:0,hue:0},
 free:{draw:1,ps:1,pt:1,fly:0,hue:1},poster:2,
 beats:[
  {ms:2200,to:{draw:1}},
  {ms:2600,to:{ps:1,fly:-1}},
  {ms:3000,to:{pt:1,fly:1}},
  {ms:4200,to:{fly:0,draw:u=>u<.25?1-ease(u/.25):(u-.25)/.75},win:{fly:[0,.1]}},
  {ms:2600,to:{sel:hot(3,4),hue:1,src:wires(0,1,2,2),dst:wires(1,2,0,2)},win:{sel:[0,.2],hue:[0,.2],src:[.2,1]}}
 ],
 draw(s){
  const of=(v,i)=>v.slice(3*i,3*i+3),k=which(s.sel);
  let a='';
  for(let i=0;i<4;i++){
   const ps=wire(i,of(s.src,i),of(s.dst,i)),grow=phase(s.draw,i*.22,i*.22+.34),on=s.hue*s.sel[i],color=rgb(rgb(C.gray,C.ink,.25),C.violet,on);
   if(grow<=0)continue;
   const cut=partial(ps,grow),e=cut.at(-1),f=cut[Math.max(0,cut.length-4)],m=along(ps,.5),n0=along(ps,.44),n1=along(ps,.56),l=Math.hypot(n1[0]-n0[0],n1[1]-n0[1])||1;
   a+=chain(cut,color,2+1.8*on)+op(grow>.9?1:0,tip(e[0],e[1],Math.atan2(e[1]-f[1],e[0]-f[0]),color,11));
   a+=op(phase(grow,.5,1),dot(m[0]+(n1[1]-n0[1])/l*15,m[1]-(n1[0]-n0[0])/l*15,11,C.paper,'none',0)+mathText(m[0]+(n1[1]-n0[1])/l*15,m[1]-(n1[0]-n0[0])/l*15+6,letters[i],on>.5?C.vt:C.ink,21));
   if(s.fly){const q=along(ps,.5+s.fly*.5);a+=dot(...q,6.5,s.fly<0?C.blue:C.violet,C.paper,1.6)}
  }
  a+=place.map(([x,y],i)=>node(x,y,vertex[i],C.ink,C.y,21,21)).join('');
  let r=label(60,52,'Origen s',C.blue,16)+label(362,52,'Destino t',C.vt,16)+label(210,52,'Flecha',C.ink,16);
  const row=i=>88+48*i,col=w=>98+64*w;
  for(let i=0;i<4;i++){
   const on=s.hue*s.sel[i],soft=.28+.72*(s.hue?on:1),ys=blend(of(s.src,i),col),yt=blend(of(s.dst,i),col),gs=phase(s.ps,i*.16,i*.16+.5),gt=phase(s.pt,i*.16,i*.16+.5);
   const S=mid([190,row(i)],[82,ys],gs),T=mid([230,row(i)],[340,yt],gt);
   r+=op(soft,(gs>.05?arrow(190,row(i),...S,C.blue,1.6+1.6*on,0,8):'')+(gt>.05?arrow(230,row(i),...T,C.violet,1.6+1.6*on,0,8):''));
  }
  r+=seq(4,i=>node(210,row(i),letters[i],s.hue*s.sel[i]>.5?C.vt:C.ink,s.hue*s.sel[i]>.5?C.v:C.light,17));
  r+=seq(3,i=>node(60,col(i),vertex[i],C.ink,C.y,18)+node(362,col(i),vertex[i],C.ink,C.y,18));
  const o=which(of(s.src,k)),d=which(of(s.dst,k));
  return [frame('El grafo',a,'Vértices u, v, w'),frame('Las dos funciones',r,s.hue>.5?`s(${letters[k]}) = ${vertex[o]}   y   t(${letters[k]}) = ${vertex[d]}`:'Ambas salen del conjunto de flechas')];
 },
 read(s){const k=which(s.sel),o=which(s.src.slice(3*k,3*k+3)),d=which(s.dst.slice(3*k,3*k+3));return `La flecha <b>${letters[k]}</b> sale de <b>${vertex[o]}</b> y llega a <b>${vertex[d]}</b>.${o===d?' Es un lazo.':''} Pulsa un vértice de la derecha para cambiar su origen o su destino.`},
 spots(s){
  const k=which(s.sel),set=(v,j)=>v.map((x,i)=>i>=3*k&&i<3*k+3?(i-3*k===j?1:0):Math.round(x));
  return [0,1].flatMap(side=>list(3,j=>({panel:1,x:side?362:60,y:98+64*j,r:21,on:(side?s.dst:s.src)[3*k+j]>.5,label:`${side?'Destino':'Origen'} de ${letters[k]} en ${vertex[j]}`,patch:side?{dst:set(s.dst,j)}:{src:set(s.src,j)}})));
 },
 goal:s=>which(s.src.slice(0,3))===which(s.dst.slice(0,3))
});

// Abiertos del espacio de Sierpiński y un intervalo perforado que muestra el mismo efecto en la recta.
const heyting=scene({
 params:[pick('ex','Espacio',['Dos puntos','La recta']),pick('U','Abierto U',['Vacío','Intermedio','Todo'])],
 start:{ex:[1,0],U:[0,1,0],opens:0,comp:0,neg:0,twice:0,third:0},free:{opens:1,comp:0,neg:1,twice:1,third:1},poster:3,
 beats:[
  {ms:1700,to:{opens:1}},
  {ms:1500,to:{comp:1}},
  {ms:2000,to:{comp:0,neg:1}},
  {ms:2000,to:{twice:1}},
  {ms:1500,to:{third:1}},
  {ms:2200,to:{ex:[0,1]}}
 ],
 draw({ex,U,opens,comp,neg,twice,third}){
  const m=[U[1]+U[2],0,U[0]],r=[U[0],0,U[1]+U[2]],k=which(U),line2=ex[1];
  // Dos puntos: s es abierto por sí solo, t arrastra siempre a s.
  const blob=(x,w,color,bg)=>op(w[1],dot(x,122,25,bg,color,2.2))+op(w[2],rect(x-31,91,62,122,bg,color,2.2,31));
  const pts=x=>dot(x-5,122,5,C.ink)+txt(x+5,127,'s',C.ink,17,'start')+dot(x-5,182,5,C.ink)+txt(x+5,187,'t',C.ink,17,'start');
  let a=op(1-line2,label(210,58,'Los abiertos forman una cadena',C.muted,15)+[0,1,2].map(i=>{
   const x=80+130*i,w=hot(i,3),g=phase(opens,i*.25,i*.25+.5),on=k===i&&opens>.5;
   return op(g,(on?rect(x-52,76,104,176,C.faint,C.blue,1.6,14):'')+blob(x,w,C.blue,C.b)+pts(x)+mathText(x,240,['0 = ∅','a = {s}','1 = {s, t}'][i],on?C.blue:C.muted,17))+(i<2?op(g,mathText(x+65,158,'<',C.gray,24)):'');
  }).join(''));
  let b=op(1-line2,[[U,'U',1,C.blue,C.b],[m,'¬U',neg,C.violet,C.v],[r,'¬¬U',twice,C.goldLine,C.y]].map(([w,name,o,color,bg],i)=>{
   const x=78+132*i;
   return op(i&&!o&&!(i===1&&comp)?.25:1,label(x,62,name,C.ink,19)+rect(x-46,82,92,140,C.paper,C.line,1.4,18))+op(o,blob(x,w,color,bg))+(i===1?op(comp*U[1],`<circle cx="${x}" cy="182" r="25" fill="none" stroke="${C.red}" stroke-width="2" stroke-dasharray="5 5"/>`+label(x,242,'{t} no es abierto',C.red,14)):'')+op(i&&!o&&!(i===1&&comp)?.25:1,pts(x))+op(i===1?neg:o,op(1-comp*(i===1),mathText(x,244,['0','a','1'][which(w)],i===2?C.gold:i?C.vt:C.blue,20)));
  }).join(''));
  // La recta: U = (0,1) ∪ (1,2) deja fuera un solo punto que la doble negación recupera.
  const X=v=>lerp(74,394,(v+1)/4),row=(y,name,w,color,o)=>{
   const seg=(p,q)=>line(X(p),y,X(q),y,color,7),end=(v,full)=>dot(X(v),y,5.5,full?color:C.paper,color,2.2);
   const parts=[[],name==='U'?[[0,1],[1,2]]:[[0,2]],[[-1,3]]],out=[[-1,0],[2,3]];
   const body=name==='¬U'?op(U[0],seg(-1,3))+op(U[1],out.map(q=>seg(...q)).join('')+end(0)+end(2)):op(U[1],parts[1].map(q=>seg(...q)).join('')+end(0)+end(2)+(name==='U'?end(1):''))+op(U[2],seg(-1,3));
   return line(X(-1),y,X(3),y,C.line,1.5)+op(o,body);
  };
  if(line2){
   const ticks=y=>[0,1,2].map(v=>line(X(v),y+9,X(v),y+15,C.muted,1.1)+txt(X(v),y+32,v,C.muted,14)).join('');
   a+=op(line2,label(36,120,'U',C.blue,20)+row(114,'U',U,C.blue,1)+ticks(114)+op(U[1],txt(210,196,'El 1 no pertenece a U,',C.muted,16)+txt(210,218,'pero U llega tan cerca como quieras.',C.muted,16)));
   b+=op(line2,[['U',C.blue,C.blue],['¬U',C.violet,C.vt],['¬¬U',C.goldLine,C.gold]].map(([name,color,ink],i)=>{const y=84+62*i;return label(36,y+6,name,ink,19)+row(y,name,U,color,1)+(i===2?op(U[1],halo(X(1),y,15)+dot(X(1),y,5.5,C.yellow,C.ink,1.6)):'')}).join('')+[0,1,2].map(v=>txt(X(v),244,v,C.muted,14)).join(''));
  }
  const names2=['0','a','1'],same2=k!==1;
  const foot=third>.5?(line2>.5?(same2?'¬¬U = U':'¬¬U contiene además el punto 1'):`U ∨ ¬U = ${k===1?'a, no 1':'1'}`):twice>.5?`¬¬${names2[k]} = ${names2[which(r)]}`:neg>.5?`¬${names2[k]} = ${names2[which(m)]}`:'El mayor abierto que no toca a U';
  return [frame(line2>.5?'Un intervalo con un hueco':'El espacio de Sierpiński',a,line2>.5?'U abierto de la recta':'Dos puntos y tres abiertos'),frame('Negar y volver a negar',b,foot)];
 },
 read({ex,U}){
  const k=which(U),n=['0','a','1'][k];
  if(ex[1]>.5)return k===1?'U es (0, 1) ∪ (1, 2). La doble negación rellena el hueco y da <b>(0, 2)</b>.':'Este abierto coincide con su doble negación. <b>¬¬U = U</b>.';
  return k===1?'El mayor abierto disjunto de a es 0. Por eso <b>¬¬a = 1 ≠ a</b> y también a ∨ ¬a = a.':`La doble negación conserva este abierto. <b>¬¬${n} = ${n}</b> y además ${n} ∨ ¬${n} = 1.`;
 },
 goal:s=>s.ex[0]>.5&&s.U[1]<.5
});

const corners=[[66,222],[210,66],[354,222]],pairs=[[1,2],[0,2],[0,1]],arrowName=['g','g ∘ f','f'];
const nerve=scene({
 params:[pick('om','Vértice que se omite',['Ninguno','A','B','C'])],
 start:{om:[1,0,0,0],f:0,g:0,gf:0,sl:[0,0,0],tk:0,can:0},free:{f:1,g:1,gf:1,sl:[1,1,1],tk:1,can:0},poster:4,
 beats:[
  {ms:2600,to:{f:1,g:1,gf:1},win:{f:[0,.35],g:[.3,.65],gf:[.65,1]}},
  {ms:1900,to:{om:hot(1,4),sl:[1,0,0]},win:{om:[0,.5],sl:[.4,1]}},
  {ms:2300,to:{om:hot(2,4),sl:[1,1,0]},win:{om:[0,.6],sl:[.5,1]}},
  {ms:1900,to:{om:hot(3,4),sl:[1,1,1]},win:{om:[0,.5],sl:[.4,1]}},
  {ms:1700,to:{om:hot(0,4),tk:1},win:{om:[0,.4],tk:[.3,1]}},
  {ms:3000,to:{can:1}}
 ],
 draw({om,f,g,gf,sl,tk,can}){
  const drop=om.slice(1),B=mid(corners[1],[210,222],drop[1]*.94),P=[corners[0],B,corners[2]],grown=[g,gf,f];
  let a=op(Math.min(f,g,gf)*(1-Math.max(...drop)*.4),chain([...P,P[0]],'none',0,C.b));
  const tagAt=[[(P[1][0]+P[2][0])/2+20,(P[1][1]+P[2][1])/2-10],[210,252],[(P[0][0]+P[1][0])/2-20,(P[0][1]+P[1][1])/2-10]];
  for(const i of [1,0,2]){
   const [p,q]=pairs[i].map(j=>P[j]),on=drop[i],off=Math.max(...drop)-on,color=rgb(C.gray,C.blue,Math.max(on,om[0]));
   const end=mid(p,q,grown[i]);
   if(grown[i]<=.02)continue;
   a+=op(1-.72*off*(i===1||drop[1]<.5?1:.6),arrow(...p,...end,color,2+1.9*on,grown[i]>.95?24:8,11)+op(phase(grown[i],.5,1),mathText(...tagAt[i],arrowName[i],on>.5||om[0]>.5?C.blue:C.muted,22)));
  }
  a+=P.map(([x,y],i)=>op(1-.75*drop[i],node(x,y,'ABC'[i],drop[i]>.5?C.muted:C.ink,drop[i]>.5?C.paper:C.y,21,20))).join('');
  const slot=[76,210,344],sign=['+','−','+'],finish=[['C','B'],['C','A'],['B','A']];
  let r='';
  for(let i=0;i<3;i++){
   const x=slot[i],o=sl[i],[to,from]=finish[i],first=i===1;
   r+=op(o*(1-can*.55),label(x-54,103,sign[i],i===1?C.red:C.green,26)+arrow(x-33,95,x+45,95,C.blue,2.4,15,9)+node(x-33,95,from,C.ink,C.y,13,14)+node(x+45,95,to,C.ink,C.y,13,14)+mathText(x+6,76,arrowName[i],C.blue,19));
  }
  // Destino menos origen. Cada letra aparece dos veces con signos contrarios.
  const tokens=[[0,'C',1],[0,'B',-1],[1,'C',-1],[1,'A',1],[2,'B',1],[2,'A',-1]],lane={A:92,B:210,C:328};
  r+=op(tk,tokens.map(([i,v,s],j)=>{
   const from=[slot[i]+(j%2?30:-26),158],to=[lane[v]+(s>0?-15:15)*(1-phase(can,.55,.9)),218],q=mid(from,to,phase(can,0,.5)),gone=phase(can,.7,.95);
   return op(1-gone,chip(q[0],q[1],(s>0?'+':'−')+v,s>0?C.green:C.red,s>0?C.g:C.r,17));
  }).join(''));
  r+=op(phase(can,.8,1),mathText(210,226,'0',C.ink,34))+op(tk*(1-can),txt(210,206,'destino menos origen',C.muted,15));
  const k=which(om);
  return [frame('Dos flechas consecutivas',a,k?`Sin ${'ABC'[k-1]} queda ${arrowName[k-1]}`:'El triángulo se lee de A a C'),frame('El borde de [f, g]',r,can>.8?'El borde de un borde es cero':'[g] − [g ∘ f] + [f]')];
 },
 read({om}){const k=which(om);return k?`Omitir ${'ABC'[k-1]} da la cara <b>${['d₀','d₁','d₂'][k-1]}</b>. Aporta el término ${k===2?'<b>negativo</b> de la composición':'positivo de la flecha restante'}.`:'Elige un vértice para omitirlo y lee qué término aporta su cara en ∂[f, g].'},
 goal:s=>s.om[2]>.5
});
Object.assign(topos,{graph,heyting,nerve});

return {topos};
})();
mod.entropia=(()=>{
// Capítulo 2. Entropía clásica y cuántica.
const {C,PI,rn,clamp,lerp,ease,phase,h2,fmt,bits,unit,seq,list,sum,hot,which,blend,txt,label,tag,mathText,rect,dot,path,chain,line,curve,op,move,halo,arrow,mid,node,chip,brace,rgb,heat,onHeat,frame,axes,bars,range,pick}=mod.dibujo;
const {scene}=mod.guion;

const dec=v=>String(Math.round(v*1000)/1000).replace('.',',').replace('-','−');
const surprise=x=>x<=0?0:-x*Math.log2(x),near=(x,y,e=.006)=>Math.abs(x-y)<e;

// Cada resultado es una columna. El ancho es su probabilidad y la altura es su sorpresa. El área es su aporte.
const top=4.2,U=46,base=236,X0=56,WID=332;
const binary=scene({
 params:[range('p','Probabilidad p',0,1,.005,dec),pick('lv','Columnas',['Sorpresas','Niveladas'])],
 start:{p:.125,lv:[1,0],up:0,wide:0},free:{up:1,wide:1},poster:1,
 beats:[
  {ms:2000,to:{up:1}},
  {ms:1500,to:{wide:1}},
  {ms:2600,to:{lv:[0,1]}},
  {ms:3200,to:{p:.5}},
  {ms:3200,to:{p:.875}},
  {ms:2400,to:{p:1}}
 ],
 draw({p,lv,up,wide}){
  const g=axes({xLabel:'p'}),{x,y}=g,fs=[surprise,t=>surprise(1-t),h2],cs=[C.blue,C.violet,C.ink],H=h2(p),lev=lv[1];
  let a=g.art+line(x(p),y(0),x(p),y(1),C.gray,1.2,'5 5');
  a+=fs.map((f,i)=>curve(t=>[x(t),y(f(t))],0,1,cs[i],i===2?3.4:2.2,140)).join('');
  a+=fs.map((f,i)=>dot(x(p),y(f(p)),i===2?8:5.4,i===2?C.yellow:cs[i],i===2?C.ink:C.paper,1.7)).join('');
  a+=label(x(.86),y(.79),'h₂(p)',C.ink,16,'start');
  const w=[WID*p,WID*(1-p)],s=[p,1-p].map(q=>q>0?-Math.log2(q):99),left=[X0,X0+w[0]],tones=[[C.b,C.blue,C.blue],[C.v,C.violet,C.vt]];
  let r=[0,1,2,3,4].map(v=>line(X0,base-v*U,X0+WID,base-v*U,C.line,1)+txt(X0-9,base-v*U+5,v,C.muted,14,'end')).join('');
  [0,1].forEach(i=>{
   if(w[i]<.4)return;
   const h=lerp(Math.min(s[i],top),H,lev)*up,[bg,edge,ink]=tones[i],cx=left[i]+w[i]/2;
   r+=rect(left[i],base-h*U,w[i],h*U,bg,edge,1.6);
   if(s[i]>top&&lev<.5)r+=path(`M${rn(left[i]-4)} ${rn(base-h*U+9)}l${rn((w[i]+8)/2)} -6 ${rn((w[i]+8)/2)} 6`,C.paper,4);
   r+=op((1-lev)*up*(w[i]>16?1:0),chip(clamp(cx,X0+38,X0+WID-38),base-h*U-15,fmt(s[i],2)+' '+unit(s[i]),ink,C.paper,15));
   r+=op(wide*(w[i]>26?1:0),brace(left[i]+2,left[i]+w[i]-2,base+5,ink)+label(cx,base+29,fmt([p,1-p][i],3),ink,15));
  });
  r+=line(X0,base,X0+WID,base,C.muted,1.2);
  r+=op(lev,line(X0-4,base-H*U,X0+WID+4,base-H*U,C.ink,3)+chip(X0+WID/2,base-H*U-17,'promedio '+bits(H),C.ink,C.y,16));
  return [frame('Incertidumbre según el sesgo',a,`La curva ${C.negra} suma las otras dos`),frame(lev>.5?'La misma área, nivelada':'Sorpresa de cada cara, en bits',r,'')];
 },
 read({p}){const H=h2(p);return near(p,.5,1e-9)?'La incertidumbre es <b>máxima</b>. Ambas caras son equiprobables y la entropía vale 1,000 bit.':p<=0||p>=1?'La ley está concentrada en un punto. Su entropía es <b>cero</b>, 0,000 bits.':`Antes de ver la moneda, la incertidumbre es <b>${bits(H)}</b>. Aportan ${fmt(surprise(p),3)} y ${fmt(surprise(1-p),3)}.`},
 handles:[{panel:0,name:'Sesgo de la moneda',at:({p})=>[51+335*p,229-184*h2(p)],set:(s,x)=>({p:clamp((x-51)/335)}),key:(s,dx,dy)=>({p:clamp(s.p+(dx+dy)*.005)})}],
 goal:({p})=>near(h2(p),.5,.009)
});

// 48 bits atraviesan el canal. Una sucesión de baja discrepancia decide cuáles se invierten.
const M=48,flip=list(M,i=>((Math.floor(i/2)+.5)*.6180339887+(i%2)*.31)%1),yIn=[104,206];
const channel=scene({
 params:[range('e','Error ε',0,1,.01)],action:{name:'Enviar 48 bits',key:'sim',ms:5200},
 start:{e:0,sim:0},free:{sim:1},poster:1,
 beats:[
  {ms:4600,to:{sim:u=>u}},
  {ms:4800,to:{e:.18,sim:u=>u},win:{e:[0,.06],sim:[.08,1]}},
  {ms:4800,to:{e:.5,sim:u=>u},win:{e:[0,.06],sim:[.08,1]}},
  {ms:4800,to:{e:1,sim:u=>u},win:{e:[0,.06],sim:[.08,1]}},
  {ms:7000,to:{e:u=>1-ease(u)*.89}}
 ],
 draw({e,sim}){
  const tone=[C.blue,C.violet],pile=[0,0];
  let a=label(56,60,'Entrada X',C.ink,16)+label(262,60,'Salida Y',C.ink,16);
  for(const i of [0,1])for(const j of [0,1]){const w=i===j?1-e:e;a+=op(w>.004?1:.35,arrow(56,yIn[i],262,yIn[j],w>.004?C.gray:C.line,1.2+4.4*w,25,9,w>.004?'':'4 5'))}
  a+=chip(159,yIn[0]-15,fmt(1-e),C.ink,C.paper,14)+chip(159,yIn[1]+17,fmt(1-e),C.ink,C.paper,14)+chip(116,146,fmt(e),C.red,C.paper,14)+chip(116,178,fmt(e),C.red,C.paper,14);
  a+=[0,1].map(i=>node(56,yIn[i],i,tone[i],i?C.v:C.b,22,20)+node(262,yIn[i],i,C.ink,C.light,22,20)).join('');
  for(let i=0;i<M;i++){
   const x=i%2,y=flip[i]<e?1-x:x,k=pile[y]++,u=clamp((sim-i/M*.8)/.2);
   if(u<=0)continue;
   const slot=[302+(k%6)*18,yIn[y]-27+Math.floor(k/6)*18],q=u<.72?mid([56,yIn[x]],[262,yIn[y]],ease(u/.72)):mid([262,yIn[y]],slot,ease((u-.72)/.28));
   a+=dot(...q,6.6,tone[x],C.paper,1.3);
  }
  let r='';
  for(const y of [0,1]){
   const X=60+154*y,first=(y?e:1-e),H1=132*first;
   r+=label(X+73,50,'Y = '+y,C.ink,16);
   r+=rect(X,60,146,H1,C.b,C.blue,1.3)+rect(X,60+H1,146,132-H1,C.v,C.violet,1.3);
   const cell=(Y,name,v,ink)=>txt(X+12,Y+6,name,ink,15,'start')+label(X+134,Y+6,fmt(v,3),ink,15,'end');
   if(H1>19)r+=cell(60+H1/2,'X = 0',first/2,C.blue);
   if(132-H1>19)r+=cell(60+H1+(132-H1)/2,'X = 1',(1-first)/2,C.vt);
  }
  const I=1-h2(e);
  r+=rect(60,208,300,20,C.light,'none',0,4)+rect(60,208,300*I,20,C.yellow,C.goldLine,1,4);
  r+=label(60,250,'Y revela '+bits(I),C.gold,16,'start')+txt(360,250,'se pierden '+fmt(1-I,3),C.muted,16,'end');
  return [frame('Bits que cruzan el canal',a,'El color recuerda la entrada'),frame('Qué entrada hay detrás de cada salida',r,'Las cuatro áreas suman 1')];
 },
 read:({e})=>`H(Y | X) = ${bits(h2(e))}. Información mutua <b>I(X ; Y) = ${bits(1-h2(e))}</b>.${e>=1?' Basta invertir la salida.':near(e,.5,1e-9)?' La salida no dice nada de la entrada.':''}`,
 goal:({e})=>near(h2(e),.5,.009)
});

// Una población de 40 fichas representa la ley. Las llegadas ocupan los huecos para que se mueva lo menos posible.
const B=.25,N=40,T=16,spiral=list(N,k=>{const r=8.7*Math.sqrt(k+.6),t=k*2.39996;return [r*Math.cos(t),r*Math.sin(t)]}),home=[104,316],memo=new Map();
const law=(a,st)=>{const v=[st];for(let t=0;t<T;t++)v.push(v[t]*(1-B)+(1-v[t])*a);return v};
function crowd(a,st){
 const key=Math.round(a*1000)+'/'+st;
 if(memo.has(key))return memo.get(key);
 let lists=[[],[]];for(let i=0;i<N;i++)lists[st].push(i);
 const p=law(a,st),steps=[];
 const save=()=>{const at=[];lists.forEach((l,s)=>l.forEach((i,k)=>{at[i]=[s,k]}));steps.push(at)};
 save();
 for(let t=0;t<T;t++){
  const goal=Math.round(N*p[t+1]),n1=lists[1].length;
  let down=Math.round(n1*B),up=clamp(goal-n1+down,0,N-n1);down=clamp(n1+up-goal,0,n1);
  const choose=(l,n,s)=>[...l].sort((i,j)=>((i*37+t*53+s*11)%101)-((j*37+t*53+s*11)%101)).slice(0,n);
  const out=[choose(lists[0],up,0),choose(lists[1],down,1)];
  lists=lists.map((l,s)=>{
   const come=[...out[1-s]],next=l.map(i=>out[s].includes(i)?null:i);
   for(let k=0;k<next.length;k++)if(next[k]===null&&come.length)next[k]=come.shift();
   next.push(...come);
   for(let k=0;k<next.length;k++)while(k<next.length&&next[k]===null){const z=next.pop();if(k<next.length)next[k]=z}
   return next.filter(i=>i!==null&&i!==undefined);
  });
  save();
 }
 if(memo.size>400)memo.clear();
 memo.set(key,steps);return steps;
}
const markov=scene({
 params:[range('a','Salto de 0 a 1',0,1,.01)],action:{name:'Ver 16 pasos',key:'t',ms:7000,span:[0,T]},
 start:{a:.16,t:0,st:0,two:0,rate:0,born:0},free:{t:T,two:1,rate:0,born:1},poster:2,
 beats:[
  {ms:1800,to:{born:1}},
  {ms:4200,to:{t:u=>4*u}},
  {ms:6000,to:{t:u=>4+12*u}},
  {ms:6200,to:{st:1,two:1,t:u=>T*u},win:{st:[0,.01],two:[0,.05]}},
  {ms:1800,to:{rate:1}},
  {ms:4600,to:{a:.75,rate:0,st:0,t:u=>T*u},win:{a:[0,.05],rate:[0,.05],st:[0,.01]}}
 ],
 draw({a,t,st,two,rate,born}){
  const s=st>.5?1:0,pi=a/(a+B),k=Math.min(T-1,Math.floor(t)),f=ease(clamp((t-k-.12)/.76)),now=crowd(a,s),p=law(a,s),q=law(a,1-s);
  let d='';
  const arc=(up,w,name,color)=>{const Y=up?64:240,x=up?[142,278]:[278,142],y0=up?96:206;return path(`M${x[0]} ${y0}Q210 ${up?48:254} ${x[1]} ${y0}`,w?color:C.line,1.4+6*w,'none',w?'':'4 5')+move(x[1],y0,path('M-9 -5L0 0L-9 5Z',w?color:C.line,1,w?color:C.line),1.15,up?31:211)+chip(210,Y+(up?-2:2),name,color,C.paper,15)};
  d+=arc(true,a,fmt(a),C.blue)+arc(false,B,fmt(B),C.vt);
  d+=[0,1].map(i=>dot(home[i],150,61,i?C.v:C.b,i?C.violet:C.blue,1.8)+label(home[i]+(i?66:-66),96,i,i?C.vt:C.blue,22)).join('');
  const spotAt=([where,slot])=>[home[where]+spiral[slot][0],150+spiral[slot][1]];
  for(let i=0;i<N;i++){
   const u=now[k][i],v=now[k+1][i],[x0,y0]=spotAt(u),[x1,y1]=spotAt(v),jump=u[0]!==v[0];
   d+=dot(lerp(x0,x1,f),lerp(y0,y1,f)+(jump?(u[0]?1:-1)*58*Math.sin(PI*f):0),5*phase(born,i/N*.7,i/N*.7+.3),jump&&f>0&&f<1?C.yellow:C.ink,jump&&f>0&&f<1?C.ink:C.paper,1.2);
  }
  d+=op(rate,[0,1].map(i=>chip(home[i],150,fmt(h2(i?B:a),3)+' bits',i?C.vt:C.blue,C.paper,16)).join(''));
  const {x,y,art}=axes({x1:T,xt:[0,4,8,12,16],xLabel:'t'}),n=t>=T?T:Math.floor(t);
  const run=(v,c,o,end)=>op(o,chain(v.slice(0,Math.floor(end)+1).map((z,i)=>[x(i),y(z)]).concat(end<T?[[x(end),y(lerp(v[Math.floor(end)],v[Math.floor(end)+1],end%1))]]:[]),c,2.4)+v.slice(0,Math.floor(end)+1).map((z,i)=>dot(x(i),y(z),4,c)).join(''));
  let r=art+line(x(0),y(pi),x(T),y(pi),C.goldLine,2.2,'7 5')+tag(x(T)-3,y(pi)+(pi>.12?20:-9),'π₁ = '+fmt(pi,3),C.gold,15,'end');
  r+=run(q,s?C.blue:C.violet,two,T*(s?1:1))+run(p,s?C.violet:C.blue,1,t);
  const rt=(1-pi)*h2(a)+pi*h2(B);
  return [frame('Cuarenta fichas en dos estados',d,rate>.5?`${fmt(1-pi)} · ${fmt(h2(a),3)} + ${fmt(pi)} · ${fmt(h2(B),3)} = ${fmt(rt,3)}`:`${now[f>.5?k+1:k].filter(z=>z[0]===1).length} en el estado 1`),frame('Probabilidad de estar en 1',r,two>.5?'Dos inicios, un mismo límite':'Paso '+n+' de 16')];
 },
 read({a}){const pi=a/(a+B),rate=(1-pi)*h2(a)+pi*h2(B);return `El peso límite del estado 1 es ${fmt(pi,3)}. La tasa estacionaria es <b>${bits(rate)} por transición</b>.${near(a,.75,1e-9)?' Las dos filas coinciden y el equilibrio llega en un paso.':a>.75?' La desviación cambia de signo en cada paso.':a?'':' Sin salto, la trayectoria es constante.'}`},
 goal:({a})=>near(a,.75,1e-9)
});

// Aislar un resultado y preguntar después por los otros dos. Los sumandos cambian y el total no.
const masses=({w,q})=>[w,(1-w)*q,(1-w)*(1-q)];
const split=(m,i)=>{const r=1-m[i],j=[0,1,2].filter(k=>k!==i);return [h2(m[i]),r>1e-12?r*h2(m[j[0]]/r):0]};
const grouping=scene({
 params:[pick('iso','Primero aísla',['el 1','el 2','el 3']),range('w','Peso de 1',0,1,1/60,v=>fmt(v)),range('q','Reparto entre 2 y 3',0,1,1/60,v=>fmt(v))],
 start:{iso:[1,0,0],w:.5,q:2/3,q1:0,q2:0,rows:[0,0,0],all:0},free:{q1:1,q2:1,rows:[1,1,1],all:1},poster:4,
 beats:[
  {ms:900,to:{q1:0}},
  {ms:2200,to:{q1:1,rows:[.5,0,0]}},
  {ms:2200,to:{q2:1,rows:[1,0,0]}},
  {ms:2600,to:{iso:[0,1,0],rows:[1,1,0]}},
  {ms:2600,to:{iso:[0,0,1],rows:[1,1,1]}},
  {ms:6200,to:{all:1,w:u=>.5+.27*Math.sin(2*PI*u),q:u=>2/3-.3*Math.sin(2*PI*u)},win:{all:[0,.1]}}
 ],
 draw(s){
  const m=masses(s),{iso,q1,q2,rows,all}=s,tone=[C.blue,C.violet,C.goldLine],ink=[C.blue,C.vt,C.gold],bg=[C.b,C.v,C.y],span=228,left=96;
  // Cada resultado es una cinta de ancho proporcional a su masa.
  const at=k=>i=>{
   const o=[i,...[0,1,2].filter(z=>z!==i)],r=o.indexOf(k),before=sum(o.slice(0,r).map(z=>m[z]));
   // Las hojas se separan lo que permita el ancho de sus cintas.
   const solo=Math.max(86,6+span*m[i]/2),far=Math.min(248,span*(1-m[i])+63)/2;
   return {root:left+span*(before+m[k]/2),mid:r?300+span*(before-m[i]+m[k]/2-(1-m[i])/2):solo,leaf:r===0?solo:r===1?292-far+span*m[k]/2:Math.min(396,292+far-span*m[k]/2),down:r?1:0};
  };
  let a='';
  const spots=[0,1,2].map(k=>{const f=at(k);return Object.fromEntries(['root','mid','leaf','down'].map(z=>[z,blend(iso,i=>f(i)[z])]))});
  for(const k of [0,1,2]){
   const {root,mid:mm,leaf,down}=spots[k],w=Math.max(m[k]*span,m[k]>0?1.2:0),y1=lerp(74,150,q1),y2=lerp(y1,222,q2*down);
   if(!w)continue;
   const band=(x,y,X,Y)=>{const h=(y+Y)/2,v=w/2;return Y-y<1?'':path(`M${rn(x-v)} ${rn(y)}C${rn(x-v)} ${rn(h)} ${rn(X-v)} ${rn(h)} ${rn(X-v)} ${rn(Y)}H${rn(X+v)}C${rn(X+v)} ${rn(h)} ${rn(x+v)} ${rn(h)} ${rn(x+v)} ${rn(y)}Z`,tone[k],.9,bg[k])};
   a+=band(root,74,lerp(root,mm,q1),y1)+op(down*q1,band(mm,y1,lerp(mm,leaf,q2),y2));
   const end=[lerp(lerp(root,mm,q1),leaf,q2*down),lerp(y1,y2,down)];
   a+=node(end[0],end[1]+16,k+1,ink[k],C.paper,14,16)+label(end[0],end[1]+48,fmt(m[k],3),ink[k],15);
  }
  a+=rect(left,63,span,11,C.ink,'none',0,3);
  a+=op(q1,chip(210,49,`¿Es el ${which(iso)+1}?`,C.ink,C.light,14))+op(q2,chip(300,144,`¿${[0,1,2].filter(z=>z!==which(iso)).map(z=>z+1).join(' o ')}?`,C.ink,C.light,14));
  const H=sum(m.map(surprise)),px=250/Math.log2(3),x0=126;
  let r=op(Math.max(...rows)>.9?1:0,line(x0+H*px,60,x0+H*px,232,C.ink,1.6,'5 5'));
  [0,1,2].forEach(i=>{
   const y=70+58*i,[e,l]=split(m,i),g=clamp(rows[i]*2),v=clamp(rows[i]*2-1),on=iso[i];
   r+=op(.4+.6*Math.max(on,all),label(20,y+23,'Aísla '+(i+1),C.ink,16,'start')+rect(x0,y,252,32,C.light,'none',0,4)+rect(x0,y,e*px*g,32,C.ink,'none',0,4)+rect(x0+e*px+2,y,Math.max(0,l*px*v-2),32,C.violet,'none',0,4));
   r+=op(g*(e*px>44?1:0),label(x0+e*px/2,y+22,fmt(e,3),C.paper,15))+op(v*(l*px>44?1:0),label(x0+e*px+l*px/2,y+22,fmt(l,3),C.paper,15));
  });
  r+=op(clamp(rows[0]*2-1),label(clamp(x0+H*px,150,360),254,'total '+bits(H),C.ink,17));
  return [frame('Dos preguntas sucesivas',a,q2>.5?'El ancho de cada cinta es su probabilidad':'Las tres masas suman 1'),frame('Información de cada árbol',r,C.Negro+', primera pregunta. Morado, segunda ponderada')];
 },
 read(s){const m=masses(s),i=which(s.iso),[e,l]=split(m,i);return `Al aislar el ${i+1}, ${fmt(e,3)} + ${fmt(l,3)} = <b>${bits(e+l)}</b>. Los otros dos órdenes dan el mismo total.`},
 goal:s=>sum(masses(s).map(surprise))>1.5845
});
const entropy={binary,channel,markov,grouping};

// Esfera vista desde un poco arriba. El color de cada dirección es la probabilidad de obtener + al medir ahí.
const EL=.36,CE=Math.cos(EL),SE=Math.sin(EL),RAD=86,CX=200,CY=154;
const shade=t=>t>=0?rgb(C.heat,'#2f63e0',Math.min(1,t*1.02)):rgb(C.heat,'#eab000',Math.min(1,-t*1.02));
const eye=(x,y,z)=>[CX+RAD*x,CY-RAD*(y*SE+z*CE)],facing=(x,y,z)=>z*SE-y*CE;
const mesh=(()=>{
 const out=[],rows=13,cols=26,pt=(i,j)=>{const a=PI*i/rows,b=2*PI*j/cols;return [Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a)]};
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const c=pt(i+.5,j+.5),f=facing(...c);
  if(f>-.06)out.push({z:c[2],f,ps:[pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j)].map(v=>eye(...v))});
 }
 return out;
})();
const luck=list(40,i=>((i+.5)*.6180339887)%1);
const qubit=scene({
 params:[range('r','Longitud de r',0,1,.01),range('th','Ángulo θ',0,180,1,v=>Math.round(v)+'°')],action:{name:'Medir 40 veces',key:'sim',ms:3600},
 start:{r:1,th:0,sim:0,proj:0,curve:0},free:{sim:0,proj:1,curve:1},poster:1,
 beats:[
  {ms:1600,to:{curve:1}},
  {ms:3600,to:{th:57,proj:1},win:{proj:[.2,.6]}},
  {ms:3000,to:{th:90}},
  {ms:3600,to:{sim:u=>u}},
  {ms:3600,to:{sim:0,th:0,r:.5},win:{sim:[0,.1],th:[0,.45],r:[.45,1]}},
  {ms:6000,still:.25,to:{th:u=>180*Math.sin(PI*u)**2}},
  {ms:2600,to:{r:0,th:57}}
 ],
 draw({r,th,sim,proj,curve:cv}){
  const t=th*PI/180,sn=Math.sin(t),cs=Math.cos(t),p=(1+r*cs)/2,v=(1+r)/2,tipAt=k=>eye(k*sn,0,k*cs);
  let a=mesh.map(({z,f,ps})=>{const c=rgb(shade(r*z),'#1c1932',(1-clamp(f))*.13);return chain(ps,c,.8,c)}).join('');
  a+=`<circle cx="${CX}" cy="${CY}" r="${RAD}" fill="none" stroke="${C.muted}" stroke-width="1.4"/>`;
  a+=curve(b=>eye(Math.cos(b),Math.sin(b),0),PI,2*PI,C.ink+'70',1.2,40)+curve(b=>eye(Math.cos(b),Math.sin(b),0),0,PI,C.ink+'38',1,40,'3 5');
  a+=line(...tipAt(-1.2),...tipAt(-1),C.goldLine,3)+line(...tipAt(-1),...tipAt(1),C.paper+'c0',2.4,'2 5')+arrow(...tipAt(1),...tipAt(1.26),C.goldLine,3,0,12);
  const n=tipAt(1.36);
  a+=label(n[0]+(sn>.3?6:14),n[1]+6,'n',C.gold,20)+label(...((q)=>[q[0]+(sn>.3?-8:14),q[1]+8])(tipAt(-1.32)),'−n',C.gold,16);
  if(r>.02){
   const tip2=eye(0,0,r),foot=tipAt(r*cs);
   a+=op(proj,line(...tip2,...foot,C.ink,1.5,'4 4')+line(CX,CY,...foot,C.yellow,6)+dot(...foot,5,C.yellow,C.ink,1.5));
   a+=arrow(CX,CY,...tip2,C.ink,3.4,0,12)+label(tip2[0]-15,tip2[1]+(r>.9?16:4),'r',C.ink,19);
  }
  a+=dot(CX,CY,4.4,C.ink,C.paper);
  const {x,y,art}=axes({xt:[0,.5,1],yt:[0,.5,1],margin:[46,44,388,172]});
  let g=art+curve(z=>[x(z),y(h2(z))],0,1,C.gray,2.4,110);
  g+=op(cv,line(x(v),y(h2(v)),x(p),y(h2(v)),C.gray,1.3,'4 4')+(h2(p)-h2(v)>.03?arrow(x(p),y(h2(v)),x(p),y(h2(p)),C.violet,2.2,7,9):''));
  g+=op(cv,dot(x(p),y(h2(p)),8,C.violet,C.paper,2)+dot(x(v),y(h2(v)),6.5,C.blue,C.paper,2));
  const both=near(p,v,.012)||near(1-p,v,.012);
  g+=op(cv,both?tag(clamp(x(p),130,316),y(h2(p))-(h2(p)>.8?-26:14),'ambas '+fmt(h2(p),3),C.ink,15):tag(clamp(x(p),110,330),y(h2(p))-(h2(p)>.86?-26:14),'medición '+fmt(h2(p),3),C.vt,15)+tag(clamp(x(v),100,336),y(h2(v))+(h2(v)>.35?24:-13),'estado '+fmt(h2(v),3),C.blue,15));
  const L=46,Wd=342;
  g+=rect(L,206,Wd*p,38,C.b,C.blue,1)+rect(L+Wd*p,206,Wd*(1-p),38,C.y,C.goldLine,1);
  const seen=[0,0];
  luck.forEach((u,i)=>{const s=u<p?0:1,k=seen[s];if(sim<=i/44)return;seen[s]++;const X=(s?L+Wd*p:L)+10+Math.floor(k/3)*24.6,Y=213+(k%3)*12,f=phase(sim,i/44,i/44+.09);g+=dot(X,lerp(196,Y,f),4.4,s?C.goldLine:C.blue,C.paper,1)});
  g+=label(L,263,'+  '+(sim?seen[0]+' veces':fmt(p,3)),C.blue,15,'start')+label(L+Wd,263,(sim?seen[1]+' veces':fmt(1-p,3))+'  −',C.gold,15,'end');
  return [frame('Estado r y eje de medición n',a,'Color: probabilidad de + en cada dirección'),frame('Entropía de la medición y del estado',g,'')];
 },
 read({r,th}){const t=r*Math.cos(th*PI/180),p=(1+t)/2,v=(1+r)/2;return `La proyección r · n vale ${fmt(t,3)} y P(+) = ${fmt(p,3)}. La medición añade <b>${bits(h2(p)-h2(v))}</b> de incertidumbre respecto al espectro.`},
 handles:[
  {panel:0,name:'Eje de medición n',at:({th})=>{const t=th*PI/180;return eye(1.13*Math.sin(t),0,1.13*Math.cos(t))},set:(s,x,y)=>({th:clamp(Math.atan2(Math.abs(x-CX),(CY-y)/CE)*180/PI,0,180)}),key:(s,dx,dy)=>({th:clamp(s.th+(dx-dy)*5,0,180)})},
  {panel:0,name:'Longitud del estado r',at:({r})=>eye(0,0,r),set:(s,x,y)=>({r:clamp((CY-y)/(RAD*CE))}),key:(s,dx,dy)=>({r:clamp(s.r+(dx+dy)*.05)})}
 ],
 goal:({r,th})=>r>.995&&near(th,90,1.5)
});

// La traza parcial suma la diagonal de cada bloque de 2 por 2. Las coherencias quedan fuera de esas diagonales.
const bell=scene({
 params:[range('p','Peso de |00⟩',0,1,.01),pick('tr','Ver',['La pareja','Solo la parte A'])],
 start:{p:1,tr:[1,0],cut:0,sab:0,sa:0},free:{cut:0,sab:1,sa:1},poster:5,
 beats:[
  {ms:1000,to:{p:1}},
  {ms:3000,to:{p:.5}},
  {ms:1500,to:{sab:1}},
  {ms:4400,to:{tr:[0,1],cut:1},win:{cut:[0,.25],tr:[.25,1]}},
  {ms:1700,to:{sa:1}},
  {ms:2600,to:{tr:[1,0],cut:0},win:{cut:[.7,1]}}
 ],
 draw({p,tr,cut,sab,sa}){
  const z=Math.sqrt(p*(1-p)),st=['00','01','10','11'],u=tr[1],q=48,x0=124,y0=60,s=h2(p);
  const val=(i,j)=>i===j?(i===0?p:i===3?1-p:0):(i+j===3&&Math.abs(i-j)===3)?z:0;
  const gone=phase(u,.02,.35),slide=phase(u,.3,.8),done=phase(u,.78,1);
  let a=op(1-done,st.map((n,i)=>txt(x0-10,y0+q*i+q/2+5,n,C.muted,15,'end')+txt(x0+q*i+q/2,y0-9,n,C.muted,15)).join(''));
  a+=op(done,[0,1].map(i=>txt(x0-12,y0+q*(2*i+1)+6,i,C.muted,17,'end')+txt(x0+q*(2*i+1),y0-9,i,C.muted,17)).join(''));
  for(const phaseCells of [0,1])for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const same=(i%2)===(j%2);
   if(same!==Boolean(phaseCells))continue;
   const bi=i>>1,bj=j>>1,v=val(i,j),off=i!==j,color=off?C.violet:C.blue,fill=heat(off?2*v:v,color);
   const cx=x0+q*j+q/2,cy=y0+q*i+q/2,tx=x0+q*(2*bj+1),ty=y0+q*(2*bi+1),X=same?lerp(cx,tx,slide):cx,Y=same?lerp(cy,ty,slide):cy;
   const o=same?1-done:1-gone;
   a+=op(o,rect(X-q/2+1.5,Y-q/2+1.5,q-3,q-3,fill,'none',0,3)+txt(X,Y+5,v>.004?fmt(v,2):'0',v>.004?onHeat(fill):C.gray,15));
  }
  a+=op(done,[0,1].map(i=>[0,1].map(j=>{const v=i===j?(i?1-p:p):0,fill=heat(v,C.blue);return rect(x0+2*q*j+2,y0+2*q*i+2,2*q-4,2*q-4,fill,'none',0,5)+txt(x0+q*(2*j+1),y0+q*(2*i+1)+8,v>.004?fmt(v,2):'0',v>.004?onHeat(fill):C.gray,23)}).join('')).join(''));
  a+=op(cut*(1-done),[0,1].map(i=>[0,1].map(j=>rect(x0+2*q*j-1,y0+2*q*i-1,2*q+2,2*q+2,'none',C.goldLine,2.4,6)).join('')).join(''));
  const r=bars([['La pareja, S(AB)',0,'0,000 bits',C.ink,.2+.8*sab],['La parte A, S(A)',s*Math.max(sa,.001),sa>.5?bits(s):'',C.blue,.2+.8*sa],['La parte B, S(B)',s*Math.max(sa,.001),sa>.5?bits(s):'',C.violet,.2+.8*sa]],1,62,58)+op(sa,label(210,246,`I(A ; B) = ${fmt(s,3)} + ${fmt(s,3)} − 0 = ${fmt(2*s,3)}`,C.ink,17));
  return [frame(u>.5?'Lo que queda al olvidar B':'Matriz densidad de la pareja',a,u>.5?'Las coherencias no estaban en ninguna diagonal':z>.004?'En morado, las coherencias':'Un solo resultado posible'),frame('Entropías de von Neumann',r,sa>.5?'S(A | B) = '+bits(-s):'')];
 },
 read({p}){const s=h2(p);return `La pareja es pura. <b>I(A ; B) = ${bits(2*s)}</b>. ${s===0?'El estado es producto.':near(p,.5,1e-9)?'El entrelazamiento es máximo.':'El estado está entrelazado.'}`},
 goal:({p})=>near(2*h2(p),1,.018)
});
Object.assign(entropy,{qubit,bell});

return {dec,entropy};
})();
mod.estructuras=(()=>{
// Capítulo 3. Preguntas, particiones, complejo bar y versión cuántica por bloques.
const {C,PI,rn,clamp,lerp,ease,phase,h2,fmt,bits,natural,list,sum,hot,which,blend,txt,label,tag,mathText,rect,dot,path,chain,line,curve,op,move,halo,arrow,along,mid,node,brace,no,rgb,heat,onHeat,frame,axes,range,pick}=mod.dibujo;
const {scene}=mod.guion;
const near=(x,y,e=.006)=>Math.abs(x-y)<e;

// Cuatro cartas. Cada pregunta es una manera de agruparlas.
const ranks='AKAK',suits='♠♣♥♦';
function card(x,y,i,s=1){
 const c=i>1?C.heart:C.pip;
 return move(x,y,rect(-22,-30,44,60,C.card,C.gray,1.3,6)+label(-12,-13,ranks[i],c,15)+txt(0,17,suits[i],c,29),s);
}
const deck={palo:{at:[210,72],name:'Palo',groups:[[0],[1],[2],[3]]},color:{at:[92,160],name:'Color',groups:[[0,1],[2,3]]},valor:{at:[328,160],name:'Valor',groups:[[0,2],[1,3]]},nada:{at:[210,246],name:'Sin pregunta',groups:[[0,1,2,3]]}};
const couples=[['palo','color'],['color','valor'],['palo','valor']],colNames=[[...suits],['Negro','Rojo'],[...suits]],rowNames=[['Negro','Rojo'],['A','K'],['A','K']];
const cell=(k,i)=>[k===1?(i>1?1:0):i,k===0?(i>1?1:0):i%2];
const colX=(k,c)=>k===1?173+152*c:135+76*c,rowY=r=>124+82*r;
const variables=scene({
 params:[pick('pair','Dos preguntas',['Palo y color','Color y valor','Palo y valor'])],
 start:{pair:[1,0,0],show:0,deal:0,mark:0,prod:0},free:{show:1,deal:1,mark:1,prod:1},poster:2,
 beats:[
  {ms:1700,to:{show:1}},
  {ms:2400,to:{deal:1}},
  {ms:1500,to:{mark:1}},
  {ms:2600,to:{pair:[0,1,0]}},
  {ms:1700,to:{prod:1}},
  {ms:2600,to:{pair:[0,0,1]}}
 ],
 draw({pair,show,deal,mark,prod}){
  const k=which(pair),[one,two]=couples[k];
  let a='';
  const join=(p,q,on)=>{const [x,y]=deck[p].at,[X,Y]=deck[q].at;return arrow(x,y,X,Y,on?C.goldLine:C.gray,on?3.4:1.5,on?41:41,on?11:8)};
  const fixes=k!==1;
  a+=join('palo','color',mark>.5&&k===0)+join('palo','valor',mark>.5&&k===2)+join('color','nada')+join('valor','nada');
  for(const [id,{at:[x,y],name,groups}] of Object.entries(deck)){
   const first=id===one,second=id===two,o=deal>.5&&(first||second),edge=o?(first?C.blue:C.violet):C.line,gap=8,cw=17,w=groups.length*gap+4*cw+6;
   if(id==='palo')a+=op(prod,rect(x-w/2-9,y-32,w+18,60,'none',C.goldLine,2.6,15));
   a+=rect(x-w/2-3,y-26,w+6,48,C.paper,edge,o?2.6:1.3,11);
   let X=x-w/2+gap;
   for(const g of groups){
    a+=rect(X-3,y-21,g.length*cw+4,38,C.card,C.line,1,6);
    for(const i of g){a+=txt(X+cw/2-1,y-5,ranks[i],i>1?C.heart:C.pip,13)+txt(X+cw/2-1,y+12,suits[i],i>1?C.heart:C.pip,16);X+=cw}
    X+=gap;
   }
   a+=id==='nada'?txt(x,y+37,name,C.muted,14):tag(x+(id==='palo'?w/2+30:0),y+(id==='palo'?5:-34),name,o?(first?C.blue:C.vt):C.muted,16);
  }
  // Tabla de pares. Cada carta cae en la casilla que forman sus dos respuestas.
  let r='';
  const grid=op(deal,[0,1,2].map(m=>{
   const n=colNames[m].length,w=m===1?146:70;
   return op(pair[m],colNames[m].map((c,i)=>m===1?label(colX(m,i),72,c,i?C.red:C.ink,16):rect(colX(m,i)-14,50,28,28,C.card,'none',0,6)+label(colX(m,i),72,c,i>1?C.heart:C.pip,22)).join('')+rowNames[m].map((q,j)=>label(m===1?88:88,rowY(j)+6,q,m===0&&j?C.red:C.ink,16,'end')).join('')+colNames[m].map((c,i)=>[0,1].map(j=>{const full=list(4,z=>z).some(z=>{const [x,y]=cell(m,z);return x===i&&y===j});return rect(colX(m,i)-w/2,rowY(j)-38,w,76,full?C.b:C.light,'none',0,5)+(full?'':op(mark,mathText(colX(m,i),rowY(j)+8,'∅',C.gray,22)))}).join('')).join(''));
  }).join(''));
  r+=grid;
  r+=list(4,i=>{const x=blend(pair,m=>colX(m,cell(m,i)[0])),y=blend(pair,m=>rowY(cell(m,i)[1])),go=phase(deal,i*.12,i*.12+.6);return op(phase(show,i*.18,i*.18+.4),card(lerp(75+90*i,x,go),lerp(150,y,go),i,lerp(1.45,1.02,go)))}).join('');
  return [frame('Lo que distingue cada pregunta',a,''),frame(deal<.5?'Cuatro cartas':'Pares de respuestas',r,deal<.5?'Una de cada palo':`Ocurren 4 de ${colNames[k].length*2} pares`)];
 },
 read:({pair})=>['El palo determina el color. La segunda pregunta aporta <b>0 bits</b> una vez conocido el palo.','Ocurren las cuatro combinaciones. Si las cartas son equiprobables, el valor y el color son <b>independientes</b> y juntos equivalen al palo.','En esta baraja de cuatro cartas el palo también determina el valor. <b>Solo ocurren cuatro pares.</b>'][which(pair)],
 goal:({pair})=>pair[1]>.5
});

// Particiones de tres puntos, codificadas por las parejas que quedan unidas: 12, 13 y 23.
const parts=[[1,1,1],[1,0,0],[0,1,0],[0,0,1],[0,0,0]],partName=['1','A','B','C','0'],latt=[[210,60],[74,146],[210,146],[346,146],[210,232]];
const pairsOf=[[0,1],[0,2],[1,2]],pointAt=[[100,206],[320,206],[210,74]];
const meet=(p,q)=>p.map((x,i)=>Math.min(x,q[i])),union=(p,q)=>p.map((x,i)=>Math.max(x,q[i])),closure=e=>sum(e.map(x=>x>.5?1:0))>=2?[1,1,1]:e.map(x=>x>.5?1:0);
const find=e=>parts.findIndex(p=>p.every((x,i)=>x===e[i]));
const diamond=scene({
 params:[pick('P','Partición P',partName),pick('o','Operación',['∧ encuentro','∨ reunión']),pick('Q','Partición Q',partName)],
 start:{P:hot(1,5),Q:hot(2,5),o:[1,0],see:0,pq:0,res:0,side:0},free:{see:1,pq:1,res:1,side:0},poster:1,
 beats:[
  {ms:2200,to:{see:1}},
  {ms:3000,to:{pq:1,res:1},win:{pq:[0,.45],res:[.5,1]}},
  {ms:4200,to:{P:hot(2,5),Q:hot(3,5),o:[0,1],res:u=>u<.12?1-u/.12:ease((u-.35)/.65)},win:{P:[.1,.3],Q:[.1,.3],o:[.1,.12]}},
  {ms:3200,to:{P:hot(1,5),Q:hot(0,5),o:[1,0],side:1,res:u=>u<.12?1-u/.12:ease((u-.5)/.5)},win:{P:[.12,.45],Q:[.12,.45],o:[.1,.12],side:[.1,.12]}},
  {ms:3200,to:{P:hot(4,5),Q:hot(4,5),o:[0,1],side:2,res:u=>u<.12?1-u/.12:ease((u-.5)/.5)},win:{P:[.12,.45],Q:[.12,.45],o:[.1,.12],side:[.1,.12]}},
  {ms:1800,to:{side:3}}
 ],
 draw({P,Q,o,see,pq,res,side}){
  const p=which(P),q=which(Q),up=o[1]>.5,E=list(3,i=>blend(P,j=>parts[j][i])),F=list(3,i=>blend(Q,j=>parts[j][i]));
  const raw=up?union(parts[p],parts[q]):meet(parts[p],parts[q]),R=up?closure(raw):raw,z=find(R);
  const mini=(e,s,c)=>{const m=[[-10,8],[10,8],[0,-10]];return pairsOf.map(([i,j],n)=>op(e[n],line(m[i][0]*s,m[i][1]*s,m[j][0]*s,m[j][1]*s,c,4.5*s))).join('')+m.map(([x,y])=>dot(x*s,y*s,3.4*s,C.ink,C.paper,1)).join('')};
  let a='';
  for(const i of [1,2,3])for(const j of [0,4])a+=op(phase(see,.3,.9),line(...latt[i],...latt[j],C.line,1.6));
  latt.forEach(([x,y],i)=>{
   const isR=side>2.5?(i===1||i===4):i===z,w=side>2.5?1:res;
   a+=op(phase(see,i*.12,i*.12+.4),(isR?halo(x,y,38,C.yellow,.55*w):'')+dot(x,y,27,C.paper,C.gray,1.5)+move(x,y,mini(parts[i],1.05,C.goldLine))+label(x+45,y+6,partName[i],C.ink,18));
   if(pq&&side<2.5)a+=op(pq*P[i],`<circle cx="${x}" cy="${y}" r="29" fill="none" stroke="${C.blue}" stroke-width="3.4"/>`)+op(pq*Q[i],`<circle cx="${x}" cy="${y}" r="34" fill="none" stroke="${C.violet}" stroke-width="3.4"/>`);
  });
  let r='';
  if(side>2.5){
   [[0,[1,0,0],'Lado izquierdo','A'],[1,[0,0,0],'Lado derecho','0']].forEach(([i,e,t,n])=>{const x=110+200*i;r+=label(x,72,t,C.muted,16)+move(x,136,mini(e,3.1,C.yellow))+mathText(x,212,n,C.ink,30)});
   r+=mathText(210,150,'≠',C.red,40);
  }else{
   const off=(i,j,d)=>{const [x,y]=pointAt[i],[X,Y]=pointAt[j],l=Math.hypot(X-x,Y-y);return [[x+(Y-y)/l*d,y-(X-x)/l*d],[X+(Y-y)/l*d,Y-(X-x)/l*d]]};
   pairsOf.forEach(([i,j],n)=>{
    const forced=up&&R[n]&&!raw[n],w=R[n]?(forced?phase(res,.5,1):phase(res,0,.5)):0;
    r+=op(w?1:0,line(...pointAt[i],...mid(pointAt[i],pointAt[j],w),C.yellow,24));
    if(forced)r+=op(phase(res,.55,.75),tag(mid(pointAt[i],pointAt[j])[0],mid(pointAt[i],pointAt[j])[1]-20,'por transitividad',C.gold,15));
    r+=op(pq*E[n],chain(off(i,j,5),C.blue,4.2))+op(pq*F[n],chain(off(i,j,-5),C.violet,4.2));
   });
   r+=pointAt.map(([x,y],i)=>node(x,y,i+1,C.ink,C.paper,22,21)).join('');
   r+=op(pq,label(28,66,'P = '+partName[p],C.blue,16,'start')+label(392,66,'Q = '+partName[q],C.vt,16,'end'));
   r+=op(res,mathText(210,262,`${partName[p]} ${up?'∨':'∧'} ${partName[q]} = ${partName[z]}`,C.ink,24));
  }
  const text=side>2.5?'A ∧ (B ∨ C) ≠ (A ∧ B) ∨ (A ∧ C)':side>1.5?'(A ∧ B) ∨ (A ∧ C) = 0 ∨ 0':side>.5?'A ∧ (B ∨ C) = A ∧ 1':up?'La reunión une y encadena':'El encuentro conserva lo común';
  return [frame('Las cinco particiones de {1, 2, 3}',a,'Arriba todo unido, abajo todo separado'),frame(side>2.5?'Dos resultados distintos':'Parejas que quedan unidas',r,pq>.5?text:'')];
 },
 read({P,Q,o}){
  const p=which(P),q=which(Q),up=o[1]>.5,raw=up?union(parts[p],parts[q]):meet(parts[p],parts[q]),R=up?closure(raw):raw,z=find(R),say=['une los tres puntos','deja juntos a 1 y 2','deja juntos a 1 y 3','deja juntos a 2 y 3','separa los tres puntos'][z];
  return `<b>${partName[p]} ${up?'∨':'∧'} ${partName[q]} = ${partName[z]}</b>. El resultado ${say}.${up&&sum(R)>sum(raw)?' La unión de las dos relaciones no bastaba, faltaba cerrar por transitividad.':''}`;
 },
 goal:({P,Q,o})=>o[1]>.5&&P[0]<.5&&Q[0]<.5&&sum(closure(union(parts[which(P)],parts[which(Q)])))===3
});

// Dos bordes seguidos. Los seis términos se ordenan por columnas y se anulan de dos en dos.
const faceName=['Actuar','Combinar','Borrar'],faceTerm=['+ X·[Y]','− [XY]','+ [X]'];
const bar=scene({
 params:[pick('sel','Cara',[...faceName,'Todas'])],
 start:{sel:[0,0,0,1],f:[0,0,0],dd:0,can:0,ev:0},free:{f:[1,1,1],dd:1,can:0,ev:0},poster:3,
 beats:[
  {ms:1700,to:{f:[1,0,0]}},
  {ms:1700,to:{f:[1,1,0]}},
  {ms:1700,to:{f:[1,1,1]}},
  {ms:2600,to:{dd:1}},
  {ms:3400,to:{can:1}},
  {ms:3600,to:{ev:1}}
 ],
 draw({sel,f,dd,can,ev}){
  const cs=[C.blue,C.violet,C.goldLine],ink=[C.blue,C.vt,C.gold],bg=[C.b,C.v,C.y],X=[78,210,342];
  const dim=i=>.25+.75*Math.max(sel[3],sel[i]);
  let a='';
  for(let i=0;i<3;i++){
   const g=phase(f[i],0,.5),t=phase(f[i],.4,1),end=mid([210,74],[X[i],132],g);
   a+=op(dim(i),g>.02?path(`M210 74C210 ${rn(lerp(74,106,g))} ${rn(end[0])} ${rn(lerp(74,104,g))} ${rn(end[0])} ${rn(end[1])}`,cs[i],2.6):'')+op(dim(i)*t,rect(X[i]-58,132,116,54,bg[i],cs[i],1.6,12)+mathText(X[i],167,faceTerm[i],ink[i],23)+label(X[i],212,faceName[i].toLowerCase(),C.ink,16)+(i===1?txt(X[i],234,'pregunta las dos',C.muted,14)+txt(X[i],251,'a la vez',C.muted,14):i?txt(X[i],234,'olvida',C.muted,14)+txt(X[i],251,'la última',C.muted,14):txt(X[i],234,'responde X antes',C.muted,14)+txt(X[i],251,'de preguntar Y',C.muted,14)));
  }
  a+=rect(158,42,104,34,C.paper,C.ink,1.8,12)+mathText(210,66,'[X, Y]',C.ink,23);
  const cols=[96,210,324],rows=[96,148,200],cells=[[0,0,'+XY',1],[0,1,'−X',-1],[1,0,'−XY',-1],[1,2,'+1',1],[2,1,'+X',1],[2,2,'−1',-1]];
  let r=op((1-ev)*dd,['XY','X','1'].map((n,i)=>txt(cols[i],62,'columna '+n,C.muted,14)).join('')+[0,1,2].map(i=>op(dim(i),dot(30,rows[i],6,cs[i]))).join(''));
  r+=op(1-ev,cells.map(([i,j,n,s],z)=>{
   const mate=cells.find((c,w)=>w!==z&&c[1]===j)[0],meetY=(rows[i]+rows[mate])/2+(i<mate?-13:13)*(1-phase(can,.5,.85)),y=lerp(rows[i],meetY,phase(can,0,.45)),show=phase(dd,i*.22,i*.22+.5);
   return op(show*dim(i)*(1-phase(can,.6,.9)),move(lerp(30,cols[j],show),y,rect(-35,-18,70,36,bg[i],cs[i],1.4,18)+mathText(0,8,n,ink[i],23)));
  }).join(''));
  r+=op((1-ev)*phase(can,.75,1),cols.map(x=>mathText(x,164,'0',C.ink,34)).join('')+mathText(210,248,'0 + 0 + 0 = 0',C.ink,23));
  // La misma identidad con F = H. Son los números de la figura 2.4.
  const px=236,L=38,v=[1,.459],T=1.459;
  r+=op(ev,label(L,84,'H(X, Y)',C.ink,16,'start')+rect(L,94,T*px*phase(ev,.1,.5),30,C.yellow,C.goldLine,1.2,5)+label(L+T*px,84,'1,459 bits',C.ink,16,'end')
   +rect(L,150,v[0]*px*phase(ev,.4,.75),30,C.ink,'none',0,5)+rect(L+v[0]*px+2,150,(v[1]*px-2)*phase(ev,.65,1),30,C.violet,'none',0,5)
   +op(phase(ev,.6,1),label(L,204,'H(X) = 1,000',C.ink,16,'start')+label(L+T*px,204,'H(Y | X) = 0,459',C.vt,16,'end')+line(L+T*px,88,L+T*px,186,C.gray,1.3,'4 4')+mathText(210,250,'H(Y | X) − H(X, Y) + H(X) = 0',C.ink,20)));
  return [frame('Las tres caras de un par',a,''),frame(ev>.5?'Evaluado en la entropía':'Un segundo borde',r,ev>.5?'La regla de la cadena':can>.6?'∂₁ ∂₂ [X, Y] = 0':dd>.5?'Dos términos por cada cara':'')];
 },
 read({sel}){const k=which(sel);return ['Aplicar el primer borde a X·[Y] da <b>XY − X</b>.','El signo de la cara central invierte la diferencia y da <b>−XY + 1</b>.','La última cara conserva X y produce <b>X − 1</b>.','La suma de los seis términos es cero. Se cumple <b>∂₁ ∂₂ = 0</b>.'][k]},
 goal:({sel})=>sel[1]>.5
});

// Triángulo de leyes sobre tres puntos con curvas de nivel de la entropía.
const V=[[44,238],[376,238],[210,50]],mix3=(a,b,c)=>[a*V[0][0]+b*V[1][0]+c*V[2][0],a*V[0][1]+b*V[1][1]+c*V[2][1]],H3=p=>-sum(p.map(x=>x>0?x*Math.log2(x):0));
const levels=[.4,.8,1.1,1.35,1.52].map(h=>list(72,k=>{
 const t=2*PI*k/72,d=[Math.cos(t),Math.cos(t-2*PI/3),Math.cos(t+2*PI/3)];
 let a=0,z=Math.min(...d.map(x=>x<0?-1/3/x:9));
 for(let i=0;i<26;i++){const m=(a+z)/2;H3(d.map(x=>1/3+m*x))>h?a=m:z=m}
 return d.map(x=>1/3+a*x);
}).filter(p=>Math.min(...p)>-1e-6));
const conditional=scene({
 params:[range('p','Peso del grupo {1, 2}',0,1,.01),range('t','Fracción del punto 1',0,1,.01)],
 start:{p:.64,t:.37,gr:0,sp:0,b1:0,b2:0},free:{gr:1,sp:0,b1:1,b2:1},poster:3,
 beats:[
  {ms:1200,to:{sp:0}},
  {ms:2000,to:{gr:1}},
  {ms:3000,to:{sp:1}},
  {ms:3000,to:{b1:1,b2:1},win:{b1:[0,.45],b2:[.5,1]}},
  {ms:4600,still:.25,to:{t:u=>.37+.45*Math.sin(2*PI*u)}},
  {ms:3200,to:{p:0,sp:0},win:{sp:[0,.2]}}
 ],
 draw({p,t,gr,sp,b1,b2}){
  const m=[p*t,p*(1-t),1-p],P=mix3(...m),Lw=mix3(t,1-t,0),top=V[2];
  let a=chain(V,C.gray,1.6,C.faint)+levels.map((l,i)=>l.length>70?chain([...l,l[0]].map(q=>mix3(...q)),rgb(C.line,C.gray,.12*i),1.2):chain(l.map(q=>mix3(...q)),'none',0)).join('');
  a+=op(gr,line(...top,...Lw,C.muted,1.8,'5 5')+line(V[0][0],V[0][1],V[1][0],V[1][1],C.violet,3.6)+dot(...Lw,6.5,C.violet)+line(P[0],P[1],392,P[1],C.gray,1.1,'3 5')+tag(394,(P[1]+238)/2+5,'1 − p',C.muted,14,'end'));
  const gA=mid(P,Lw,sp),gB=mid(P,top,sp);
  a+=op(sp,dot(...gA,6+14*Math.sqrt(p),C.v,C.violet,2)+dot(...gB,6+14*Math.sqrt(1-p),C.b,C.blue,2)+txt(gA[0],gA[1]+5,p>.12?fmt(p):'',C.vt,13)+txt(gB[0],gB[1]+5,1-p>.12?fmt(1-p):'',C.blue,13));
  a+=dot(...P,8.5,C.yellow,C.ink,2)+tag(P[0]+(P[1]<78?-18:17),P[1]+(P[1]<78?4:-10),'P',C.ink,18);
  a+=label(28,254,'1',C.ink,17)+label(392,254,'2',C.ink,17)+label(240,58,'3',C.ink,17);
  // Condicionar es volver a escalar cada grupo para que sus columnas sumen uno.
  const S=112,by=170,X=[72,136,286],w=48,hs=[lerp(m[0],p>0?t:0,sp),lerp(m[1],p>0?1-t:0,sp),lerp(m[2],p<1?1:0,sp)];
  let r=line(40,by,350,by,C.muted,1.2)+line(40,by-S,350,by-S,C.line,1.1,'4 5')+txt(364,by-S+5,'1',C.muted,14);
  r+=hs.map((h,i)=>rect(X[i]-w/2,by-h*S,w,h*S,i<2?C.v:C.b,i<2?C.violet:C.blue,1.6)+label(X[i],by-h*S-7,fmt(h,3),i<2?C.vt:C.blue,14)+txt(X[i],by+17,i+1,C.ink,15)).join('');
  r+=op(gr,brace(48,160,by+22,C.vt)+brace(262,310,by+22,C.blue)+label(104,by+45,'peso '+fmt(p),C.vt,14)+label(286,by+45,'peso '+fmt(1-p),C.blue,14));
  const px=336/Math.log2(3),A=h2(p),B2=p*h2(t);
  r+=rect(42,232,336,20,C.light,'none',0,4)+rect(42,232,A*px*b1,20,C.ink,'none',0,4)+rect(42+A*px+2,232,Math.max(0,B2*px-2)*b2,20,C.violet,'none',0,4);
  r+=op(b1,label(42,271,'h₂(p) = '+fmt(A,3),C.ink,14,'start'))+op(b2,label(210,271,'+ p·h₂ = '+fmt(B2,3),C.vt,14)+label(378,271,'= '+bits(A+B2),C.ink,14,'end'));
  return [frame('Las leyes sobre tres resultados',a,'Las curvas unen leyes de igual entropía'),frame(sp>.5?'Cada grupo vuelve a sumar 1':'Masas de la ley P',r,'')];
 },
 read:({p,t})=>p>0?`El grupo pesa <b>${fmt(p)}</b> y su ley condicionada es (${fmt(t)}, ${fmt(1-t)}, 0). La entropía total es <b>${bits(h2(p)+p*h2(t))}</b>.`:'El grupo tiene masa cero. Su reparto interior es hipotético y su aporte ponderado vale <b>0</b>.',
 handles:[{panel:0,name:'Ley P',at:({p,t})=>mix3(p*t,p*(1-t),1-p),set(s,x,y){const p=clamp(1-(238-y)/188),l=210*(1-p);return p>.02?{p,t:clamp((376-(x-l)/p)/332)}:{p}},key:(s,dx,dy)=>({p:clamp(s.p-dy*.02),t:clamp(s.t-dx*.02)})}],
 goal:({p,t})=>h2(p)+p*h2(t)>1.5844
});
const structures={variables,diamond,bar,conditional};

// Cada ventana liga un par de columnas con un par de filas. Lo que queda conectado comparte la misma constante.
const gx=i=>86+84*(i-1),gy=j=>214-66*(j-1),sub='₀₁₂₃₄';
const vertices=(c1,c2)=>[...list(c1,i=>[i+1,1]),...list(c2-c1+1,i=>[c1+i,2]),...list(5-c2,i=>[c2+i,3])];
const windowsOf=(c1,c2)=>vertices(c1,c2).map(([a,b],k)=>({a,b,k})).filter(w=>w.a<4&&w.b<3);
function linked(ws){
 const X=[0,0,0,0],Y=[0,0,0];
 if(!ws.length)return {X,Y};
 X[ws[0].a]=1;
 for(let n=0;n<6;n++)for(const {a,b} of ws)if(X[a]||Y[b]){X[a]=1;Y[b]=1}
 return {X,Y};
}
const windows=scene({
 params:[{...range('c1','Primer ascenso en la columna',1,4,1,natural),with:(s,v)=>s.c2<v?{c2:v}:{}},{...range('c2','Segundo ascenso en la columna',1,4,1,natural),with:(s,v)=>s.c1>v?{c1:v}:{}}],
 start:{c1:2,c2:4,pos:0,win:0,net:0},free:{pos:5,win:1,net:1},poster:3,
 beats:[
  {ms:2000,to:{win:1,net:1},win:{win:[0,.5],net:[.4,1]}},
  {ms:2000,to:{pos:1}},
  {ms:2000,to:{pos:2}},
  {ms:2000,to:{pos:3}},
  {ms:2200,to:{pos:5}},
  {ms:6200,to:{c1:1,c2:1,pos:u=>u<.12?5*(1-ease(u/.12)):5*(u-.12)/.88},win:{c1:[.08,.12],c2:[.08,.12]}}
 ],
 draw({c1,c2,pos,win,net}){
  const r1=Math.round(c1),r2=Math.max(r1,Math.round(c2)),route=[[1,1],[c1,1],[c1,2],[c2,2],[c2,3],[4,3]],walk=along(route,pos/5),ws=windowsOf(r1,r2),seen=ws.filter(w=>w.k<=pos+.02);
  let a='';
  for(let i=1;i<=4;i++)for(let j=1;j<=3;j++)a+=rect(gx(i)-39,gy(j)-30,78,60,C.light,'none',0,4);
  const [wx,wy]=[Math.min(walk[0],3),Math.min(walk[1],2)],inside2=1-clamp((walk[0]-3)*2)-clamp((walk[1]-2)*2),o=win*clamp(inside2);
  a+=op(o,[[0,0],[1,0],[0,1]].map(([i,j])=>rect(gx(wx+i)-39,gy(wy+j)-30,78,60,C.b,'none',0,4)).join('')+rect(gx(wx)-42,gy(wy+1)-33,168,132,'none',C.blue,3,9));
  a+=list(4,i=>txt(gx(i+1),264,'x'+sub[i+1],C.muted,16)).join('')+list(3,j=>txt(24,gy(j+1)+5,'y'+sub[j+1],C.muted,16)).join('');
  const line2=route.map(([i,j])=>[gx(i),gy(j)]);
  a+=chain(line2,C.gray,1.8,'none','4 5')+chain(partial2(line2,pos/5),C.ink,3.2)+vertices(r1,r2).map(([i,j])=>dot(gx(i),gy(j),4.5,C.gray)).join('');
  a+=dot(gx(walk[0]),gy(walk[1]),9,C.yellow,C.ink,2);
  const {X,Y}=linked(seen),nx=i=>[78+132*(i-1),92],ny=j=>[144+132*(j-1),204];
  let r=label(210,54,'Pares de columnas',C.muted,14)+label(210,252,'Pares de filas',C.muted,14);
  r+=op(net,ws.map(w=>{const g=w.k===0?1:phase(pos,w.k-.55,w.k),p=nx(w.a),q=ny(w.b);return g>.02?line(p[0],p[1]+22,...mid([p[0],p[1]+22],[q[0],q[1]-22],g),C.blue,4):''}).join(''));
  const pill=([x,y],name,on)=>rect(x-54,y-22,108,44,on?C.b:C.paper,on?C.blue:C.gray,on?2:1.4,22)+label(x-14,y+6,name,on?C.blue:C.muted,17)+(on?mathText(x+32,y+7,'λ',C.blue,22):txt(x+32,y+6,'¿?',C.red,16));
  r+=[1,2,3].map(i=>pill(nx(i),`x${sub[i]} x${sub[i+1]}`,net&&X[i])).join('')+[1,2].map(j=>pill(ny(j),`y${sub[j]} y${sub[j+1]}`,net&&Y[j])).join('');
  const miss=5-sum(X)-sum(Y);
  return [frame('Un camino sobre la tabla',a,seen.length&&o>.5?`Ventana con origen en (${seen.at(-1).a}, ${seen.at(-1).b})`:win<.5?'Empieza en la esquina (1, 1)':'El borde ya no tiene ventanas'),frame('Qué pares comparten constante',r,miss?(miss===1?'Falta comparar un par':`Faltan ${miss} pares`):'Los cinco pares llevan el mismo λ')];
 },
 read({c1,c2}){
  const ws=windowsOf(Math.round(c1),Math.max(Math.round(c1),Math.round(c2))),{X,Y}=linked(ws),out=[...[1,2,3].filter(i=>!X[i]).map(i=>`x${sub[i]}x${sub[i+1]}`),...[1,2].filter(j=>!Y[j]).map(j=>`y${sub[j]}y${sub[j+1]}`)];
  return out.length?`El camino abre ${ws.length} ${ws.length===1?'ventana':'ventanas'} y deja sin comparar <b>${out.join(', ')}</b>. Ahí caben cociclos distintos de Shannon.`:`Las ${ws.length} ventanas enlazan los cinco pares. Pasa por (3, 2) y queda <b>una sola constante</b>.`;
 },
 goal({c1,c2}){const {X,Y}=linked(windowsOf(Math.round(c1),Math.max(Math.round(c1),Math.round(c2))));return sum(X)+sum(Y)===4}
});
function partial2(ps,u){
 if(u<=0)return [];
 const l=[0];for(let i=1;i<ps.length;i++)l[i]=l[i-1]+Math.hypot((ps[i][0]-ps[i-1][0])/84,(ps[i][1]-ps[i-1][1])/66);
 const goal=u*l.at(-1),out=[ps[0]];
 for(let i=1;i<ps.length;i++){if(l[i]<=goal)out.push(ps[i]);else{const d=l[i]-l[i-1];out.push(mid(ps[i-1],ps[i],d?(goal-l[i-1])/d:0));break}}
 return out;
}

// En un cuadrado la forma está fijada. En la diagonal cualquier función nula en los extremos es admisible.
const sx=i=>140+51*i,sy=j=>224-51*j;
const freeCurve=(f1,f2,f3)=>{const q=[f1/.1875,f2/.25,f3/.1875];return p=>p*(1-p)*(q[0]*8*(p-.5)*(p-.75)-q[1]*16*(p-.25)*(p-.75)+q[2]*8*(p-.25)*(p-.5))};
const chartF=()=>axes({y1:2,yt:[0,.5,1,1.5,2],xt:[0,.25,.5,.75,1],xLabel:'p',margin:[46,48,384,229]});
const knob=(k,p,name,when)=>({panel:1,name,at:s=>when(s)?[46+338*p,229-90.5*s[k]]:null,set:(s,x,y)=>({[k]:clamp((229-y)/90.5,0,2)}),key:(s,dx,dy)=>({[k]:clamp(s[k]+(dx+dy)*.05,0,2)})});
const supports=scene({
 params:[range('l1','Escala λ₁',0,2,.05),range('l2','Escala λ₂',0,2,.05),pick('dg','Segundo bloque',['Cuadrado','Diagonal'])],loose:['f1','f2','f3'],
 start:{l1:1,l2:1.7,dg:[1,0],f1:1.2,f2:.5,f3:1.45,box:0,ell:0,cv:0},free:{box:1,ell:1,cv:1},poster:2,
 beats:[
  {ms:1700,to:{box:1}},
  {ms:1900,to:{ell:1}},
  {ms:2000,to:{cv:1}},
  {ms:4600,still:.25,to:{l1:u=>1+.6*Math.sin(2*PI*u),l2:u=>1.7-1.1*Math.sin(PI*u)**2}},
  {ms:2800,to:{dg:[0,1]}},
  {ms:5200,still:.5,to:{f1:u=>1.2-.9*Math.sin(PI*u)**2,f2:u=>.5+1.2*Math.sin(PI*u)**2,f3:u=>1.45-1.1*Math.sin(1.5*PI*u)**2*(1-u)}}
 ],
 draw({l1,l2,dg,f1,f2,f3,box,ell,cv}){
  const d=dg[1];let a='';
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=sx(i),y=sy(j),u=i<2&&j<2,v=i>1&&j>1,lost=v&&i!==j,o=u?phase(box,0,.5):v?phase(box,.4,1)*(lost?1-d:1):0;
   a+=rect(x-24,y-24,48,48,C.light,'none',0,4)+op(o,rect(x-24,y-24,48,48,u?C.b:C.y,'none',0,4)+dot(x,y,6,u?C.blue:C.goldLine));
   if(!i)a+=txt(x-38,y+6,'y'+sub[j+1],C.muted,16,'end');
   if(!j)a+=txt(x,y+44,'x'+sub[i+1],C.muted,16);
  }
  const L2=(i,j,c)=>path(`M${sx(i)-27} ${sy(j)-78}h54v51h51v54h-105z`,c,3);
  a+=op(ell,L2(0,0,C.blue)+op(1-d,L2(2,2,C.goldLine))+op(d,no(sx(2.5),sy(2.5),C.red,11)));
  const {x,y,art}=chartF(),free=freeCurve(f1,f2,f3),F=p=>(1-d)*l2*h2(p)+d*free(p);
  let r=art+op(cv,curve(p=>[x(p),y(l1*h2(p))],0,1,C.blue,3.4,100)+curve(p=>[x(p),y(F(p))],0,1,C.goldLine,3.4,100));
  r+=op(cv,dot(x(.5),y(l1),6,C.blue)+op(1-d,dot(x(.5),y(l2),6,C.yellow,C.goldLine,2))+op(d,[f1,f2,f3].map((f,i)=>dot(x(.25*(i+1)),y(f),6,C.yellow,C.goldLine,2)).join('')));
  r+=op(cv,tag(x(.5),y(l1)+25,'λ₁ h₂',C.blue,16)+op(1-d,tag(x(.5),y(l2)-14,'λ₂ h₂',C.gold,16))+op(d,tag(x(.5),y(1.86),'forma libre',C.gold,16)));
  return [frame('Leyes admitidas en cada bloque',a,''),frame('Funciones que cumplen la regla',r,d>.5?'Infinitos grados de libertad':'Dos constantes independientes')];
 },
 read:({l1,l2,dg})=>dg[1]>.5?'En la diagonal basta anularse en 0 y 1. Arrastra los tres puntos dorados y siempre obtienes un cociclo. Hay <b>infinitos grados de libertad</b>.':`Cada cuadrado fija la forma de la entropía binaria. Quedan <b>dos constantes independientes</b>, aquí ${fmt(l1)} y ${fmt(l2)}.`,
 handles:[knob('l1',.5,'Escala λ₁',()=>true),knob('l2',.5,'Escala λ₂',s=>s.dg[1]<.5),knob('f1',.25,'Valor en un cuarto',s=>s.dg[1]>.5),knob('f2',.5,'Valor en un medio',s=>s.dg[1]>.5),knob('f3',.75,'Valor en tres cuartos',s=>s.dg[1]>.5)],
 goal:({l1,l2,dg})=>dg[0]>.5&&Math.abs(l1-l2)<1e-9&&l1>0
});

// Matriz diagonal de cuatro casillas en dos bloques.
function blocks(v,x=60,y=54,q=48){
 let a='';
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const z=i===j?v[i]:0,same2=(i>>1)===(j>>1),fill=i===j?heat(z,i<2?C.blue:C.violet):same2?C.light:C.faint;
  a+=rect(x+q*j+1.5,y+q*i+1.5,q-3,q-3,fill,'none',0,3)+(same2?txt(x+q*j+q/2,y+q*i+q/2+5,z>.004?fmt(z,2):'0',z>.004?onHeat(fill):C.gray,14):'');
 }
 return a+[0,1].map(i=>rect(x+2*q*i,y+2*q*i,2*q,2*q,'none',i?C.violet:C.blue,2.4,5)).join('');
}
const HV=v=>-sum(v.map(x=>x>0?x*Math.log2(x):0));
const blocktrace=scene({
 params:[range('p','Peso del bloque A',0,1,.01),range('t','Reparto interno de A',0,1,.01)],
 start:{p:.6,t:1,tr:0,en:0},free:{tr:1,en:1},poster:3,
 beats:[
  {ms:1200,to:{p:.6}},
  {ms:2000,to:{tr:1}},
  {ms:1800,to:{en:1}},
  {ms:3400,to:{t:.5}},
  {ms:4800,still:.75,to:{t:u=>.5+.5*Math.sin(2*PI*u)*(u<.5?1:.7)}}
 ],
 draw({p,t,tr,en}){
  const v=[p*t,p*(1-t),1-p,0],S=HV(v),S0=h2(p),pur=sum(v.map(x=>x*x));
  let a=blocks(v);
  a+=op(tr,[0,1].map(i=>{const y=54+96*i,c=i?C.violet:C.blue,k=i?C.vt:C.blue;return path(`M262 ${y+6}h9v${84}h-9`,c,2.2)+label(284,y+38,'Tr '+'AB'[i],k,16,'start')+label(284,y+62,fmt(i?1-p:p),k,21,'start')}).join(''));
  const L=34,W2=352,row=(y,name,val,num,c,ink,o,ghost)=>op(o,txt(L,y,name,C.ink,16,'start')+label(L+W2,y,num,ink,16,'end')+rect(L,y+9,W2,15,C.light,'none',0,4)+rect(L,y+9,W2*val,15,c,c===C.yellow?C.goldLine:'none',1,4)+(ghost===undefined?'':line(L+W2*ghost,y+5,L+W2*ghost,y+28,C.red,2.4)));
  const r=row(64,'Traza del bloque A',p,fmt(p),C.blue,C.blue,.25+.75*tr)+row(114,'Traza del bloque B',1-p,fmt(1-p),C.violet,C.vt,.25+.75*tr)+row(178,'Entropía S(ρ)',S/2,bits(S),C.yellow,C.gold,.2+.8*en,S0/2)+row(228,'Pureza Tr ρ²',pur,fmt(pur,3),C.ink,C.ink,.2+.8*en,p*p+(1-p)*(1-p));
  return [frame('Un estado en dos bloques',a,'Fuera de los bloques no hay coherencias'),frame('Lo que se mide y lo que se pierde',r,en>.5?'En rojo, el estado sin reparto interno':'')];
 },
 read:({p,t})=>`Las dos trazas locales son <b>(${fmt(p)}, ${fmt(1-p)})</b> con cualquier reparto. La entropía aumentó <b>${bits(p*h2(t))}</b> respecto al estado sin reparto interno.`,
 goal:({p,t})=>near(p*h2(t),.5,.006)
});

const primitive=scene({
 params:[range('p','Peso del bloque A',0,1,.01),range('a','Reparto en A',0,1,.01),range('b','Reparto en B',0,1,.01)],
 start:{p:.45,a:1,b:1,sub:0},free:{sub:0},poster:2,
 beats:[
  {ms:1200,to:{sub:0}},
  {ms:2600,to:{a:.5}},
  {ms:2600,to:{b:.25}},
  {ms:3000,to:{sub:1}},
  {ms:5000,to:{a:u=>.5+.45*Math.sin(2*PI*u),b:u=>.25+.5*Math.sin(PI*u)**2}},
  {ms:4200,still:.25,to:{p:u=>.45+.45*Math.sin(2*PI*u)}}
 ],
 draw({p,a,b,sub}){
  const v=[p*a,p*(1-a),(1-p)*b,(1-p)*(1-b)],q=[h2(p),p*h2(a),(1-p)*h2(b)],S=sum(q),cs=[C.ink,C.blue,C.violet],ink=[C.ink,C.blue,C.vt],px=176,L=34;
  const left=blocks(v,112,54,48);
  let r=op(1-sub,label(L,60,'S(ρ)',C.ink,17,'start')+label(L+352,60,bits(S),C.ink,17,'end'))+op(sub,label(L,60,'S(ρ) − lo interno',C.ink,17,'start')+label(L+352,60,bits(q[0]),C.ink,17,'end'));
  r+=rect(L,72,352,30,C.light,'none',0,5);
  let x=L;
  q.forEach((h,i)=>{const w=h*px;r+=op(i?1-sub*.75:1,move(0,i?sub*46:0,rect(x+(i?1:0),72,Math.max(0,w-(i?2:0)),30,cs[i],'none',0,4)));x+=w});
  r+=op(sub*(q[0]*px>104?1:0),label(L,138,'se descuenta',C.muted,14,'start'));
  ['Pesos de los bloques','Dentro de A, ya ponderado','Dentro de B, ya ponderado'].forEach((n,i)=>{const y=182+32*i;r+=op(i?1-sub*.45:1,dot(L+7,y-5,6.5,cs[i])+txt(L+23,y,n,C.ink,16,'start')+label(L+352,y,bits(q[i]),ink[i],16,'end'))});
  return [frame('Estado por bloques',left,`Bloque A con peso ${fmt(p)}`),frame('De dónde viene la entropía',r,sub>.5?'Queda el coborde de −S':'La barra completa mide 2 bits')];
 },
 read({p,a,b}){const q=[h2(p),p*h2(a),(1-p)*h2(b)],S=sum(q);return `S(ρ) − Y·S(ρ) = ${fmt(S,3)} − ${fmt(q[1]+q[2],3)} ≈ <b>${bits(q[0])}</b>. Es el coborde de −S y solo depende de los pesos.`},
 goal:({p,a,b})=>h2(p)<1e-9&&p*h2(a)+(1-p)*h2(b)>.2
});
Object.assign(structures,{windows,supports,blocktrace,primitive});

return {structures};
})();
mod.estrategias=(()=>{
// Capítulo 4. Árboles de preguntas que se injertan, se podan y se comparan.
const {C,clamp,lerp,ease,phase,h2,fmt,bits,natural,list,sum,which,blend,txt,label,tag,rect,dot,line,curve,op,arrow,link,onLink,mid,node,chip,no,frame,axes,range,pick}=mod.dibujo;
const {scene}=mod.guion;

// Injerto. El ancho de cada salida crece con el número de hojas que recibe.
const graft=scene({
 params:[pick('pos','Se injerta en',['la primera','la segunda','la tercera']),range('s','Salidas de q',1,4,1,natural)],
 start:{pos:[0,1,0],s:2,p0:0,q0:0,ins:0,num:0},free:{p0:1,q0:1,ins:1,num:1},poster:3,
 beats:[
  {ms:1700,to:{p0:1}},
  {ms:1700,to:{q0:1}},
  {ms:3000,to:{ins:1}},
  {ms:2600,to:{num:1}},
  {ms:3000,to:{pos:[1,0,0]}},
  {ms:3200,to:{pos:[0,0,1],s:3}}
 ],
 draw({pos,s,p0,q0,ins,num}){
  const e=list(4,k=>clamp(s-k)),Wq=Math.max(1,sum(e)),wide=list(3,j=>1+(Wq-1)*pos[j]*ins),U=Math.min(112,336/sum(wide)),left=210-sum(wide)*U/2;
  const cx=list(3,j=>left+U*(sum(wide.slice(0,j))+wide[j]/2)),host=blend(pos,j=>cx[j]),k0=which(pos);
  const qx=lerp(210,host,ins),qy=lerp(188,136,ins),du=lerp(46,U,ins),leafY=lerp(246,226,ins);
  const qLeaf=list(4,k=>[qx+du*(sum(e.slice(0,k))+e[k]/2-sum(e)/2),leafY]);
  let a='';
  for(let j=0;j<3;j++){
   const g=phase(p0,j*.15,j*.15+.5),y=lerp(lerp(126,226,ins),136,pos[j]*ins),end=[cx[j],y-(pos[j]*ins>.5?14:0)];
   a+=op(g,link(210,70,...end,C.blue,2.6));
  }
  a+=op(q0,qLeaf.map((v,k)=>op(e[k],link(qx,qy+12,...v,C.violet,2.6))).join(''));
  const fresh=num>.5?1:0,shift=j=>Math.round(blend(pos,i=>j>i?s-1:0));
  for(let j=0;j<3;j++)a+=op(p0*(1-pos[j]*ins),node(cx[j],lerp(126,226,ins),j+1+(fresh?shift(j):0),C.blue,C.b,17,18));
  a+=op(q0,qLeaf.map((v,k)=>op(e[k],node(...v,k+1+(fresh?k0:0),C.violet,C.v,16,17))).join('')+node(qx,qy,'q',C.vt,C.paper,16,19));
  a+=op(p0,node(210,58,'p',C.blue,C.paper,18,20));
  // Correspondencia entre posiciones antiguas y nuevas.
  const n=2+Math.round(s),ry=i=>84+Math.min(38,176/Math.max(3,n-1))*i,ly=j=>98+58*j;
  let r=label(84,52,'antes',C.muted,15)+label(336,52,'después',C.muted,15);
  for(let j=0;j<3;j++){
   const hit=pos[j]>.5;
   if(hit)for(let k=0;k<Math.round(s);k++)r+=op(num,arrow(84,ly(j),336,ry(j+k),C.violet,2.2,19,9));
   else r+=op(num,arrow(84,ly(j),336,ry(j+shift(j)),C.blue,2.2,19,9));
   r+=node(84,ly(j),j+1,hit?C.vt:C.blue,hit?C.v:C.b,17,18)+(hit?label(48,ly(j)+6,'q',C.vt,19):'');
  }
  r+=op(num,list(n,i=>{const v=i>=k0&&i<k0+Math.round(s);return node(336,ry(i),i+1,v?C.vt:C.blue,v?C.v:C.b,14,16)}).join(''));
  return [frame('Los árboles p y q',a,ins>.5?`${n} hojas en total`:'Todavía son dos preguntas'),frame('Cómo cambia la numeración',r,num>.5?`3 + ${Math.round(s)} − 1 = ${n} posiciones`:'')];
 },
 read({pos,s}){const i=which(pos)+1,n=Math.round(s);return `${n===1?'La hoja de <b>q</b> ocupa ahora la posición':'Las hojas de <b>q</b> ocupan ahora las posiciones'} <b>${n===1?i:i+' a '+(i+n-1)}</b>. ${i<3?`La antigua tercera posición es la ${2+n}.`:'Las dos primeras conservan su número.'}`},
 goal:({pos,s})=>pos[2]<.5&&Math.round(s)===4
});

// Seis números bajan por el árbol. Cada ficha llega a la hoja que corresponde a sus respuestas.
const six=[1,2,3,4,5,6],tests=[n=>n>3,n=>n===2||n===3||n===5,n=>n%2===0],asks=['¿Mayor que 3?','¿Es primo?','¿Es par?'],mainX=[110,310],leafX=[58,162,258,362];
const leafOf=(n,k)=>(n%2?2:0)+(tests[k](n)?0:1);
const split=scene({
 params:[pick('qy','Si es par, pregunta',asks),pick('qn','Si es impar, pregunta',asks)],action:{name:'Soltar los números',key:'fall',ms:3600,span:[0,2]},
 start:{qy:[1,0,0],qn:[0,1,0],fall:0,see:0,ask:0,sums:0},free:{fall:2,see:1,ask:1,sums:1},poster:3,
 beats:[
  {ms:1500,to:{see:1}},
  {ms:2600,to:{fall:1}},
  {ms:1500,to:{ask:1}},
  {ms:3000,to:{fall:2,sums:1},win:{sums:[.6,1]}},
  {ms:2800,to:{qn:[1,0,0]}},
  {ms:2800,to:{qy:[0,0,1],qn:[0,0,1]}}
 ],
 draw({qy,qn,fall,see,ask,sums}){
  const q=n=>n%2?qn:qy,row=(items,n,gap)=>(items.indexOf(n)-(items.length-1)/2)*gap;
  const inLeaf=(l,k)=>six.filter(n=>(n%2?2:0)===(l>1?2:0)&&leafOf(n,k)===l);
  const weight=list(4,l=>blend(l>1?qn:qy,k=>inLeaf(l,k).length));
  let a='';
  for(const i of [0,1]){
   a+=op(.35+.65*clamp(fall*2),link(210,88,mainX[i],121,i?C.violet:C.blue,4))+label(i?292:128,96,i?'No':'Sí',i?C.vt:C.blue,15,i?'start':'end');
   for(const j of [0,1]){const l=2*i+j;a+=op(ask*(weight[l]>.05?1:.35),link(mainX[i],176,leafX[l],214,weight[l]>.05?(i?C.violet:C.blue):C.gray,1.2+weight[l]*1.2,weight[l]>.05?'':'4 5')+txt(leafX[l]+(j?13:-13),200,j?'No':'Sí',C.muted,14,j?'start':'end'))}
  }
  a+=line(210,60,210,88,C.gray,2)+chip(210,47,'¿Es par?',C.ink,C.y,16)+op(ask,[qy,qn].map((w,i)=>op(1,chip(mainX[i],165,asks[which(w)],i?C.vt:C.blue,i?C.v:C.b,14))).join(''));
  for(const n of six){
   const i=n%2?1:0,p0=[210+(n-3.5)*27,77],p1=[mainX[i]+row(six.filter(m=>m%2===n%2),n,26),135],p2=[blend(q(n),k=>leafX[leafOf(n,k)]+row(inLeaf(leafOf(n,k),k),n,25)),236],late=(n-1)*.05;
   const u=clamp((fall-late)/.75),v=clamp((fall-1-late)/.75),at=v>0?mid(p1,p2,ease(v)):mid(p0,p1,ease(u));
   a+=op(phase(see,(n-1)*.12,(n-1)*.12+.4),node(...at,n,C.ink,C.y,11.5,14));
  }
  a+=op(ask,[0,1,2,3].map(l=>weight[l]<.05?label(leafX[l],242,'∅',C.gray,18):'').join(''));
  let r='';const total=weight.map(w=>w/6),H=-sum(total.map(p=>p>0?p*Math.log2(p):0));
  [0,1,2,3].forEach(l=>{
   const y=48+46*l,k=which(l>1?qn:qy),items=inLeaf(l,k),c=l>1?C.violet:C.blue,ink=l>1?C.vt:C.blue;
   r+=label(30,y+18,items.length?'{'+items.join(', ')+'}':'∅',items.length?C.ink:C.gray,16,'start')+rect(132,y+3,214,20,C.light,'none',0,4)+rect(132,y+3,214*weight[l]/3*sums,20,c,'none',0,4)+op(sums,label(392,y+19,Math.round(weight[l])+'/6',ink,16,'end'));
  });
  const L=132,px=214/2;
  r+=op(sums,line(30,238,392,238,C.line,1.2)+label(30,262,'Entropía',C.ink,16,'start')+rect(L,247,214,20,C.light,'none',0,4)+rect(L,247,H*px,20,C.yellow,C.goldLine,1,4)+label(392,262,fmt(H,3),C.gold,16,'end'));
  const alive=weight.filter(w=>w>.5).length;
  return [frame('Seis números bajan por el árbol',a,ask>.5?`${alive} hojas con números`:'A la izquierda, las respuestas afirmativas'),frame('Peso de cada resultado',r,sums>.5?'':'Falta la segunda pregunta')];
 },
 read({qy,qn}){
  const k=[which(qy),which(qn)],n=list(4,l=>six.filter(m=>(m%2?2:0)===(l>1?2:0)&&leafOf(m,k[l>1?1:0])===l).length),H=-sum(n.map(x=>x?x/6*Math.log2(x/6):0));
  return `Se obtienen <b>${n.filter(Boolean).length} resultados</b> de masa positiva. Entropía final <b>${bits(H)}</b>.${n.filter(Boolean).length===2?' Repetir la primera pregunta no aportó nada.':''}`;
 },
 goal({qy,qn}){const k=[which(qy),which(qn)];return list(4,l=>six.some(m=>(m%2?2:0)===(l>1?2:0)&&leafOf(m,k[l>1?1:0])===l)).filter(Boolean).length===3}
});

// Rama muerta frente a rama de peso cero. Solo la primera se puede borrar.
const pruning=scene({
 params:[pick('q2','Segunda pregunta',['Repetir X','Preguntar Y']),range('z','Peso de «no» tras un «sí»',0,1,.125,v=>fmt(v,v*8%4?3:2)),pick('cut','Ramas',['Completas','Podadas'])],
 start:{q2:[1,0],z:0,cut:[1,0],fall:0,see:0,mark:0},free:{fall:2,see:1,mark:1},poster:2,
 beats:[
  {ms:2600,to:{see:1,fall:1},win:{see:[0,.3],fall:[.3,1]}},
  {ms:3000,to:{fall:2}},
  {ms:1500,to:{mark:1}},
  {ms:2400,to:{cut:[0,1]}},
  {ms:4200,to:{q2:[0,1],mark:u=>u<.2?1-u/.2:clamp((u-.85)/.15),fall:u=>u<.2?2:2*ease((u-.25)/.75)},win:{q2:[0,.2]}},
  {ms:3000,to:{z:.5}}
 ],
 draw({q2,z,cut,fall,see,mark}){
  const Y=q2[1],prune=cut[1],dead=l=>l===1||l===2?1-Y:0,gone=l=>dead(l)*prune;
  const w=[(1-Y)*.5+Y*.5*(1-z),Y*.5*z,Y*.25,(1-Y)*.5+Y*.25],X=[110,310];
  const lx=l=>lerp([58,162,258,362][l],X[l>1?1:0],l===0?gone(1):l===3?gone(2):0),ly=l=>222+44*gone(l);
  let a='';
  for(const i of [0,1]){
   a+=link(210,70,X[i],118,i?C.violet:C.blue,3.6)+label(i?276:144,98,i?'No':'Sí',i?C.vt:C.blue,15,i?'start':'end');
   for(const j of [0,1]){
    const l=2*i+j,c=i?C.violet:C.blue,empty=w[l]<.004;
    a+=op(1-gone(l),link(X[i],150,lx(l),ly(l)-9,empty?C.gray:c,1.6+w[l]*5,empty?'5 5':'')+txt(lerp((X[i]+lx(l))/2+(j?18:-18),lx(l)+(j?16:-16),.7),190,j?'No':'Sí',C.muted,14,j?'start':'end'));
   }
  }
  for(let l=0;l<4;l++){
   const c=l>1?C.violet:C.blue,empty=w[l]<.004;
   a+=op(1-gone(l),dot(lx(l),ly(l),9,empty?C.paper:c,empty?(dead(l)>.5?C.red:C.goldLine):C.paper,empty?2.2:1.5)+op(mark*(empty?1:0),dead(l)>.5?no(lx(l),ly(l),C.red,11)+label(lx(l),ly(l)+30,'imposible',C.red,14):label(lx(l),ly(l)+30,'0 por ahora',C.gold,14)));
  }
  for(let n=0;n<16;n++){
   const i=n%2,k=n>>1,second=Y>.5?(i?(k%2?3:2):(((k*5)%8+.5)/8<z?1:0)):(i?3:0),late=n*.018;
   const u=clamp((fall-late)/.7),v=clamp((fall-1-late)/.7),s0=[210+((n%8)-3.5)*11,38+(n>>3)*0];
   const at=v>0?(v<1?onLink(X[i],150,lx(second),ly(second)-9,ease(v)):[lx(second)+((k%4)-1.5)*11,ly(second)+15+(k>>2)*11]):u>0?(u<1?onLink(210,70,X[i],118,ease(u)):[X[i]+((k%4)-1.5)*11,163+(k>>2)*0]):null;
   if(at)a+=op(see,dot(...at,4.7,C.yellow,C.ink,1.2));
  }
  a+=node(210,57,'X',C.ink,C.y,18,19)+[0,1].map(i=>node(X[i],134,Y>.5?'Y':'X',i?C.vt:C.blue,C.paper,17,18)).join('');
  let r='';
  ['Sí, sí','Sí, no','No, sí','No, no'].forEach((name,l)=>{
   const y=52+46*l,c=l>1?C.violet:C.blue,ink=l>1?C.vt:C.blue,empty=w[l]<.004;
   r+=op(1-gone(l)*.85,label(30,y+18,name,C.ink,16,'start')+rect(98,y+3,200,20,C.light,'none',0,4)+rect(98,y+3,200*w[l]*clamp(fall-1),20,c,'none',0,4)+label(392,y+19,fall<1.5?'':empty?(mark>.5?(dead(l)>.5?'imposible':'0 por ahora'):'0'):fmt(w[l],3),empty&&mark>.5?(dead(l)>.5?C.red:C.gold):ink,15,'end'));
  });
  const H=-sum(w.map(p=>p>0?p*Math.log2(p):0));
  r+=op(clamp(fall-1),line(30,240,392,240,C.line,1.2)+label(30,265,'Entropía de la ley final',C.ink,16,'start')+label(392,265,bits(H),C.gold,16,'end'));
  return [frame(Y>.5?'Dos preguntas distintas':'La misma pregunta dos veces',a,prune>.5?(Y>.5?'La poda no encuentra nada que borrar':'Sin las ramas imposibles'):''),frame('Historias y pesos',r,'')];
 },
 read({q2,z,cut}){
  if(q2[1]<.5)return cut[1]>.5?'Quedan <b>dos hojas equiprobables</b>. Podar no cambió la ley y repetir X aporta 0 bits.':'Las historias contradictorias tienen <b>fibra vacía</b>. Ninguna ley puede darles peso.';
  return z===0||z===1?`La hoja «sí, ${z?'sí':'no'}» pesa cero con esta ley, pero otra ley podría alcanzarla. <b>No está muerta</b>.`:'Las cuatro historias son posibles. <b>No hay nada que podar</b>.';
 },
 goal:({q2,z,cut})=>q2[1]>.5&&(z===0||z===1)&&cut[1]>.5
});

// Dos árboles para las mismas cuatro hojas. La gráfica compara su costo medio con la entropía.
const root=[210,58],flat={I:[108,132],J:[312,132],A:[56,212],B:[160,212],C:[260,212],D:[364,212]},tall={I:[246,116],J:[302,170],A:[96,116],B:[186,170],C:[244,224],D:[360,224]};
const lucky=list(40,i=>((i+.5)*.6180339887)%1),costs=[()=>2,p=>2.5-1.5*p],floor=p=>h2(p)+1.5*(1-p);
const strategy=scene({
 params:[pick('tr','Árbol',['Equilibrado','Salida temprana']),range('p','Peso de A',0,1,1/60,v=>fmt(v,3))],action:{name:'Buscar 40 veces',key:'sim',ms:5200},
 start:{tr:[1,0],p:.5,sim:0,c1:0,c2:0,hh:0},free:{sim:0,c1:1,c2:1,hh:1},poster:4,
 beats:[
  {ms:5000,to:{sim:u=>u,c1:1},win:{c1:[.7,1]}},
  {ms:2600,to:{tr:[0,1],sim:0,c2:1},win:{sim:[0,.05],c2:[.6,1]}},
  {ms:5000,to:{sim:u=>u}},
  {ms:3400,to:{sim:0,p:.1},win:{sim:[0,.05],p:[.1,1]}},
  {ms:3000,to:{p:1/3}},
  {ms:4200,to:{hh:1,p:.5},win:{hh:[0,.5],p:[.5,1]}}
 ],
 draw({tr,p,sim,c1,c2,hh}){
  const t=tr[1],m=[p,(1-p)/2,(1-p)/4,(1-p)/4],at=Object.fromEntries(Object.keys(flat).map(k=>[k,mid(flat[k],tall[k],t)])),pa=mid(at.I,root,t),pj=mid(root,at.I,t);
  const edges=[[root,at.I,lerp(m[0]+m[1],1-m[0],t),C.blue],[pa,at.A,m[0],C.blue],[at.I,at.B,m[1],C.blue],[pj,at.J,m[2]+m[3],C.violet],[at.J,at.C,m[2],C.violet],[at.J,at.D,m[3],C.violet]];
  let a=edges.map(([[x,y],[X,Y],w,c])=>link(x,y,X,Y,w>.002?c:C.gray,1.4+6*w,w>.002?'':'4 5')).join('');
  a+=dot(...at.I,7,C.blue)+dot(...at.J,7,C.violet)+dot(...root,10,C.yellow,C.ink,2);
  a+=['A','B','C','D'].map((k,i)=>node(at[k][0],at[k][1]+2,k,i<2?C.blue:C.vt,i<2?C.b:C.v,15,16)+label(at[k][0],at[k][1]+35,fmt(m[i],3),i<2?C.blue:C.vt,14)).join('');
  const early=t>.5,routes={A:early?[root,at.A]:[root,at.I,at.A],B:[root,at.I,at.B],C:early?[root,at.I,at.J,at.C]:[root,at.J,at.C],D:early?[root,at.I,at.J,at.D]:[root,at.J,at.D]};
  let asked=0,done=0;
  if(sim>0)lucky.forEach((u,i)=>{
   const k=u<m[0]?'A':u<m[0]+m[1]?'B':u<m[0]+m[1]+m[2]?'C':'D',r=routes[k],s=(sim-i/40*.66)/.11;
   if(s<=0)return;
   const leg=Math.floor(s),n=r.length-1;
   if(s>=n){asked+=n;done++;return}
   a+=dot(...onLink(...r[leg],...r[leg+1],ease(s-leg)),5.4,C.yellow,C.ink,1.3);
  });
  const {x,y,art}=axes({y1:2.5,xt:[0,.25,.5,.75,1],yt:[0,.5,1,1.5,2,2.5],margin:[46,46,384,226],xLabel:'p'});
  const L=[2,costs[1](p)],Hh=floor(p);
  let r=art+line(x(p),y(0),x(p),y(2.5),C.gray,1.2,'5 5');
  r+=op(c1,curve(q=>[x(q),y(2)],0,1,C.blue,early?2.2:4,2)+tag(x(.86),y(2)-11,'equilibrado',C.blue,14));
  r+=op(c2,curve(q=>[x(q),y(costs[1](q))],0,1,C.violet,early?4:2.2,2)+tag(x(.8),y(costs[1](.8))-13,'temprana',C.vt,14));
  r+=op(hh,curve(q=>[x(q),y(floor(q))],0,1,C.ink,3,120)+tag(x(.17),y(floor(.17))+27,'entropía',C.ink,14)+dot(x(p),y(Hh),6,C.ink));
  r+=op(c1,dot(x(p),y(2),early?5:7,C.blue))+op(c2,dot(x(p),y(L[1]),early?7:5,C.violet));
  const now=L[early?1:0];
  return [frame(early?'Una salida temprana':'Árbol equilibrado',a,sim>0?`${done} búsquedas, ${done?fmt(asked/done):'0,00'} preguntas en promedio`:`${fmt(now,3)} preguntas en promedio`),frame('Costo medio según el peso de A',r,hh>.5?`Entropía ${fmt(Hh,3)}, costo ${fmt(now,3)}`:'Preguntas por búsqueda')];
 },
 read({p}){const L=costs[1](p),gap=Math.abs(2-L),nu=Math.abs(gap-1)<1e-9?'pregunta':'preguntas';return `Ambos árboles aportan <b>${bits(floor(p))}</b>. ${gap<1e-9?'Los dos requieren exactamente <b>2 preguntas en promedio</b>.':`La salida temprana ${L<2?'ahorra':'cuesta'} ${fmt(gap,3)} ${nu} ${L>2?'más ':''}en promedio.`}`},
 goal:({p,tr})=>tr[1]>.5&&Math.abs(p-.5)<1e-6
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

return {catalogue};
})();
mod.figuras=(()=>{
// Reproductor de escenas: explicación por pasos, controles directos y reto comprobable.
const {motion,setPlaying}=mod.portada;
const {C,xml,clamp,ease,W,H,valueAt,indexOf,which,hot}=mod.dibujo;
const {mix,same}=mod.guion;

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
function initialPanel(name,scene,{icons,question,script,challenge}){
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

function mount(catalogue,stopCover,store){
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

return {initialPanel,mount};
})();
mod.piedra=(()=>{
// La piedra y las ocho cajas. Cada respuesta aporta −log₂ de su probabilidad y la suma no depende del camino.
const {C,clamp,lerp,ease,h2,fmt,bits,list,sum,txt,label,tag,rect,dot,path,line,op,halo,frame,chip,brace}=mod.dibujo;
const {motion}=mod.portada;

const X=i=>42+48*i,floorY=226,colH=120;
const law=p=>list(8,i=>(i<4?p:1-p)/4);
const braces=a=>'{'+a.map(i=>i+1).join(', ')+'}';
const fresh=()=>({alive:Array(8).fill(1),pick:Array(8).fill(0),mass:law(.5),found:0,rows:[]});
// v es el estado visible: pesos de 0 a 1 para poder pasar de un turno al siguiente sin saltos.
function drawStone(v,stone,p){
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
function stonePanel(icons){
 const [a,b]=drawStone(fresh(),0,.5);
 return `<div class="lab-main"><div class="lab-art"><div class="panel"><div class="tinta">${a}</div></div><div class="panel"><div class="tinta">${b}</div></div></div>
<div class="juego"><p class="juego-voz" aria-live="polite">Pulsa las cajas por las que quieras preguntar o usa un atajo.</p>
<div class="juego-mando"><button type="button" class="ts-button preguntar" disabled>Preguntar</button><button type="button" class="lanzar" data-pide="mitad">La mitad</button><button type="button" class="lanzar" data-pide="una">Una sola</button><button type="button" class="lanzar otra">${icons.reset}<span>Esconder otra vez</span></button><button type="button" class="lanzar ejemplo">${icons.play}<span>Ver dos partidas</span></button></div></div>
<div class="explora"><h3>Explora</h3><div class="mandos"><div class="lab-range"><label for="piedra-p">Peso de la mitad izquierda</label><input id="piedra-p" type="range" min="4" max="96" step="1" value="50" style="--filled:50%"><output for="piedra-p">0,50</output></div><p class="lab-read" aria-live="off">Con las ocho cajas igual de probables, encontrar la piedra vale siempre 3 bits.</p></div></div>
<div class="reto"><h3>Reto</h3><p><span class="meta">Termina dos partidas con distinto número de preguntas y la misma suma de bits.</span> <span class="logro" hidden>${icons.check}El camino cambia cuántas preguntas haces, pero no cuánta información recibes. Eso es la regla de la cadena.</span></p></div></div>`;
}
function mountStone(store){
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


return {law,fresh,drawStone,stonePanel,mountStone};
})();
mod.mapa=(()=>{
// Mapa de las 26 lecciones. Las líneas son capítulos y los arcos indican qué lección prepara a otra.
const {xml,rn}=mod.dibujo;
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
function mapMarkup(lessons,chapters){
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
function mountMap(solved,challenges){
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

return {mapMarkup,mountMap};
})();
mod.curso=(()=>{
const {pintar}=mod.dibujo;
const {cover,pintarPortada}=mod.portada;
const {mount}=mod.figuras;
const {catalogue}=mod.catalogo;
const {mountStone}=mod.piedra;
const {mountMap}=mod.mapa;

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


return {};
})();
})();
