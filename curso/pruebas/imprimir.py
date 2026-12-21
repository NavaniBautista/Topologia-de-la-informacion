"""Genera la edición de lectura y coteja sus referencias con el contenido de la web."""
from pathlib import Path
from subprocess import run,check_output
import re,os,shutil,json,sys,xml.etree.ElementTree as ET
from datetime import datetime
root=Path(__file__).resolve().parents[1]
os.chdir(root)
book=root/'.vistas/cuaderno'
book.mkdir(exist_ok=True,parents=True)
run(['node','editar.mjs'],check=True)
for filename in ('lamina','galeria'):
 run(['node',f'pruebas/{filename}.mjs'],check=True)
for filename in ('laminas_pdf','cuaderno'):
 run([sys.executable,f'pruebas/{filename}.py'],check=True)
for _ in range(2):
 with (book/'resultado.log').open('w') as log:
  run(['pdflatex','-no-shell-escape','-halt-on-error','-interaction=nonstopmode','curso.tex'],cwd=book,stdout=log,check=True)
log=(book/'curso.log').read_text(errors='replace')
for problem in ('Overfull','Missing character','LaTeX Warning: Reference','has been referenced but does not exist','multiply defined','undefined references','duplicate ignored'):
 assert problem not in log,problem
run(['mutool','draw','-q','-F','stext','-o','curso.xml','curso.pdf'],cwd=book,check=True)
outline=check_output(['mutool','show','curso.pdf','outline'],cwd=book).decode()
assert len(outline.strip().splitlines())==35
db=json.loads((root/'contenido/numeracion.json').read_text())
pages=ET.parse(book/'curso.xml').getroot()
numbers,figures,questions=[],[],[]
for i,p in enumerate(pages,1):
 lines=[(tuple(map(float,l.get('bbox').split())),l.get('text',''.join(c.get('c') for c in l.findall('.//char')))) for l in p.findall('.//line')]
 body=[(b,t) for b,t in lines if b[1]>53 and b[3]<790]
 assert body and min(b[0] for b,t in body)>45 and max(b[2] for b,t in body)<551,('márgenes',i)
 s=' '.join(t for b,t in body)
 assert len(s)>175,('página corta',i)
 numbers.extend(map(int,re.findall(r'Tesis, p\.\s*([0-9]+)',s)))
 figures.extend(map(int,re.findall(r'Figura ([0-9]+)\.',s)))
 questions.extend(re.findall(r'Ejercicio (\d+\.\d+)',s))
assert numbers==[v[1] for v in db.values()],('Referencias',len(numbers))
assert figures==list(range(1,27)),figures
assert len(questions)==26,questions
pdf=root/'dist/Cuaderno-Bestandji.pdf'
shutil.copyfile(book/'curso.pdf',pdf)
print(f'Cuaderno verificado · {len(pages)} páginas · {len(numbers)} referencias · {len(questions)} ejercicios · 35 marcadores')
run(['node','publicar.mjs'],check=True)
