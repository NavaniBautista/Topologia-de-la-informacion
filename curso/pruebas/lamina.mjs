import {writeFileSync as write, mkdirSync} from 'node:fs';
import {render} from '../soporte.mjs';
mkdirSync('.vistas',{recursive:true});
globalThis.matchMedia=()=>({matches:true});
const {plate,sphere,tree}=await import('../componentes/portada.js');
const {h2,fmt}=await import('../componentes/dibujo.js');
const p=Number(process.argv[2]??.75);
const diagrams=[plate,sphere,tree].map((fn,i)=>`<g transform="translate(${29+370*i} 91)">
<text class="name" y="-51" x="175">${['Clásico','Cuántico','Dinámico'][i]}</text>
<text class="sub" y="-28" x="175">${['Partición del espacio','Estado de un cúbit','Árbol de observaciones'][i]}</text>${render(fn,p)}
<text x="175" y="296" class="equation">${['H(X)','S(ρ)','H(T)'][i]} = ${fmt(h2(p)+(i===2?2:0))} bits</text></g>`);
write('.vistas/lamina.svg',`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1150" height="415" viewBox="0 0 1150 415"><rect width="1150" height="415" fill="white"/><style>text{text-anchor:middle}.name{font:700 20px Figtree}.sub{font:16px Figtree;fill:#595d65}.equation{font:20px 'Latin Modern Roman'}</style>${diagrams.join('')}</svg>`);
for(let k=0;k<=100;k++)for(const fn of [plate,sphere,tree]) render(fn,k/100);
console.log('Tres modelos, 101 probabilidades cada uno.');
