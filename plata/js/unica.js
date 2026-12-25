/* La tarifa única: la entropía sale de pedir que las dos rutas cuesten lo mismo.
   Una tarifa u(t) dice cuánto cuesta saber cómo cayó una moneda cargada en t. Una carrera de tres caballos (x, y, z) se
   puede preguntar por dos rutas, u(x) + (1−x)·u(y/(1−x)) o u(y) + (1−y)·u(x/(1−y)). La altura de la hoja es la diferencia.
   El descenso solo usa esa diferencia. En ningún lugar de esa cuenta aparece un logaritmo. */
'use strict';
Papel.tarifa = (() => {
  // La tarifa se guarda en unos cuantos puntos y entre uno y otro va derecho. Vale lo mismo para t que para 1 − t.
  const T = [0, .006, .014, .026, .042, .062, .088, .12, .155, .195, .24, .29, .345, .4, .45, .5], K = T.length;
  const lugar = t => { t = Math.min(t, 1 - t); let k = 0; while (k < K - 2 && t > T[k + 1]) k++; return [k, (t - T[k]) / (T[k + 1] - T[k])]; }, lee = (u, t) => { if (t <= 0 || t >= 1) return 0; const [k, f] = lugar(t); return u[k] + (u[k + 1] - u[k]) * f; };
  const rutas = (u, x, y) => [lee(u, x) + (x < 1 ? (1 - x) * lee(u, y / (1 - x)) : 0), lee(u, y) + (y < 1 ? (1 - y) * lee(u, x / (1 - y)) : 0)], dif = (u, x, y) => { const [a, b] = rutas(u, x, y); return a - b; };
  // Las carreras con las que aprende, y la suma de los cuadrados de las diferencias escrita como una matriz.
  const E = [1, 2, 3, 5, 8, 13, 21, 34, 55], carreras = []; for (const a of E) for (const b of E) for (const c of E) if (a < b) carreras.push([a / (a + b + c), b / (a + b + c)]);
  const filas = carreras.map(([x, y]) => { const f = new Float64Array(K), pon = (t, w) => { if (t <= 0 || t >= 1) return; const [k, q] = lugar(t); f[k] += (1 - q) * w; f[k + 1] += q * w; }; pon(x, 1); pon(y / (1 - x), 1 - x); pon(y, -1); pon(x / (1 - y), y - 1); return f; });
  const G = Array.from({ length: K }, (_, i) => Array.from({ length: K }, (_, j) => filas.reduce((s, f) => s + f[i] * f[j], 0)));
  // Un paso cuesta abajo. La moneda pareja siempre cuesta 1 y la que no tiene chiste, 0.
  const baja = (u, paso = .55) => u.map((v, i) => i === 0 || i === K - 1 ? v : v - paso * G[i].reduce((s, a, j) => s + a * u[j], 0) / G[i][i]);
  const peor = u => { let m = 0, q = carreras[0]; carreras.forEach(([x, y]) => { const d = Math.abs(dif(u, x, y)); if (d > m) { m = d; q = [x, y]; } }); return { m, q }; };
  const hecha = f => T.map((t, i) => i ? f(t) : 0), INICIO = { parabola: hecha(t => 4 * t * (1 - t)), tienda: hecha(t => 2 * t), pareja: hecha(() => 1) }, SHANNON = hecha(Papel.H2);
  return { T, K, lee, rutas, dif, carreras, baja, peor, hecha, INICIO, SHANNON };
})();
Papel.figuras.unica = caja => {
  const { C, R, css, tono, mezcla, acota, suave, num, camara, lienzo, resortes, arrastra, letra, letrero, moneda, hojita, traza, relieve, asa, H2, quieto, tarifa: Q } = Papel, { PI, sin, max, min, abs, sqrt, hypot, floor, tanh } = Math, G = PI / 180, A = sqrt(3) / 2;
  const el = caja.querySelector('canvas'), cuenta = caja.querySelector('.cuenta'), mandos = [...caja.querySelectorAll('.mando [data-en]')], mando = caja.querySelector('.mando'), perilla = caja.querySelector('[name=bit]'), botones = [...caja.querySelectorAll('[data-tarifa]')];
  const r = resortes({ hoja: 1, puzle: 0, lista: 1, bit: 1 }, 4); let paso = 0, t = 0, u = Q.INICIO.parabola.slice(), v = u.slice(), pasos = 0, deuda = 0, espera = 0, cual = 'parabola', cam = null, giro = 0, alza = 0, caja2 = null, mano = null, reloj = 0;
  // La malla de la hoja: cada nudo es una carrera de tres caballos.
  const M = 26, nudos = [], indice = (i, j) => i * (2 * M + 3 - i) / 2 + j, caras = []; for (let i = 0; i <= M; i++) for (let j = 0; j <= M - i; j++) nudos.push([i / M, j / M]);
  for (let i = 0; i < M; i++) for (let j = 0; j < M - i; j++) { caras.push([indice(i, j), indice(i + 1, j), indice(i, j + 1)]); if (j < M - i - 1) caras.push([indice(i + 1, j), indice(i + 1, j + 1), indice(i, j + 1)]); }
  const LADO = 2.35, XY = (x, y) => { const z = 1 - x - y; return [LADO * (y - x) / 2, LADO * A * (z - 1 / 3)]; }, ALTO = d => .92 * tanh(d / .34);
  // Los tres puntos de la tarifa que se pueden mover, y la curva suave que pasa por ellos.
  const MANOS = [.1, .24, .4]; let puntos = MANOS.map(q => 4 * q * (1 - q)); const s = q => q ** .62, curva = () => { const X = [0, ...MANOS.map(s), s(.5)], Y = [0, ...puntos, 1], d = X.slice(1).map((x, i) => (Y[i + 1] - Y[i]) / (x - X[i])), m = X.map((_, i) => i === 0 ? d[0] : i === X.length - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i])); m[0] = max(d[0], 1.5 * d[0] - .5 * m[1]); return Q.hecha(q => { const x = s(q); let k = 0; while (k < X.length - 2 && x > X[k + 1]) k++; const h = X[k + 1] - X[k], a = (x - X[k]) / h, b = 1 - a; return Y[k] * (1 + 2 * a) * b * b + h * m[k] * a * b * b + Y[k + 1] * a * a * (3 - 2 * a) - h * m[k + 1] * a * a * b; }); };
  const lz = lienzo(el, (g, w, h, dt) => {
    let sigue = r.sigue(dt); const x = r.x, chico = h < 480, T = chico ? 12 : 15.5, vivo = !quieto.matches; if (vivo) { t += dt; sigue = true; }
    if (paso === 2) { // aprende: solo mira la diferencia entre las dos rutas
      if (espera > 0) { espera -= dt; if (espera <= 0 && pasos >= 170) { cual = { parabola: 'tienda', tienda: 'pareja', pareja: 'parabola' }[cual]; u = Q.INICIO[cual].slice(); pasos = 0; espera = 1; } } else if (pasos < 170) { deuda += vivo ? dt * mezcla(12, 34, acota(pasos / 60, 0, 1)) : 1e3; while (deuda >= 1 && pasos < 170) { deuda--; u = Q.baja(u); pasos++; } if (pasos >= 170) espera = vivo ? 5 : 1e9; }
    }
    const kk = paso === 2 || !vivo ? 1 : 1 - Math.exp(-dt * 9); let mueve = false; for (let i = 0; i < Q.K; i++) { const d = u[i] - v[i]; if (abs(d) > 1e-5) { v[i] += d * kk; mueve = true; } else v[i] = u[i]; } if (mueve) sigue = true;
    const { m: maximo, q: P0 } = Q.peor(v), peor = Q.dif(v, ...P0) < 0 ? [P0[1], P0[0]] : P0, bit = x.bit;
    // ---- la hoja
    const e = min(w * (chico ? .262 : .28), h * (chico ? .3 : .34)); cam = camara({ giro: (vivo ? .15 * sin(t * .24) : 0) - .2 + giro, alza: acota(31 * G + alza, 12 * G, 80 * G), escala: e, ox: w * .51, oy: h * (chico ? (paso === 1 || paso === 3 ? .655 : .7) : .64), z0: .1, lejos: 7.5 });
    if (x.hoja > .01) {
      g.globalAlpha = min(1, x.hoja * 1.4); const E = [[1, 0], [0, 1], [0, 0]].map(q => XY(...q)), pisa = (z, dx = 0, dy = 0) => traza(g, E.map(p => cam.p(p[0] + dx, p[1] + dy, z))); pisa(-.62, .12, -.12); g.fillStyle = 'rgba(32,16,58,.24)'; g.fill();
      const N = nudos.map(([a, b]) => { const d = Q.dif(v, a, b) * bit, p = XY(a, b); return [p[0], p[1], ALTO(d) * x.hoja, abs(d) < 4e-3 ? d * .02 : d]; }), pinta = (c, d, luz) => { const q = tono([255, 255, 255], c, min(.62, abs(d) * 3.4)); return [q[0] * mezcla(.5, 1, luz), q[1] * mezcla(.45, 1, luz), q[2] * mezcla(.62, 1, luz)]; };
      relieve(g, cam, caras.map(f => f.map(i => N[i])), { arriba: (d, l) => pinta(R.rosa, d, l), abajo: (d, l) => pinta(R.azul, d, l), niveles: [-.4, -.3, -.2, -.1, -.05, .05, .1, .2, .3, .4], linea: .2, cero: maximo > .012 && paso !== 2 ? 1.2 : 0, desde: .34 });
      g.strokeStyle = C.tinta; g.lineWidth = chico ? 1.6 : 2.2; g.lineJoin = 'round'; pisa(0); g.stroke(); ['gana 1', 'gana 2', 'gana 3'].forEach((S, i) => { const p = cam.p(E[i][0] * 1.13, E[i][1] * (i === 2 ? 1.13 : 1.2), 0); letra(g, S, acota(p[0], T * 2, w - T * 2), p[1], T, { peso: 640 }); });
      // la carrera donde más se separan las dos rutas, o la del ejemplo
      const c = paso === 0 ? [.5, .25] : peor; if (paso < 2 || (paso === 2 && maximo > .02)) { const d = Q.dif(v, ...c), p = XY(...c), a = cam.p(p[0], p[1], ALTO(d)), b = cam.p(p[0], p[1], 0); g.strokeStyle = C.tinta; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(a[0], a[1], chico ? 5 : 7, 0, 2 * PI); g.fillStyle = C.oro; g.fill(); g.lineWidth = 2; g.stroke();
        if (paso < 2) { const [r1, r2] = Q.rutas(v, ...c), l = chico ? 132 : min(258, w * .335), al = chico ? 23 : 38, X = w - l - (chico ? 10 : 28), Y = h * (chico ? .235 : .19); hojita(g, X, Y, l, al * 3.1, { sombra: .3 }); const fila = (k, S, z, col = C.tinta, pe = 560) => { letra(g, S, X + T * .75, Y + al * (k + .62), T * .94, { al: 'left', color: col, peso: pe }); letra(g, z, X + l - T * .8, Y + al * (k + .62), T * 1.02, { al: 'right', color: col, peso: 720 }); }; fila(0, chico ? 'primero el 1' : 'preguntas primero el 1', '$' + r1.toFixed(2)); fila(1, chico ? 'primero el 2' : 'preguntas primero el 2', '$' + r2.toFixed(2)); g.fillStyle = C.oro; g.fillRect(X, Y + al * 2.08, l, al * 1.02); fila(2.04, 'dinero gratis', '$' + abs(r1 - r2).toFixed(2), C.tinta, 700); } }
      g.globalAlpha = 1;
    }
    // ---- la lista de precios
    const lw = chico ? 132 : min(270, w * .35), la = chico ? 96 : lw * .7, lx = chico ? 10 : 28, ly = h * (chico ? .235 : .19), mg = chico ? 9 : 16, PX = q => lx + mg + (lw - 2 * mg) * q, PY = z => ly + la - mg - (la - 2 * mg) * z / 1.62;
    if (x.lista > .01) {
      g.globalAlpha = x.lista; hojita(g, lx, ly, lw, la, { sombra: .3 }); g.strokeStyle = css(R.tinta, .25); g.lineWidth = 1; g.beginPath(); g.moveTo(PX(0), PY(0)); g.lineTo(PX(1), PY(0)); g.moveTo(PX(0), PY(1)); g.lineTo(PX(1), PY(1)); g.stroke(); if (!chico) { letra(g, '$1', PX(0) - 1, PY(1) - 9, 12, { color: '#5d5076', al: 'left', peso: 560 }); letra(g, 'qué tan cargada está', PX(.5), ly + la - 8, 11.5, { color: '#5d5076', peso: 520 }); letra(g, 'cuánto cobra', PX(0), ly + 13, 11.5, { color: '#5d5076', al: 'left', peso: 520 }); }
      const L = (f, c, a, raya) => { g.strokeStyle = c; g.lineWidth = a; g.lineJoin = 'round'; if (raya) g.setLineDash(raya); g.beginPath(); for (let i = 0; i <= 120; i++) { const q = i / 120; g.lineTo(PX(q), PY(f(q))); } g.stroke(); g.setLineDash([]); };
      L(q => bit * Q.lee(v, q), C.rosa, chico ? 3 : 4.6); if (paso === 3 || (paso === 2 && pasos >= 110)) L(q => bit * H2(q), C.tinta, 1.5, [3, 4]); if (paso === 2 && pasos >= 110 && !chico) letra(g, 'es la entropía', PX(.5), PY(.42), 14.5, { color: C.tinta, peso: 700 });
      if (paso === 1) puntos.forEach((z, i) => { for (const q of [MANOS[i], 1 - MANOS[i]]) asa(g, PX(q), PY(z), q < .5 ? (chico ? 8 : 10) : (chico ? 5 : 6)); }); g.globalAlpha = 1;
    }
    // ---- la sierra volteada embona en la tarifa
    if (x.puzle > .01) {
      if (vivo) reloj += dt; const a = suave(x.puzle), l = min(w * .76, h * .92), al = min(l * .56, h * .42), X0 = (w - l) / 2, Y0 = h * (chico ? .3 : .275) + (chico ? 0 : al * .1), k = vivo ? reloj % 9.5 : 6, vuelta = suave((k - 1.5) / 1.4), cae = suave((k - 2.9) / 1.1) * (1 - suave((k - 8.6) / .8)), regresa = suave((k - 8.6) / .8), vv = vuelta * (1 - regresa), sep = h * (chico ? .1 : .13) * (1 - cae), X = q => X0 + l * q, n = 90; g.globalAlpha = a;
      const y1 = Y0 + al, abajo = sep * .8, arriba = -sep * .55; g.fillStyle = 'rgba(32,16,58,.28)'; g.beginPath(); g.moveTo(X(0) + 8, y1 + abajo + 9); for (let i = 0; i <= n; i++) g.lineTo(X(i / n) + 8, y1 + abajo + 9 - al * H2(i / n)); g.lineTo(X(1) + 8, y1 + abajo + 9); g.fill();
      g.beginPath(); g.moveTo(X(0), y1 + abajo); for (let i = 0; i <= n; i++) g.lineTo(X(i / n), y1 + abajo - al * H2(i / n)); g.lineTo(X(1), y1 + abajo); g.closePath(); g.fillStyle = C.rosa; g.fill(); g.strokeStyle = C.tinta; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(); letra(g, 'lo que no sabes', X(.5), y1 + abajo - al * .42, chico ? 17 : 27, { fuente: 'Corte' }); letra(g, 'la tarifa', X(.5), y1 + abajo - al * .42 + (chico ? 17 : 28), T, { peso: 600 });
      const c = Math.cos(PI * vv), cy = Y0 + al / 2 + arriba, F = z => cy + (al / 2 - al * z) * c; g.beginPath(); g.moveTo(X(0), F(0)); for (let i = 0; i <= n; i++) g.lineTo(X(i / n), F(1 - H2(i / n))); g.lineTo(X(1), F(0)); g.closePath(); g.fillStyle = C.oro; g.fill(); g.strokeStyle = C.tinta; g.stroke();
      const S = F(.12); for (const q of [0, 1]) { const z = q ? X(1) - l * .03 : X(0) + l * .03; letra(g, chico ? 'ganas' : 'lo que ganas', z, S, chico ? 11.5 : 15.5, { al: q ? 'right' : 'left', color: C.tinta, peso: 680 }); } if (cae > .97) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(X(0) - 5, Y0 + arriba - 5, l + 10, al + abajo - arriba + 10); letrero(g, 'juntos, 1 bit', X(.5), Y0 + arriba - (chico ? 14 : 24), T * 1.25, { color: C.tinta, tinta: '#fff', sombra: 0, peso: 720 }); }
      letra(g, 'nunca cae', X(0), y1 + abajo + T * 1.3, T * .95, { al: 'left', peso: 560 }); letra(g, 'moneda pareja', X(.5), y1 + abajo + T * 1.3, T * .95, { peso: 560 }); letra(g, 'siempre cae', X(1), y1 + abajo + T * 1.3, T * .95, { al: 'right', peso: 560 }); g.globalAlpha = 1;
    }
    caja2 = { PX, PY }; const dd = '$' + (maximo * bit < .005 ? '0.00' : (maximo * bit).toFixed(2)), Z = paso === 0 ? ['$' + abs(Q.dif(v, .5, .25)).toFixed(2), 'de diferencia entre una ruta y la otra'] : paso === 1 ? [dd, 'regala esta tarifa en la peor carrera'] : paso === 2 ? [dd, `regala después de ${pasos} pasos`] : paso === 3 ? ['$0.00', `regala, a $${bit.toFixed(2)} el bit`] : ['1 bit', 'es lo que ganas más lo que no sabes'], [a, b] = cuenta.children; if (a.textContent !== Z[0]) a.textContent = Z[0]; if (b.textContent !== Z[1]) b.textContent = Z[1];
    return sigue;
  });
  const marca = () => { for (const b of botones) b.setAttribute('aria-pressed', b.dataset.tarifa === cual); };
  arrastra(el, {
    toma: (x, y, dedo) => { if (!caja2 || paso !== 1) return null; let q = null, d0 = dedo ? 34 : 24; puntos.forEach((z, i) => { for (const m of [MANOS[i], 1 - MANOS[i]]) { const d = hypot(caja2.PX(m) - x, caja2.PY(z) - y); if (d < d0) { d0 = d; q = { i }; } } }); return q; },
    mueve: (q, x, y) => { const a = caja2.PY(0), b = caja2.PY(1); puntos[q.i] = acota((a - y) / (a - b), .02, 1.5); cual = 'tuya'; marca(); u = curva(); lz.pide(); },
    gira: (dx, dy) => { if (paso === 4) return; giro = acota(giro - dx * .006, -1.4, 1.4); alza = acota(alza + dy * .005, -.35, .85); lz.pide(); }
  });
  for (const b of botones) b.addEventListener('click', () => { cual = b.dataset.tarifa; const f = { parabola: q => 4 * q * (1 - q), tienda: q => 2 * q, pareja: () => 1 }[cual]; puntos = MANOS.map(f); u = Q.INICIO[cual].slice(); marca(); lz.pide(); });
  perilla.addEventListener('input', () => { perilla.nextElementSibling.textContent = '$' + (+perilla.value).toFixed(2); r.a({ bit: +perilla.value }, true); lz.pide(); });
  return {
    paso(k, ya) {
      const antes = paso; paso = k; giro = alza = 0; r.a({ hoja: k === 4 ? 0 : 1, lista: k === 4 ? 0 : 1, puzle: k === 4 ? 1 : 0, bit: k === 3 ? +perilla.value : 1 }, ya); mando.hidden = !(k === 1 || k === 3); for (const m of mandos) m.hidden = +m.dataset.en !== k;
      if (k < 2) { cual = k ? 'tienda' : 'parabola'; const f = k ? q => 2 * q : q => 4 * q * (1 - q); puntos = MANOS.map(f); u = Q.INICIO[cual].slice(); marca(); } if (k === 2) { if (cual === 'tuya') void 0; else { cual = 'tienda'; u = Q.INICIO.tienda.slice(); } pasos = 0; deuda = 0; espera = antes === 1 ? .8 : .5; if (quieto.matches) { for (; pasos < 170; pasos++) u = Q.baja(u); espera = 1e9; } } if (k >= 3) u = Q.SHANNON.slice(); if (k === 4) reloj = 0; if (ya) v = u.slice(); lz.pide();
    }, pide: lz.pide
  };
};
