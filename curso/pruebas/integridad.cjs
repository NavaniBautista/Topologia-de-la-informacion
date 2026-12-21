const {parseDocument}=require('htmlparser2'),css=require('css-select'),utils=require('domutils');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),postcss=require('postcss');
const db=JSON.parse(fs.readFileSync('contenido/numeracion.json','utf8'));
const records=Object.keys(db);
const counts=[58,28,53,20],options=[1,2,0,1,2,0,2,1,1,2,0,1,1,2,1,0,2,1,2,0,1,0,1,2,1,0];
const parse=f=>fs.readFileSync(f,'utf8');
function documentChecks(file,single){
 const source=parse(file),doc=parseDocument(source),q=(sel,root=doc)=>css.selectAll(sel,root),one=(s,root=doc)=>css.selectOne(s,root);
 const ids=q('[id]').map(el=>el.attribs.id),idset=new Set(ids);
 assert.equal(ids.length,idset.size,'identificadores repetidos');
 const title=utils.textContent(one('head title'));
 assert(title.includes('Topología de la información'));
 assert.equal(q('h1').length,1);
 assert.equal(q('.lesson').length,26);
 assert.equal(q('.lesson-nav a').length,78);
 assert.equal(q('.chapter').length,6);
 assert.equal(q('.exercise').length,26);
 assert.equal(q('figure[data-picture]').length,27);
 assert.equal(q('.lab-main').length,26);
 assert.equal(q('.lab-art svg').length,52);
 assert.equal(q('.lab-read').length,26);
 assert.equal(q('.lab-note a').length,26);
 assert.equal(q('.lab-main .zoom').length,26);
 assert.equal(q('.lab-options button[aria-pressed=true]').length,26);
 assert.equal(q('.hint-button').length,26);
 assert.equal(q('.hint[hidden]').length,26);
 assert.equal(q('.source').length,159);
 assert.equal(q('details.proof').length,46);
 assert.equal(q('.proof-toggle').length,46);
 assert.equal(q('.proof-step').length,146);
 assert.equal(q('.source a[data-doc]').length,318);
 assert.equal(q('details.result').length,159);
 assert.equal(q('.katex-error').length,0);
 assert.equal(q('.katex').length,q('math').length);
 assert.equal(q('math').length,q('annotation[encoding="application/x-tex"]').length);
 assert.deepEqual(q('.chapter').slice(0,4).map(ch=>q('details.result',ch).length),counts);
 assert.deepEqual(q('.result').map(el=>el.attribs.id),records.map(r=>'r'+r));
 let verified=0;
 for(const [r,[kind,page,proof]] of Object.entries(db)){
  const term=utils.getElementById('r'+r,doc.children);
  assert.equal(utils.textContent(one('summary b',term)),kind+' '+r);
  assert.equal(utils.textContent(one('.source>span',term)).trim(),'Tesis, p. '+page);
  for(const [lang,name] of [['es','tesis-es-MX'],['fr','tesis-fr']]){
   const a=one('.source a[data-doc="'+lang+'"]',term);
   assert.equal(a.attribs['data-page'],String(page+1));
   assert.equal(a.attribs.href,single?'#lecturas':'./lecturas/'+name+'.pdf#page='+(page+1));
  }
  if(proof){assert(one('details.proof',term),'Falta argumento '+r);verified++}
 }
 assert.equal(verified,23);
 const lessons=q('.lesson');
 for(const [idx,section] of lessons.entries()){
  assert.equal(q('.exercise',section).length,1);
  assert.equal(q('figure[data-lab]',section).length,1);
  assert(utils.textContent(one('.hint',section)).trim().length>40);
  assert(utils.textContent(one('.lab-note',section)).trim().length>120);
  const quiz=one('.exercise',section);
  assert.equal(+quiz.attribs['data-answer'],options[idx],section.attribs.id);
  assert.equal(q('input[type=radio]',quiz).length,3);
  assert(utils.textContent(one('.why',quiz)).trim().length>25);
 }
 for(const el of q('a[href],link[href],script[src],img[src]')){
  let u=el.attribs.href||el.attribs.src;
  if(u.startsWith('#'))assert(idset.has(u.slice(1)),'Enlace ausente '+u);
  else if(u.startsWith('https://'))assert(['pub.sakana.ai','memento.epfl.ch','drive.google.com','www.mdpi.com'].includes(new URL(u).hostname),u);
  else if(u.startsWith('data:')){assert(single);assert(u.startsWith('data:application/pdf;')||u.startsWith('data:image/svg+xml;'))}
  else {assert(!single,'Dependencia externa '+u);assert(u.startsWith('./')&&fs.existsSync('dist/'+u.split('#')[0]),u)}
 }
 for(const field of ['aria-controls','aria-labelledby','for'])for(const el of q('['+field+']')){
  for(const dest of el.attribs[field].split(' '))assert(idset.has(dest),field+' apunta a '+dest);
 }
 for(const b of q('button'))assert(b.attribs['aria-label']||utils.textContent(b).trim());
 for(const img of q('figure'))assert(img.attribs['aria-label']&&one('figcaption',img));
 assert(!/file:\/\/\/|\/home\/nav|credential\s*=|appgprj_|\/mnt\/c\//i.test(source));
 assert(!/(\$\$|Revisa la fórmula|Error:|undefined bits|NaN bits)/.test(utils.textContent(one('article',doc))));
 if(single){
  const pdf=one('.book-link').attribs.href.split(',')[1];
  assert(Buffer.from(pdf,'base64').equals(fs.readFileSync('dist/Cuaderno-Bestandji.pdf')));
  for(const [lang,name] of [['es','tesis-es-MX'],['fr','tesis-fr']]){
   const encoded=one('#pdf-'+lang).attribs.href.split(',')[1];
   assert(Buffer.from(encoded,'base64').equals(fs.readFileSync('dist/lecturas/'+name+'.pdf')));
  }
  assert.equal(q('script').length,1);assert.equal(utils.textContent(one('script')).trim(),parse('dist/js/curso.js').trim());
  assert.equal(q('link[rel=stylesheet]').length,0);
  assert(source.includes('id="licencias"'));
  for(const node of q('style'))postcss.parse(utils.textContent(node));
 }
 console.log(file,'·',ids.length,'destinos únicos,',q('a[href^="#"]').length,'enlaces internos,',q('math').length,'fórmulas,',q('.proof').length,'argumentos y soluciones desarrolladas.');
}
documentChecks('dist/index.html',false);
documentChecks(process.argv[2]||'.vistas/entrega/Curso-Bestandji.html',true);
const ruleFiles=['font','katex.min','curso'].map(n=>'dist/css/'+n+'.css');
for(const name of ruleFiles){
 const style=parse(name);
 postcss.parse(style);
 for(const [,url] of style.matchAll(/url\(["']?([^"')]+)["']?\)/g)){
  if(url.startsWith('data:font/'))continue;
  assert(fs.existsSync(path.join('dist/css',url)),url);
 }
}
console.log('Hojas de estilo y fuentes locales comprobadas.');
