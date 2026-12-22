// Hoja de contacto de las escenas. Uso: node pruebas/hoja.mjs topos kernel glue > .vistas/hoja.html
import {pintar,C} from '../componentes/dibujo.js';
const [file,...only]=process.argv.slice(2).filter(x=>!x.startsWith('--'));
const night=process.argv.includes('--noche'),dense=process.argv.includes('--medio');
pintar(night);
const module=await import('../componentes/'+file+'.js'),scenes=Object.values(module).find(x=>typeof x==='object');
let html='';
for(const [name,s] of Object.entries(scenes)){
 if(only.length&&!only.includes(name))continue;
 const cells=[['inicio',s.start],...s.beats.flatMap((_,i)=>[...(dense?[[`${i+1} a medias`,s.at(i,.5)]]:[]),[`${i+1}`,s.at(i,1)]]),['explorar',{...s.base,...s.open}]];
 html+=`<h2>${name}</h2><div class="fila">${cells.map(([t,S])=>`<div class="celda"><small>${t}${t==='explorar'?' · '+s.read(S):''}</small><div class="par">${s.draw(S).join('')}</div></div>`).join('')}</div>`;
}
console.log(`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="../../docs/css/font.css"><style>@font-face{font-family:LM;src:url(../../docs/css/fonts/lmroman12-regular.otf)}body{margin:12px;background:${C.paper};color:${C.ink};font:13px Figtree}h2{margin:14px 0 4px}.fila{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.celda{border:1px solid ${C.line};padding:4px}.par{display:grid;grid-template-columns:1fr 1fr;gap:6px}svg{width:100%;height:auto;font-family:Figtree;overflow:visible}svg text.rm{font-family:LM}</style>${html}`);
