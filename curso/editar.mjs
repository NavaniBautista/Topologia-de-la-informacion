import {buildScript} from './publicar.mjs';
import {render,voice} from './soporte.mjs';
import {plate,sphere,tree} from './componentes/portada.js';
import {h2,fmt as decimal} from './componentes/dibujo.js';
import {catalogue} from './componentes/catalogo.js';
import {initialPanel} from './componentes/figuras.js';
import {stonePanel} from './componentes/piedra.js';
import {mapMarkup} from './componentes/mapa.js';
import {readFileSync as read, writeFileSync as write, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import katex from './herramientas/katex.mjs';
const readText = file => read(file, 'utf8');
const inventory = JSON.parse(readText('contenido/numeracion.json'));
const partial = process.argv.includes('--borrador');
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const frames = {
 menu:'<path d="M3 6h18M3 12h18M3 18h13"/>',
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 expand:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
 x:'<path d="M5 5l14 14M5 19 19 5"/>',
 play:'<path d="M7 5v14l12-7z" fill="currentColor"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 down:'<path d="m5 9 7 7 7-7"/>',
 left:'<path d="m14 5-7 7 7 7"/>',
 right:'<path d="m10 5 7 7-7 7"/>',
 steps:'<path d="M4 7h4m2 5h4m2 5h4M8 7v5h2m4 0v5h2"/>',
 check:'<path d="m4 12 6 6L20 6"/>',
 reset:'<path d="M3 4v6h6M3.8 9a9 9 0 1 1 .6 7"/>',
 link:'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
 on:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.3a8 8 0 0 1 0 11.4"/>',
 off:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5m0-5-5 5"/>',
 moon:'<path d="M20 14.2A8.3 8.3 0 0 1 9.8 4 8.3 8.3 0 1 0 20 14.2z"/>',
 sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4m0 14.2v2.4M2.5 12h2.4m14.2 0h2.4M5.3 5.3 7 7m10 10 1.7 1.7m0-13.4L17 7M7 17l-1.7 1.7"/>'
};
const icon = n => `<svg class="icon ${n}" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${frames[n]}</svg>`;
const macros = {'\\Hom':'\\operatorname{Hom}', '\\Ext':'\\operatorname{Ext}', '\\id':'\\mathrm{id}', '\\im':'\\operatorname{im}', '\\coker':'\\operatorname{coker}', '\\Sh':'\\operatorname{Sh}', '\\Ab':'\\mathbf{Ab}', '\\Set':'\\mathbf{Set}', '\\Tr':'\\operatorname{Tr}', '\\supp':'\\operatorname{supp}', '\\op':'\\mathrm{op}', '\\cC':'\\mathcal{C}', '\\cD':'\\mathcal{D}', '\\cS':'\\mathcal{S}', '\\cA':'\\mathcal{A}', '\\cF':'\\mathcal{F}', '\\cH':'\\mathcal{H}', '\\R':'\\mathbb R', '\\Z':'\\mathbb Z', '\\Pp':'\\mathbb P', '\\N':'\\mathbb N', '\\cO':'\\mathcal{O}', '\\cQ':'\\mathcal Q', '\\HH':'\\mathcal H', '\\E':'\\mathbb{E}', '\\Aut':'\\operatorname{Aut}', '\\Ob':'\\operatorname{Ob}', '\\Fin':'\\mathrm{Fin}', '\\cT':'\\mathcal{T}', '\\cE':'\\mathcal{E}', '\\Spec':'\\operatorname{Spec}'};
const math = (t,displayMode=false) => {
 try {return katex.renderToString(t,{throwOnError:true,displayMode,strict:'error',macros,trust:false,output:'htmlAndMathml'});}
 catch(e) {console.error('Revisa la fórmula:', t); throw e}
};
function fmt(s){
 return s.split(/(\$[^$]+\$)/g).map((p,i)=>i%2?math(p.slice(1,-1)):
 esc(p).replace(/\bnegra\b/g,'<span data-noche="blanca">negra</span>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>')
 .replace(/\[([^\]]+)\]\((#[\w.-]+|https:\/\/[a-zA-Z0-9._/?&=%#-]+)\)/g,'<a href="$2">$1</a>')).join('');
}
function eq(s){
 const [formula, tag]=s.split(' :: ');
 return `<div class="equation"><div class="math-line">${math(formula,true)}</div>${tag?`<span class="eqnum">(${esc(tag)})</span>`:''}</div>`;
}
const play = `<button class="play-button" type="button" aria-label="Reproducir animación">${icon('pause')}${icon('play')}</button>`;
const media = `<button type="button" class="voz" aria-pressed="false" aria-label="Narración en voz alta" title="Narrar en voz alta" hidden>${icon('on')}${icon('off')}</button><button type="button" class="ritmo" aria-label="Velocidad 1×. Cambiar" title="Velocidad de la animación">1×</button>`;
const close = `<button class="close round" type="button" aria-label="Cerrar">${icon('x')}</button>`;
const chapters=[], lessons=[], terms=[], labs=[], quizzes=[], proofs=[],ids=new Set();
let chapter,lesson,inTerm,html='',inProof=false,beats=0;
const unique=id=>{if(ids.has(id)) throw Error('Id duplicado '+id);ids.add(id);return id};
const lineFields = s => s.split(' | ').map(x=>x.trim());
const help=new Map();
for(const line of readText('contenido/apoyos.txt').split('\n')){
 if(!line.trim()||line.startsWith('//'))continue;
 const [id,ref,question,explanation,hint,unexpected]=lineFields(line);
 if(!catalogue[id]||help.has(id)||!inventory[ref]||!hint||unexpected!==undefined)throw Error('Revisar el apoyo '+id);
 help.set(id,{ref,question,explanation,hint});
}
// El relato vive aparte del código. Cada escena debe tener un guion por paso.
const scripts=new Map();
for(const row of readText('contenido/guiones.txt').split('\n')){
 if(!row.trim()||row.startsWith('//'))continue;
 const body=row.slice(2).trim(),[a,b,extra]=lineFields(body),current=[...scripts.values()].at(-1);
 if(row[0]==='#'){if(!catalogue[body]||scripts.has(body))throw Error('Revisar el relato de '+body);scripts.set(body,{steps:[]});continue}
 if(!b||extra!==undefined||!current)throw Error('Relato incompleto en '+row);
 if(row[0]==='-')current.steps.push({title:{html:fmt(a),plain:esc(voice(a))},text:fmt(b),voice:voice(a+(/[?!.]$/.test(a)?' ':'. ')+b)});
 else if(row[0]==='*')current.challenge={text:fmt(a),done:fmt(b)};
 else throw Error('Marca desconocida en '+row);
}
// Las dos páginas se enlazan. Estas figuras también se ven con dinero en «La información es plata».
const site='https://navanibautista.github.io/Topologia-de-la-informacion/',plata=site+'plata/';
const coin='<svg class="icon coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.8" fill="#e8ebf3" stroke="#8f97ad" stroke-width="1.7"/><circle cx="12" cy="12" r="3.1" fill="#20103a"/><path d="M12 5v2.3M12 16.7V19M5 12h2.3M16.7 12H19M7.1 7.1l1.5 1.5M15.4 15.4l1.5 1.5M7.1 16.9l1.5-1.5M15.4 8.6l1.5-1.5" fill="none" stroke="#20103a" stroke-width="1.6" stroke-linecap="round"/></svg>';
const money=new Map();
for(const row of readText('contenido/plata.txt').split('\n')){
 if(!row.trim()||row.startsWith('//'))continue;
 const [id,scene,label,extra]=lineFields(row);
 if(!catalogue[id]||money.has(id)||!label||extra!==undefined)throw Error('Revisar la liga de '+id+' en plata.txt');
 money.set(id,`<p class="con-dinero"><a href="${plata}#${scene}">${coin}<span>${fmt(label)}</span></a></p>`);
}
const finishLesson=()=>{if(inTerm||inProof)throw Error('Sección no cerrada');if(lesson){html+=`<!--fin-${lesson.id}--></section>`;lesson=null;}};
const finishChap=()=>{finishLesson();if(chapter){html+='</section>';chapter=null;}};
const permalink=(n,title)=>`<a class="permalink" href="#${n}" aria-label="Enlace a ${esc(title)}" title="Enlace a esta sección">${icon('link')}</a>`;
const editions=[['es','Español','tesis-es-MX.pdf'],['fr','Francés','tesis-fr.pdf']];
const sourceLinks=page=>editions.map(([lang,name,file])=>`<a data-doc="${lang}" data-page="${page+1}" href="./lecturas/${file}#page=${page+1}" hreflang="${lang}" type="application/pdf" rel="noopener" target="_blank" aria-label="Abrir la tesis en ${name.toLowerCase()}, página ${page}, en otra pestaña">${name} <span aria-hidden="true">↗</span></a>`).join('');
const library=`<div id="lecturas" class="editions"><h3 class="sub">Las dos ediciones de la tesis</h3><p>Ambos documentos tienen 83 páginas. Los enlaces al pie de cada enunciado abren la página correspondiente en tu lector de PDF. En los dos archivos, la portada ocupa la primera hoja sin número.</p><div>${editions.map(([lang,name,file])=>`<a id="pdf-${lang}" href="./lecturas/${file}" download="${file}" hreflang="${lang}">${icon('down')}${lang==='es'?'Traducción en español':'Original en francés'} <small>PDF</small></a>`).join('')}</div></div>`;
for(const file of readdirSync('contenido').filter(x=>x.endsWith('.curso')).sort()){
 const rows=readText('contenido/'+file).split('\n').map(s=>s.trim());
 for(const row of rows){
 if(!row || row.startsWith('//'))continue;
 const space=row.indexOf(' ');
 const key=space<0?row:row.slice(0,space), s=row.slice(space+1), parts=lineFields(s);
 if(key==='#'){
   finishChap();
   const [id,number,title,short]=parts;
   chapter={id:unique(id),number,title,short,lessons:[]};chapters.push(chapter);
   html+=`<section class="chapter" id="${id}"><div class="chapter-label">${number?`Capítulo ${number}`:short}</div><h2>${fmt(title)}${permalink(id,title)}</h2>`;
   if(id==='fuentes'){unique('lecturas');html+=library}
 } else if(key==='##'){
   finishLesson();
   const [id,title]=parts, index=chapter.lessons.length+1;
   lesson={id:unique(id),title,number:chapter.number?chapter.number+'.'+index:'',chapter:chapter.id};
   chapter.lessons.push(lesson);lessons.push(lesson);
   html+=`<section class="lesson" id="${id}"><h3>${lesson.number?`<span>${lesson.number}</span> `:''}${fmt(title)}${permalink(id,title)}</h3>`;
 } else if(key==='@' || key==='@+'){
   if(inTerm)throw Error('Fin de enunciado ausente en '+s);
   const [n,title]=parts; const [kind,page,proof]=inventory[n];const id=unique('r'+n);
   const name=kind+' '+n; inTerm={id,title,n,kind,page,proof,lesson:lesson.id};terms.push(inTerm);
   html+=`<details id="${id}" class="result ${key==='@+'?'featured':''}" ${key==='@+'?'open':''}><summary><span><b>${name}</b> <span class="term-title">${fmt(title)}</span></span>${icon('down')}</summary><div class="statement">`;
 } else if(row==='@/'){
   html+=`<div class="source"><span>Tesis, p. ${inTerm.page}</span>${sourceLinks(inTerm.page)}${permalink(inTerm.id,inTerm.kind+' '+inTerm.n)}</div></div></details>`;
   inTerm=null;
 } else if(key==='>'){
   if(inProof)throw Error('Dos pruebas en '+s);
   inProof={id:unique('pr-'+(inTerm?.n||lesson?.id||chapter.id)),start:html.length,title:s,n:0};
 } else if(key==='+'){
   if(!inProof||!s)throw Error('Paso fuera de la prueba '+s);
   if(!inProof.n&&html.length!==inProof.start)throw Error('Falta el primer paso en '+inProof.id);
   if(inProof.n)html+='</div>';
   html+=`<div class="proof-step"><div class="step-name"><span>${++inProof.n}</span> ${fmt(s)}</div>`;
 } else if(row==='>/'){
   const {id,start,title,n}=inProof;
   if(n===1)throw Error('Un solo paso en '+id);
   const body=html.slice(start)+(n?'</div>':'');
   const actions=n?`<div class="proof-tools"><button type="button" class="proof-toggle" aria-controls="body-${id}" aria-pressed="false">${icon('steps')}<span>Paso a paso</span></button><div class="proof-pages" hidden><button type="button" class="round prev" aria-label="Paso anterior">${icon('left')}</button><span class="proof-pos" role="status"></span><button type="button" class="round next" aria-label="Paso siguiente">${icon('right')}</button></div></div>`:'';
   html=html.slice(0,start)+`<details id="${id}" class="proof"><summary>${icon('down')}<span>${fmt(title)}</span></summary>${actions}<div class="proof-body" id="body-${id}">${body}</div></details>`;
   proofs.push(inProof);inProof=false;
 } else if(key==='='){html+=eq(s)}
 else if(key===':'){html+=`<aside class="sidenote"><b>${fmt(parts[0])}</b> ${fmt(parts[1])}</aside>`}
 else if(key==='!'){html+=`<p class="precision"><b>${fmt(parts[0])}.</b> ${fmt(parts[1])}</p>`}
 else if(key==='~'){html+=`<p class="lead">${fmt(s)}</p>`}
 else if(key==='###'){html+=lesson?`<h4>${fmt(s)}</h4>`:`<h3 class="sub">${fmt(s)}</h3>`}
 else if(key==='*'){html+=`<p class="point">${fmt(s)}</p>`}
 else if(key==='%'){
    const [id,name,caption]=parts; const labId=unique('fig-'+id); labs.push(id);
    if(!partial&&!catalogue[id])throw Error('Falta el diagrama de '+id);
    lesson.lab=id;
    const {ref,question,explanation}=help.get(id),script=scripts.get(id),scene=catalogue[id];
    if(!script?.challenge||script.steps.length!==scene.beats.length)throw Error(`El relato de ${id} tiene ${script?.steps.length} pasos y la escena ${scene.beats.length}`);
    const zoom=`<button class="zoom" type="button" aria-label="Ampliar la figura ${lesson.number}" aria-controls="visor" aria-haspopup="dialog" title="Ampliar la figura">${icon('expand')}<span>Ampliar</span></button>`;
    const icons=Object.fromEntries(['play','pause','reset','left','right','check'].map(n=>[n,icon(n)]));
    const content=initialPanel(id,scene,{icons,question:fmt(question),script:script.steps,challenge:script.challenge});
    beats+=script.steps.length;
    html+=`<figure class="escena" data-picture data-lab="${id}" data-number="${lesson.number}" id="${labId}" aria-label="${esc(name)}"><figcaption><strong><span>Figura ${lesson.number}</span>${fmt(name)}</strong>${fmt(caption)}</figcaption><div class="lab-tools">${media}${zoom}</div>${content}<div class="lab-note"><h3>${fmt(question)}</h3><p>${fmt(explanation)}</p><a href="#r${ref}">Consultar ${inventory[ref][0].toLowerCase()} ${ref}</a></div></figure>${money.get(id)??''}`;
 } else if(key==='?'){
    const [question,a,b,c,answer,why]=parts;
    if(!why||!['0','1','2'].includes(answer))throw Error('Ejercicio incompleto '+row);
    const qid=unique('ej-'+lesson.id);quizzes.push(qid);
    const hint=help.get(lesson.lab).hint;
    html+=`<form class="exercise" id="${qid}" data-answer="${answer}"><fieldset><legend><span class="exercise-title">Ejercicio ${lesson.number}${icon('check')}</span>${fmt(question)}</legend><div class="choices">${[a,b,c].map((t,i)=>`<label><input type="radio" value="${i}" name="choice"${/^\$[^$]+\$$/.test(t.trim())?` aria-label="${esc(voice(t))}"`:''}><span>${fmt(t)}</span></label>`).join('')}</div><div class="quiz-actions"><button type="submit" class="ts-button">Comprobar</button><button class="hint-button" type="button" aria-expanded="false" aria-controls="pista-${qid}">Pista</button><button class="solution-button" type="button" aria-expanded="false" aria-controls="sol-${qid}">Ver solución</button><small role="status"></small></div><div class="hint" id="pista-${qid}" hidden><b>Pista.</b> ${fmt(hint)}</div><div class="why" id="sol-${qid}" hidden><b>Solución.</b> ${fmt(why)}</div></fieldset></form>`;
 } else if(key==='&'){
   html+=`<p class="reference"><b>${fmt(parts[0])}.</b> ${fmt(parts[1])}</p>`;
 } else {html+=`<p>${fmt(row)}</p>`}
 }
}
finishChap();
// Recorrer el temario sin perder la introducción de un capítulo nuevo.
for(const [i,l] of lessons.entries()){
 const prev=lessons[i-1],next=lessons[i+1];
 const back=prev?`<a href="#${prev.id}" aria-label="Anterior ${prev.number}. ${esc(prev.title)}">${icon('left')} Anterior <span>${prev.number}</span></a>`:`<a href="#motivacion">${icon('left')} Motivación</a>`;
 const go=next?`<a href="#${next.chapter!==l.chapter?next.chapter:next.id}" aria-label="Siguiente ${next.number}. ${esc(next.title)}">Siguiente <span>${next.number}</span> ${icon('right')}</a>`:`<a href="#abiertos">Epílogo ${icon('right')}</a>`;
 html=html.replace(`<!--fin-${l.id}-->`,`<nav class="lesson-nav" aria-label="Continuar desde la lección ${l.number}">${back}<a href="#fig-${l.lab}" aria-label="Volver a la figura de la lección ${l.number}">Volver a la figura</a>${go}</nav>`);
}
if(!partial){
 const all=Object.keys(inventory);
 if(all.join('|')!==terms.map(x=>x.n).join('|'))throw Error('Falta respetar la numeración de la tesis. '+all.filter(n=>!terms.some(x=>x.n===n)));
 if(lessons.some(l=>l.number&&!ids.has('ej-'+l.id)))throw Error('Falta un ejercicio');
 for(const [,id] of html.matchAll(/href="#([^"]+)"/g))if(!ids.has(id)&&!['inicio','fuentes','motivacion','indice','mapa'].includes(id))throw Error('Falta #'+id);
}
buildScript();
const staticModels=[plate,sphere,tree].map(fn=>`<noscript><svg class="sample" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 350 275" aria-hidden="true">${render(fn,.75)}</svg></noscript>`);
// La marca cambia con el contenido. Evita que el navegador mezcle archivos guardados de dos versiones.
const stamp=f=>createHash('sha256').update(read('dist/'+f)).digest('hex').slice(0,8);
const head=`<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Topología de la información · Curso interactivo</title>
<meta name="description" content="Un curso visual sobre la tesis de Alexandre Bestandji, desde las gavillas y los topos hasta la entropía de Shannon, la de von Neumann y las estrategias de observación.">
<meta name="theme-color" content="#ffffff">
<meta property="og:title" content="Topología de la información">
<meta property="og:description" content="Curso visual de cohomología de la información. Cuatro capítulos con figuras interactivas, demostraciones y ejercicios resueltos.">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_MX">
<meta property="og:url" content="${site}">
<meta property="og:image" content="${site}assets/portada.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Una misma probabilidad en tres modelos. Una partición, un cúbit y un árbol de observaciones.">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${site}">
<link rel="icon" href="./assets/simbolo.svg" type="image/svg+xml">
<link rel="preload" href="./css/fonts/lmroman12-bold.otf" as="font" type="font/otf" crossorigin>
<link rel="stylesheet" href="./css/font.css">
<link rel="stylesheet" href="./css/katex.min.css">
<link rel="stylesheet" href="./css/curso.css?v=${stamp('css/curso.css')}">
<script>try{if(localStorage.getItem('curso-bestandji:tema')==='noche')document.documentElement.dataset.tema='noche'}catch{}</script>
<script defer src="./js/curso.js?v=${stamp('js/curso.js')}"></script>
<noscript><style>.proof-tools,.topbar button,.all-results,.quiz-actions,.lab-tools,.mando,.tramos,.pregunta,.juego,.rutas,.mapa-nota,.mandos>:not(.lab-read),.reto,.cover-ctrl,.model canvas,footer button{display:none!important}.relato ol{gap:.8rem}.relato li:not(.pregunta){grid-area:auto;visibility:visible;opacity:1}.guion{grid-template-columns:1fr}.model,.model>a,.model>span,.model .sample,.why[hidden]{display:block!important}.sample{width:100%;max-width:22rem;margin:auto}.topbar nav{justify-content:center}.why{font-size:1rem}.model{margin-block:1rem}</style></noscript>
</head>
<body id="inicio">
<a class="skip" href="#motivacion">Saltar al contenido</a>
<header class="topbar"><nav aria-label="Navegación principal">
<button type="button" id="menuBtn" aria-haspopup="dialog" aria-controls="indice">${icon('menu')} Índice</button>
<div class="main-nav">${chapters.filter(c=>c.number).map(c=>`<a href="#${c.id}">${c.short}</a>`).join('')}</div>
<a href="#inicio" class="mobile-name">Topología de la información</a>
<div class="bar-end"><button id="searchBtn" type="button" aria-label="Buscar en el curso" aria-haspopup="dialog" aria-controls="buscar">${icon('search')}<span>Buscar</span><kbd>/</kbd></button><button id="temaBtn" type="button" aria-label="Modo noche" aria-pressed="false" title="Modo noche">${icon('moon')}${icon('sun')}</button></div>
</nav><div class="readbar"></div></header>
<main>
<header class="masthead">
<h1>Topología de la información</h1>
<div class="subtitle">mediante la cohomología de los topos</div>
<p class="byline">Curso interactivo basado en la tesis de <a href="#fuentes">Alexandre Bestandji</a></p>
<p class="byline">¿Cuánto dinero vale un bit? Está en <a href="${plata}">${coin}La información es plata</a></p>
</header>
<figure class="cover" data-picture aria-label="Una misma probabilidad en tres modelos de información">
<div class="triptych">
${[['Clásico','Partición del espacio','shannon'],['Cuántico','Estado de un cúbit','densidad'],['Dinámico','Árbol de observaciones','estrategias']].map(([title,desc,id],i)=>`<div class="model" data-case="${i}"><a href="#${id}">${title}</a><span>${desc}</span><canvas aria-hidden="true" width="700" height="550"></canvas>${staticModels[i]}<div class="cover-formula">${math(['H(X)','S(\\\\rho)','H(T)'][i].replace('\\\\','\\'))} <span class="cover-number">= ${decimal(h2(.75)+(i===2?2:0))} bits</span></div></div>`).join('')}
</div>
<div class="cover-ctrl">${play}<label for="coverP">${math('p')} <output id="coverValue" for="coverP">0,75</output></label><input type="range" min="0" max="100" value="75" id="coverP" step="1" aria-label="Probabilidad de la primera alternativa" style="--filled:75%"><button type="button" class="round restart" aria-label="Restablecer la portada" title="Restablecer la portada">${icon('reset')}</button><span class="cover-count" aria-live="off"></span></div>
<figcaption><strong>Una probabilidad, tres lecturas.</strong> Cada punto amarillo es una observación y cae a la vez en los tres dibujos. Con ${math('p=0{,}75')} tres de cada cuatro llegan a la primera mitad. Mueve ${math('p')} para comparar una partición en dos partes, un cúbit con espectro ${math('(p,1-p)')} y un árbol que añade dos decisiones equiprobables. También puedes girar la esfera.</figcaption>
</figure>
<article id="curso">
<section id="motivacion" class="intro">
<h2>¿Cuánta información aporta una pregunta?</h2>
<p>Piensa en ocho cajas. Hay una piedra escondida en una de ellas. Preguntas si está en las cuatro de la izquierda. Si todas eran igual de probables, cada respuesta descarta la mitad de las posibilidades. Has ganado <strong>un bit</strong>. Dos preguntas más bastan para encontrar la piedra.</p>
<figure class="escena" data-picture id="fig-piedra" aria-label="La piedra y las ocho cajas"><figcaption><strong><span>Juego</span>La piedra y las ocho cajas</strong>Una respuesta poco probable aporta más bits. Pregunta como quieras y compara lo que recibes en cada partida.</figcaption>${stonePanel({play:icon('play'),reset:icon('reset'),check:icon('check')})}</figure>
<p>Ahora asigna probabilidad ${math('p')} a la mitad izquierda y reparte uniformemente el peso dentro de cada mitad. La primera pregunta aporta en promedio ${math('h_2(p)')} bits. Las otras dos siguen aportando uno cada una. Si ${math('X')} indica la mitad y ${math('Y')} la posición dentro de ella, la <strong>regla de la cadena</strong> da</p>
<aside class="sidenote"><b>Convención</b> Los logaritmos tienen base 2, salvo indicación contraria. Usamos ${math('0\\\\log 0=0'.replace('\\\\','\\'))} por continuidad.</aside>
${eq(String.raw`H(X,Y)=H(X)+H(Y\mid X)=h_2(p)+2.`)}
<p>La tesis de Bestandji invierte el problema. Si exigimos que medir en dos etapas dé el mismo resultado que medir de una vez, ¿qué funciones de información pueden satisfacer esa regla? La respuesta depende de las observaciones disponibles, de cómo se componen y de qué leyes admitimos.</p>
<p>Empezaremos con los mapas que relacionan observaciones. Luego veremos que la regla de la cadena se puede escribir como ${math(String.raw`\delta H=0`)}. El significado de esa ecuación cambia al pasar de particiones a estados cuánticos y, finalmente, a árboles de preguntas.</p>
${mapMarkup(lessons,chapters)}
<a class="puerta" href="${plata}"><img src="./assets/plata.svg" width="1200" height="400" alt="La información es plata"><span><b>La misma tesis, con dinero.</b> Volados, torres de monedas y hojas de papel, en ocho escenas que se leen, se tocan o se escuchan. Si es tu primera vez con estas ideas, <u>empieza por ahí</u>.</span></a>
<details class="guide"><summary>Cómo estudiar este curso ${icon('down')}</summary>
<p>Conviene conocer conjuntos, funciones, álgebra lineal, probabilidad finita y la noción de abierto. Para entrar por un cálculo concreto, empieza con <a href="#shannon">la entropía binaria</a> y vuelve al primer capítulo cuando llegues al complejo bar.</p>
<p>Los apartados son lecciones del curso. Las definiciones, ejemplos y resultados conservan los números y las páginas impresas de la tesis. Abre los enunciados azules para consultar las hipótesis. Las notas de precisión separan las correcciones de la lectura impresa. Los bosquejos indican qué pasos se omiten.</p>
<p>El índice recuerda en este navegador la última lección que leíste y los ejercicios que resuelves. Usa la búsqueda para ir a un concepto o a un número como 3.32.</p>
<p>Cada figura se estudia en tres momentos. Primero <b>mira</b> la explicación animada, que avanza sola o paso a paso. Después <b>explora</b> con los controles o arrastra los puntos marcados con un aro. Al final intenta el <b>reto</b>, que se comprueba solo. Si tu navegador tiene una voz en español, el botón de la bocina lee el relato. Pulsa <b>Ampliar</b> para ver la figura en grande y usar las flechas del teclado.</p>
<p>Si un ejercicio se resiste, pide una pista antes de consultar la solución. La luna de la barra superior activa el modo noche.</p>
<p>Abre una demostración y elige <b>Paso a paso</b> para detenerte en cada argumento. Para seguir la demostración central, consulta en orden <a href="#pr-3.22">la resolución bar</a>, <a href="#pr-3.29">el cociclo de Shannon</a> y <a href="#pr-3.31">la unicidad en un producto</a>. Puedes contrastar cada resultado con <a href="#lecturas">las dos ediciones de la tesis</a>.</p>
<div class="study-actions"><button type="button" class="all-results ts-button">Desplegar todos los enunciados</button></div>
</details></section>`;
const end=`</article></main>
<footer><a href="#inicio">Volver al inicio</a><button type="button" data-menu>Índice del curso</button><a href="${plata}">La información es plata</a><a href="#fuentes">Fuentes</a></footer>
<dialog id="indice" aria-labelledby="toc-title">
<div class="dialog-top"><h2 id="toc-title">Índice del curso</h2>${close}</div>
<div class="index-tools"><button type="button" data-find="figures">Figuras</button><button type="button" data-find="proofs">Pruebas</button><a href="#lecturas">Tesis y traducción</a></div>
<a class="resume" id="continuar" hidden></a><nav class="toc" aria-label="Temario"><a href="#inicio">Portada</a><a href="#motivacion">Motivación y guía de estudio</a>
${chapters.map(c=>`<div><a class="toc-name" href="#${c.id}">${c.number?c.number+'. ':''}${fmt(c.title)}</a>${c.lessons.map(l=>`<a data-lesson="${l.id}" href="#${l.id}"><span>${l.number}</span>${fmt(l.title)}${icon('check')}</a>`).join('')}</div>`).join('')}
</nav><div class="dialog-foot"><span id="count"></span><button type="button" class="index-search">Buscar enunciados</button></div>
</dialog>
<dialog id="buscar" aria-labelledby="query-title">
<div class="dialog-top"><h2 id="query-title">Buscar en el curso</h2>${close}</div>
<div class="search-field">${icon('search')}<input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="Tema, palabra o número, por ejemplo 3.32" aria-label="Tema, palabra o número"></div>
<div class="filters" role="group" aria-label="Tipo de resultado">${[['all','Todo'],['lessons','Lecciones'],['terms','Enunciados'],['figures','Figuras'],['proofs','Pruebas']].map(([type,name])=>`<button type="button" aria-pressed="${type==='all'}" data-filter="${type}">${name}</button>`).join('')}</div>
<div id="nhits" role="status"></div><div id="hits"></div>
</dialog>
<dialog id="visor" aria-labelledby="viewer-title">
<div class="dialog-top"><div><div class="viewer-number"></div><h2 id="viewer-title">Estudiar la figura</h2></div>${media}<button class="round restart" type="button" aria-label="Restablecer la figura" title="Restablecer la figura">${icon('reset')}</button>${close}</div>
<div class="viewer-slot"></div>
</dialog>
<noscript><p>Para manipular las figuras y comprobar tus respuestas, activa JavaScript. Los textos, las fórmulas y las demostraciones se pueden leer sin él.</p></noscript>
</body></html>`;
write('dist/index.html',head+html+end);
console.log(`${lessons.filter(x=>x.number).length} lecciones, ${terms.length} enunciados, ${quizzes.length} ejercicios, ${labs.length+1} figuras con ${beats} pasos narrados. ${proofs.filter(p=>p.n).length} argumentos guiados en ${proofs.reduce((a,p)=>a+p.n,0)} pasos.`);
