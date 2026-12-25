/* La cadena: un pitazo vale lo mismo de un jalón, por partes y en cualquier orden.
   Un móvil de papel. De él cuelgan los cuatro caballos y cada barra es una pregunta. El punto del que cuelga una barra la
   equilibra si los caballos pesan su probabilidad, así que el dibujo es exacto. La regla de la derecha apila lo que vale
   cada respuesta por la parte de las veces que hace falta: la suma siempre es la entropía. */
'use strict';
Papel.carrera = (() => {
  const P = [1 / 2, 1 / 4, 1 / 8, 1 / 8], PRECIO = [1 / 4, 1 / 4, 1 / 4, 1 / 4], { log2 } = Math;
  // Cada árbol son tres preguntas de dos respuestas. Las hojas son números y las ramas, parejas.
  const ORDENES = [[0, [1, [2, 3]]], [[2, 3], [0, 1]], [[0, 2], [1, 3]], [3, [[0, 1], 2]], [1, [[2, 3], 0]]], hojas = a => typeof a === 'number' ? [a] : [...hojas(a[0]), ...hojas(a[1])], peso = (a, p = P) => hojas(a).reduce((s, i) => s + p[i], 0);
  const nudos = (a, nivel = 0) => typeof a === 'number' ? [] : [{ a, nivel, w: peso(a), p: peso(a[0]) / peso(a), r: peso(a[0], PRECIO) / peso(a, PRECIO) }, ...nudos(a[0], nivel + 1), ...nudos(a[1], nivel + 1)];
  const saber = n => n.w * Papel.H2(n.p), crecer = n => n.w * (n.p * log2(n.p / n.r) + (1 - n.p) * log2((1 - n.p) / (1 - n.r))); // lo que aporta cada pregunta: con pitazo, y sin él pero sabiendo más que el precio
  return { P, PRECIO, ORDENES, hojas, peso, nudos, saber, crecer, H: P.reduce((s, p) => s - p * log2(p), 0), D: Papel.lejania(P, PRECIO) };
})();
Papel.figuras.cadena = caja => {
  const { C, R, css, mezcla, acota, suave, num, lienzo, letra, letrero, moneda, hojita, traza, quieto, carrera: K } = Papel, { PI, sin, cos, max, min, abs, exp } = Math;
  const el = caja.querySelector('canvas'), cuenta = caja.querySelector('.cuenta'), mando = caja.querySelector('.mando'), boton = caja.querySelector('[data-orden]');
  const LETRA = ['A', 'B', 'C', 'D'], TONO = [C.rosa, C.oro, C.turq, C.azul], TINTA = ['#fff', C.tinta, '#fff', '#fff'], PARTE = ['1/2', '1/4', '1/8', '1/8'], VECES = ['1 de 2', '1 de 4', '1 de 8', '1 de 8'], GANA = ['×2', '×4', '×8', '×8'], APUESTA = ['×2', '×1', '×½', '×½'];
  const pos = Array.from({ length: 4 }, () => ({ x: .5, y: .5 })), nud = Array.from({ length: 3 }, () => ({ x: .5, y: .1, l: .5, r: .5, yy: .1 })), trozos = [0, 0, 0]; let orden = 0, paso = 0, t = 0, reloj = 0, nuevo = true, entero = 1, tocada = false, dinero = 0;
  // Dónde va cada cosa: la barra de una pregunta se cuelga de su punto de equilibrio.
  function acomoda(a, x, y, ancho, nivel, salto, S) {
    if (typeof a === 'number') { S.hojas[a] = { x, y }; return; } const w0 = K.peso(a[0]), w1 = K.peso(a[1]), d0 = ancho * w1 / (w0 + w1), d1 = ancho * w0 / (w0 + w1), yy = y + salto * .36; S.nudos.push({ x, y, l: x - d0, r: x + d1, yy });
    acomoda(a[0], x - d0, yy + salto * .64, ancho * .56, nivel + 1, salto, S); acomoda(a[1], x + d1, yy + salto * .64, ancho * .56, nivel + 1, salto, S);
  }
  const lz = lienzo(el, (g, w, h, dt) => {
    let sigue = false; const chico = h < 480, T = chico ? 12 : 15.5, vivo = !quieto.matches; if (vivo) { t += dt; sigue = true; }
    if (paso === 2 && vivo && !tocada) { reloj += dt; if (reloj > 3.6) { reloj = 0; orden = (orden + 1) % K.ORDENES.length; } }
    const deUna = paso === 0, sube = paso === 3 ? 1 : 0, k = nuevo || !vivo ? 1 : 1 - exp(-dt * 5.5); entero += ((deUna ? 1 : 0) - entero) * k; dinero += (sube - dinero) * k;
    // ---- el tamaño de todo
    const rw = chico ? 30 : 58, xr = w - rw - (chico ? 14 : 58), izq = chico ? 10 : 34, area = xr - izq - (chico ? 16 : 46), tw = min(chico ? 47 : 88, area * .152), th = tw * 1.32, arbol = K.ORDENES[orden], top = h * (chico ? .2 : .175), bajo = h - (chico ? (paso === 2 ? 66 : 20) : (paso === 2 ? 92 : 46)), prof = a => typeof a === 'number' ? 0 : 1 + max(prof(a[0]), prof(a[1])), alto = bajo - top - th, salto = alto / prof(arbol);
    // De un jalón: los cuatro cuelgan de una sola barra. Por partes: cada pregunta tiene la suya.
    const S = { hojas: [], nudos: [] }; let ancho = area * .62; for (let i = 0; i < 6; i++) { S.hojas = []; S.nudos = []; acomoda(arbol, 0, top, ancho, 0, salto, S); const a = min(...S.hojas.map(q => q.x)) - tw / 2, b = max(...S.hojas.map(q => q.x)) + tw / 2; ancho *= min(1.5, area / (b - a)); } S.hojas = []; S.nudos = []; acomoda(arbol, 0, top, ancho, 0, salto, S);
    const a0 = min(...S.hojas.map(q => q.x)) - tw / 2, b0 = max(...S.hojas.map(q => q.x)) + tw / 2, cx = izq + area / 2 - (a0 + b0) / 2, plano = top + alto * .5;
    for (let i = 0; i < 4; i++) { const m = deUna ? { x: izq + area * (.125 + .25 * i), y: plano } : { x: S.hojas[i].x + cx, y: S.hojas[i].y }; pos[i].x = nuevo ? m.x : pos[i].x + (m.x - pos[i].x) * k; pos[i].y = nuevo ? m.y : pos[i].y + (m.y - pos[i].y) * k; }
    for (let i = 0; i < 3; i++) { const m = S.nudos[i], q = nud[i]; for (const c of ['x', 'y', 'l', 'r', 'yy']) { const z = m[c] + (c === 'x' || c === 'l' || c === 'r' ? cx : 0); q[c] = nuevo ? z : q[c] + (z - q[c]) * k; } }
    const N = K.nudos(arbol), val = N.map(paso === 3 ? K.crecer : K.saber), total = paso === 3 ? K.D : K.H; for (let i = 0; i < 3; i++) trozos[i] = nuevo ? val[i] : trozos[i] + (val[i] - trozos[i]) * k; nuevo = false;
    // ---- los hilos y las barras. Todo se mece tantito.
    const vaiven = (i, y) => vivo ? sin(t * .9 + i * 1.7) * (chico ? 1.4 : 3) * (y - top) / alto : 0, hilo = (x0, y0, x1, y1) => { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }, barra = (x0, x1, y, o, gira = 0) => { g.globalAlpha = o; g.strokeStyle = C.tinta; g.lineCap = 'round'; g.lineWidth = chico ? 6 : 9; g.beginPath(); g.moveTo(x0, y - gira); g.lineTo(x1, y + gira); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = chico ? 3 : 5; g.stroke(); g.lineCap = 'butt'; g.globalAlpha = 1; };
    const techo = h * (chico ? .135 : .125), op = 1 - suave(entero * 1.6), ou = suave(entero * 1.6 - .6), hoja = i => ({ x: pos[i].x + vaiven(i, pos[i].y), y: pos[i].y });
    if (ou > .01) { g.globalAlpha = ou; const y = top + alto * .16, xs = [0, 1, 2, 3].map(i => pos[i].x); hilo(mezcla(nud[0].x, (xs[0] + xs[3]) / 2, ou), techo, (xs[0] + xs[3]) / 2, y); for (let i = 0; i < 4; i++) hilo(xs[i], y, hoja(i).x, hoja(i).y); g.globalAlpha = 1; barra(xs[0], xs[3], y, ou); }
    if (op > .01) { g.globalAlpha = op; hilo(mezcla(nud[0].x, (pos[0].x + pos[3].x) / 2, ou), techo, nud[0].x, nud[0].yy); let c = 0; (function baja(a, i) { const q = nud[i], dx = vaiven(i + 4, q.yy); for (const [lado, x] of [[0, q.l], [1, q.r]]) { const b = a[lado]; if (typeof b === 'number') { const z = hoja(b); hilo(x + dx, q.yy, z.x, z.y); } else { const j = ++c, z = nud[j]; hilo(x + dx, q.yy, z.x + vaiven(j + 4, z.yy), z.yy); baja(b, j); } } })(arbol, 0); g.globalAlpha = 1; nud.forEach((q, i) => { const dx = vaiven(i + 4, q.yy); barra(q.l + dx, q.r + dx, q.yy, op); }); }
    { const x = mezcla(nud[0].x, (pos[0].x + pos[3].x) / 2, ou), q = chico ? 4 : 6; g.beginPath(); g.arc(x, techo, q, 0, 2 * PI); g.fillStyle = C.oro; g.fill(); g.strokeStyle = C.tinta; g.lineWidth = 1.8; g.stroke(); }
    // ---- los caballos, cada uno en su etiqueta de papel picado
    for (let i = 0; i < 4; i++) {
      const z = hoja(i), x = z.x - tw / 2, y = z.y, n = 5, d = tw / n, f = (dx, dy) => { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + tw + dx, y + dy); g.lineTo(x + tw + dx, y + th + dy); for (let j = n - 1; j >= 0; j--) g.arc(x + (j + .5) * d + dx, y + th + dy, d / 2, 0, PI, false); g.closePath(); }; f(chico ? 4 : 7, chico ? 5 : 8); g.fillStyle = 'rgba(32,16,58,.32)'; g.fill(); f(0, 0); g.fillStyle = '#fff'; g.fill(); g.fillStyle = TONO[i]; g.fillRect(x, y, tw, th * .45); g.beginPath(); g.arc(z.x, y + (chico ? 5 : 8), chico ? 2 : 3.4, 0, 2 * PI); g.fillStyle = C.jaca; g.fill();
      letra(g, LETRA[i], z.x, y + th * .265, tw * .47, { fuente: 'Corte', color: TINTA[i] }); letra(g, VECES[i], z.x, y + th * .585, min(chico ? 11.5 : 14.5, tw * .25), { color: '#5d5076', peso: 560 }); g.globalAlpha = 1 - dinero; if (dinero < .98) letra(g, GANA[i], z.x, y + th * .83, tw * .38, { fuente: 'Corte', color: C.tinta }); g.globalAlpha = dinero; if (dinero > .02) letra(g, APUESTA[i], z.x, y + th * .83, tw * .38, { fuente: 'Corte', color: C.tinta }); g.globalAlpha = 1;
    }
    // ---- cada pregunta, con lo que vale su respuesta
    const TR = ['#ffffff', '#ffd66e', '#f7a8d4'], rr = chico ? 10 : 17; if (op > .01) nud.forEach((q, i) => { const n = N[i], x = q.x + vaiven(i + 4, q.yy); g.globalAlpha = op; moneda(g, x, q.yy, rr, { signo: '?', giro: .2 }); const v = paso === 3 ? n.p * Math.log2(n.p / n.r) + (1 - n.p) * Math.log2((1 - n.p) / (1 - n.r)) : Papel.H2(n.p), S = `${num(v, abs(v - 1) < 1e-9 || abs(v) < 1e-9 ? 0 : 2)}${chico ? '' : v === 1 ? ' bit' : ' bits'}${i ? ' × ' + ({ .5: '1/2', .25: '1/4', .75: '3/4', .625: '5/8', .375: '3/8', .875: '7/8' }[n.w] || num(n.w, 2)) : ''}`; letrero(g, S, x + (chico ? 0 : 0), q.yy - rr - T * 1.05, T * (chico ? .88 : .96), { color: TR[i], sombra: .3, peso: 680, tope: [4, xr - 8] }); g.globalAlpha = 1; });
    // ---- la regla que suma
    const y2 = h - (chico ? 30 : 58), y1 = h * (chico ? .235 : .2), E = (y2 - y1) / (total * 1.12), Y = v => y2 - v * E; hojita(g, xr - (chico ? 4 : 7), y1, rw + (chico ? 8 : 14), y2 - y1 + (chico ? 4 : 7), { color: 'rgba(255,255,255,.17)', sombra: 0 });
    let y = y2; if (ou > .01) { g.globalAlpha = ou; g.fillStyle = '#fff'; g.fillRect(xr, Y(total), rw, total * E); let s = 0; for (let i = 0; i < 4; i++) { const v = -K.P[i] * Math.log2(K.P[i]); g.fillStyle = TONO[i]; g.fillRect(xr, Y(s + v), rw, v * E - 1.5); letra(g, chico ? PARTE[i] : `${PARTE[i]} × ${[1, 2, 3, 3][i]}`, xr + rw / 2, Y(s + v / 2), chico ? 10.5 : 13.5, { color: TINTA[i], peso: 680 }); s += v; } g.globalAlpha = 1; }
    if (op > .01) { g.globalAlpha = op; for (let i = 0; i < 3; i++) { const a = trozos[i] * E; g.fillStyle = TR[i]; g.fillRect(xr, y - a, rw, max(0, a - 1.5)); if (a > T * 1.2) letra(g, num(trozos[i], paso === 3 ? 2 : abs(trozos[i] * 4 - Math.round(trozos[i] * 4)) < .002 ? (trozos[i] === 1 || abs(trozos[i] - 1) < .002 ? 0 : 2) : 2), xr + rw / 2, y - a / 2, chico ? 11.5 : 15, { color: C.tinta, peso: 700 }); y -= a; } g.globalAlpha = 1; }
    g.strokeStyle = C.tinta; g.lineWidth = chico ? 2.4 : 3.4; g.beginPath(); g.moveTo(xr - (chico ? 9 : 16), Y(total)); g.lineTo(xr + rw + (chico ? 5 : 10), Y(total)); g.stroke(); letra(g, num(total, 2), xr + rw / 2, Y(total) - T * .95, T * 1.25, { peso: 740 }); letra(g, 'duplicaciones', chico ? w - 6 : xr + rw / 2, y2 + T * (chico ? 1.3 : 1.5), chico ? 11 : 13.5, { peso: 600, al: chico ? 'right' : 'center' });
    const [a, b] = cuenta.children, Z = paso === 0 ? ['1.75', 'duplicaciones vale saber quién ganó'] : paso === 1 ? ['1.75', 'otra vez, en tres preguntas'] : paso === 2 ? ['1.75', 'en este orden y en cualquier otro'] : ['0.25', 'duplicaciones por carrera, de un jalón o por partes']; if (a.textContent !== Z[0]) a.textContent = Z[0]; if (b.textContent !== Z[1]) b.textContent = Z[1];
    return sigue;
  });
  boton.addEventListener('click', () => { tocada = true; orden = (orden + 1) % K.ORDENES.length; lz.pide(); });
  return { paso(k, ya) { paso = k; tocada = false; reloj = 0; if (k !== 2) orden = 0; else if (orden === 0) reloj = 2; if (ya) nuevo = true; mando.hidden = k !== 2; lz.pide(); }, pide: lz.pide };
};
