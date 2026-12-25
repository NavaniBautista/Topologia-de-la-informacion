/* Las hojas de la tesis: 83 tiras de papel, una por hoja del PDF, tan altas como las palabras que traen (contadas con pdftotext).
   Las doradas son las que usa esta página y llevan el número que tienen en la lista. Cada tira abre la suya. */
'use strict';
Papel.tesis = {
  PDF: 'https://navanibautista.github.io/Topologia-de-la-informacion/lecturas/tesis-es-MX.pdf',
  PALABRAS: [58, 125, 157, 714, 669, 537, 597, 432, 246, 396, 571, 357, 419, 436, 270, 647, 520, 518, 532, 547, 626, 456, 291, 187, 560, 301, 317, 313, 390, 426, 450, 446, 427, 363, 426, 475, 445, 463, 396, 416, 453, 572, 490, 444, 309, 348, 282, 419, 316, 444, 289, 271, 318, 337, 260, 551, 511, 423, 424, 252, 297, 447, 242, 388, 297, 425, 146, 289, 470, 329, 472, 301, 466, 404, 192, 462, 318, 441, 347, 388, 564, 383, 126],
  // desde qué hoja empieza cada parte. La portada no lleva número, así que la hoja 53 es la página 52.
  PARTES: [[1, 'Portada, resumen e índice', '#cfc6e2'], [4, 'Introducción y motivaciones', '#fff'], [6, 'Capítulo 1. Topos de Grothendieck y su cohomología', '#2f6bff'], [25, 'Capítulo 2. Teoría de Shannon y de Von Neumann', '#e4007c'], [36, 'Capítulo 3. Cohomología de la información', '#00a3a1'], [66, 'Capítulo 4. Caso dinámico', '#8b62d9'], [81, 'Problemas abiertos', '#fff'], [82, 'Referencias', '#cfc6e2']]
};
Papel.figuras.hojas = caja => {
  const { PDF, PALABRAS, PARTES } = Papel.tesis, tiras = caja.querySelector('.hojas'), cual = caja.querySelector('.cual'), usadas = new Map([...caja.querySelectorAll('.rutas a')].map((a, i) => [+a.hash.slice(6), { n: i + 1, nombre: a.querySelector('b').textContent, a }])), alta = Math.max(...PALABRAS), inicio = cual.textContent;
  const hojas = PALABRAS.map((p, i) => {
    const h = i + 1, a = document.createElement('a'), u = usadas.get(h), [, parte, color] = PARTES.findLast(q => q[0] <= h); a.href = `${PDF}#page=${h}`; a.tabIndex = -1; a.style.cssText = `--h:${(100 * p / alta).toFixed(1)}%;--c:${u ? '#ffb000' : color};--i:${i}`; a.dataset.dice = `${h > 1 ? `Página ${h - 1}. ` : ''}${u ? u.nombre : parte}`;
    if (u) { a.className = 'usada'; const m = document.createElement('i'); m.textContent = u.n; a.append(m); } tiras.append(a); return a;
  });
  // Si dos monedas quedan casi encima, la segunda sube un poco.
  const acomoda = () => { let antes = null; for (const a of hojas) { const m = a.firstChild; if (!m) continue; m.style.marginBottom = ''; const d = m.offsetWidth + 3, x = a.offsetLeft + a.offsetWidth / 2, y = a.offsetHeight; if (antes && x - antes.x < d && Math.abs(y - antes.y) < d) { const s = Math.ceil(d - Math.max(0, y - antes.y)); m.style.marginBottom = s + 'px'; antes = { x, y: y + s }; } else antes = { x, y }; } };
  const marca = a => { for (const q of hojas) q.classList.toggle('ve', q === a); cual.textContent = a ? a.dataset.dice : inicio; };
  tiras.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a) marca(a); }); tiras.addEventListener('pointerleave', () => marca(null));
  for (const [h, u] of usadas) for (const [e, s] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) u.a.addEventListener(e, () => marca(s ? hojas[h - 1] : null)); // señalar un renglón de la lista levanta su hoja
  new ResizeObserver(acomoda).observe(tiras);
  const o = new IntersectionObserver(v => { if (!v.some(q => q.isIntersecting)) return; o.disconnect(); tiras.classList.add('ya'); setTimeout(() => tiras.classList.add('lista'), 1700); }, { threshold: .25 }); o.observe(tiras);
};
