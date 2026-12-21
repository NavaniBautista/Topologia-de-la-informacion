import {deflateSync, crc32} from 'node:zlib';
const block = n=>{let b=Buffer.alloc(4);b.writeUInt32BE(n);return b};
function chunk(type,data){let u=Buffer.concat([Buffer.from(type),data]);return Buffer.concat([block(data.length),u,block(crc32(u))])}
function png(o){
 const w=o.width,h=o.height,d=Buffer.from(o.data.buffer),lines=[];
 for(let y=0;y<h;y++)lines.push(Buffer.from([0]),d.subarray(y*w*4,(y+1)*w*4));
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',Buffer.concat([block(w),block(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',deflateSync(Buffer.concat(lines))),chunk('IEND',Buffer.alloc(0))]).toString('base64');
}
export function render(fn,p=.75,a){
 let out='',d='',circ,scale=2,ctm='';
 const path=attr=>{out+=circ?`<circle cx="${circ[0]}" cy="${circ[1]}" r="${circ[2]}" ${attr}/>`:`<path d="${d}" ${attr}/>`};
 const ctx={
   beginPath(){d='';circ=null},moveTo(x,y){d+='M'+x+','+y},lineTo(x,y){d+='L'+x+','+y},closePath(){d+='Z'},bezierCurveTo(...args){d+='C'+args.join(' ')},
   arc(x,y,r){circ=[x,y,r]},save(){ctm=''},translate(x,y){ctm+='translate('+x+' '+y+') '},transform(...xyz){ctm+='matrix('+xyz.join(' ')+')'},restore(){ctm=''},
   setTransform(){},fillRect(){},setLineDash(dash){this.dash=dash.join(' ')},
   fill(){path(`fill="${this.fillStyle}"`)},stroke(){path(`stroke="${this.strokeStyle}" stroke-width="${this.lineWidth}" stroke-dasharray="${this.dash||'none'}" fill="none"`)},
   fillText(t,x,y){out+=`<text x="${x}" y="${y+parseFloat(this.font)*.32}" font-size="${parseFloat(this.font)}" fill="${this.fillStyle}" text-anchor="middle" font-family="${this.font.includes('Figtree')?'Lato':'Latin Modern Roman,DejaVu Serif'}" transform="${ctm}">${t}</text>`},
   createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)}},
   putImageData(o,x,y){out+=`<image x="${x/scale}" y="${y/scale}" width="${o.width/scale}" height="${o.height/scale}" xlink:href="data:image/png;base64,${png(o)}"/>`}
 };
 fn({width:700,height:550,getContext:()=>ctx},p,a);
 if(/[=" ,MLC](NaN|Infinity|undefined)/.test(out))throw Error('Geometría inválida en '+fn.name);
 return out;
}
