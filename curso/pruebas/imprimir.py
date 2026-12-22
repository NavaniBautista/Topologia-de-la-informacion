"""Genera la edición de lectura y coteja sus referencias con el contenido de la web.

Requiere Node, pdfLaTeX con soporte de español, Playwright con Chrome o Chromium y PyMuPDF (pip install pymupdf playwright)."""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
import json,os,re,shutil,sys
import pymupdf
sys.path.insert(0,str(Path(__file__).resolve().parent))
import laminas_pdf

root=Path(__file__).resolve().parents[1]
os.chdir(root)
run(['node','editar.mjs'],check=True)
for filename in ('lamina','galeria'):
 run(['node',f'pruebas/{filename}.mjs'],check=True)
run([sys.executable,'pruebas/cuaderno.py'],check=True)
pdf=root/'dist/Cuaderno-Bestandji.pdf'
with TemporaryDirectory(prefix='cuaderno-') as folder:
 book=Path(folder)
 shutil.copyfile('.vistas/cuaderno/curso.tex',book/'curso.tex')
 laminas_pdf.main(book/'laminas.pdf')
 for _ in range(3):
  with (book/'resultado.txt').open('w') as log:
   done=run(['pdflatex','-no-shell-escape','-halt-on-error','-interaction=nonstopmode','curso.tex'],cwd=book,stdout=log)
  if done.returncode:sys.exit((book/'curso.log').read_text(errors='replace')[-3000:])
 log=(book/'curso.log').read_text(errors='replace')
 for problem in ('Overfull','Missing character','LaTeX Warning: Reference','has been referenced but does not exist','multiply defined','undefined references','duplicate ignored'):
  assert problem not in log,problem+log[log.index(problem):][:300]
 # Las láminas comparten tipografías. Unir los objetos repetidos reduce el archivo a la tercera parte.
 with pymupdf.open(book/'curso.pdf') as raw:raw.save(pdf,garbage=4,deflate=True,use_objstms=1)
doc=pymupdf.open(pdf)
assert len(doc.get_toc())==35,len(doc.get_toc())
db=json.loads((root/'contenido/numeracion.json').read_text(encoding='utf8'))
lessons=re.findall(r'<figure class="escena"[^>]*data-number="([\d.]+)"',(root/'dist/index.html').read_text(encoding='utf8'))
numbers,figures,questions,steps,goals=[],[],[],0,0
for i,page in enumerate(doc,1):
 body=[b for b in page.get_text('blocks') if b[6]==0 and b[1]>53 and b[3]<795]
 assert body and min(b[0] for b in body)>45 and max(b[2] for b in body)<553,('márgenes',i,min(b[0] for b in body),max(b[2] for b in body))
 s=re.sub(r'\s+',' ',' '.join(b[4] for b in body))
 assert len(s)>175,('página corta',i)
 numbers.extend(map(int,re.findall(r'Tesis, p\.\s*([0-9]+)',s)))
 figures.extend(re.findall(r'Figura ([0-9]\.[0-9])\.',s))
 questions.extend(re.findall(r'Ejercicio (\d+\.\d+)',s))
 goals+=len(re.findall(r'\bReto\. ',s))
assert numbers==[v[1] for v in db.values()],('Referencias',len(numbers))
assert figures==lessons,figures
assert questions==lessons,questions
assert goals==52,goals
site=root.parent/'docs'
if site.is_dir():shutil.copyfile(pdf,site/pdf.name)
print(f'Cuaderno verificado · {len(doc)} páginas · {len(numbers)} referencias · {len(figures)} figuras con su relato · {len(questions)} ejercicios · 35 marcadores')
run(['node','publicar.mjs'],check=True)
