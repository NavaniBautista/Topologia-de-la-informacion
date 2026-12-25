// Construye el sitio en docs/ y una copia autónoma. Con --comprobar no escribe nada en docs/ y solo verifica que esté al día.
import {cpSync,copyFileSync,existsSync,mkdirSync,readFileSync,readdirSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';

process.chdir(fileURLToPath(new URL('./curso/',import.meta.url)));
const check=process.argv.includes('--comprobar'),site='../docs',work='dist';
// La información es plata tiene su propio armado y vive completa en docs/plata.
execFileSync(process.execPath,[join(site,'plata/fuente/construir.mjs'),...(check?['--comprobar']:[])],{stdio:'inherit'});
// Los estilos, las tipografías y los PDF viven en docs/. La página y su código se generan.
rmSync(work,{recursive:true,force:true});
for(const item of ['assets','css','lecturas','plata'])cpSync(join(site,item),join(work,item),{recursive:true});
for(const file of ['editar.mjs','publicar.mjs'])execFileSync(process.execPath,[file],{stdio:'inherit'});
// El curso y La información es plata se enlazan entre sí. Cada liga debe llegar a un archivo y a un lugar que existan.
for(const page of ['index.html','plata/index.html'])for(const [,to,place] of readFileSync(join(work,page),'utf8').matchAll(/href="https:\/\/navanibautista\.github\.io\/Topologia-de-la-informacion\/([^"#]*)#?([^"]*)"/g)){
 const file=join(work,/(^|\/)$/.test(to)?to+'index.html':to);
 if(!existsSync(file)||(place&&file.endsWith('.html')&&!readFileSync(file,'utf8').includes(`id="${place}"`)))throw new Error(`${page} enlaza ${to}#${place}, que no existe.`);
}
if(check){
 const files=dir=>readdirSync(dir,{recursive:true,withFileTypes:true})
  .filter(f=>f.isFile()&&f.name!=='.nojekyll')
  .map(f=>join(f.parentPath,f.name).slice(dir.length+1));
 const names=new Set([...files(work),...files(site)]);
 for(const file of names){
  const a=join(work,file),b=join(site,file);
  if(!existsSync(a)||!existsSync(b)||!readFileSync(a).equals(readFileSync(b)))throw new Error('docs/ no está al día. Difiere '+file+'. Ejecuta node construir.mjs y vuelve a comprobar.');
 }
 console.log(`Los ${names.size} archivos de docs/ corresponden al contenido actual.`);
}else{
 mkdirSync(join(site,'js'),{recursive:true});
 for(const file of ['index.html','js/curso.js'])copyFileSync(join(work,file),join(site,file));
 console.log('Sitio actualizado en docs/.');
}
console.log('Copia autónoma en curso/.vistas/entrega/Curso-Bestandji.html');
