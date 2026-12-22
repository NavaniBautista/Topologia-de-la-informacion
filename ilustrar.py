"""Imágenes del README y tarjeta para compartir. Se filman con las mismas escenas, textos y estilos del curso.

Uso: python3 ilustrar.py [nombre…]. Requiere Python 3 con Playwright, Chrome o Chromium y ffmpeg.
La variable CHROME permite indicar el ejecutable del navegador."""
import os,shutil,sys,threading
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
out=root/'imagenes'
out.mkdir(exist_ok=True)
chrome=os.environ.get('CHROME') or next((p for p in ('/usr/bin/google-chrome','/usr/bin/chromium') if Path(p).exists()),None)

class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass

# El reloj de la página avanza a mano. Así cada cuadro queda en su sitio y la portada forma un ciclo exacto.
CLOCK="""(()=>{let t=0,n=0,cola=new Map();
window.requestAnimationFrame=f=>{cola.set(++n,f);return n};window.cancelAnimationFrame=i=>cola.delete(i);performance.now=()=>t;
window.avanzar=ms=>{t+=ms;const q=cola;cola=new Map();for(const f of q.values())f(t)};
const suerte=[.1,.1,.9,.3,.1,.6,.1,.4,.1,.9,.1,.2,.9,.8,.1,.7,.1,.3,.1,.95,.9,.55,.1,.45];let k=0;Math.random=()=>suerte[k++%suerte.length]})()"""

def film(frames,target,width=None):
 """frames es una lista de (imagen, segundos). Los cuadros quietos ocupan una sola entrada."""
 with TemporaryDirectory() as tmp:
  tmp=Path(tmp);rows=[]
  for i,(data,seconds) in enumerate(frames):
   (tmp/f'{i:04}.png').write_bytes(data);rows.append(f"file '{i:04}.png'\nduration {seconds:.3f}")
  rows.append(f"file '{len(frames)-1:04}.png'")
  (tmp/'lista.txt').write_text('\n'.join(rows))
  scale=f'scale={width}:-1:flags=lanczos,' if width else ''
  run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',str(tmp/'lista.txt'),'-filter_complex',
   scale+'split[a][b];[a]palettegen=max_colors=128:stats_mode=full:reserve_transparent=0[p];[b][p]paletteuse=dither=none:diff_mode=rectangle','-fps_mode','vfr','-loop','0',str(target)],check=True)
 print(f'{target.relative_to(root)}  {target.stat().st_size/1024:.0f} KB, {len(frames)} cuadros, {sum(s for _,s in frames):.1f} s')

def still(data,target):
 target.write_bytes(data);print(f'{target.relative_to(root)}  {target.stat().st_size/1024:.0f} KB')

def main():
 wanted=set(sys.argv[1:])
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 url=f'http://127.0.0.1:{server.server_port}/docs/index.html'
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path=chrome,args=['--no-sandbox'])
  def page(night=False,width=1200,height=900):
   context=browser.new_context(viewport={'width':width,'height':height})
   pg=context.new_page()
   pg.on('pageerror',lambda e:sys.exit('Error de la página: '+str(e)))
   if night:pg.add_init_script("localStorage.setItem('curso-bestandji:tema','noche')")
   pg.add_init_script(CLOCK)
   pg.goto(url,wait_until='load');pg.evaluate('document.fonts.ready.then(()=>1)')
   return pg

  # Portada. Doce observaciones, nueve en la primera mitad, y un ciclo de 4,32 segundos.
  for night in (False,True):
   name='portada-noche' if night else 'portada'
   if wanted and name not in wanted:continue
   pg=page(night)
   pg.add_style_tag(content='.topbar,.cover-ctrl,.cover figcaption,#curso,footer{display:none!important}.masthead{padding-top:1.6rem!important}.cover{border:0!important}::-webkit-scrollbar{display:none}')
   for _ in range(108*2):pg.evaluate('avanzar(40)')
   box=pg.evaluate("(()=>{const r=document.querySelector('.triptych').getBoundingClientRect();return r.bottom+scrollY})()")
   clip={'x':0,'y':0,'width':1200,'height':round(box)+18}
   frames=[]
   for _ in range(108):
    pg.evaluate('avanzar(40)');frames.append((pg.screenshot(clip=clip),.04))
   film(frames,out/(name+'.gif'))
   if not night:
    pg.set_viewport_size({'width':1200,'height':630});still(pg.screenshot(clip={'x':0,'y':0,'width':1200,'height':630}),root/'docs/assets/portada.png')
   pg.context.close()

  # Un experimento por capítulo, con sus dos láminas y su relato.
  STAGE="""async lab=>{
   const {catalogue}=await import('/curso/componentes/catalogo.js'),{pintar}=await import('/curso/componentes/dibujo.js');
   pintar(document.documentElement.dataset.tema==='noche');
   const scene=catalogue[lab],told=[...document.querySelectorAll('#fig-'+lab+' .relato li:not(.pregunta)')].map(li=>li.innerHTML);
   const box=document.createElement('div');box.id='cartel';
   box.innerHTML='<div class="laminas"><div></div><div></div></div><div class="barra">'+told.map(()=>'<i></i>').join('')+'</div><div class="dicho"></div>';
   document.body.replaceChildren(box);
   const inks=[...box.querySelectorAll('.laminas>div')],said=box.querySelector('.dicho'),bars=[...box.querySelectorAll('i')];
   window.cuadro=(i,u)=>{const art=scene.draw(scene.at(i,u));inks.forEach((x,j)=>{x.innerHTML=art[j]});if(said.dataset.i!==String(i)){said.dataset.i=i;said.innerHTML=told[i]}bars.forEach((b,j)=>{b.className=j<=i?'si':''})};
   return scene.beats.map((b,i)=>({ms:b.ms,letters:told[i].replace(/<[^>]+>/g,'').length}))}"""
  STYLE="""body{margin:0;background:var(--paper)}#cartel{width:1000px;box-sizing:border-box;padding:18px 24px 8px;background:var(--paper)}#cartel svg{display:block;width:100%;height:auto}
.laminas{display:grid;grid-template-columns:1fr 1fr;gap:36px}.barra{display:flex;gap:7px;margin:18px 0 14px}.barra i{flex:1;height:5px;border-radius:9px;background:var(--track)}.barra .si{background:var(--solid)}
.dicho{height:104px;font-size:20px;line-height:1.45;color:var(--ink)}.dicho>strong{display:block;font:700 24px/1.3 var(--rm);color:var(--title);margin-bottom:3px}"""
  for file,lab in (('ciclo','cycle'),('moneda','binary'),('cadena','conditional'),('arbol','strategy')):
   for night in (False,True):
    name=file+('-noche' if night else '')
    if wanted and name not in wanted:continue
    pg=page(night,1000,640);beats=pg.evaluate(STAGE,lab);pg.add_style_tag(content=STYLE)
    pg.evaluate('cuadro(0,0)');height=round(pg.locator('#cartel').bounding_box()['height'])
    shot=lambda:pg.screenshot(clip={'x':0,'y':0,'width':1000,'height':height})
    frames=[]
    for i,b in enumerate(beats):
     n=max(6,round(b['ms']/80))
     for k in range(1,n):pg.evaluate('([i,u])=>cuadro(i,u)',[i,k/n]);frames.append((shot(),.08))
     pg.evaluate('([i,u])=>cuadro(i,u)',[i,1]);frames.append((shot(),max(1.4,b['letters']*.034)+(2 if i==len(beats)-1 else 0)))
    film(frames,out/(name+'.gif'))
    pg.context.close()

  # Uso de una figura: ver la explicación, arrastrar un punto y resolver el reto.
  for night in (False,True):
   name='figura'+('-noche' if night else '')
   if wanted and name not in wanted:continue
   pg=page(night,1090,1000)
   pg.add_style_tag(content='.topbar,::-webkit-scrollbar,.lab-note{display:none!important}#puntero{position:fixed;left:0;top:0;width:26px;z-index:99;pointer-events:none;filter:drop-shadow(0 1px 2px #0006)}#puntero.pulsa{scale:.86}')
   pg.evaluate("""()=>{const d=document.createElement('div');d.id='puntero';d.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 2l15 11.2-6.6.9 3.8 7-2.9 1.5-3.7-7.1L4 20z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';document.body.append(d);
    document.querySelector('#fig-conditional').scrollIntoView({block:'start',behavior:'instant'})}""")
   fig=pg.locator('#fig-conditional');box=fig.bounding_box()
   clip={'x':max(0,box['x']-22),'y':box['y'],'width':box['width']+44,'height':min(1000-box['y'],pg.locator('#fig-conditional .reto').bounding_box()['y']+pg.locator('#fig-conditional .reto').bounding_box()['height']-box['y']+44)}
   frames=[];pos=[box['x']+560,box['y']+430]
   def snap(seconds=.08):frames.append((pg.screenshot(clip=clip),seconds))
   def put(x,y):pos[:]=[x,y];pg.evaluate('([x,y])=>{document.querySelector("#puntero").style.transform=`translate(${x-4}px,${y-2}px)`}',[x,y])
   def travel(x,y,n=12,drag=False):
    x0,y0=pos
    for k in range(1,n+1):
     u=k/n;e=u*u*(3-2*u);put(x0+(x-x0)*e,y0+(y-y0)*e)
     if drag:pg.mouse.move(*pos)
     pg.evaluate('avanzar(40)');pg.evaluate('avanzar(40)');snap()
   def centre(loc):b=loc.bounding_box();return b['x']+b['width']/2,b['y']+b['height']/2
   def press(down):pg.evaluate('d=>document.querySelector("#puntero").classList.toggle("pulsa",d)',down)
   put(*pos);snap(1)
   travel(*centre(fig.locator('.play-button')));press(True);snap(.12);fig.locator('.play-button').click();press(False)
   # Dos pasos y medio de relato. Los ratos sin cambios se guardan como un solo cuadro largo.
   for _ in range(150):
    for _ in range(2):pg.evaluate('avanzar(40)')
    snap()
    if fig.locator('.tramo').nth(2).get_attribute('aria-current')=='step' and len(frames)>150:break
   travel(*centre(fig.locator('.play-button')));press(True);snap(.12);fig.locator('.play-button').click();press(False);snap(.4)
   grip=fig.locator('.asa').first
   travel(*centre(grip));press(True);pg.mouse.move(*pos);pg.mouse.down();snap(.12)
   tri=fig.locator('.panel').first.bounding_box();goal=pg.evaluate("async()=>{const {catalogue}=await import('/curso/componentes/catalogo.js');const s=catalogue.conditional;return s.handles[0].at({...s.base,...s.open,p:.67,t:.5})}")
   away=(tri['x']+tri['width']*.36,tri['y']+tri['height']*.62)
   travel(*away,16,True);travel(tri['x']+goal[0]/420*tri['width'],tri['y']+goal[1]/300*tri['height'],18,True)
   pg.mouse.up();press(False);pg.wait_for_timeout(700)
   for _ in range(8):pg.evaluate('avanzar(40)')
   assert fig.locator('.reto.logrado').count(),'El arrastre no resolvió el reto'
   snap(.4);travel(pos[0]+90,pos[1]+80);snap(3.2)
   # Une los cuadros iguales
   merged=[]
   for data,s in frames:
    if merged and merged[-1][0]==data:merged[-1][1]+=s
    else:merged.append([data,s])
   film([tuple(x) for x in merged],out/(name+'.gif'),960)
   pg.context.close()
  browser.close()
 server.shutdown()

if __name__=='__main__':main()
