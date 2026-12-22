// Una escena es una función pura del estado. El guion solo dice a qué estado se llega en cada paso.
// Así cada cuadro se puede recorrer, imprimir y comprobar sin ejecutar la animación.
import {lerp,clamp,ease} from './dibujo.js';

export const mix=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>lerp(x,b[i],t)):lerp(a,b,t);
export const same=(a,b)=>Array.isArray(a)?a.every((x,i)=>Math.abs(x-b[i])<1e-6):Math.abs(a-b)<1e-6;

export function scene(def){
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
