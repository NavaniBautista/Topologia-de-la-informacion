/* Papel: lo que comparten las figuras.
   Los colores, la cámara, el lienzo que se dibuja solo cuando hace falta, las monedas de plata y las cuentas básicas.
   La base es la misma de la página Red-neuronal. Aquí se agregan la plata y el dinero. */
'use strict';
const Papel = (() => {
  const { cos, sin, min, max, abs, sqrt, exp, PI, hypot, log2 } = Math;

  // ---------------------------------------------------------------- colores
  const C = { tinta: '#20103a', papel: '#ffffff', rosa: '#e4007c', azul: '#1a56d6', oro: '#ffb000', jaca: '#7a4fc9', turq: '#00a3a1', rojo: '#e5322d', verde: '#1e9e4a', naranja: '#f47b20', cielo: '#35aee2' };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const R = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, rgb(v)]));
  const mezcla = (a, b, t) => a + (b - a) * t, acota = (x, a, b) => x < a ? a : x > b ? b : x, suave = t => (t = acota(t, 0, 1), t * t * (3 - 2 * t));
  const tono = (a, b, t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t), mezcla(a[2], b[2], t)];
  const css = (c, o = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${o})`;

  // ---------------------------------------------------------------- cuentas
  // Azar que se repite igual en todas las visitas.
  const azar = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // La entropía de una moneda que cae águila con probabilidad t, en bits.
  const H2 = t => t <= 0 || t >= 1 ? 0 : -t * log2(t) - (1 - t) * log2(1 - t);
  // La divergencia de Kullback y Leibler, en bits: qué tan lejos queda la opinión q de la verdad p.
  const lejania = (p, q) => p.reduce((s, x, i) => x > 0 ? s + x * log2(x / q[i]) : s, 0);
  /* Cuánto apostar a cada resultado si crees q y un peso puesto en el resultado i devuelve o[i] pesos.
     Es la solución exacta de Kelly cuando también puedes guardar una parte. Regresa las fracciones y lo que guardas. */
  function reparte(q, o) {
    const orden = q.map((_, i) => i).sort((i, j) => q[j] * o[j] - q[i] * o[i]), f = q.map(() => 0), S = []; let guarda = 1, sq = 0, so = 0;
    for (const i of orden) { // entra mientras lo que esperas de él sea más que lo que vale guardar
      if (q[i] * o[i] <= guarda * (1 + 1e-12)) break; S.push(i); sq += q[i]; so += 1 / o[i];
      if (1 - so <= 1e-12) { guarda = 0; break; } guarda = (1 - sq) / (1 - so);
    }
    for (const i of S) f[i] = q[i] - guarda / o[i];
    return { f, guarda };
  }
  // Las duplicaciones por jugada de quien cree q, cuando la verdad es p y los premios son o.
  const crece = (p, q, o) => { const { f, guarda } = reparte(q, o); let s = 0; for (let i = 0; i < p.length; i++) if (p[i] > 0) s += p[i] * log2(max(1e-300, guarda + f[i] * o[i])); return s; };

  const miles = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 }), num = (x, d = 0) => { const s = abs(x) < .5 * 10 ** -d ? 0 : x; return (s < 0 ? '−' : '') + abs(s).toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  function pesos(x) {
    if (!(x > 0)) return '$0'; if (x < .005) return 'menos de 1 centavo'; if (x < .995) { const c = Math.round(100 * x); return c + (c === 1 ? ' centavo' : ' centavos'); }
    if (x < 99.995) return '$' + x.toFixed(2).replace(/\.00$/, ''); if (x < 999999.5) return '$' + miles.format(x);
    const m = x / 1e6; return m < 1e6 ? `$${m < 10 ? m.toFixed(1).replace(/\.0$/, '') : miles.format(m)} ${m < 1.05 && m >= .95 ? 'millón' : 'millones'}` : `$${m / 1e6 < 10 ? (m / 1e6).toFixed(1) : miles.format(m / 1e6)} billones`;
  }

  // ---------------------------------------------------------------- la cámara
  // giro y alza en radianes. Con alza = 90° se ve desde arriba, con x a la derecha y y hacia arriba.
  function camara({ giro, alza, lejos = 7, escala, ox, oy, z0 = 0 }) {
    const a = giro - PI / 2, ca = cos(a), sa = sin(a), ce = cos(alza), se = sin(alza), F = lejos * escala;
    const d = [ce * ca, ce * sa, se], r = [-sa, ca], u = [-se * ca, -se * sa, ce], ojo = [d[0] * lejos, d[1] * lejos, d[2] * lejos + z0];
    return {
      ojo, alza, escala, d,
      p(x, y, z) { const c = z - z0, k = F / (lejos - x * d[0] - y * d[1] - c * d[2]); return [ox + (x * r[0] + y * r[1]) * k, oy - (x * u[0] + y * u[1] + c * u[2]) * k, k]; },
      cerca(x, y, z) { return x * d[0] + y * d[1] + (z - z0) * d[2]; },
      // El punto del plano z que está debajo del dedo.
      suelo(px, py, z = 0) {
        const X = (px - ox) / F, Y = (oy - py) / F, v = [X * r[0] + Y * u[0] - d[0], X * r[1] + Y * u[1] - d[1], Y * u[2] - d[2]], t = (z - ojo[2]) / v[2];
        return t > 0 && isFinite(t) ? [ojo[0] + v[0] * t, ojo[1] + v[1] * t] : null;
      }
    };
  }

  // ---------------------------------------------------------------- papel
  const LUZ = (() => { const v = [-.5, -.32, .8], n = hypot(...v); return v.map(x => x / n); })();
  const traza = (g, P) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  // Una hoja rectangular con su sombra dura.
  function hojita(g, x, y, w, h, { color = '#fff', sombra = .3, dx = 6, dy = 7, borde = null } = {}) {
    if (sombra) { g.fillStyle = css(R.tinta, sombra); g.fillRect(x + dx, y + dy, w, h); } g.fillStyle = color; g.fillRect(x, y, w, h);
    if (borde) { g.strokeStyle = borde; g.lineWidth = 2; g.strokeRect(x, y, w, h); }
  }
  function letra(g, s, x, y, tam, { peso = 560, color = '#fff', al = 'center', base = 'middle', fuente = 'Archivo', giro = 0 } = {}) {
    g.font = `${fuente === 'Corte' ? 400 : peso} ${tam}px ${fuente}, "Arial Black", sans-serif`; g.fillStyle = color; g.textAlign = al; g.textBaseline = base;
    if (giro) { g.save(); g.translate(x, y); g.rotate(giro); g.fillText(s, 0, 0); g.restore(); } else g.fillText(s, x, y); return g.measureText(s).width;
  }
  // Un letrero de papel con texto. ancla: 0 a la izquierda de x, .5 centrado, 1 a la derecha. Regresa su caja.
  function letrero(g, s, x, y, tam, { color = '#fff', tinta = C.tinta, ancla = .5, peso = 620, fuente = 'Archivo', sombra = .3, aire = .55, tope = null } = {}) {
    g.font = `${fuente === 'Corte' ? 400 : peso} ${tam}px ${fuente}, "Arial Black", sans-serif`; const l = g.measureText(s).width + 2 * aire * tam, a = tam * 1.72; let x0 = x - l * ancla;
    if (tope) x0 = acota(x0, tope[0], max(tope[0], tope[1] - l)); hojita(g, x0, y - a / 2, l, a, { color, sombra, dx: tam * .2, dy: tam * .24 }); g.fillStyle = tinta; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s, x0 + aire * tam, y + tam * .06); return [x0, y - a / 2, l, a];
  }
  // Una flecha recta con punta.
  function flecha(g, x0, y0, x1, y1, { color = '#fff', ancho = 3, punta = 9 } = {}) {
    const a = Math.atan2(y1 - y0, x1 - x0), l = hypot(x1 - x0, y1 - y0); if (l < 1) return; const q = min(punta, l * .8);
    g.strokeStyle = g.fillStyle = color; g.lineWidth = ancho; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - cos(a) * q * .8, y1 - sin(a) * q * .8); g.stroke();
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - cos(a - .5) * q * 1.25, y1 - sin(a - .5) * q * 1.25); g.lineTo(x1 - cos(a + .5) * q * 1.25, y1 - sin(a + .5) * q * 1.25); g.closePath(); g.fill();
  }
  /* Un relieve de papel hecho de triángulos, pintado de lejos a cerca. Cada triángulo son tres puntos [x, y, z, v], y v es
     lo que mide ahí: el papel cambia de color exactamente donde v cruza el cero, y lleva curvas de nivel en los valores dados. */
  function relieve(g, cam, T, { arriba = null, abajo = null, niveles = [], cero = 0, linea = .3, desde = .28 } = {}) {
    const orden = T.map((t, i) => [cam.cerca((t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3, (t[0][2] + t[1][2] + t[2][2]) / 3), i]).sort((a, b) => a[0] - b[0]);
    for (const [, i] of orden) {
      const [p, q, s] = T[i], ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const n = hypot(nx, ny, nz) * (Math.sign(nz) || 1) || 1, luz = acota(desde + .8 * (nx * LUZ[0] + ny * LUZ[1] + nz * LUZ[2]) / n, .2, 1), t = [p, q, s], V = t.map(b => cam.p(b[0], b[1], b[2]));
      const cruza = N => { const u = []; for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) if ((t[a][3] > N) !== (t[b][3] > N)) { const k = (N - t[a][3]) / (t[b][3] - t[a][3]); u.push([mezcla(V[a][0], V[b][0], k), mezcla(V[a][1], V[b][1], k)]); } return u; };
      const pinta = (P, v) => { const f = v > 0 ? arriba : abajo; if (!f) return; const c = f(v, luz), k = css(c); traza(g, P); g.fillStyle = k; g.fill(); g.strokeStyle = k; g.lineWidth = .8; g.stroke(); };
      const m = (p[3] + q[3] + s[3]) / 3, c = cruza(0);
      if (c.length === 2) { // el triángulo cruza el cero: se parte ahí
        const solo = [0, 1, 2].find(k => (t[k][3] > 0) !== (t[(k + 1) % 3][3] > 0) && (t[k][3] > 0) !== (t[(k + 2) % 3][3] > 0)), a = V[solo], b = V[(solo + 1) % 3], d = V[(solo + 2) % 3], x = [[0, 1], [1, 2], [2, 0]].filter(([i, j]) => (t[i][3] > 0) !== (t[j][3] > 0)).map(([i, j]) => i === solo ? j : i), [y, z] = x[0] === (solo + 1) % 3 ? c : [c[1], c[0]];
        pinta([a, y, z], t[solo][3] / 3); pinta([y, b, d, z], (t[(solo + 1) % 3][3] + t[(solo + 2) % 3][3]) / 2);
      } else pinta(V, m);
      if (linea) { g.strokeStyle = css(R.tinta, linea); g.lineWidth = 1; g.beginPath(); for (const N of niveles) if (N > 0 ? arriba : abajo) { const u = cruza(N); if (u.length === 2) { g.moveTo(u[0][0], u[0][1]); g.lineTo(u[1][0], u[1][1]); } } g.stroke(); }
      if (cero && c.length === 2) { g.strokeStyle = C.tinta; g.lineWidth = cero; g.lineCap = 'round'; g.beginPath(); g.moveTo(c[0][0], c[0][1]); g.lineTo(c[1][0], c[1][1]); g.stroke(); g.lineCap = 'butt'; }
    }
  }

  // ---------------------------------------------------------------- monedas
  // El águila y el sol, recortados como en una plantilla. Caben en un círculo de radio 1.
  const AGUILA = (() => {
    const p = [], ala = [[[.06, -.2], [.27, -.42], [.3, -.27], [.23, -.07], [.1, .1]], [[.35, -.4], [.72, -.46], [.66, -.29], [.35, -.26]], [[.32, -.21], [.62, -.23], [.55, -.08], [.29, -.1]], [[.27, -.05], [.5, -.02], [.42, .12], [.22, .05]], [[.19, .1], [.35, .18], [.26, .28], [.13, .18]]];
    for (const a of ala) { p.push(a); p.push(a.map(([x, y]) => [-x, y])); }
    p.push([[0, -.3], [.075, -.14], [.06, .2], [0, .31], [-.06, .2], [-.075, -.14]], [[-.02, .37], [.05, .62], [-.09, .62]], [[.05, .33], [.21, .52], [.11, .6]], [[-.08, .33], [-.24, .52], [-.15, .6]], [[.07, -.53], [.09, -.43], [.04, -.36], [-.05, -.36], [-.08, -.4], [-.24, -.4], [-.1, -.5], [-.04, -.56]]); return p;
  })();
  const SOL = (() => { const p = [Array.from({ length: 24 }, (_, i) => [.3 * cos(i * PI / 12), .3 * sin(i * PI / 12)])]; for (let i = 0; i < 16; i++) { const a = i * PI / 8, l = i % 2 ? .55 : .72, w = .075; p.push([[.38 * cos(a - w * 2), .38 * sin(a - w * 2)], [l * cos(a), l * sin(a)], [.38 * cos(a + w * 2), .38 * sin(a + w * 2)]]); } return p; })();
  const PLATA = { cara: [232, 235, 243], brillo: [255, 255, 255], canto: [158, 165, 184], hondo: [196, 202, 217] }, ORO = { cara: [255, 205, 84], brillo: [255, 236, 176], canto: [196, 128, 0], hondo: [240, 172, 24] };
  /* Una moneda de radio r. giro = 0 la enseña de frente, con el águila. Media vuelta después enseña el sol.
     signo: 'volado' trae águila y sol, y cualquier otro texto se graba en las dos caras. */
  function moneda(g, x, y, r, { giro = 0, signo = 'volado', metal = PLATA, sombra = 0, aplana = 1, opaca = 1, borde = 1 } = {}) {
    const c = cos(giro), k = max(.035, abs(c)) * aplana, e = r * .2 * sqrt(max(0, 1 - k * k)), y0 = y - e / 2, y1 = y + e / 2, orilla = max(1.1, min(3, r * .055)) * borde;
    if (opaca < 1) g.globalAlpha *= opaca;
    if (sombra) { g.beginPath(); g.ellipse(x + r * .13, y1 + r * .16, r, r * k, 0, 0, 2 * PI); g.fillStyle = css(R.tinta, sombra); g.fill(); }
    if (e > .4) { g.beginPath(); g.ellipse(x, y1, r, r * k, 0, 0, PI); g.lineTo(x - r, y0); g.ellipse(x, y0, r, r * k, 0, PI, 0, true); g.closePath(); g.fillStyle = css(metal.canto); g.fill(); g.strokeStyle = C.tinta; g.lineWidth = orilla; g.stroke(); }
    const luz = .5 + .5 * sin(giro + .9); g.beginPath(); g.ellipse(x, y0, r, r * k, 0, 0, 2 * PI); g.fillStyle = css(tono(metal.hondo, metal.cara, .35 + .65 * luz)); g.fill(); g.strokeStyle = C.tinta; g.lineWidth = orilla; g.stroke();
    if (r > 9) {
      g.save(); g.translate(x, y0); g.scale(r, r * k * (c < 0 ? -1 : 1) || r * .035); if (c < 0) g.scale(1, -1);
      g.beginPath(); g.arc(0, 0, .83, 0, 2 * PI); g.fillStyle = css(tono(metal.cara, metal.brillo, .5 * luz)); g.fill(); g.strokeStyle = css(metal.canto); g.lineWidth = .035; g.stroke();
      if (r > 26) { g.fillStyle = css(metal.canto, .9); for (let i = 0; i < 48; i++) { const a = i * PI / 24; g.beginPath(); g.arc(.915 * cos(a), .915 * sin(a), .018, 0, 2 * PI); g.fill(); } }
      g.fillStyle = C.tinta;
      if (signo === 'volado') { for (const P of c >= 0 ? AGUILA : SOL) { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1] + (c >= 0 ? .02 : 0)) : g.moveTo(p[0], p[1] + (c >= 0 ? .02 : 0))); g.closePath(); g.fill(); } }
      else if (signo) { const t = signo.length > 2 ? .5 : signo.length > 1 ? .72 : 1.05; g.font = `400 ${t}px Corte, "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(signo, 0, t * .36); }
      g.beginPath(); g.arc(0, 0, .7, PI * 1.08, PI * 1.42); g.strokeStyle = css(metal.brillo, .95); g.lineWidth = .07; g.lineCap = 'round'; g.stroke(); g.restore(); g.lineCap = 'butt';
    } else if (r > 3.5) { g.beginPath(); g.ellipse(x, y0, r * .62, r * .62 * k, 0, 0, 2 * PI); g.strokeStyle = css(metal.canto); g.lineWidth = max(.8, r * .13); g.stroke(); }
    if (opaca < 1) g.globalAlpha /= opaca;
  }

  // ---------------------------------------------------------------- un lienzo que se dibuja solo cuando hace falta
  const quieto = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  // Una sola columna: la figura arriba y el texto abajo. Es la misma condición que usa css/pagina.css.
  const angosto = () => matchMedia('(max-width:899px) and (max-aspect-ratio:1/1)').matches;
  /* pinta(g, ancho, alto, dt, t) regresa true si quiere otro cuadro. Fuera de la pantalla no gasta nada. */
  function lienzo(canvas, pinta) {
    const g = canvas.getContext('2d'); let w = 0, h = 0, d = 1, visto = false, pedido = 0, antes = 0;
    const cuadro = t => { pedido = 0; if (!visto || !w) return; const dt = antes ? min(.05, (t - antes) / 1000) : .016; antes = t; g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h); if (pinta(g, w, h, dt, t / 1000)) pide(); else antes = 0; };
    const pide = () => { if (!pedido && visto) pedido = requestAnimationFrame(cuadro); };
    const mide = () => { const r = canvas.getBoundingClientRect(), nd = min(2, devicePixelRatio || 1); if (r.width && (abs(r.width - w) > .5 || abs(r.height - h) > .5 || nd !== d)) { w = r.width; h = r.height; d = nd; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); } pide(); };
    const ro = new ResizeObserver(mide); ro.observe(canvas);
    const io = new IntersectionObserver(v => { visto = v.at(-1).isIntersecting; if (visto) { mide(); pide(); } else antes = 0; }, { rootMargin: '80px' }); io.observe(canvas);
    if (document.fonts?.ready) document.fonts.ready.then(pide);
    return { pide, g, canvas, get w() { return w; }, get h() { return h; }, get visto() { return visto; } };
  }
  // Valores que persiguen a su meta con suavidad. sigue(dt) dice si todavía se mueven.
  function resortes(v, k = 5) {
    const x = { ...v }, meta = { ...v }, vel = {};
    return { x, meta, a(o, ya) { Object.assign(meta, o); if (ya || quieto.matches) Object.assign(x, o); }, rapidez(o) { Object.assign(vel, o); },
      sigue(dt) { let m = false; for (const n in meta) { const d = meta[n] - x[n]; if (abs(d) > 4e-4) { x[n] += d * (1 - exp(-dt * (vel[n] || k))); m = true; } else x[n] = meta[n]; } return m; } };
  }
  // Arrastrar cosas dentro de un lienzo sin estorbar al desplazamiento de la página.
  function arrastra(canvas, { toma, mueve, suelta, gira, toca }) {
    let que = null, id = null, x0 = 0, y0 = 0, xi = 0, yi = 0; const donde = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('touchstart', e => { const t = e.touches[0]; if (e.touches.length === 1 && toma) { const r = canvas.getBoundingClientRect(); if (toma(t.clientX - r.left, t.clientY - r.top, true)) e.preventDefault(); } }, { passive: false });
    canvas.addEventListener('pointerdown', e => { if (e.button) return; const [x, y] = donde(e); que = toma ? toma(x, y, e.pointerType === 'touch') : null; id = e.pointerId; x0 = xi = x; y0 = yi = y; if (que || gira) { try { canvas.setPointerCapture(id); } catch { /* sin captura también funciona */ } } if (que) e.preventDefault(); });
    canvas.addEventListener('pointermove', e => { const [x, y] = donde(e); if (id !== e.pointerId) { if (toma) canvas.style.cursor = toma(x, y, false) ? 'grab' : gira ? 'move' : ''; return; } if (que) { canvas.style.cursor = 'grabbing'; mueve(que, x, y); } else if (gira) { gira(x - x0, y - y0); x0 = x; y0 = y; } });
    const fin = e => { if (id !== e.pointerId) return; const q = que, [x, y] = donde(e); id = que = null; canvas.style.cursor = ''; if (q && suelta) suelta(q); if (toca && hypot(x - xi, y - yi) < 6) toca(x, y); };
    canvas.addEventListener('pointerup', fin); canvas.addEventListener('pointercancel', fin);
  }
  // El botón redondo de tinta con el que se arrastra algo.
  function asa(g, x, y, r = 13, color = C.tinta) { g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fillStyle = color; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); }

  return { C, R, rgb, css, tono, mezcla, acota, suave, azar, H2, lejania, reparte, crece, pesos, num, camara, LUZ, traza, hojita, letra, letrero, flecha, relieve, moneda, PLATA, ORO, AGUILA, SOL, lienzo, resortes, arrastra, asa, quieto, angosto, figuras: {} };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Papel;
