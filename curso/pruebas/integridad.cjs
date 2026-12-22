// Estructura del HTML publicado y de la copia autónoma. Cuenta, enlaces, atributos y archivos que se cargan.
const {parseDocument}=require('htmlparser2'),css=require('css-select'),utils=require('domutils');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),postcss=require('postcss'),{createHash}=require('node:crypto');
const db=JSON.parse(fs.readFileSync('contenido/numeracion.json','utf8'));
const records=Object.keys(db);
const counts=[58,28,53,20],options=[1,2,0,1,2,0,2,1,1,2,0,1,1,2,1,0,2,1,2,0,1,0,1,2,1,0];
const parse=f=>fs.readFileSync(f,'utf8');
// Número de pasos y retos según los guiones
const script=parse('contenido/guiones.txt').split(/^# /m).slice(1).map(part=>({name:part.split('\n')[0].trim(),steps:part.split(/^- /m).length-1,challenge:/^\* .+ \| .+/m.test(part)}));
const steps=script.reduce((a,s)=>a+s.steps,0);
function documentChecks(file,single){
 const source=parse(file),doc=parseDocument(source),q=(sel,root=doc)=>css.selectAll(sel,root),one=(s,root=doc)=>css.selectOne(s,root);
 const text=el=>utils.textContent(el).replace(/\s+/g,' ').trim();
 const ids=q('[id]').map(el=>el.attribs.id),idset=new Set(ids);
 assert.equal(ids.length,idset.size,'identificadores repetidos');
 assert(text(one('head title')).includes('Topología de la información'));
 const many={'h1':1,'.lesson':26,'.lesson-nav a':78,'.chapter':6,'.exercise':26,'figure[data-picture]':28,'figure.escena':27,'figure[data-lab]':26,
  '.lab-main':27,'.lab-art .tinta>svg':54,'.lab-read':27,'.lab-note a':26,'.zoom':26,'.reto':27,'.reto .logro[hidden]':27,'.tramo':steps,'.relato li':steps+26,'.relato li.activo':26,
  '.hint-button':26,'.hint[hidden]':26,'.source':159,'details.proof':46,'.proof-toggle':46,'.proof-step':146,'.source a[data-doc]':318,'details.result':159,'.katex-error':0,
  '.mapa .parada':26,'.ruta-lista':4,'.rutas button':4,'dialog':3,'script':2};
 for(const [sel,n] of Object.entries(many))assert.equal(q(sel).length,n,sel);
 assert.equal(q('.katex').length,q('math').length);
 assert.equal(q('math').length,q('annotation[encoding="application/x-tex"]').length);
 assert.deepEqual(q('.chapter').slice(0,4).map(ch=>q('details.result',ch).length),counts);
 assert.deepEqual(q('.result').map(el=>el.attribs.id),records.map(r=>'r'+r));
 let verified=0;
 for(const [r,[kind,page,proof]] of Object.entries(db)){
  const term=utils.getElementById('r'+r,doc.children);
  assert.equal(utils.textContent(one('summary b',term)),kind+' '+r);
  assert.equal(text(one('.source>span',term)),'Tesis, p. '+page);
  for(const [lang,name] of [['es','tesis-es-MX'],['fr','tesis-fr']]){
   const a=one('.source a[data-doc="'+lang+'"]',term);
   assert.equal(a.attribs['data-page'],String(page+1));
   assert.equal(a.attribs.href,single?'#lecturas':'./lecturas/'+name+'.pdf#page='+(page+1));
  }
  if(proof){assert(one('details.proof',term),'Falta argumento '+r);verified++}
 }
 assert.equal(verified,23);
 for(const [idx,section] of q('.lesson').entries()){
  assert.equal(q('.exercise',section).length,1);
  const figure=q('figure[data-lab]',section);
  assert.equal(figure.length,1);
  const told=script.find(s=>s.name===figure[0].attribs['data-lab']);
  assert(told?.challenge,'Falta el reto de '+figure[0].attribs['data-lab']);
  assert.equal(q('.tramo',section).length,told.steps);
  for(const li of q('.relato li:not(.pregunta)',section)){
   assert(text(one('span',li)).length>25,text(li));
   assert(li.attribs['data-voz'].length>25&&!/[\\${}]/.test(li.attribs['data-voz']),li.attribs['data-voz']);
  }
  assert(text(one('.hint',section)).length>40);
  assert(text(one('.lab-note',section)).length>120);
  const quiz=one('.exercise',section);
  assert.equal(+quiz.attribs['data-answer'],options[idx],section.attribs.id);
  assert.equal(q('input[type=radio]',quiz).length,3);
  assert(text(one('.why',quiz)).length>25);
 }
 const outside=['pub.sakana.ai','memento.epfl.ch','drive.google.com','www.mdpi.com'];
 for(const el of q('a[href],link[href],script[src],img[src]')){
  const u=el.attribs.href||el.attribs.src;
  if(u.startsWith('#'))assert(idset.has(u.slice(1)),'Enlace ausente '+u);
  else if(u.startsWith('https://'))assert(outside.includes(new URL(u).hostname)||el.attribs.rel==='canonical',u);
  else if(u.startsWith('data:')){assert(single);assert(u.startsWith('data:application/pdf;')||u.startsWith('data:image/svg+xml;'))}
  else {assert(!single,'Dependencia externa '+u);assert(u.startsWith('./')&&fs.existsSync('dist/'+u.split(/[?#]/)[0]),u)}
 }
 const site=one('link[rel=canonical]').attribs.href,card=one('meta[property="og:image"]').attribs.content;
 assert(card.startsWith(site)&&fs.existsSync('dist/'+card.slice(site.length)),card);
 for(const field of ['aria-controls','aria-labelledby','for'])for(const el of q('['+field+']')){
  for(const dest of el.attribs[field].split(' '))assert(idset.has(dest),field+' apunta a '+dest);
 }
 for(const b of q('button'))assert(b.attribs['aria-label']||text(b),'Botón sin nombre');
 for(const img of q('figure'))assert(img.attribs['aria-label']&&one('figcaption',img));
 assert(!/file:\/\/\/|\/home\/|credential\s*=|appgprj_|\/mnt\//i.test(source));
 assert(!/(\$\$|Revisa la fórmula|Error:|undefined|NaN)/.test(text(one('article',doc))));
 const [early,main]=q('script');
 assert(utils.textContent(early).length<200&&utils.textContent(early).includes('curso-bestandji:tema'));
 if(single){
  const pdf=one('.book-link').attribs.href.split(',')[1];
  assert(Buffer.from(pdf,'base64').equals(fs.readFileSync('dist/Cuaderno-Bestandji.pdf')));
  for(const [lang,name] of [['es','tesis-es-MX'],['fr','tesis-fr']]){
   const encoded=one('#pdf-'+lang).attribs.href.split(',')[1];
   assert(Buffer.from(encoded,'base64').equals(fs.readFileSync('dist/lecturas/'+name+'.pdf')));
  }
  assert.equal(utils.textContent(main).trim(),parse('dist/js/curso.js').trim());
  assert.equal(q('link[rel=stylesheet]').length,0);
  assert(source.includes('id="licencias"'));
  for(const node of q('style'))postcss.parse(utils.textContent(node));
 }else for(const [el,f] of [[main.attribs.src,'js/curso.js'],[q('link[rel=stylesheet]').at(-1).attribs.href,'css/curso.css']])assert.equal(el,'./'+f+'?v='+createHash('sha256').update(fs.readFileSync('dist/'+f)).digest('hex').slice(0,8),'La marca de versión no corresponde');
 console.log(file,'·',ids.length,'destinos únicos,',q('a[href^="#"]').length,'enlaces internos,',q('math').length,'fórmulas,',steps,'pasos de relato,',q('.proof').length,'argumentos y soluciones desarrolladas.');
}
documentChecks('dist/index.html',false);
documentChecks(process.argv[2]||'.vistas/entrega/Curso-Bestandji.html',true);
for(const name of ['font','katex.min','curso'].map(n=>'dist/css/'+n+'.css')){
 const style=parse(name),tree=postcss.parse(style);
 for(const [,url] of style.matchAll(/url\(["']?([^"')]+)["']?\)/g)){
  if(url.startsWith('data:font/'))continue;
  assert(fs.existsSync(path.join('dist/css',url)),url);
 }
 if(name.endsWith('curso.css')){
  // Las variables que se usan deben existir en los dos temas.
  const defined=new Set();tree.walkDecls(/^--/,d=>{defined.add(d.prop)});
  for(const [,v] of style.matchAll(/var\((--[\w-]+)\)/g))assert(defined.has(v)||['--via','--largo'].includes(v),'Variable sin definir '+v);
 }
}
console.log('Hojas de estilo y fuentes locales comprobadas.');
