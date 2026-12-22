// Sube main y publica docs/ en la rama gh-pages, sin cambiar de rama ni tocar los archivos de trabajo.
// Uso: node desplegar.mjs [--simular]
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const dry=process.argv.includes('--simular');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
const quiet=(...args)=>{try{return git(...args)}catch{return null}};
const stop=message=>{console.error(message);process.exit(1)};

if(git('branch','--show-current')!=='main')stop('Cámbiate a la rama main con git switch main.');
if(git('status','--porcelain'))stop('Hay cambios sin guardar. Usa git add -A y git commit antes de publicar.');
execFileSync(process.execPath,['construir.mjs','--comprobar'],{stdio:'inherit'});
git('fetch','--quiet','origin');
if(quiet('rev-parse','--verify','origin/main')&&quiet('merge-base','--is-ancestor','origin/main','HEAD')===null)stop('GitHub tiene cambios que no están aquí. Tráelos con git pull --rebase y vuelve a intentar.');

// gh-pages guarda exactamente el contenido de docs/, con su propia historia.
const head=git('rev-parse','HEAD'),tree=git('rev-parse','HEAD:docs'),parent=quiet('rev-parse','--verify','origin/gh-pages');
const refs=['HEAD:refs/heads/main'];
if(parent&&git('rev-parse',parent+'^{tree}')===tree)console.log('gh-pages ya tiene esta versión.');
else{
 const commit=git('commit-tree',tree,...(parent?['-p',parent]:[]),'-m','Publicar el sitio desde '+head.slice(0,7));
 refs.push(commit+':refs/heads/gh-pages');
}
if(dry)console.log('Simulación. Se subiría\n  '+refs.join('\n  '));
else{
 try{execFileSync('git',['push','--atomic','origin',...refs],{stdio:'inherit'})}
 catch{stop('GitHub no aceptó la subida y no cambió nada. Revisa el mensaje anterior, tu sesión y tus permisos en el repositorio.')}
 console.log(`Publicado desde ${head.slice(0,7)}. GitHub tarda uno o dos minutos en mostrar los cambios en\nhttps://navanibautista.github.io/Topologia-de-la-informacion/`);
}
