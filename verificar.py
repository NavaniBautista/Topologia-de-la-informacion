"""Cotejar los 159 enunciados con ambas ediciones. Requiere Python y MuPDF."""
import json, re, unicodedata, subprocess, hashlib, sys, zipfile
from pathlib import Path

base=Path(__file__).resolve().parent
inventory=Path(sys.argv[1]) if len(sys.argv)>1 else base/'curso/contenido/numeracion.json'
items=json.loads(inventory.read_text(encoding='utf-8'))
assert len(items)==159
french={'Definición':'Définition','Proposición':'Proposition','Ejemplo':'Exemple','Teorema':'Théorème','Corolario':'Corollaire','Postulados':'Postulats'}
def compact(s):
    return re.sub(r'[^a-z0-9.]','',unicodedata.normalize('NFKD',s).lower().replace('ı','i'))
docs=[
 ('fr','tesis/tesis-fr.pdf','7ef183df5d110df27132f62989006ebeaea1332554a95a7816a1809ee76c0783'),
 ('es','traduccion/tesis-es-MX.pdf','25c904703b972a076ab3402755b46115d8eb2a5f678287f77cfb0c6747796933')]
for lang,filename,digest in docs:
    f=base/filename
    assert hashlib.sha256(f.read_bytes()).hexdigest()==digest,filename
    assert (base/'docs/lecturas'/f.name).read_bytes()==f.read_bytes(),f'La copia web difiere de {filename}'
    raw=subprocess.run(['mutool','draw','-q','-F','txt','-o','-',str(f)],capture_output=True,check=True).stdout.decode('utf-8')
    pages=[page for page in raw.split('\f') if page.strip()]
    assert len(pages)==83
    for i,p in enumerate(pages[1:],1):
        assert p.strip().splitlines()[-1].strip()==str(i),(filename,i)
    for n,(kind,num,_) in items.items():
        key=compact(french[kind] if lang=='fr' else kind)
        assert re.search(re.escape(key+n)+r'(?!\d)',compact(pages[num])),(lang,n,kind,num)
    print(f'{filename} · 83 páginas, 159 números y clases de enunciado cotejados, SHA-256 correcto.')
with zipfile.ZipFile(base/'traduccion/fuentes-latex.zip') as f:
    assert f.testzip() is None
    assert {'main.tex','portada.tex','build.sh','cap1.tex','cap2.tex','cap3.tex','cap4.tex'}<=set(f.namelist())
    assert not any('..' in Path(k).parts or k.startswith(('/','.git')) for k in f.namelist())
print('Fuentes de la traducción íntegras.')
