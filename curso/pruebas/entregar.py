"""Empaqueta archivos estáticos y fuentes editables sin datos del entorno de trabajo."""
from pathlib import Path
import sys,zipfile,hashlib,shutil,os
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1]).expanduser().resolve() if len(sys.argv)>1 else root/'.vistas/entrega'
out.mkdir(exist_ok=True,parents=True)
os.chdir(root)
def inventory(dirs):
 for name in dirs:
  for p in sorted(Path(name).rglob('*')):
   if p.is_file() and not p.is_symlink() and not any(q.startswith('.') or q=='__pycache__' for q in p.parts):
    yield p
def archive(filename,files,base):
 dest=out/filename
 temp=dest.with_suffix('.partial')
 with zipfile.ZipFile(temp,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  for p in files:z.write(p,p.relative_to(base).as_posix())
 with zipfile.ZipFile(temp) as z:
  assert z.testzip() is None
  for i in z.namelist():
   assert not i.startswith(('.','/')) and '..' not in i and 'node_modules' not in i and 'git/' not in i,i
   assert z.read(i)==(base/i).read_bytes()
  if base.name=='dist':
   assert {'index.html','js/curso.js','css/curso.css','Cuaderno-Bestandji.pdf'}<=set(z.namelist())
  print(filename,len(z.namelist()),'entradas verificadas')
 temp.replace(dest)
static=list(inventory(['dist']))
archive('Curso-web.zip',static,Path('dist'))
editable=[Path(p) for p in ['LEEME.md','package.json','editar.mjs','publicar.mjs','soporte.mjs']]
editable+=list(inventory(['contenido','componentes','pruebas','herramientas','dist']))
archive('Curso-editable.zip',editable,Path('.'))
for p in [root/'.vistas/entrega/Curso-Bestandji.html',root/'dist/Cuaderno-Bestandji.pdf']:
 if p.resolve()!=(out/p.name).resolve():shutil.copyfile(p,out/p.name)
names=['Curso-Bestandji.html','Cuaderno-Bestandji.pdf','Curso-web.zip','Curso-editable.zip']
with (out/'SHA256SUMS.txt').open('w') as f:
 for name in names:
  digest=hashlib.sha256((out/name).read_bytes()).hexdigest()
  f.write(digest+'  '+name+'\n')
print('Paquete generado en',out)
