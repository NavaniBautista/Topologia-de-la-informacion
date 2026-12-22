"""Produce el cuaderno a partir de los mismos enunciados utilizados por el sitio."""
from pathlib import Path
import json, re

def cmd(name,*args):
 return '\\'+name+''.join('{'+str(a)+'}' for a in args)

def inline(s):
 s=re.sub(r'(?<!\\)%',r'\\%',s)
 def link(m):
  text,url=m.groups()
  return cmd('hyperlink',url[1:],text) if url[0]=='#' else cmd('href',url,text)
 s=re.sub(r'\[([^\]]+)\]\((#[\w.-]+|https://[a-zA-Z0-9._/?&=%#-]+)\)',link,s)
 def fmt_plain(t):
  t=re.sub(r'\*\*([^*]+)\*\*',lambda m:cmd('textbf',m[1]), t)
  t=re.sub(r'\*([^*]+)\*',lambda m:cmd('emph',m[1]),t)
  return t
 return ''.join(part if i%2 else fmt_plain(part) for i,part in enumerate(re.split(r'(\$[^$]*\$)',s)))

folder=Path('contenido')
# Relato de cada figura: pasos y reto con su respuesta
tales={}
for row in (folder/'guiones.txt').read_text(encoding='utf8').splitlines():
 row=row.strip()
 if not row or row.startswith('//'):continue
 mark,_,rest=row.partition(' ')
 if mark=='#':tale=tales[rest]={'steps':[]}
 else:
  a,b=rest.split(' | ')
  if mark=='-':tale['steps'].append((a,b))
  else:tale['challenge']=(a,b)
db=json.loads((folder/'numeracion.json').read_text())
intro=Path('pruebas/cuaderno.tex').read_text()
toc,body,answers=[],[],[]
add=body.append
fig=0
for f in sorted(folder.glob('*.curso')):
 for raw in f.read_text().splitlines():
  row=raw.strip()
  if not row or row.startswith('//'):continue
  k,_,rest=row.partition(' ')
  fields=rest.split(' | ')
  if k=='#':
   ref,ch,title,short=fields
   lesson=0
   chname='Capítulo '+ch if ch else short
   toc.append(cmd('capindice',ref,((ch+'. ') if ch else '')+title))
   add(cmd('seccion',ref,chname,title))
  elif k=='##':
   lid,name=fields
   lesson+=1
   n=str(ch)+'.'+str(lesson)
   toc.append(cmd('lecindice',lid,n,name))
   add(cmd('leccion',lid,n,name))
  elif k in ('@','@+'):
   number,heading=fields
   kind,page,proof=db[number]
   add(cmd('inicioresultado',number,kind,inline(heading),page))
  elif k=='@/':add(r'\end{resultado}')
  elif k=='=':
   math,_,tag=rest.partition(' :: ')
   add(cmd('formula',math,tag))
  elif k=='~':add('{\\large '+inline(rest)+'\\par}')
  elif k=='>':
   step=0
   add(cmd('inicioprueba',inline(rest)))
  elif k=='+':
   step+=1
   add(cmd('pasoprueba',step,inline(rest)))
  elif k=='>/':body[-1]+=r'\finprueba'
  elif k=='!':add(cmd('nota',*map(inline,fields)))
  elif k==':':add(cmd('apunte',*map(inline,fields)))
  elif k=='###':add(cmd('subtitulo',inline(rest)))
  elif k=='*':add(r'\par\hangindent=1.2em\noindent\makebox[1.2em][l]{\color{azul}$\bullet$}'+inline(rest))
  elif k=='&':add(r'{\small\sffamily '+cmd('textbf',fields[0]+'.')+' '+inline(fields[1])+r'\par}')
  elif k=='%':
   fig+=1
   tale=tales[fields[0]];told=tale['challenge'][1]
   add(cmd('lamina',fields[0],n,inline(fields[1]),inline(fields[2]),fig+1))
   add(cmd('relato',''.join(cmd('paso',i,inline(a),inline(b)) for i,(a,b) in enumerate(tale['steps'],1)),inline(tale['challenge'][0])))
  elif k=='?':
   q,a,b,c,idx,why=fields
   add(cmd('ejercicio',lid,n,*map(inline,(q,a,b,c))))
   answers.append(cmd('respuesta',lid,n,name,'ABC'[int(idx)],inline(why),inline(told)))
  else:add(inline(row))
toc.append(cmd('capindice','soluciones','Solucionario'))
add(cmd('seccion','soluciones','Apéndice','Solucionario'))
add('La letra identifica la opción correcta. Cada enlace vuelve al enunciado y a sus tres opciones. La última línea responde el reto de la figura.')
body+=answers
assert len(answers)==26 and fig==26
Path('.vistas/cuaderno').mkdir(parents=True,exist_ok=True)
text=intro.replace('%INDICE%','\n'.join(toc)).replace('%CONTENIDO%','\n\n'.join(body))
Path('.vistas/cuaderno/curso.tex').write_text(text)

