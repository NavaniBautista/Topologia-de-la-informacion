/* Tu turno: ocho preguntas de cierto o falso a precio parejo.
   Si dices que estás c seguro, pones c de tu dinero en tu respuesta y el resto en la contraria. A precio parejo cada peso bien
   puesto devuelve dos, así que tu dinero se multiplica por 2c si aciertas y por 2(1 − c) si fallas. Con esa regla lo que más
   te conviene es decir la verdad, y el logaritmo de tu dinero cuenta los bits que sabías de más. */
'use strict';
// Cada pregunta trae su respuesta (1 cierto, 0 falso) y el porqué.
Papel.preguntas = [
  ['Hay más maneras de barajar un mazo de 52 cartas que átomos en toda la Tierra.', 1, 'Las barajadas son un número de 68 cifras. Los átomos, uno de 51.'],
  ['En un grupo de 23 personas, lo más probable es que dos cumplan años el mismo día.', 1, 'La probabilidad es de 50.7 %.'],
  ['Venus tarda más en girar sobre sí mismo que en darle la vuelta al Sol.', 1, 'Tarda 243 días en girar y 225 en darle la vuelta al Sol.'],
  ['Cleopatra vivió más cerca de la llegada a la Luna que de la construcción de la Gran Pirámide.', 1, 'Unos dos mil años contra dos mil quinientos.'],
  ['El Pico de Orizaba es más alto que cualquier montaña de los Alpes.', 1, 'Pasa de 5,600 metros. El Mont Blanc anda en 4,800.'],
  ['Brasil tiene frontera con todos los países de Sudamérica menos dos.', 1, 'Solo le faltan Chile y Ecuador.'],
  ['El Tyrannosaurus rex vivió más cerca de nosotros que del Stegosaurus.', 1, 'Del Stegosaurus lo separan unos 80 millones de años. De nosotros, 66.'],
  ['Un pulpo tiene tres corazones.', 1, 'Dos mandan la sangre a las branquias y uno al resto del cuerpo.'],
  ['Para la botánica, el plátano es una baya y la fresa no.', 1, 'En la fresa, los frutos son los puntitos.'],
  ['Con dos dados es más fácil sumar 7 que sumar 10.', 1, 'El 7 sale de seis maneras y el 10, de tres.'],
  ['Plutón tiene más superficie que Rusia.', 1, '17.7 millones de kilómetros cuadrados contra 17.1.'],
  ['Si pudieras doblar 42 veces una hoja de papel, su grosor llegaría más allá de la Luna.', 1, 'Cada doblez lo duplica. Con 42 pasa de 400 mil kilómetros.'],
  ['En México se hablan más de 60 lenguas indígenas.', 1, 'El catálogo oficial reconoce 68.'],
  ['Australia es más ancha que la Luna.', 1, 'Unos 4,000 kilómetros contra 3,474.'],
  ['A un ajolote le puede volver a crecer una pata.', 1, 'Con todo y huesos, músculos y nervios.'],
  ['Hay más partidas de ajedrez posibles que átomos en el universo que vemos.', 1, 'La cuenta la hizo Shannon: un 1 con 120 ceros. De átomos, un 1 con 80.'],
  ['Más gente tiene como lengua materna el español que el inglés.', 1, 'Cerca de 500 millones contra menos de 400.'],
  ['Júpiter tiene más masa que todos los demás planetas juntos.', 1, 'Dos veces y media la de todos los demás.'],
  ['El diamante y el grafito de los lápices están hechos del mismo elemento.', 1, 'Los dos son carbono. Cambia cómo están acomodados los átomos.'],
  ['La Antártida es un desierto.', 1, 'Casi no llueve ni nieva. Es el más grande del mundo.'],
  ['Mérida está más al norte que la Ciudad de México.', 1, 'Casi 21 grados de latitud contra 19.4.'],
  ['Los tiburones aparecieron antes que los árboles.', 1, 'Los tiburones hace más de 400 millones de años. Los árboles, hace menos.'],
  ['Ya se daban clases en Oxford cuando se fundó Tenochtitlan.', 1, 'En Oxford desde 1096. Tenochtitlan se fundó hacia 1325.'],
  ['Hay más números entre 0 y 1 que números enteros.', 1, 'Los dos son infinitos, pero el primero es más grande. Lo demostró Cantor.'],
  ['Hay más estrellas en la Vía Láctea que árboles en la Tierra.', 0, 'Hay unos 3 billones de árboles y, cuando mucho, 400 mil millones de estrellas.'],
  ['Una moneda pareja cayó águila cinco veces seguidas. Ahora es más probable que caiga sol.', 0, 'La moneda no se acuerda. Sigue siendo mitad y mitad.'],
  ['0.999…, con nueves para siempre, es tantito menor que 1.', 0, 'Es exactamente 1. Entre los dos no cabe ningún número.'],
  ['La Ciudad de México está más al norte que Guadalajara.', 0, 'Guadalajara está más de un grado arriba.'],
  ['La Muralla China se ve a simple vista desde la Luna.', 0, 'Es muy larga, pero más angosta que una carretera.'],
  ['En la Ciudad de México el agua hierve a 100 °C.', 0, 'Hierve como a 93 °C, porque hay menos presión.'],
  ['La luz del Sol tarda más de una hora en llegar a la Tierra.', 0, 'Tarda poco más de 8 minutos.'],
  ['La cima del Everest es el punto de la Tierra más lejano de su centro.', 0, 'Es la del Chimborazo, porque la Tierra está abultada en el ecuador.'],
  ['El jitomate llegó a América desde Europa.', 0, 'Fue al revés. Hasta el nombre viene del náhuatl.'],
  ['Los ángulos de un triángulo trazado en un globo terráqueo suman 180°.', 0, 'Suman más. Hay uno con tres ángulos rectos.'],
  ['Los murciélagos son ciegos.', 0, 'Ven, y algunos muy bien.'],
  ['Un rayo nunca cae dos veces en el mismo lugar.', 0, 'Al Empire State le caen unos veinte al año.'],
  ['El sonido viaja más rápido en el aire que en el agua.', 0, 'En el agua va cuatro veces más rápido.'],
  ['En la Luna, un martillo cae más rápido que una pluma.', 0, 'Caen iguales. Lo probó un astronauta del Apolo 15.'],
  ['El 1 es un número primo.', 0, 'Si lo fuera, cada número se podría factorizar de muchas maneras.'],
  ['Entre 1 y 100 hay más de 30 números primos.', 0, 'Hay 25.'],
  ['Mercurio es el planeta más caliente del Sistema Solar.', 0, 'Es Venus, por su atmósfera.'],
  ['Si sumas infinitos números positivos, siempre da infinito.', 0, 'Un medio más un cuarto más un octavo, y así para siempre, da 1.'],
  ['Una cinta de Möbius tiene dos caras.', 0, 'Tiene una sola.'],
  ['Un detector acierta 99 % de las veces y busca a 1 de cada 10,000. Si suena, casi seguro lo encontró.', 0, 'La probabilidad es de 1 %. Casi todas las alarmas son falsas.']
];
// Lo que cambia el logaritmo de tu dinero con una respuesta, y lo que habría dado decir siempre lo mismo.
Papel.libreta = { sube: (c, bien) => Math.log2(2 * (bien ? c : 1 - c)), honesto: v => Papel.acota(v.filter(q => q.bien).length / v.length, .5, .99), final: (v, c) => v.reduce((s, q) => s + Papel.libreta.sube(c ?? q.c, q.bien), 0) };
Papel.figuras.turno = caja => {
  const { C, R, css, mezcla, acota, suave, azar, pesos, num, lienzo, resortes, letra, letrero, moneda, PLATA, ORO, quieto, angosto, libreta: Q } = Papel, { log2, max, min, abs, floor, sqrt, PI, sin } = Math, N = 8;
  const el = caja.querySelector('canvas'), cuenta = caja.querySelector('.cuenta'), $ = q => caja.querySelector(q), pregunta = $('.pregunta'), barra = $('[name=seguro]'), dicho = $('.dicho'), dice = [...caja.querySelectorAll('[data-dice]')], sigue = $('[data-sigue]'), balance = $('.balance');
  const EJEMPLO = [1, 1, 0, 1, 1, 1, 0, 1].map(b => ({ c: .9, bien: !!b })), ESTRELLAS = (() => { const g = azar(7); return Array.from({ length: 40 }, () => [g(), g() * .8, g()]); })();
  let paso = 0, ronda = [], hechas = [], abierta = true, t = 0; const usadas = new Set(), niveles = Array(N + 1).fill(0), atras = Array(N + 1).fill(0), r = resortes({ lo: -2.4, hi: 2.4, haz: 0, dos: 0, sube: log2(1.4), baja: log2(.6), sombra: 1 }, 6);
  // La verdad se escoge con un volado y luego la pregunta, para que el precio parejo sea justo.
  function saca() { const v = Math.random() < .5 ? 1 : 0; let L = Papel.preguntas.map((q, i) => i).filter(i => Papel.preguntas[i][1] === v && !usadas.has(i)); if (!L.length) { usadas.clear(); L = Papel.preguntas.map((q, i) => i).filter(i => Papel.preguntas[i][1] === v && !ronda.includes(i)); } const i = L[floor(Math.random() * L.length)]; usadas.add(i); return i; }
  const lista = () => hechas.length === N, vista = () => paso === 1 && !lista() ? EJEMPLO : hechas, camino = (v, c) => { const L = [0]; for (const q of v) L.push(L.at(-1) + Q.sube(c ?? q.c, q.bien)); return L; };
  function pon() { // la pregunta que sigue
    abierta = true; caja.classList.toggle('jugando', hechas.length > 0); const q = Papel.preguntas[ronda[hechas.length]]; pregunta.textContent = `${hechas.length + 1}. ${q[0]}`; dicho.textContent = ''; for (const b of dice) b.hidden = false; sigue.hidden = true; barra.disabled = false; mide(); lz.pide();
  }
  function nueva() { hechas = []; ronda = []; for (let i = 0; i < N; i++) ronda.push(saca()); balance.textContent = 'Contesta las ocho y aquí sale tu cuenta.'; pon(); }
  function contesta(d) {
    if (!abierta) return; abierta = false; const q = Papel.preguntas[ronda[hechas.length]], c = +barra.value / 100, bien = d === q[1]; hechas.push({ c, bien }); const x = 2 * (bien ? c : 1 - c), b = document.createElement('b'); b.textContent = `${bien ? 'Acertaste.' : 'Fallaste.'} Tu dinero se multiplica por ${x.toFixed(2)}.`; dicho.replaceChildren(b, ` Es ${q[1] ? 'cierto' : 'falso'}. ${q[2]}`);
    for (const z of dice) z.hidden = true; sigue.hidden = false; sigue.textContent = lista() ? 'Otra ronda' : 'Siguiente'; sigue.focus({ preventScroll: true }); if (lista()) saldo(); mide(); lz.pide();
  }
  function saldo() { // qué tan bien te conoces
    const a = hechas.filter(q => q.bien).length, m = hechas.reduce((s, q) => s + q.c, 0) / N, h = Q.honesto(hechas), L = Q.final(hechas), H = Q.final(hechas, h), B = (...v) => v.map(x => { if (!Array.isArray(x)) return x; const b = document.createElement('b'); b.textContent = x[0]; return b; }), d = m - a / N, caro = hechas.filter(q => !q.bien && q.c >= .7).sort((x, y) => y.c - x.c)[0];
    balance.replaceChildren(...B(`Acertaste ${a} de ${N} y dijiste ${Math.round(100 * m)} % en promedio. Acabaste con `, [pesos(1000 * 2 ** L)], `, o sea ${L < 0 ? '−' : '+'}${num(abs(L), 2)} bits. `, H - L > .02 ? `Diciendo siempre ${Math.round(100 * h)} % habrían sido ` : 'No había una sola cifra que te diera más.', ...(H - L > .02 ? [[pesos(1000 * 2 ** H)], '.', caro ? ` Lo que más te costó fue la pregunta ${1 + hechas.indexOf(caro)}, donde dijiste ${Math.round(100 * caro.c)} % y fallaste.` : d < -.04 ? ' Te faltó confianza.' : ''] : [])));
  }
  const mide = () => { const c = +barra.value / 100; barra.nextElementSibling.textContent = barra.value + ' %'; r.a({ sube: log2(2 * c), baja: log2(2 * (1 - c)) }); };

  // ---- las dos madejas: la misma apuesta con ventaja y sin ventaja
  const TOTAL = 520, NOTA = 390, F = .2, A = log2(1 + F), Z = log2(1 - F), HILOS = 56; const madeja = (p, s) => { const g = azar(s); return Array.from({ length: HILOS }, () => { let x = 0; const v = [0]; for (let i = 1; i <= TOTAL; i++) { x += g() < p ? A : Z; if (i % 4 === 0) v.push(x); } return v; }); }, BLANCA = madeja(.6, 31), ROSA = madeja(.5, 77), media = p => p * A + (1 - p) * Z, des = p => sqrt(p * (1 - p)) * (A - Z);
  let lona = null, cuantas = 0, espera = 0;
  function pintaMadejas(w, h, chico, X, Y) {
    const d = min(2, devicePixelRatio || 1), k = [w, h, d].join(); if (lona && lona.k === k) return lona; lona = document.createElement('canvas'); lona.k = k; lona.width = w * d; lona.height = h * d; const g = lona.getContext('2d'); g.scale(d, d); g.lineJoin = 'round';
    for (const [M, p, c] of [[ROSA, .5, [255, 92, 172]], [BLANCA, .6, [255, 255, 255]]]) {
      g.fillStyle = css(c, .13); g.beginPath(); for (let i = 0; i <= TOTAL; i += 10) g.lineTo(X(i), Y(i * media(p) + 2 * des(p) * sqrt(i))); for (let i = TOTAL; i >= 0; i -= 10) g.lineTo(X(i), Y(i * media(p) - 2 * des(p) * sqrt(i))); g.fill();
      g.strokeStyle = css(c, chico ? .4 : .46); g.lineWidth = chico ? .9 : 1.25; for (const v of M) { g.beginPath(); v.forEach((y, i) => g.lineTo(X(i * 4), Y(y))); g.stroke(); }
    } return lona;
  }

  const lz = lienzo(el, (g, w, h, dt) => {
    const chico = h < 480, T = chico ? 12 : 15.5, vivo = !quieto.matches, v = vista(), L = camino(v), fin = L.at(-1), hon = paso === 1 ? Q.honesto(v) : .5, B = paso === 1 ? camino(v, hon) : L, turno = paso === 0 && abierta && !lista();
    r.a({ haz: turno ? 1 : 0, dos: paso === 1 ? 1 : 0, lo: min(-1.6, ...L, ...B, turno ? fin + r.meta.baja : 0) - .55, hi: max(1.6, ...L, ...B, turno ? fin + r.meta.sube : 0) + .75 }); let anda = r.sigue(dt); const x = r.x, kk = vivo ? 1 - Math.exp(-dt * 7) : 1;
    for (let i = 0; i <= N; i++) for (const [V, M] of [[niveles, L], [atras, B]]) { const m = i < M.length ? M[i] : 0, d = m - V[i]; if (abs(d) > .002) { V[i] += d * kk; anda = true; } else V[i] = m; }
    for (const [a, b, q] of ESTRELLAS) { const X = a * w, Y = b * h, s = 1.2 * q + .7; g.fillStyle = `rgba(255,255,255,${.12 + .16 * q})`; g.beginPath(); g.moveTo(X, Y - 2.4 * s); g.lineTo(X + s * .5, Y - s * .5); g.lineTo(X + 2.4 * s, Y); g.lineTo(X + s * .5, Y + s * .5); g.lineTo(X, Y + 2.4 * s); g.lineTo(X - s * .5, Y + s * .5); g.lineTo(X - 2.4 * s, Y); g.lineTo(X - s * .5, Y - s * .5); g.fill(); }
    let U;
    if (paso === 2) {
      // ---- ¿ventaja o suerte?
      if (vivo) { if (cuantas < TOTAL) { cuantas = min(TOTAL, cuantas + dt * mezcla(16, 74, acota(cuantas / 130, 0, 1))); anda = true; if (cuantas >= TOTAL) espera = 7; } else { espera -= dt; anda = true; if (espera <= 0) cuantas = 0; } } else cuantas = TOTAL;
      const X0 = chico ? 60 : 118, X1 = w - (chico ? 10 : 34), Y0 = h * (chico ? .2 : .175), Y1 = h - (chico ? 30 : 58), X = i => mezcla(X0, X1, i / TOTAL), Y = y => mezcla(Y1, Y0, (y + 27) / 54), n = floor(cuantas), pt = X(cuantas);
      for (const [y, S] of [[20, chico ? '$1,000 mill.' : '$1,000 millones'], [10, '$1 millón'], [0, '$1,000'], [-10, '$1'], [-20, chico ? 'nada' : 'casi nada']]) { g.strokeStyle = `rgba(255,255,255,${y ? .16 : .6})`; g.lineWidth = y ? 1 : 1.6; g.beginPath(); g.moveTo(X0, Y(y)); g.lineTo(X1, Y(y)); g.stroke(); letra(g, S, X0 - (chico ? 6 : 11), Y(y), chico ? 10 : 13.5, { al: 'right', peso: 560, color: y ? 'rgba(255,255,255,.75)' : '#fff' }); }
      const p = pintaMadejas(w, h, chico, X, Y), d = p.width / w; if (pt > 1) { const q = Y0 - 6; g.drawImage(p, 0, q * d, pt * d, p.height - q * d, 0, q, pt, h - q); } const j = min(TOTAL / 4 - 1, floor(cuantas / 4)), f = cuantas / 4 - j; if (cuantas < TOTAL) for (const [M, c] of [[ROSA, '#ff5cac'], [BLANCA, '#fff']]) { g.fillStyle = c; for (const q of M) { const y = Y(mezcla(q[j], q[j + 1], f)); if (y < Y0) continue; g.beginPath(); g.arc(pt, y, chico ? 1.7 : 2.6, 0, 2 * PI); g.fill(); } }
      if (cuantas >= NOTA) { const a = X(NOTA); g.strokeStyle = C.oro; g.lineWidth = chico ? 2 : 3; g.beginPath(); g.moveTo(a, Y0); g.lineTo(a, Y1); g.stroke(); letrero(g, 'aquí ya se nota', a, Y0, T, { color: C.oro, peso: 700, tope: [6, w - 6] }); }
      for (const q of [0, 100, 200, 300, 400, 500]) letra(g, q ? String(q) : '0', X(q), Y1 + T * 1.25, chico ? 11 : 13.5, { peso: 560, color: 'rgba(255,255,255,.85)' });
      if (cuantas > 150) { const a = min(X(cuantas) - 8, X1), m = i => min(cuantas, TOTAL) * media(i); letrero(g, 'con ventaja', min(a, X(chico ? 235 : 320)), Y(m(.6) + 9.5), T, { ancla: 1, peso: 680, sombra: .4 }); letrero(g, 'pura suerte', min(a, X(chico ? 235 : 320)), Y(m(.5) - 9.5), T, { ancla: 1, peso: 680, color: '#ff5cac', sombra: .4 }); }
      U = [String(n), n === 1 ? 'apuesta' : 'apuestas'];
    } else {
      // ---- las tiras: cada pregunta sube o baja lo que traes
      const X0 = chico ? 54 : 96, X1 = w - (chico ? 12 : 46), Y0 = h * (chico ? .2 : .175), Y1 = h - (chico ? 14 : 36), cw = (X1 - X0) / (N + 1.35), X = i => X0 + cw * i, Y = y => mezcla(Y1, Y0, (y - x.lo) / (x.hi - x.lo)), cero = Y(0), px = cw * .2, py = -cw * .14, salto = x.hi - x.lo > 16 ? 4 : x.hi - x.lo > 8 ? 2 : 1;
      for (let y = Math.ceil(x.lo / salto) * salto; y <= x.hi; y += salto) { if (Y(y) < Y0 - 4) continue; g.strokeStyle = `rgba(255,255,255,${y ? .15 : .7})`; g.lineWidth = y ? 1 : 1.6; g.beginPath(); g.moveTo(X0 - 4, Y(y)); g.lineTo(X1, Y(y)); g.stroke(); letra(g, y >= 0 || 1000 * 2 ** y >= 1 ? pesos(Math.round(1000 * 2 ** y * 100) / 100).replace(' centavos', '¢') : 'nada', X0 - (chico ? 8 : 13), Y(y), chico ? 10.5 : 13.5, { al: 'right', peso: y ? 520 : 680, color: y ? 'rgba(255,255,255,.75)' : '#fff' }); }
      // Una tira parada o colgada, con su canto. Las que cuelgan acaban en picos, como papel picado.
      const tira = (i, y, c, ancho, dx, dy, o = 1) => { const a = X(i) + (cw - ancho) / 2 + dx, b = a + ancho, z = Y(y) + dy, s = cero + dy; if (abs(z - s) < .6) return; g.globalAlpha = o; if (z < s) { g.beginPath(); g.moveTo(b, s); g.lineTo(b + px, s + py); g.lineTo(b + px, z + py); g.lineTo(b, z); g.fillStyle = css(c.map(q => q * .58)); g.fill(); g.beginPath(); g.moveTo(a, z); g.lineTo(a + px, z + py); g.lineTo(b + px, z + py); g.lineTo(b, z); g.fillStyle = css(c.map(q => mezcla(q, 255, .45))); g.fill(); g.fillStyle = css(c); g.fillRect(a, z, ancho, s - z); } else { const n = 4, d = ancho / n, k = min(d * .5, (z - s) * .5); g.beginPath(); g.moveTo(b, s); g.lineTo(b + px, s + py); g.lineTo(b + px, z + py - k); g.lineTo(b, z - k); g.fillStyle = css(c.map(q => q * .55)); g.fill(); g.beginPath(); g.moveTo(a, s); g.lineTo(b, s); g.lineTo(b, z - k); for (let j = n - 1; j >= 0; j--) { g.lineTo(a + (j + .5) * d, z); g.lineTo(a + j * d, z - k); } g.fillStyle = css(c); g.fill(); } g.globalAlpha = 1; }, an = cw * .62;
      if (x.dos > .02) for (let i = N; i >= 1; i--) tira(i, atras[i], [70, 205, 200], an, px * 1.5, py * 1.5, .92 * x.dos);
      for (let i = N; i >= 1; i--) if (i < L.length) tira(i, niveles[i], niveles[i] >= 0 ? R.oro : [240, 30, 140], an, 0, 0);
      const mr = min(cw * .3, chico ? 13 : 25); moneda(g, X(0) + cw / 2, cero - mr * .5, mr, { signo: '$', giro: .3, metal: PLATA });
      for (let i = 1; i < L.length; i++) moneda(g, X(i) + cw / 2 + (niveles[i] >= 0 ? px / 2 : 0), Y(niveles[i]) + (niveles[i] >= 0 ? py / 2 - mr * .75 : mr * .3), mr, { signo: String(i), giro: .25, metal: v[i - 1].bien ? ORO : PLATA });
      if (x.haz > .02) { // lo que puede pasar con la que sigue
        const i = L.length, a = X(i) + (cw - an) / 2, pasos = [[fin + x.sube, C.oro, '×' + (2 ** x.sube).toFixed(2), 'si aciertas'], [fin + x.baja, '#ff5cac', '×' + (2 ** x.baja).toFixed(2), 'si fallas']]; g.globalAlpha = x.haz * (vivo ? .82 + .18 * sin(t * 3) : 1); if (vivo) { t += dt; anda = true; }
        for (const [y, c, S, q] of pasos) { const z = Y(y), s = Y(fin); g.fillStyle = css(c === C.oro ? R.oro : [255, 92, 172], .28); g.fillRect(a, min(z, s), an, abs(z - s)); g.strokeStyle = c; g.lineWidth = chico ? 2 : 3; g.setLineDash([6, 5]); g.strokeRect(a, min(z, s), an, abs(z - s)); g.setLineDash([]); g.lineWidth = chico ? 3 : 5; g.beginPath(); g.moveTo(a - 4, z); g.lineTo(a + an + 4, z); g.stroke(); const der = i <= N - 1; letra(g, S, der ? a + an + (chico ? 9 : 14) : a - (chico ? 9 : 14), z - (chico ? 6 : 10), chico ? 16 : 27, { fuente: 'Corte', al: der ? 'left' : 'right' }); letra(g, q, der ? a + an + (chico ? 9 : 14) : a - (chico ? 9 : 14), z + (chico ? 7 : 11), chico ? 10.5 : 14, { al: der ? 'left' : 'right', peso: 560 }); } g.globalAlpha = 1;
      }
      if (paso === 1) { const D = [[`${lista() ? 'tú' : 'dice 90 %'}: ${pesos(1000 * 2 ** fin)}`, C.oro]]; if (B.at(-1) - fin > .02) D.push([`siempre ${Math.round(100 * hon)} %: ${pesos(1000 * 2 ** B.at(-1))}`, '#8fe6e1']); let a = X1; g.globalAlpha = x.dos; for (const [S, q] of D.reverse()) a = letrero(g, S, a, Y0 - T * (chico ? .55 : 1), T, { color: q, peso: 700, ancla: 1, sombra: 0 })[0] - (chico ? 6 : 10); g.globalAlpha = 1; }
      U = paso === 0 ? [pesos(1000 * 2 ** fin), hechas.length ? `después de ${hechas.length} ${hechas.length === 1 ? 'pregunta' : 'preguntas'}` : 'para empezar'] : lista() ? [pesos(1000 * 2 ** fin), `te dejó decir ${Math.round(100 * v.reduce((s, q) => s + q.c, 0) / N)} % en promedio`] : [pesos(1000 * 2 ** fin), 'le quedan a quien dice 90 % y acierta 6 de 8'];
    }
    const [a, b] = cuenta.children; if (a.textContent !== U[0]) a.textContent = U[0]; if (b.textContent !== U[1]) b.textContent = U[1]; return anda;
  });
  barra.addEventListener('input', () => { mide(); lz.pide(); }); for (const b of dice) b.addEventListener('click', () => contesta(+b.dataset.dice)); sigue.addEventListener('click', () => { if (lista()) nueva(); else pon(); dice[0].focus({ preventScroll: true }); if (angosto() && Papel.ve) Papel.ve($('.paso')); });
  nueva();
  // Si la página se actualiza a media ronda, sigue donde iba.
  const vale = d => Array.isArray(d?.ronda) && d.ronda.length === N && d.ronda.every(i => Papel.preguntas[i]) && Array.isArray(d.hechas) && d.hechas.length > 0 && d.hechas.length <= N && d.hechas.every(q => q.c >= .5 && q.c < 1);
  const retoma = d => { if (!vale(d)) return; ronda = d.ronda; hechas = d.hechas; if (!lista()) return pon(); abierta = false; pregunta.textContent = 'Ya contestaste las ocho.'; dicho.textContent = ''; for (const b of dice) b.hidden = true; sigue.hidden = false; sigue.textContent = 'Otra ronda'; saldo(); mide(); lz.pide(); };
  const vivo = globalThis.claude?.hot; vivo?.snapshot?.(() => ({ ronda, hechas })); vivo?.ready?.(retoma);
  return { paso(k, ya) { paso = k; if (k === 2) { cuantas = 0; espera = 0; } if (ya) r.a({ ...r.meta }, true); lz.pide(); }, pide: lz.pide, contesta, sigue: () => sigue.click(), estado: () => ({ ronda, hechas }), retoma };
};
