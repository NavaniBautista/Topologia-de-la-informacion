// Recorre todas las escenas cuadro por cuadro, sus controles y sus retos. También guarda la lámina inicial de cada una.
import {catalogue} from '../componentes/catalogo.js';
import {pintar,valueAt,hot,H} from '../componentes/dibujo.js';
import {writeFileSync as write,mkdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
mkdirSync('.vistas',{recursive:true});
const names=process.argv.slice(2),script=readFileSync('contenido/guiones.txt','utf8');
let frames=0,states=0,beats=0;
const bad=/NaN|Infinity|undefined|null|<script|<foreignObject|(?:width|height|r)="-/;
function check(scene,S,where){
 const art=scene.draw(S),read=scene.read(S);
 assert.equal(art.length,2,where);
 for(const svg of art){
  assert(svg.startsWith('<svg ')&&svg.endsWith('</svg>'),where);
  const wrong=svg.match(bad);assert(!wrong,`${where} contiene ${wrong?.[0]} cerca de ${svg.slice(Math.max(0,wrong?.index-60),wrong?.index+40)}`);
  for(const tag of ['g','text'])assert.equal(svg.split('<'+tag+' ').length,svg.split('</'+tag+'>').length,where+' etiqueta '+tag);
 }
 assert(read.length>20&&!bad.test(read),where+' '+read);
 for(const h of scene.handles){const at=h.at(S);if(at)assert(at[0]>-12&&at[0]<432&&at[1]>-12&&at[1]<(h.height||H)+12,where+' asa '+h.name+' en '+at)}
 if(scene.spots)for(const z of scene.spots(S))assert(z.label&&z.r>=11&&z.x>0&&z.x<420,where);
 return art;
}
const options=p=>p.type==='pick'?p.options.map((_,i)=>hot(i,p.options.length)):Array.from({length:p.count+1},(_,i)=>valueAt(p,i));
const few=p=>{const all=options(p);return all.length<=5?all:[0,.13,.25,.5,.62,.75,1].map(t=>all[Math.round(t*(all.length-1))])};
const product=(lists,limit)=>lists.reduce((acc,l)=>acc.flatMap(a=>l.map(x=>[...a,x])).slice(0,limit),[[]]);
for(const night of [false,true])for(const [name,scene] of Object.entries(catalogue)){
 if(names.length&&!names.includes(name))continue;
 pintar(night);
 // Relato. Sin movimiento, cada paso debe mostrar un cuadro distinto del anterior.
 let previous=null;
 for(const [i,b] of scene.beats.entries()){
  assert(b.ms>=900&&b.ms<=8000,`${name} paso ${i+1} dura ${b.ms}`);
  for(let k=0;k<=24;k++){check(scene,scene.at(i,k/24),`${name} paso ${i+1} en ${k}/24`);frames++}
  for(const [key,v] of Object.entries(scene.at(i,1)))assert.deepEqual(v,scene.states[i][key]);
  const still=scene.draw(scene.still(i)).join('');
  assert.notEqual(still,previous,`${name} paso ${i+1} no cambia nada cuando se reduce el movimiento`);previous=still;
 }
 // Exploración
 const free={...scene.base,...scene.open},{params,loose}=scene;
 check(scene,free,name+' libre');
 for(const p of params)for(const v of options(p)){check(scene,{...free,[p.key]:v},`${name} ${p.key}=${v}`);states++}
 for(const values of product(params.map(few),1500)){check(scene,{...free,...Object.fromEntries(params.map((p,i)=>[p.key,values[i]]))},name+' '+values.join(' '));states++}
 for(const h of scene.handles)for(let x=-40;x<=460;x+=50)for(let y=-40;y<=340;y+=38){
  const patch=h.set(free,x,y);for(const v of Object.values(patch))assert(Number.isFinite(v),name+' '+h.name);
  check(scene,{...free,...patch},`${name} arrastrar ${h.name}`);states++;
 }
 for(const h of scene.handles)for(const d of [[-1,0],[1,0],[0,1],[0,-1]])check(scene,{...free,...h.key(free,...d)},name+' teclas');
 if(scene.spots)for(const z of scene.spots(free)){assert(z.patch,name);check(scene,{...free,...z.patch},name+' zona '+z.label);states++}
 if(scene.action)for(let k=0;k<=30;k++){const [a,z]=scene.action.span||[0,1];check(scene,{...free,[scene.action.key]:a+(z-a)*k/30},name+' '+scene.action.name);frames++}
 // El reto no puede venir resuelto y debe tener solución con los controles disponibles.
 assert(!scene.goal(free),name+' ya trae resuelto el reto');
 const start=script.indexOf('\n# '+name+'\n'),part=script.slice(start,script.indexOf('\n# ',start+3)>0?script.indexOf('\n# ',start+3):undefined);
 assert(start>=0&&part.includes('\n* '),'Falta el relato de '+name);
 assert.equal(part.split('\n- ').length-1,scene.beats.length,name);
 let solved=product(params.map(options),400000).some(values=>scene.goal({...free,...Object.fromEntries(params.map((p,i)=>[p.key,values[i]]))}));
 if(!solved&&scene.spots){
  // Búsqueda en anchura por las zonas que se pulsan.
  let level=[free];const seen=new Set();
  for(let d=0;d<4&&!solved;d++){
   const next=[];
   for(const S of level)for(const z of scene.spots(S)){const T={...S,...z.patch},id=JSON.stringify(z.patch);if(seen.has(id))continue;seen.add(id);if(scene.goal(T))solved=true;next.push(T)}
   level=next;
  }
 }
 assert(solved,'El reto de '+name+' no tiene solución con sus controles');
 if(night)continue;
 beats+=scene.beats.length;
 const style='text{font-family:Figtree,Lato,DejaVu Sans,sans-serif}text.rm{font-family:Latin Modern Roman,DejaVu Serif}';
 const two=scene.draw(scene.base).map((svg,i)=>svg.replace('<svg ',`<svg x="${i?435:5}" y="5" width="420" height="300" `)).join('');
 write('.vistas/'+name+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="860" height="310" viewBox="0 0 860 310"><style>${style}</style><rect width="100%" height="100%" fill="white"/>${two}</svg>`);
}
pintar(false);
console.log(`${names.length||Object.keys(catalogue).length} figuras, ${beats} pasos narrados, ${frames} cuadros y ${states} estados comprobados en modo claro y noche. Todos los retos tienen solución.`);
