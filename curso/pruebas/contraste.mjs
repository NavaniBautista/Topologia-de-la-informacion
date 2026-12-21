import assert from 'node:assert/strict';
import {C,heat,onHeat} from '../componentes/dibujo.js';

function luminance(color){
 const short = color.length === 4;
 const rgb = Array.from(color.matchAll(short ? /[a-f0-9]/gi : /[a-f0-9]{2}/gi), ([pair])=>{
  const x = parseInt(short ? pair.repeat(2) : pair, 16) / 255;
  return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
 });
 assert.equal(rgb.length,3);
 return 0.2126*rgb[0] + 0.7152*rgb[1] + 0.0722*rgb[2];
}

let min = Infinity, samples = 0;
function check(fg,bg){
 const a = luminance(fg), b = luminance(bg);
 const ratio = (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
 assert(ratio >= 4.5, `Contraste insuficiente de ${fg} sobre ${bg} (${ratio})`);
 min = Math.min(min,ratio);
 samples++;
}
for(const end of [C.blue,C.violet]){
 for(let i=0;i<=1000;i++){
  const fill=heat(i/1000,end);
  check(onHeat(fill),fill);
 }
}
for(const text of [C.ink,C.muted,C.blue,C.violet,C.gold]) check(text,C.white);
for(const [fg,bg] of [[C.blue,C.b],[C.violet,C.v],[C.gold,C.y],[C.ink,C.yellow]]) check(fg,bg);
console.log(samples,'pares de colores comprobados en las láminas. Contraste mínimo',min.toFixed(2));
