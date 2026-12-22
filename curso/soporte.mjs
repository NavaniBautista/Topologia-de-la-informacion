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
   fillText(t,x,y){out+=`<text x="${x}" y="${y+parseFloat(this.font)*.32}" font-size="${parseFloat(this.font)}" fill="${this.fillStyle}" text-anchor="middle" font-family="${this.font.includes('Figtree')?'Figtree,Lato':'Latin Modern Roman,DejaVu Serif'}" transform="${ctm}">${t}</text>`},
   createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)}},
   putImageData(o,x,y){out+=`<image x="${x/scale}" y="${y/scale}" width="${o.width/scale}" height="${o.height/scale}" xlink:href="data:image/png;base64,${png(o)}"/>`}
 };
 fn({width:700,height:550,getContext:()=>ctx},p,a);
 if(/[=" ,MLC](NaN|Infinity|undefined)/.test(out))throw Error('Geometría inválida en '+fn.name);
 return out;
}

// Lectura en voz alta de fórmulas breves. Las narraciones evitan expresiones largas.
const spoken=[
 [/\\c([A-Z])(?![a-z])/g,' $1 '],
 [/\\\{([^\\]*)\\\}/g,(_,m)=>' '+m.replace(/,(?=\S)/g,', ')+' '],
 [/\|(\w+)\\rangle/g,' ket $1 '],[/\\mathbb\s*R\^2/g,' erre dos '],[/\\mathbb\s*R/g,' los reales '],[/\\mathbb\s*Z/g,' los enteros '],
 [/\\operatorname\{(\w+)\}/g,' $1 '],[/\\(?:text|mathrm|mathbf)\{([^}]*)\}/g,' $1 '],
 [/\\tfrac(\d)(\d)|\\frac(\d)(\d)/g,(_,a,b,c,d)=>' '+(a||c)+' sobre '+(b||d)+' '],
 [/\\t?frac\{([^}]*)\}\{([^}]*)\}/g,' $1 sobre $2 '],
 [/\\log_2/g,' logaritmo base dos de '],[/\\sqrt/g,' raíz de '],[/\\varepsilon|\\epsilon/g,' épsilon '],[/\\lambda/g,' lambda '],[/\\rho/g,' ro '],[/\\delta/g,' delta '],[/\\Delta/g,' delta '],[/\\partial/g,' borde de '],[/\\theta/g,' teta '],[/\\pi/g,' pi '],[/\\Omega/g,' omega '],
 [/\\cap/g,' intersección '],[/\\cup/g,' unión '],[/\\wedge/g,' encuentro '],[/\\vee/g,' reunión '],[/\\neg/g,' no '],[/\\varnothing/g,' el vacío '],[/\\subseteq/g,' contenido en '],[/\\in(?![a-zA-Z])/g,' en '],
 [/\\to\b|\\longrightarrow/g,' hacia '],[/\\ne(?![a-zA-Z])/g,' distinto de '],[/\\leq?(?![a-zA-Z])/g,' menor o igual que '],[/\\geq?(?![a-zA-Z])/g,' mayor o igual que '],[/\\approx/g,' aproximadamente '],[/\\cong|\\simeq/g,' isomorfo a '],[/\\cdot/g,' por '],[/\\circ/g,' compuesta con '],[/\\mid/g,' dado '],[/\\times/g,' por '],
 [/\\ker/g,' núcleo de '],[/\\operatorname/g,' '],[/\\widetilde/g,' '],[/\\[a-zA-Z]+|\\[,;!]/g,' '],
 [/\{,\}/g,','],[/[{}$_^]/g,' '],[/=/g,' igual a '],[/\+/g,' más '],[/(^|[\s(])[-−](?=[\s\d(a-zA-Z])/g,'$1 menos '],[/([\w)])\s*[-−]\s*(?=[\w(])/g,'$1 menos '],[/>/g,' mayor que '],[/</g,' menor que ']
];
export const voice=s=>s.replace(/\$([^$]+)\$/g,(_,m)=>spoken.reduce((t,[a,b])=>t.replace(a,b),m)).replace(/\*+/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\s+([,.;:?])/g,'$1').replace(/\s+/g,' ').trim();
