// Dibujo en coordenadas de la lámina. Cada panel cabe en un ancho de 420 unidades.
export const C={ink:'#1c1932',muted:'#53556c',line:'#d1d6e5',light:'#edeff7',blue:'#1d52c8',b:'#dceaff',violet:'#722fc3',v:'#ede1ff',gold:'#805600',goldLine:'#b17d00',yellow:'#ffda24',y:'#fff1a3',gray:'#eef0f5',white:'#fff'};
export const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const rn=x=>Math.round(x*100)/100;
export const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const txt=(x,y,s,color=C.ink,size=17,anchor='middle',extra='')=>`<text x="${rn(x)}" y="${rn(y)}" fill="${color}" text-anchor="${anchor}" font-size="${size}" ${extra}>${xml(s)}</text>`;
export const label=(x,y,s,color=C.ink,size=17,anchor='middle')=>txt(x,y,s,color,size,anchor,'font-weight="600"');
export const mathText=(x,y,s,color=C.ink,size=21,anchor='middle')=>txt(x,y,s,color,size,anchor,'class="rm"');
export const rect=(x,y,w,h,fill=C.white,stroke='none',sw=1,r=0)=>`<rect x="${rn(x)}" y="${rn(y)}" width="${rn(w)}" height="${rn(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
export const dot=(x,y,r=4,fill=C.ink,stroke=C.white,w=1.5)=>`<circle cx="${rn(x)}" cy="${rn(y)}" r="${rn(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
export const path=(d,stroke=C.ink,width=1.5,fill='none',dash='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" fill="${fill}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
export const chain=(ps,c=C.ink,w=1.5,fill='none',dash='')=>path('M'+ps.map(([x,y])=>rn(x)+' '+rn(y)).join('L')+(fill==='none'?'':'Z'),c,w,fill,dash);
export const line=(x,y,X,Y,c,w,dash='')=>chain([[x,y],[X,Y]],c,w,'none',dash);
export const curve=(fn,a,b,c=C.blue,w=2.7,n=90,dash='')=>chain(Array.from({length:n+1},(_,i)=>fn(a+(b-a)*i/n)),c,w,'none',dash);
export function arrow(x,y,a,b,c=C.ink,w=1.6,margin=0,head=8,dash=''){
 const t=Math.atan2(b-y,a-x),cos=Math.cos(t),sin=Math.sin(t);
 x+=margin*cos;y+=margin*sin;a-=margin*cos;b-=margin*sin;
 return line(x,y,a-cos*2,b-sin*2,c,w,dash)+tip(a,b,t,c,head);
}
export function tip(x,y,t,c=C.ink,head=8){
 const wing=d=>[x-head*Math.cos(t+d),y-head*Math.sin(t+d)];
 return chain([wing(.42),[x,y],wing(-.42)],c,.9,c);
}
export const link=(x,y,a,b,c=C.ink,w=1.6)=>path(`M${rn(x)} ${rn(y)}C${rn(x)} ${rn((b+y)*.5)} ${rn(a)} ${rn((b+y)*.5)} ${rn(a)} ${rn(b)}`,c,w);
export const frame=(title,body,foot='',h=290)=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${xml(title+(foot?'. '+foot:''))}" viewBox="0 0 420 ${h}"><title>${xml(title)}</title>${label(210,23,title,C.ink,18)}${body}${foot?txt(210,h-11,foot,C.muted,16):''}</svg>`;
export const node=(x,y,name,color=C.blue,bg=C.b,r=19,size=18)=>dot(x,y,r,bg,color,1.6)+txt(x,y+size*.34,name,color,size);
export function rgb(a,b,t){
 const comp=k=>Math.round((1-t)*parseInt(a.slice(k,k+2),16)+t*parseInt(b.slice(k,k+2),16)).toString(16).padStart(2,'0');
 return '#'+[1,3,5].map(comp).join('');
}
export const heat=(amount,c=C.blue)=>rgb('#f4f6f8',c,Math.max(0,Math.min(1,amount)));
// Elegir el contraste sobre el color resultante, incluso en una mezcla intermedia.
export function onHeat(fill){
 const l=[.2126,.7152,.0722].reduce((s,w,i)=>{
  const v=parseInt(fill.slice(2*i+1,2*i+3),16)/255;
  return s+w*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 },0);
 return l<.179?'#ffffff':l<.236?'#000000':C.ink;
}
export function axes({x0=0,x1=1,y0=0,y1=1,xt=[0,.25,.5,.75,1],yt=[0,.25,.5,.75,1],margin=[51,45,386,223],xLabel='',yLabel='',xFmt=axisNum,yFmt=axisNum}={}){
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
export function bars(entries,top=1,from=60,spacing=64){
 const l=30,r=391;let art='';
 for(const [i,[name,num,value,c=C.blue]] of entries.entries()){
  const y=from+i*spacing;
  const fill=c===C.gold?C.yellow:c;
  art+=txt(l,y,name,C.ink,16,'start')+label(r,y,value,c,16,'end')+rect(l,y+10,r-l,14,C.light,'none',0,2)+rect(l,y+10,Math.max(0,(r-l)*num/top),14,fill,fill===C.yellow&&num>0?C.goldLine:'none',.88,2);
 }
 return art;
}
export const unit=(n,one='bit',many='bits')=>Math.abs(n-1)<1e-9?one:many;
export const choice=(name,min,max,step,value,print)=>({name,min,max,step,value,print});
export const pct=(name='Probabilidad p',initial=50)=>choice(name,0,100,1,initial,n=>String((n/100).toFixed(2)).replace('.',','));
export const controls=(steps,ranges,draw,start=0)=>({steps,ranges,draw,start});
