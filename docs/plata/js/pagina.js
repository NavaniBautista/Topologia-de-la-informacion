/* La página: enciende cada figura y le dice en qué paso va la lectura. */
'use strict';
(() => {
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const pasos = [];
  for (const s of $$('[data-figura]')) {
    const f = Papel.figuras[s.dataset.figura]; if (!f) continue;
    let fig; try { fig = f(s); } catch (e) { console.error('La figura ' + s.dataset.figura + ' no arrancó.', e); continue; }
    const suyos = $$('.paso', s); if (!suyos.length || !fig || !fig.paso) continue;
    const e = { fig, suyos, cual: -1 }; pasos.push(e); fig.paso(0, true); e.cual = 0;
  }
  // El paso vigente es el que está más cerca del centro de lectura. En el teléfono, el centro es el hueco debajo de la figura.
  const { angosto } = Papel, centro = () => innerHeight * (angosto() ? .76 : .53), lejos = (p, y) => { const r = p.getBoundingClientRect(); return y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0; };
  const cerca = (v, y) => v.reduce((m, p, i) => { const d = lejos(p, y); return d < m[0] ? [d, i] : m; }, [1e9, 0])[1], todos = $$('.portada,.paso,.tesis');
  Papel.escenas = Object.fromEntries(pasos.map(e => [e.suyos[0].closest('[data-figura]').dataset.figura, e.fig]));
  let pedido = 0; const mira = () => {
    pedido = 0; const H = innerHeight, y = centro();
    for (const e of pasos) { const k = cerca(e.suyos, y); if (k !== e.cual) { e.cual = k; e.fig.paso(k); } }
    const p = todos[cerca(todos, y)]; if (p !== Papel.actual) { Papel.actual = p; document.dispatchEvent(new CustomEvent('paso', { detail: p })); }
    let actual = null; for (const s of secciones) if (s.el.getBoundingClientRect().top < H * .5) actual = s;
    for (const s of secciones) if (s === actual) s.a.setAttribute('aria-current', 'true'); else s.a.removeAttribute('aria-current');
    if (actual && actual !== mira.antes) { mira.antes = actual; const n = actual.a.parentElement; n.scrollTo({ left: actual.a.offsetLeft - n.offsetLeft - n.clientWidth / 2 + actual.a.offsetWidth / 2, behavior: 'smooth' }); }
  };
  // Lleva la lectura a un paso y lo deja a la vista, sin que lo tape la figura.
  Papel.ve = p => {
    if (p.matches('.portada')) return scrollTo({ top: 0, behavior: Papel.quieto.matches ? 'auto' : 'smooth' });
    const r = p.getBoundingClientRect(), barra = $('.barra').offsetHeight, techo = angosto() && p.matches('.paso') ? barra + p.closest('.escena').querySelector('.muro').offsetHeight : barra, hueco = innerHeight - techo;
    scrollTo({ top: scrollY + r.top - techo - Math.max(0, (hueco - r.height) / 2), behavior: Papel.quieto.matches ? 'auto' : 'smooth' });
  };
  const secciones = $$('.barra nav a').map(a => ({ a, el: document.getElementById(a.hash.slice(1)) })).filter(s => s.el);
  const pide = () => { if (!pedido) pedido = requestAnimationFrame(mira); };
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); mira();

  // Con las flechas ← y → se avanza de paso en paso, para dar la clase desde el pizarrón.
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowRight', 'ArrowLeft'].includes(e.key) || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    const v = $$('.portada,.paso,.tesis,.codigo,.rigor'), i = cerca(v, centro()) + (e.key === 'ArrowRight' ? 1 : -1); if (v[i]) { e.preventDefault(); Papel.ve(v[i]); }
  });
})();
