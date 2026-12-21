import {catalogue} from '../componentes/catalogo.js';
import {writeFileSync as write, mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
mkdirSync('.vistas',{recursive:true});
const names=process.argv.slice(2);
let count=0,drawings=0;
let positions=0;
for(const [name,{steps,ranges,draw,start,cases=[]}] of Object.entries(catalogue)){
 if(names.length&&!names.includes(name))continue;
 const base=ranges.map(r=>r.value);
 const tests=[base];
 assert.equal(Boolean(ranges.length),Boolean(cases.length));
 assert.equal(Boolean(steps.length),!cases.length);
 positions+=steps.length||cases.length;
 if(cases.length)assert(cases.some(c=>c.values.every((v,i)=>v===base[i])),name+' sin caso inicial');
 assert.equal(new Set(cases.map(c=>c.values.join('/'))).size,cases.length);
 for(const c of cases){
  assert.equal(c.values.length,base.length);
  c.values.forEach((v,i)=>{
   const r=ranges[i];assert(v>=r.min&&v<=r.max&&(v-r.min)%r.step===0);
  });
  tests.push(c.values);
 }
 for(const [i,r] of ranges.entries())for(let val=r.min;val<=r.max;val+=r.step){const v=base.slice();v[i]=val;tests.push(v)}
 if(ranges.length>1){
  const recurse=(u,i)=>i===ranges.length?tests.push(u):[ranges[i].min,ranges[i].max].forEach(x=>recurse(u.concat(x),i+1));
  recurse([],0);
 }
 const output=(k,vs)=>{
  const {art,msg}=draw(k,vs);
  assert.equal(art.length,2);
  assert(!/(NaN|Infinity|undefined|null|<script|<foreignObject)/.test(art.join('')+msg),name+' '+k+' '+vs);
  assert(!/(?:width|height|r)="-/.test(art.join('')),name+' '+k+' '+vs);
  assert(!msg.includes('undefined'));
  count++;
  return art.map((svg,i)=>svg.replace('<svg ',`<svg x="${i?435:5}" y="5" width="420" height="290" `)).join('');
 };
 for(let k=0;k<Math.max(1,steps.length);k++)for(const vs of tests)output(k,vs);
 const style='text{font-family:Lato,DejaVu Sans,sans-serif}text.rm{font-family:Latin Modern Roman,DejaVu Serif}';
 const svgs=[output(start,base)];
 if(names.length)for(const c of cases)if(!c.values.every((v,i)=>base[i]===v))svgs.push(output(start,c.values));
 if(names.length)for(let k=0;k<Math.max(1,steps.length);k++){if(k!==start)svgs.push(output(k,base));for(const edge of ['min','max'])if(ranges.length)svgs.push(output(k,ranges.map(r=>r[edge])))}
 write('.vistas/'+name+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="860" height="${300*svgs.length}" viewBox="0 0 860 ${300*svgs.length}"><style>${style}</style><rect width="100%" height="100%" fill="white"/>${svgs.map((s,i)=>`<g transform="translate(0 ${i*300})">${s}</g>`).join('')}</svg>`);
 drawings++;
}
console.log(`${drawings} figuras, ${positions} pasos y ejemplos, ${count} estados comprobados`)
