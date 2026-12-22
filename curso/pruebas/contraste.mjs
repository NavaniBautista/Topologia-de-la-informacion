// Contraste de textos y rellenos de las láminas en modo claro y noche. También separa los dos colores principales con daltonismo.
import assert from 'node:assert/strict';
import {C,heat,onHeat,pintar} from '../componentes/dibujo.js';

const linear=color=>[1,3,5].map(i=>{const x=parseInt(color.slice(i,i+2),16)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});
const luminance=color=>{const [r,g,b]=linear(color);return .2126*r+.7152*g+.0722*b};
const ratio=(a,b)=>{const [x,y]=[luminance(a),luminance(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
let min=Infinity,samples=0;
function check(fg,bg,least=4.5,name=''){
 const r=ratio(fg,bg);
 assert(r>=least,`Contraste insuficiente de ${name} ${fg} sobre ${bg} (${r.toFixed(2)})`);
 if(least>=4.5)min=Math.min(min,r);
 samples++;
}
// Simulación de Machado, Oliveira y Fernandes (2009) y distancia en OKLab.
const deficits=[[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]]];
const lab=([r,g,b])=>{const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
const distance=(a,b,M)=>{const see=c=>lab(M?M.map(r=>Math.max(0,Math.min(1,r[0]*c[0]+r[1]*c[1]+r[2]*c[2]))):c),x=see(linear(a)),y=see(linear(b));return 100*Math.hypot(...x.map((v,i)=>v-y[i]))};
let closest=Infinity;
for(const night of [false,true]){
 pintar(night);
 for(const end of [C.blue,C.violet])for(let i=0;i<=1000;i++){const fill=heat(i/1000,end);check(onHeat(fill),fill,4.5,'casilla')}
 for(const key of ['ink','muted','blue','vt','gold','red','green'])for(const bg of ['paper','faint'])check(C[key],C[bg],4.5,key+' en '+bg);
 for(const [fg,bg] of [['blue','b'],['vt','v'],['gold','y'],['red','r'],['green','g'],['ink','y'],['ink','light'],['ink','b'],['ink','v'],['blue','light'],['vt','light'],['pip','card'],['heart','card']])check(C[fg],C[bg],4.5,fg+' en '+bg);
 for(const key of ['blue','violet','goldLine','gray','red','green'])check(C[key],C.paper,3,key);
 for(const M of [null,...deficits])for(const [a,b] of [['blue','violet'],['blue','goldLine'],['violet','goldLine']]){
  const d=distance(C[a],C[b],M);assert(d>=(M?8:15),`${a} y ${b} se confunden (${d.toFixed(1)}) ${night?'de noche':''}`);closest=Math.min(closest,d);samples++;
 }
}
pintar(false);
console.log(samples,'pares de colores comprobados en las láminas. Contraste mínimo de texto',min.toFixed(2)+'. Distancia mínima con daltonismo',closest.toFixed(1));
