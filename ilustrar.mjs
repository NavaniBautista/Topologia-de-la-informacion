// Láminas del README calculadas con los modelos del curso. Requiere Node, Python, Cairo y librsvg.
import {fileURLToPath} from 'node:url';
import {mkdirSync, writeFileSync, copyFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {plate, sphere, tree, fmt, h2} from './curso/componentes/portada.js';
import {catalogue} from './curso/componentes/catalogo.js';
import {render} from './curso/soporte.mjs';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
mkdirSync('.vistas',{recursive:true});
mkdirSync('imagenes',{recursive:true});
const ink='#1c1932', blue='#1d52c8', purple='#722fc3', yellow='#ffda24';
const save=(file,w,h,body)=>{
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w*2}" height="${h*2}" viewBox="0 0 ${w} ${h}">
 <style>text{font-family:Lato,sans-serif}text.rm{font-family:Latin Modern Roman,serif}text[font-family]{font-family:Latin Modern Roman,serif}</style>
 <rect width="100%" height="100%" fill="white"/>
 ${body}
 </svg>`;
 writeFileSync(`.vistas/${file}.svg`,svg);
 execFileSync('python3',['curso/pruebas/render.py',`.vistas/${file}.svg`],{stdio:"inherit"});
 copyFileSync(`.vistas/${file}.png`,`imagenes/${file}.png`);
};
const p=0.75;
const models=[
 [plate,'Clásico','Partición del espacio','H(X)',0],
 [sphere,'Cuántico','Estado de un cúbit','S(ρ)',0],
 [tree,'Dinámico','Árbol de observaciones','H(T)',2],
];
const triptych=models.map(([draw,title,sub,equation,extra],i)=>`<g transform="translate(${43+382*i} 224)" text-anchor="middle" fill="${ink}">
 <text x="175" y="-48" font-size="24" font-weight="bold">${title}</text>
 <text x="175" y="-21" font-size="19" fill="#53556c">${sub}</text>
 ${render(draw,p)}
 <text x="175" y="306" class="rm" font-size="24">${equation} = ${fmt(h2(p)+extra)} bits</text>
 </g>`).join('');
const marker=`<g transform="translate(600 31)">
 <path d="M-518 0H-36 M36 0H518" stroke="#c9cbe0" stroke-width="1.3"/>
 <path d="M0 -12L-13 10H13Z" stroke="${ink}" stroke-width="1.7" fill="none"/>
 <circle cy="-12" r="5.8" fill="${yellow}" stroke="${ink}" stroke-width="1.15"/>
 <circle cx="-13" cy="10" r="5.8" fill="${blue}"/>
 <circle cx="13" cy="10" r="5.8" fill="${purple}"/>
 </g>`;
save('portada',1200,570,`${marker}
 <text x="600" y="112" class="rm" font-size="58" fill="${ink}" text-anchor="middle">Topología de la información</text>
 ${triptych}`);

// Un panel de cada capítulo, con los parámetros iniciales de la versión interactiva.
for(const [file,key,panel] of [['ciclo','cycle',0],['moneda','binary',0],['cadena','conditional',0],['arbol','strategy',1]]){
 const {draw,start,ranges}=catalogue[key];
 const result=draw(start,ranges.map(x=>x.value));
 const figure=result.art[panel].replace('<svg ','<svg x="15" y="15" width="420" height="290" ');
 save(file,450,320,figure);
}
