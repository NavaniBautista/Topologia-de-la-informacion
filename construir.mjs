// Prepara una copia de trabajo sin tocar el sitio publicado en docs/.
import {cpSync,existsSync,readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';

process.chdir(fileURLToPath(new URL('./curso/',import.meta.url)));
const check=process.argv.includes('--comprobar');
for(const item of ['assets','css','lecturas','Cuaderno-Bestandji.pdf']){
 cpSync(join('../docs',item),join('dist',item),{recursive:true,force:false});
}
for(const file of ['editar.mjs','publicar.mjs']){
 execFileSync(process.execPath,[file],{stdio:'inherit'});
}
if(check){
 const files=dir=>readdirSync(dir,{recursive:true,withFileTypes:true})
  .filter(f=>f.isFile()&&f.name!=='.nojekyll')
  .map(f=>join(f.parentPath,f.name).slice(dir.length+1));
 const names=new Set([...files('dist'),...files('../docs')]);
 for(const file of names){
  const a=join('dist',file),b=join('../docs',file);
  if(!existsSync(a)||!existsSync(b)||!readFileSync(a).equals(readFileSync(b))){
   throw new Error('El archivo generado difiere del publicado en docs/ o falta una copia de '+file);
  }
 }
 console.log(`Los ${names.size} archivos coinciden byte por byte con la versión de docs/.`);
}
console.log('Copia autónoma en curso/.vistas/entrega/Curso-Bestandji.html');
