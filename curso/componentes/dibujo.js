// Dibujo en coordenadas de la lámina. Cada panel mide 420 por 300 unidades y devuelve texto SVG.
// El azul y el violeta se eligieron para que también los distingan lectores con daltonismo.
const claro={paper:'#ffffff',ink:'#1c1932',muted:'#53556c',line:'#d1d6e5',light:'#edeff7',faint:'#f7f8fc',blue:'#1546ad',b:'#dbe7ff',violet:'#9446fa',vt:'#7427dd',v:'#efe4ff',gold:'#805600',goldLine:'#b17d00',yellow:'#ffda24',y:'#fff1a3',gray:'#8791a5',red:'#bf2c48',r:'#ffe6ea',green:'#1e7b4f',g:'#e0f4e9',heat:'#f4f6fa',card:'#ffffff',pip:'#1c1932',heart:'#bf2c48',negra:'negra',Negro:'Negro'};
const oscuro={paper:'#14142b',ink:'#f1f0fb',muted:'#b4b5cd',line:'#393b60',light:'#24254a',faint:'#1a1b36',blue:'#6a8ffb',b:'#1a2654',violet:'#e0b0ff',vt:'#e3b9ff',v:'#40245e',gold:'#f0c75a',goldLine:'#d9a520',yellow:'#ffda24',y:'#4b3f16',gray:'#8b8fb4',red:'#ff8398',r:'#4b1d2e',green:'#6cd6a0',g:'#173f31',heat:'#23244a',card:'#f1f0fb',pip:'#1c1932',heart:'#bf2c48',negra:'blanca',Negro:'Blanco'};
// La tinta principal es negra de día y blanca de noche. Los textos que la nombran cambian con ella.
export const C={...claro};
export const pintar=noche=>Object.assign(C,noche?oscuro:claro);
export const W=420;
export const H=300;
export const PI=Math.PI;

// Números y texto
export const rn=x=>Math.round(x*100)/100;
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>t<=0?0:t>=1?1:t<.5?4*t*t*t:1-((2-2*t)**3)/2;
export const phase=(u,a,b)=>ease((u-a)/(b-a));
export const h2=p=>p<=0||p>=1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p);
export const fmt=(v,n=2)=>(Math.abs(v)<.5*10**(-n)?0:v).toFixed(n).replace('.',',').replace('-','−');
export const natural=t=>String(rn(t)).replace('-','−').replace('.',',');
export const unit=(n,one='bit',many='bits')=>Math.abs(n-1)<5e-4?one:many;
export const bits=(x,n=3)=>fmt(x,n)+' '+unit(x);
export const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
export const sum=a=>a.reduce((x,y)=>x+y,0);
export const hot=(k,n)=>list(n,i=>i===k?1:0);
export const which=w=>w.reduce((k,x,i)=>x>w[k]?i:k,0);
export const blend=(w,fn)=>w.reduce((s,x,i)=>x?s+x*fn(i):s,0);

// Trazos
export const txt=(x,y,s,color=C.ink,size=17,anchor='middle',extra='')=>`<text x="${rn(x)}" y="${rn(y)}" fill="${color}" text-anchor="${anchor}" font-size="${size}"${extra?' '+extra:''}>${xml(s)}</text>`;
export const label=(x,y,s,color=C.ink,size=17,anchor='middle')=>txt(x,y,s,color,size,anchor,'font-weight="600"');
// Rótulo con borde del color del papel, para leerlo encima de una curva.
export const tag=(x,y,s,color=C.ink,size=16,anchor='middle')=>txt(x,y,s,color,size,anchor,`font-weight="600" stroke="${C.paper}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
export const mathText=(x,y,s,color=C.ink,size=21,anchor='middle')=>txt(x,y,s,color,size,anchor,'class="rm"');
export const mathTag=(x,y,s,color=C.ink,size=21,anchor='middle')=>txt(x,y,s,color,size,anchor,`class="rm" stroke="${C.paper}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
export const rect=(x,y,w,h,fill=C.paper,stroke='none',sw=1,r=0)=>w<=0||h<=0?'':`<rect x="${rn(x)}" y="${rn(y)}" width="${rn(w)}" height="${rn(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
export const dot=(x,y,r=4,fill=C.ink,stroke=C.paper,w=1.5)=>r<=0?'':`<circle cx="${rn(x)}" cy="${rn(y)}" r="${rn(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
export const path=(d,stroke=C.ink,width=1.5,fill='none',dash='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${rn(width)}" stroke-linejoin="round" stroke-linecap="round" fill="${fill}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
export const chain=(ps,c=C.ink,w=1.5,fill='none',dash='')=>ps.length<2?'':path('M'+ps.map(([x,y])=>rn(x)+' '+rn(y)).join('L')+(fill==='none'?'':'Z'),c,w,fill,dash);
export const line=(x,y,X,Y,c=C.ink,w=1.5,dash='')=>chain([[x,y],[X,Y]],c,w,'none',dash);
export const sample=(fn,a,b,n=60)=>list(n+1,i=>fn(a+(b-a)*i/n));
export const curve=(fn,a,b,c=C.blue,w=2.7,n=90,dash='')=>b<=a?'':chain(sample(fn,a,b,n),c,w,'none',dash);
export const op=(o,body)=>o<=.004||!body?'':o>=.996?body:`<g opacity="${rn(o)}">${body}</g>`;
export const move=(x,y,body,s=1,r=0)=>`<g transform="translate(${rn(x)} ${rn(y)})${s===1?'':' scale('+Math.round(s*1000)/1000+')'}${r?' rotate('+rn(r)+')':''}">${body}</g>`;
export const halo=(x,y,r,c=C.yellow,o=.32)=>o<=.004||r<=0?'':`<circle cx="${rn(x)}" cy="${rn(y)}" r="${rn(r)}" fill="${c}" opacity="${rn(o)}"/>`;
export function tip(x,y,t,c=C.ink,head=8){
 const wing=d=>[x-head*Math.cos(t+d),y-head*Math.sin(t+d)];
 return chain([wing(.42),[x,y],wing(-.42)],c,.9,c);
}
export function arrow(x,y,a,b,c=C.ink,w=1.6,margin=0,head=8,dash=''){
 const l=Math.hypot(a-x,b-y);
 if(l<2*margin+2)return '';
 const t=Math.atan2(b-y,a-x),cos=Math.cos(t),sin=Math.sin(t);
 x+=margin*cos;y+=margin*sin;a-=margin*cos;b-=margin*sin;
 return line(x,y,a-cos*Math.min(3,l/3),b-sin*Math.min(3,l/3),c,w,dash)+tip(a,b,t,c,Math.min(head,l*.6));
}
export const link=(x,y,a,b,c=C.ink,w=1.6,dash='')=>path(`M${rn(x)} ${rn(y)}C${rn(x)} ${rn((b+y)*.5)} ${rn(a)} ${rn((b+y)*.5)} ${rn(a)} ${rn(b)}`,c,w,'none',dash);
// Punto a la fracción u de la misma curva que dibuja link.
export function onLink(x,y,a,b,u){
 const m=(y+b)/2,v=1-u,k=[v*v*v,3*v*v*u,3*v*u*u,u*u*u];
 return [k[0]*x+k[1]*x+k[2]*a+k[3]*a,k[0]*y+k[1]*m+k[2]*m+k[3]*b];
}
const lengths=ps=>{const l=[0];for(let i=1;i<ps.length;i++)l[i]=l[i-1]+Math.hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]);return l};
export function along(ps,u){
 const l=lengths(ps),goal=clamp(u)*l.at(-1);
 let i=1;while(i<ps.length-1&&l[i]<goal)i++;
 const t=l[i]===l[i-1]?0:(goal-l[i-1])/(l[i]-l[i-1]);
 return [lerp(ps[i-1][0],ps[i][0],t),lerp(ps[i-1][1],ps[i][1],t)];
}
export function partial(ps,u){
 if(u>=1)return ps;
 if(u<=0)return [];
 const l=lengths(ps),goal=u*l.at(-1);
 return ps.filter((_,i)=>l[i]<goal).concat([along(ps,u)]);
}
export const mid=(p,q,t=.5)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)];
export const node=(x,y,name,color=C.blue,bg=C.b,r=19,size=18)=>dot(x,y,r,bg,color,1.6)+txt(x,y+size*.34,name,color,size);
export function chip(x,y,s,color=C.ink,bg=C.light,size=15,anchor='middle'){
 const w=String(s).length*size*.53+20,h=size+13,l=anchor==='start'?x:anchor==='end'?x-w:x-w/2;
 return rect(l,y-h/2,w,h,bg,'none',0,h/2)+label(l+w/2,y+size*.35,s,color,size);
}
export const ok=(x,y,c=C.green,r=11)=>dot(x,y,r,c,C.paper,1.5)+path(`M${rn(x-r*.42)} ${rn(y)}l${rn(r*.32)} ${rn(r*.34)} ${rn(r*.52)} ${rn(-r*.66)}`,C.paper,2.1);
export const no=(x,y,c=C.red,r=11)=>dot(x,y,r,c,C.paper,1.5)+path(`M${rn(x-r*.35)} ${rn(y-r*.35)}l${rn(r*.7)} ${rn(r*.7)}m0 ${rn(-r*.7)}l${rn(-r*.7)} ${rn(r*.7)}`,C.paper,2.1);
// Corchete horizontal bajo un grupo.
export const brace=(x,X,y,c=C.muted,h=6)=>path(`M${rn(x)} ${rn(y)}v${h}H${rn(X)}v${-h}`,c,1.3);

// Color
export function rgb(a,b,t){
 const comp=k=>Math.round((1-t)*parseInt(a.slice(k,k+2),16)+t*parseInt(b.slice(k,k+2),16)).toString(16).padStart(2,'0');
 return '#'+[1,3,5].map(comp).join('');
}
export const heat=(amount,c=C.blue)=>rgb(C.heat,c,clamp(amount));
// Elige el contraste sobre el color resultante, incluso en una mezcla intermedia.
const lum=fill=>[.2126,.7152,.0722].reduce((s,w,i)=>{const v=parseInt(fill.slice(2*i+1,2*i+3),16)/255;return s+w*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)},0);
export function onHeat(fill){
 const l=lum(fill),dark=(l+.05)/.05,light=1.05/(l+.05),soft=(l+.05)/(lum('#1c1932')+.05);
 return soft>=4.6?'#1c1932':light>=dark?'#ffffff':'#000000';
}

// Panel, ejes y barras
export const frame=(title,body,foot='',h=H)=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${xml(title+(foot?'. '+foot:''))}" viewBox="0 0 420 ${h}">${label(210,22,title,C.ink,18)}${body}${foot?txt(210,h-10,foot,C.muted,16):''}</svg>`;
const axisNum=t=>String(rn(t)).replace('.',',').replace('-','−');
export function axes({x0=0,x1=1,y0=0,y1=1,xt=[0,.25,.5,.75,1],yt=[0,.25,.5,.75,1],margin=[51,45,386,229],xLabel='',yLabel='',xFmt=axisNum,yFmt=axisNum,grid=true}={}){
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
export function bars(entries,top=1,from=60,spacing=64){
 const l=30,r=391;
 return entries.map(([name,num,value,c=C.blue,o=1],i)=>{
  const y=from+i*spacing,ink=c===C.violet?C.vt:c===C.yellow?C.gold:c;
  return op(o,txt(l,y,name,C.ink,16,'start')+label(r,y,value,ink,16,'end')+rect(l,y+10,r-l,14,C.light,'none',0,3)+rect(l,y+10,(r-l)*clamp(num/top),14,c,c===C.yellow?C.goldLine:'none',.88,3));
 }).join('');
}

// Controles de una escena. Los deslizadores guardan el índice entero y así no acumulan redondeo.
export const range=(key,name,min,max,step,print=v=>fmt(v))=>({type:'range',key,name,min,max,step,print,count:Math.round((max-min)/step)});
export const pick=(key,name,options)=>({type:'pick',key,name,options});
export const valueAt=(p,i)=>Math.round((p.min+i*p.step)*1e9)/1e9;
export const indexOf=(p,v)=>clamp(Math.round((v-p.min)/p.step),0,p.count);
