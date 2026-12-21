import sys, os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b = p.chromium.launch(headless=True)
 pg=b.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1,reduced_motion='reduce')
 pg.on('pageerror',lambda e:print('ERROR JS',e))
 pg.on('console',lambda e:print(e.type,e.text[:200]) if e.type=='error' else None)
 pg.on('response',lambda resp:print(resp.status,resp.url) if resp.status>=400 else None)
 pg.goto(os.environ.get("CURSO_URL",Path(".vistas/entrega/Curso-Bestandji.html").resolve().as_uri()),wait_until='networkidle')
 for arg in sys.argv[1:] or ['1440','390']:
  tokens=arg.split(':')
  w=int(tokens[0])
  pg.set_viewport_size({'width':w,'height':int(tokens[2]) if len(tokens)>2 else (960 if w>600 else 850)})
  pg.evaluate('document.fonts.ready')
  pg.wait_for_timeout(250)
  if len(tokens)>1 and tokens[1]:
   pg.evaluate('(sel)=>document.querySelector(sel).scrollIntoView({block:"start",behavior:"instant"})',tokens[1])
   pg.wait_for_timeout(170)
  else: pg.evaluate('scrollTo(0,0)')
  print(arg, pg.evaluate('({width:document.body.scrollWidth,height:document.body.scrollHeight})'))
  pg.screenshot(path='.vistas/'+arg.replace(':','-')+'.png')
 b.close()
