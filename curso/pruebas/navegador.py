"""Revisa el sitio construido en un navegador real: figuras, juego, mapa, ejercicios, búsqueda, visor, temas y anchos de pantalla.

Uso: python3 pruebas/navegador.py [archivo o dirección]. La variable CHROME permite indicar el ejecutable."""
import json,os,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
target=sys.argv[1] if len(sys.argv)>1 else str(root/'../docs/index.html')
url=target if re.match(r'https?:|file:',target) else Path(target).resolve().as_uri()
chrome=os.environ.get('CHROME') or next((p for p in ('/usr/bin/google-chrome','/usr/bin/chromium') if Path(p).exists()),None)
SPILL="""n=>{const bad=[];for(const svg of document.querySelectorAll('#fig-'+n+' .tinta svg')){const r=svg.getBoundingClientRect(),k=420/r.width;for(const e of svg.querySelectorAll('text,circle,rect,path')){let o=1;for(let x=e;x!==svg;x=x.parentElement)o*=+(x.getAttribute('opacity')??1);const q=e.getBoundingClientRect(),out=Math.max(r.left-q.left,q.right-r.right,r.top-q.top,q.bottom-r.bottom)*k;if(o>.05&&(q.width||q.height)&&out>3)bad.push(e.tagName+' '+e.textContent.slice(0,30)+' '+Math.round(out))}}return bad}"""
FINE=re.compile(r'NaN|undefined|Infinity|\[object')
solutions={ # Valor de cada control que resuelve el reto
 'kernel':{'t':0},'glue':{'d':0},'cycle':{'n':-1},'basis':{'b':2.5,'jump':.5},'binary':{'p':.11},'channel':{'e':.11},'markov':{'a':.75},'grouping':{'w':1/3,'q':.5},
 'qubit':{'r':1,'th':90},'bell':{'p':.11},'conditional':{'p':.67,'t':.5},'windows':{'c1':4},'supports':{'l1':1,'l2':1},'blocktrace':{'p':.5,'t':.5},'primitive':{'p':1,'a':.5},'graft':{'pos':0,'s':4},
 'heyting':{'U':2},'nerve':{'om':2},'variables':{'pair':1},'diamond':{'P':1,'Q':2,'o':1},'bar':{'sel':1},'split':{'qy':2},'pruning':{'q2':1,'cut':1},'strategy':{'tr':1,'p':.5}}

def main():
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path=chrome,args=['--no-sandbox','--allow-file-access-from-files'])
  problems=[]
  def page(width,height,motion='reduce',**kw):
   context=browser.new_context(viewport={'width':width,'height':height},reduced_motion=motion,**kw)
   pg=context.new_page()
   pg.on('pageerror',lambda e:problems.append('JS '+str(e)))
   pg.on('console',lambda m:problems.append('consola '+m.text) if m.type=='error' and 'accounts.google' not in m.text and 'net::' not in m.text else None)
   pg.goto(url,wait_until='load');pg.evaluate('document.fonts.ready.then(()=>1)')
   return pg
  def ok(value,why):
   assert value,why

  pg=page(1280,900)
  labs=pg.evaluate("[...document.querySelectorAll('[data-lab]')].map(x=>x.dataset.lab)")
  ok(len(labs)==26,labs)
  acts=0
  for name in labs:
   f=pg.locator(f'#fig-{name}');f.scroll_into_view_if_needed()
   art=lambda:pg.evaluate("n=>[...document.querySelectorAll('#fig-'+n+' .tinta')].map(x=>x.innerHTML).join('')",name)
   text=lambda q:f.locator(q).inner_text()
   def inside(where):bad=pg.evaluate(SPILL,name);ok(not bad,f'{name} {where}: se sale de la lámina {bad[:3]}')
   base=art();n=f.locator('.tramo').count()
   ok(f.locator('.panel svg').count()==2 and n>=5,name)
   ok(f.locator('.relato li.pregunta.activo').count()==1,name+' pregunta inicial')
   # Avanzar y retroceder por el relato
   seen=set()
   for i in range(n):
    f.locator('.next').click();pg.wait_for_timeout(70)
    ok(f.locator('.tramo').nth(i).get_attribute('aria-current')=='step',f'{name} paso {i+1}')
    ok(f.locator('.relato li.activo').count()==1,name);seen.add(art());acts+=1
    ok(not FINE.search(art()+text('.lab-read')),name);inside(f'paso {i+1}')
   ok(len(seen)>=n-1,f'{name}: hay pasos sin cambios visibles ({len(seen)} de {n})')
   ok(f.locator('.next').get_attribute('aria-disabled')=='true',name)
   f.locator('.prev').click();pg.wait_for_timeout(60);ok(f.locator('.tramo').nth(n-2).get_attribute('aria-current')=='step',name+' retroceso')
   f.locator('.tramo').nth(0).focus();pg.keyboard.press('End');pg.wait_for_timeout(60);ok(f.locator('.tramo').nth(n-1).get_attribute('aria-current')=='step',name+' tecla Fin')
   # Controles
   for s in f.locator('input[type=range]').all():
    before=art();out=f.locator(f'output[for="{s.get_attribute("id")}"]')
    values=[]
    for k in ('Home','End'):
     s.focus();pg.keyboard.press(k);pg.wait_for_timeout(40);values.append((art(),out.inner_text()));acts+=1;inside(k)
    ok(values[0]!=values[1],name+' deslizador sin efecto');ok(s.get_attribute('aria-valuetext')==out.inner_text(),name)
    ok(not FINE.search(art()),name)
   for b in f.locator('.lab-pick button').all():
    b.click();pg.wait_for_timeout(60);ok(b.get_attribute('aria-pressed')=='true',name);ok(not FINE.search(art()),name);acts+=1;inside(b.inner_text())
   for b in f.locator('.zona').all():
    was=art();b.click();pg.wait_for_timeout(50);acts+=1;ok(not FINE.search(art()),name)
   for b in f.locator('.asa:visible').all():
    was=art();b.focus()
    for k in ('ArrowLeft','ArrowUp','ArrowRight','ArrowRight','ArrowDown','ArrowDown'):pg.keyboard.press(k)
    pg.wait_for_timeout(40);acts+=1;ok(not FINE.search(art()),name)
   if f.locator('.lanzar').count():f.locator('.lanzar').click();pg.wait_for_timeout(80);ok(not FINE.search(art()),name);acts+=1
   # Visor: la figura se mueve y regresa a su lugar
   f.locator('.zoom').click();ok(pg.locator('#visor').get_attribute('open') is not None,name)
   ok(pg.locator('#visor .lab-main').count()==1 and f.locator('.lab-main').count()==0,name+' visor')
   pg.locator('#visor .restart').click();pg.wait_for_timeout(40)
   ok(pg.evaluate("()=>[...document.querySelectorAll('#visor .tinta')].map(x=>x.innerHTML).join('')")==base,name+' reinicio')
   pg.keyboard.press('ArrowRight');pg.wait_for_timeout(60);ok(pg.locator('#visor .tramo').nth(0).get_attribute('aria-current')=='step',name+' flechas del visor')
   pg.keyboard.press('Escape');ok(f.locator('.lab-main').count()==1 and f.locator('.lab-note').count()==1,name+' regreso')
   # Reto
   for key,value in solutions.get(name,{}).items():
    s=f.locator(f'input[data-key="{key}"]')
    if s.count():
     lo,hi,step=pg.evaluate("([n,k])=>{const i=document.querySelector('#fig-'+n+' input[data-key='+k+']');return [i.min,i.max,i.step]}",[name,key])
     spec=ranges[name][key];index=round((value-spec[0])/spec[1])
     s.evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}",index)
    else:f.locator(f'button[data-key="{key}"][data-i="{value}"]').click()
    pg.wait_for_timeout(50)
   if name=='sieve':
    for i in range(8):
     z=f.locator('.zona').nth(i);want=i in (1,2,4)
     if (z.get_attribute('aria-pressed')=='true')!=want:z.click();pg.wait_for_timeout(40)
   if name=='graph':
    f.locator('.lab-pick button').nth(0).click();pg.wait_for_timeout(40);f.locator('.zona').nth(1).click();pg.wait_for_timeout(40);f.locator('.zona').nth(4).click()
   if name=='pruning':
    s=f.locator('input[data-key="z"]');s.evaluate("e=>{e.value=0;e.dispatchEvent(new Event('input',{bubbles:true}))}")
   try:f.locator('.reto.logrado').wait_for(timeout=3000)
   except Exception:raise AssertionError('No se reconoce el reto de '+name+': '+text('.lab-read'))
   ok(f.locator('.logro').is_visible(),name)
  saved=pg.evaluate("JSON.parse(localStorage.getItem('curso-bestandji:v1:retos'))")
  ok(set(saved)==set(labs),set(labs)-set(saved))

  # Juego de las cajas
  g=pg.locator('#fig-piedra');g.scroll_into_view_if_needed()
  for kind in ('mitad','una'):
   for turn in range(9):
    if g.locator(f'[data-pide={kind}]').is_enabled():g.locator(f'[data-pide={kind}]').click()
    pg.wait_for_timeout(40)
    ok(g.locator('.preguntar').is_enabled(),'preguntar '+kind+' '+g.locator('.juego-voz').inner_text())
    g.locator('.preguntar').click();pg.wait_for_timeout(50)
    if 'Era la caja' in g.locator('.juego-voz').inner_text():break
   total=re.search(r'= ([\d,]+) bits?',g.locator('.juego-voz').inner_text()).group(1)
   ok(total in ('3,00','2,99','3,01'),'La suma de bits es '+total);acts+=1
   if kind=='una' and turn+1==3:g.locator('.otra').click()
  ok(not FINE.search(g.inner_html()),'juego')
  g.locator('input').evaluate("e=>{e.value=75;e.dispatchEvent(new Event('input',{bubbles:true}))}");pg.wait_for_timeout(50)
  ok('2,81' in g.locator('.lab-read').inner_text(),g.locator('.lab-read').inner_text())

  # Mapa y rutas
  ok(pg.locator('#mapa .parada').count()==26,'mapa')
  for b in pg.locator('.rutas button').all():b.click();ok(pg.locator('.ruta-lista:visible').count()==1,'ruta')
  pg.locator('.parada[data-n="3.5"]').focus();ok('Se apoya en 2.4' in pg.locator('.mapa-nota').inner_text(),pg.locator('.mapa-nota').inner_text())
  ok(pg.locator('.parada.lograda').count()==26,'avance en el mapa')

  # Ejercicios, demostraciones, búsqueda e índice
  answers=pg.evaluate("[...document.querySelectorAll('form.exercise')].map(f=>[f.id,+f.dataset.answer])")
  for i,(fid,answer) in enumerate(answers):
   form=pg.locator('#'+fid);form.scroll_into_view_if_needed()
   if i<3:
    form.locator('.hint-button').click();ok(form.locator('.hint').is_visible(),fid)
    form.locator('input').nth((answer+1)%3).check();form.locator('[type=submit]').click();ok(form.locator('.wrong').count()==1,fid)
   form.locator('input').nth(answer).check();form.locator('[type=submit]').click();ok(form.locator('.why').is_visible() and form.locator('.good').count()==1,fid);acts+=1
  pg.locator('.all-results').evaluate('b=>b.click()');ok(pg.evaluate("document.querySelectorAll('.result[open]').length")==159,'desplegar')
  steps=pg.evaluate("""()=>{let n=0;for(const r of document.querySelectorAll('.proof')){r.open=true;const t=r.querySelector('.proof-toggle');if(!t)continue;t.click();const s=[...r.querySelectorAll('.proof-step')];for(let i=0;i<s.length;i++){if(s.filter(x=>!x.hidden).length!==1||s[i].hidden)throw Error(r.id+' '+i);r.querySelector('.next').click();n++}t.click()}return n}""")
  ok(steps==146,steps)
  pg.keyboard.press('/');ok(pg.locator('#buscar').get_attribute('open') is not None,'búsqueda')
  for q,want in (('3.32','#r3.32'),('escalera imposible','#fig-cycle'),('ópEradas','#')):
   pg.locator('#q').fill(q);ok(pg.locator('#hits a').first.get_attribute('href').startswith(want),q)
  pg.locator('#q').fill('3.32');pg.keyboard.press('Enter');pg.wait_for_timeout(60);ok(pg.evaluate("location.hash")=='#r3.32','resultado')
  pg.locator('#fig-qubit').scroll_into_view_if_needed();pg.wait_for_timeout(120);here=pg.evaluate('scrollY')
  menu=pg.locator('#menuBtn').bounding_box();pg.mouse.click(menu['x']+20,menu['y']+20);pg.wait_for_timeout(120);ok(abs(pg.evaluate('scrollY')-here)<2,'El índice desplaza la página')
  current=pg.locator('.toc [aria-current]').bounding_box();view=pg.locator('.toc').bounding_box();ok(view['y']<=current['y']<=view['y']+view['height'],'La lección actual no se ve en el índice')
  ok('26 de 26 ejercicios y 27 de 27 retos' in pg.locator('#count').inner_text() or '26 de 26 ejercicios y 26 de 27 retos' in pg.locator('#count').inner_text(),pg.locator('#count').inner_text());pg.keyboard.press('Escape')
  missing=pg.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href').slice(1)).filter(h=>!document.getElementById(h))");ok(not missing,missing)
  repeated=pg.evaluate("(()=>{const a=[...document.querySelectorAll('[id]')].map(x=>x.id);return a.filter((x,i)=>a.indexOf(x)!==i)})()");ok(not repeated,repeated)
  unnamed=pg.evaluate("[...document.querySelectorAll('button,a,input')].filter(e=>!(e.getAttribute('aria-label')||e.textContent.trim()||e.labels?.length)).map(e=>e.outerHTML.slice(0,120))");ok(not unnamed,unnamed)

  # Tema y memoria
  pg.locator('#temaBtn').click();ok(pg.evaluate("document.documentElement.dataset.tema")=='noche','noche');ok('#14142b' in pg.evaluate("document.querySelector('#fig-kernel .lab-art').innerHTML"),'láminas de noche')
  words=pg.evaluate("[...document.querySelectorAll('[data-noche]')].map(x=>x.textContent)");ok(len(words)>=6 and set(words)=={'blanca'},words)
  state=pg.context.storage_state();pg.context.close()
  back=browser.new_context(viewport={'width':1280,'height':900},storage_state=state) if url.startswith('http') else None
  if back:
   q=back.new_page();q.goto(url,wait_until='load');ok(q.evaluate("document.documentElement.dataset.tema")=='noche','recuerda el tema');ok(q.locator('.reto.logrado').count()>=26,'recuerda los retos');back.close()

  # Movimiento: reproducir, pausar, reanudar, completar con «siguiente» y arrastrar
  pg=page(1280,900,'no-preference')
  f=pg.locator('#fig-conditional');f.scroll_into_view_if_needed();f.locator('.play-button').click();pg.wait_for_timeout(500)
  u=lambda:float(pg.evaluate("getComputedStyle(document.querySelector('#fig-conditional .tramo')).getPropertyValue('--u')")or 0)
  a=u();pg.wait_for_timeout(500);b=u();ok(b>a>0,f'avance {a} {b}')
  f.locator('.play-button').click();pg.wait_for_timeout(80);c=u();pg.wait_for_timeout(400);ok(abs(u()-c)<1e-6,'pausa')
  f.locator('.play-button').click();pg.wait_for_timeout(400);ok(u()>c,'reanudar')
  f.locator('.next').click();pg.wait_for_timeout(300);f.locator('.next').click();pg.wait_for_timeout(200)
  ok(pg.evaluate("[...document.querySelectorAll('#fig-conditional .tramo')].findIndex(x=>x.hasAttribute('aria-current'))")>=1,'siguiente')
  f.locator('input').first.evaluate("e=>e.dispatchEvent(new Event('input',{bubbles:true}))");pg.wait_for_timeout(600)
  grip=f.locator('.asa').first;grip.scroll_into_view_if_needed();box=grip.bounding_box();before=f.locator('.lab-read').inner_text()
  pg.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);pg.mouse.down();pg.mouse.move(box['x']-60,box['y']+40,steps=8);pg.mouse.up();pg.wait_for_timeout(120)
  ok(f.locator('.lab-read').inner_text()!=before,'arrastre')
  pg.evaluate('scrollTo(0,0)');pg.wait_for_timeout(1800);ok('observaci' in pg.locator('.cover-count').inner_text(),'portada')
  pg.context.close()

  # Anchos de pantalla
  for width in (1440,1024,768,390,340):
   pg=page(width,860,has_touch=width<800)
   for night in (False,True):
    if night:pg.evaluate("document.querySelector('#temaBtn').click()")
    wide=pg.evaluate("""()=>{document.querySelectorAll('details').forEach(d=>d.open=true);const w=document.documentElement.clientWidth;return document.documentElement.scrollWidth>w+1?[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>w+2&&!e.closest('.math-line,.katex,svg')).slice(0,5).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().right)):[]}""")
    ok(not wide,f'{width}: {wide}')
   if width<800:
    small=pg.evaluate("""()=>[...document.querySelectorAll('.escena button,.escena input,.topbar button,.exercise button,.cover button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<38&&!e.matches('.tramo,.zona'))}).slice(0,6).map(e=>e.className+' '+Math.round(e.getBoundingClientRect().height))""")
    ok(not small,f'{width}: controles pequeños {small}')
   pg.context.close()
  browser.close()
  ok(not problems,problems[:5])
  print(f'{url.split("/")[-1] or url}: {len(labs)} figuras, {acts} acciones, {steps} pasos de argumentos, {len(answers)} ejercicios y 5 anchos de pantalla en claro y noche.')

def table():
 from subprocess import check_output
 code="import('./componentes/catalogo.js').then(m=>console.log(JSON.stringify(Object.fromEntries(Object.entries(m.catalogue).map(([n,s])=>[n,Object.fromEntries(s.params.filter(p=>p.type==='range').map(p=>[p.key,[p.min,p.step]]))])))))"
 return json.loads(check_output(['node','-e',code],cwd=root))
ranges=table()
if __name__=='__main__':main()
