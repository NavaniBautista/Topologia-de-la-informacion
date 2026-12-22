// Genera una página estática y su copia en un archivo único, sin llamadas a la red.
import {readFileSync as read,writeFileSync as write,readdirSync as list,mkdirSync as mkdir} from 'node:fs';
import {join,extname} from 'node:path';
import {Script} from 'node:vm';
const text=f=>read(f,'utf8');

export function buildScript(){
 const order=['dibujo','portada','guion','topos','entropia','estructuras','estrategias','catalogo','figuras','piedra','mapa','curso'];
 const known=new Map();
 const chunks=order.map(name=>{
   let source=text('componentes/'+name+'.js');
   const symbols=Array.from(source.matchAll(/^export (?:function|const) (\w+)/gm),m=>m[1]);
   source=source.replace(/^export /gm,'').replace(/^import {([^}]+)} from '\.\/(\w+)\.js';/gm,(_,names,dep)=>{
    const missing=names.split(',').map(x=>x.trim()).filter(x=>x&&!known.get(dep)?.includes(x));
    if(missing.length)throw Error(`El módulo ${dep} no exporta ${missing.join(', ')}, que usa ${name}`);
    return 'const {'+names+'}=mod.'+dep+';';
   });
   if(/^(import|export) /m.test(source))throw Error('Revisar módulo '+name);
   known.set(name,symbols);
   return 'mod.'+name+'=(()=>{\n'+source+'\nreturn {'+symbols.join(',')+'};\n})();';
 });
 const js="'use strict';\n(()=>{const mod={};\n"+chunks.join('\n')+'\n})();\n';
 new Script(js,{filename:'curso.js'});
 mkdir('dist/js',{recursive:true});
 write('dist/js/curso.js',js);
}
const uri=(f,m)=>'data:'+m+';base64,'+read(f).toString('base64');
export function offline(dir){
 mkdir(dir,{recursive:true});
 let html=text('dist/index.html');
 const css=['font','katex.min','curso'].map(n=>text('dist/css/'+n+'.css')).join('\n').replace(/url\((fonts\/[\w.-]+)\)/g,(_,f)=>'url("'+uri(join('dist/css',f),'font/'+extname(f).slice(1))+'")');
 const legal=list('dist/css').filter(s=>/\.txt$/i.test(s)).map(f=>f+'\n'+text('dist/css/'+f)).join('\n\n');
 const js=text('dist/js/curso.js');
 if(/<\/script/i.test(js)||/<\/style/i.test(css))throw Error('Cierre de etiqueta incrustado');
 html=html.replace(/<link rel="(?:preload|stylesheet)"[^\n]*\n/g,'')
  .replace(/<script defer src="\.\/js\/curso\.js[^"]*"><\/script>/,()=>'<style>\n'+css+'\n</style>')
  .replace('./Cuaderno-Bestandji.pdf',uri('dist/Cuaderno-Bestandji.pdf','application/pdf'))
  .replace(/href="\.\/lecturas\/tesis-(?:es-MX|fr)\.pdf#page=\d+"/g,'href="#lecturas"')
  .replace('./lecturas/tesis-es-MX.pdf',uri('dist/lecturas/tesis-es-MX.pdf','application/pdf'))
  .replace('./lecturas/tesis-fr.pdf',uri('dist/lecturas/tesis-fr.pdf','application/pdf'))
  .replace('./assets/simbolo.svg' ,uri('dist/assets/simbolo.svg','image/svg+xml'))
  .replace('</body>',()=>'<script>\n'+js+'</script>\n<template id="licencias">'+legal.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template>\n</body>');
 if(/ (?:src|href)="\.\/|url\(["']?fonts\//.test(html))throw Error('Queda una referencia local');
 if(!html.includes(js))throw Error('No se incrustó el código');
 write(join(dir,'Curso-Bestandji.html'),html);
}
if(process.argv[1]?.endsWith('publicar.mjs'))offline(process.argv[2]||'.vistas/entrega');
