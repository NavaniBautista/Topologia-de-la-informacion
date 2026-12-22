"""Reúne los SVG calculados por el curso en un PDF vectorial de una lámina por página, con las tipografías del sitio.

Requiere Playwright y Chrome o Chromium. La variable CHROME permite indicar el ejecutable."""
from pathlib import Path
import os,re,sys
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
def names():
 return ['lamina']+re.findall(r'data-lab="(\w+)"',(root/'dist/index.html').read_text(encoding='utf8'))
def main(target):
 css=root/'dist/css'
 style=(css/'font.css').read_text(encoding='utf8')+f"@font-face{{font-family:'Latin Modern Roman';src:url({(css/'fonts/lmroman12-regular.otf').as_uri()})}}@page{{margin:0;size:860px 310px}}html,body{{margin:0}}section{{height:310px;overflow:hidden;break-after:page}}svg{{display:block}}"
 sheets=[]
 for name in names():
  svg=(root/'.vistas'/(name+'.svg')).read_text(encoding='utf8')
  # Cada hoja de estilo vale solo para su lámina.
  own=''.join(re.findall(r'<style>(.*?)</style>',svg,re.S));svg=re.sub(r'<style>.*?</style>','',svg,flags=re.S)
  svg=re.sub(r'width="\d+" height="\d+"','width="860" height="310"',svg,count=1)
  style+=f'#{name}{{{own}}}';sheets.append(f'<section id="{name}">{svg}</section>')
 page_file=root/'.vistas/laminas.html'
 page_file.write_text(f'<!doctype html><meta charset="utf-8"><style>{style}</style>'+''.join(sheets),encoding='utf8')
 chrome=os.environ.get('CHROME') or next((p for p in ('/usr/bin/google-chrome','/usr/bin/chromium') if Path(p).exists()),None)
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path=chrome,args=['--no-sandbox','--allow-file-access-from-files'])
  page=browser.new_page();page.goto(page_file.as_uri());page.evaluate('document.fonts.ready.then(()=>1)')
  page.pdf(path=str(target),prefer_css_page_size=True,print_background=True)
  browser.close()
 print(len(sheets),'láminas en PDF.')
if __name__=='__main__':main(Path(sys.argv[1]) if len(sys.argv)>1 else root/'.vistas/laminas.pdf')
