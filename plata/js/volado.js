/* El volado: mil personas juegan cien veces a subir 50 % o bajar 40 %.
   Cada punto es una persona y su lugar es el logaritmo de lo que trae. Los volados son siempre los mismos. Lo único que
   cambia entre un final y otro es qué parte de su dinero arriesga cada quien. */
'use strict';
Papel.mil = (() => { // las mil personas y sus cien volados: K[n][i] es cuántas águilas lleva la persona i en n volados
  const N = 1000, T = 100, SEMILLA = 780, g = Papel.azar(SEMILLA), K = Array.from({ length: T + 1 }, () => new Uint8Array(N));
  for (let i = 0; i < N; i++) { let k = 0; for (let n = 1; n <= T; n++) { if (g() < .5) k++; K[n][i] = k; } }
  const sube = f => Math.log2(1 + .5 * f), baja = f => Math.log2(1 - .4 * f), bits = (n, i, f) => K[n][i] * sube(f) + (n - K[n][i]) * baja(f);
  const cuenta = (n, f) => { let gana = 0, pierde = 0, arriba = 0; const m = n * Math.log2(1 + .05 * f); for (let i = 0; i < N; i++) { const b = bits(n, i, f); if (b > 1e-9) gana++; else if (b < -1e-9) pierde++; if (b > m) arriba++; } return { gana, pierde, arriba }; };
  return { N, T, K, sube, baja, bits, cuenta };
})();
Papel.figuras.volado = caja => {
  const { C, R, css, mezcla, acota, suave, pesos, num, lienzo, resortes, letra, letrero, moneda, hojita, flecha, quieto, mil } = Papel, { log2, PI, max, min, abs, sin, floor, sqrt, exp } = Math, { N, T } = mil;
  const el = caja.querySelector('canvas'), cuenta = caja.querySelector('.cuenta'), mando = caja.querySelector('.mando'), perilla = caja.querySelector('[name=arriesgan]');
  const lugar = new Float64Array(N), b = new Float64Array(N), y = new Float64Array(N); let paso = 0, n = 0, avance = 0, f = 1, nuevo = true, brinco = 0, volteo = 0;
  const r = resortes({ lo: -3.2, ancho: 7, banderas: 0, regla: 0, monedas: 1, base: .84, sola: 0 }, 4);
  const mas = p => { const [a, c] = cuenta.children; a.textContent = p[0]; c.textContent = p[1]; };
  const lz = lienzo(el, (g, w, h, dt) => {
    let sigue = false; const chico = h < 480, t = chico ? 12 : 15.5;
    // ---- los volados que faltan
    const meta = paso === 0 ? 0 : T;
    if (meta === 0) { if (n) { n = 0; avance = 0; } } else if (n < T) { sigue = true; avance += dt * (quieto.matches ? 1e4 : paso > 1 ? 90 : mezcla(1.6, 16, acota(n / 24, 0, 1))); n = min(T, floor(avance)); }
    // ---- la regla: qué tramo de dinero se ve
    const s1 = mil.sube(f), s0 = mil.baja(f), m = n * (s1 + s0) / 2, de = (s1 - s0) * sqrt(n) / 2, prom = n * log2(1 + .05 * f), lo = min(-3.2, m - 3 * de - .8), hi = max(3.2, m + 3 * de + .6, prom + (chico ? 3.4 : 2.2) * de / 6.6 + .8);
    r.a({ lo, ancho: hi - lo }, nuevo || quieto.matches); if (r.sigue(dt)) sigue = true; const v = r.x, x0 = w * .03, s = w * .94 / v.ancho, X = q => x0 + (q - v.lo) * s, base = h * v.base;
    // ---- cada quien a su lugar: los que llevan las mismas águilas se reparten parejo en su columna
    const alto = h * (chico ? .4 : .4), d0 = max(de, .5) * w * .94 / (hi - lo) * 2.507 * alto / N, d = Math.round(2 * acota(sqrt(d0), 3.4, min(10, sqrt(w * h) / 72))) / 2;
    const ab = n ? (s1 - s0) * s : 40 * d, k1 = nuevo || quieto.matches ? 1 : 1 - exp(-dt * 7), k2 = nuevo || quieto.matches ? 1 : 1 - exp(-dt * 12), pila = new Map(), px = new Float64Array(N), junto = new Uint16Array(T + 1), van2 = new Uint16Array(T + 1), Kn = mil.K[n]; for (let i = 0; i < N; i++) junto[Kn[i]]++;
    for (let i = 0; i < N; i++) { const q = mil.bits(n, i, f) - b[i]; if (abs(q) > .002) { b[i] += q * k1; sigue = true; } else b[i] += q; const e = (van2[Kn[i]]++ + .5) / junto[Kn[i]] - .5 - lugar[i]; if (abs(e) > .002) { lugar[i] += e * k1; sigue = true; } else lugar[i] += e; const c = floor((X(b[i]) + lugar[i] * ab) / d), j = pila.get(c) || 0; pila.set(c, j + 1); px[i] = (c + .5) * d; const u = (j + .5) * d - y[i]; if (abs(u) > .3) { y[i] += u * k2; sigue = true; } else y[i] += u; } nuevo = false;
    // ---- el piso y sus marcas
    g.fillStyle = 'rgba(32,16,58,.22)'; g.fillRect(0, base, w, h - base); const px0 = X(0);
    const DEC = 3.3219281, junta = (chico ? 74 : 104) / (DEC * s), cada = junta <= 1 ? 1 : junta <= 2 ? 2 : junta <= 3 ? 3 : 4; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.4;
    for (let k = -8; k <= 9; k++) { const a = X(k * DEC); if (k % cada || a < 14 || a > w - 14) continue; g.beginPath(); g.moveTo(a, base); g.lineTo(a, base + 7); g.stroke(); const S = pesos(1000 * 10 ** k); g.font = `${k ? 540 : 720} ${t}px Archivo`; if (k >= -5 && a + g.measureText(S).width / 2 < w - 5) letra(g, S, a, base + 9 + t * .75, t, { peso: k ? 540 : 720 }); }
    const cuerda = 1 - acota(2 * max(v.regla, v.monedas), 0, 1); if (cuerda > .02) { g.globalAlpha = cuerda; g.strokeStyle = C.tinta; g.lineWidth = chico ? 2 : 3; g.beginPath(); g.moveTo(px0, base); g.lineTo(px0, h * (chico ? .3 : .23)); g.stroke(); g.globalAlpha = 1; }
    const rot = cuerda * (1 - v.sola); if (rot > .02) { const q = base + 9 + t * (chico ? 2.35 : 2.6), a = chico ? 10 : 16; g.globalAlpha = rot; letra(g, 'perdieron', px0 - a * 3.4, q, t * 1.12, { al: 'right', peso: 640 }); flecha(g, px0 - 7, q, px0 - a * 2.9, q, { ancho: 2, punta: 7 }); letra(g, 'ganaron', px0 + a * 3.4, q, t * 1.12, { al: 'left', peso: 640 }); flecha(g, px0 + 7, q, px0 + a * 2.9, q, { ancho: 2, punta: 7 }); g.globalAlpha = 1; }
    // ---- las mil personas
    for (const [gana, c] of [[false, '#fff'], [true, C.oro]]) { g.beginPath(); for (let i = 0; i < N; i++) if ((b[i] > 1e-3) === gana) { const a = px[i], q = base - y[i]; g.moveTo(a + d * .46, q); g.arc(a, q, d * .46, 0, 2 * PI); } g.fillStyle = c; g.fill(); g.strokeStyle = css(R.tinta, .55); g.lineWidth = d > 7 ? 1 : .6; g.stroke(); }
    // ---- el promedio y la de en medio
    if (v.banderas > .02) { let cima = 0; for (const q of pila.values()) cima = max(cima, q); g.globalAlpha = v.banderas; const y1 = base - cima * d - t * 1.5, cerca = X(prom) - X(m) < (chico ? 150 : 230); const pone = (q, S, c, z, tinta) => { const a = X(q); g.strokeStyle = C.tinta; g.lineWidth = 2.4; g.beginPath(); g.moveTo(a, base); g.lineTo(a, z); g.stroke(); letrero(g, S, a, z, t * 1.08, { color: c, tinta, tope: [6, w - 10], peso: 700 }); }; pone(prom, `promedio: ${pesos(1000 * 2 ** prom)}`, C.oro, cerca ? y1 - t * 2.5 : base - h * .22, C.tinta); pone(m, `la de en medio: ${pesos(1000 * 2 ** m)}`, '#fff', y1, C.tinta); g.globalAlpha = 1; }
    // ---- las dos caras del volado
    if (v.monedas > .02) { if (!quieto.matches && paso === 0) { volteo += dt; sigue = true; } const u = volteo % 3.2, cae = floor(volteo / 3.2) % 2, z = u < 1 ? u : 1, R0 = min(w * .115, h * .125), cy = h * (chico ? .44 : .39) - sin(PI * z) * h * .07, gi = .3 + (cae ? PI : 0) + (1 - (1 - z) ** 2) * PI * 5; g.globalAlpha = v.monedas; moneda(g, w / 2, cy, R0, { giro: gi, sombra: .28 }); const lado = (x, S, S2, on) => { g.globalAlpha = v.monedas * (on ? 1 : .42); letra(g, S, x, h * (chico ? .41 : .365), chico ? 30 : 52, { fuente: 'Corte' }); letra(g, S2, x, h * (chico ? .41 : .365) + (chico ? 26 : 42), t * 1.06, { peso: 600 }); }; const ag = z >= 1 ? !!cae : null; lado(w * .21, '−40 %', 'si cae sol', ag === false); lado(w * .79, '+50 %', 'si cae águila', ag === true); g.globalAlpha = 1; }
    // ---- la regla de duplicaciones
    if (v.regla > .02) {
      if (!quieto.matches) { brinco += dt / .62; sigue = true; } const o = suave(v.regla), l = w * .86, a0 = w * .07, y1 = h * (chico ? .37 : .285), al = h * (chico ? .13 : .1), P = q => a0 + l * (q + 1.75) / 3.1, tot = 13, H = quieto.matches ? 4 : brinco % (tot + 2), hecho = min(tot - 1, floor(H)), z = H >= tot - 1 ? 0 : H - hecho, donde = k => floor((k + 1) / 2) * s1 + floor(k / 2) * s0;
      g.globalAlpha = o; hojita(g, a0, y1, l, al); g.fillStyle = C.tinta; for (const [q, S] of [[-1, chico ? 'la mitad' : 'la mitad'], [0, 'lo mismo'], [1, 'el doble']]) { g.fillRect(P(q) - 1.5, y1, 3, al * .34); letra(g, S, P(q), y1 + al * .68, t, { color: C.tinta, peso: 620 }); } for (let k = -17; k <= 13; k++) if (k % 10) g.fillRect(P(k / 10) - .6, y1, 1.2, al * .16);
      for (let k = 0; k < min(hecho + 1, tot - 1); k++) { const p = P(donde(k)), q = P(donde(k + 1)), up = !(k % 2), fin = k < hecho ? 1 : z, sal = h * (chico ? .07 : .09) * (up ? 1 : 1.12); g.beginPath(); for (let j = 0; j <= 18; j++) { const u = j / 18 * fin; g.lineTo(mezcla(p, q, u), y1 - 4 * u * (1 - u) * sal); } g.strokeStyle = up ? C.oro : '#fff'; g.lineWidth = k < hecho - 1 ? 1.6 : 3; g.globalAlpha = o * (k < hecho - 1 ? .5 : 1); g.stroke(); } g.globalAlpha = o;
      const p = P(donde(hecho)), q = P(donde(hecho + 1)), up = !(hecho % 2), sal = h * (chico ? .07 : .09) * (up ? 1 : 1.12); moneda(g, mezcla(p, q, z), y1 - 4 * z * (1 - z) * sal - (chico ? 5 : 7), chico ? 9 : 14, { giro: (up ? 0 : PI) + (1 - z) * PI, signo: 'volado' }); if (z > .05) letra(g, up ? 'águila' : 'sol', mezcla(p, q, .5) + (up ? -1 : 1) * t * 1.6, y1 - sal - t * 1.1, t * 1.05, { peso: 640, color: up ? '#ffd985' : '#fff' }); g.globalAlpha = 1;
    }
    const c = mil.cuenta(n, f), va = n < T ? 'van' : '';
    mas(paso === 0 ? ['1,000', 'personas con $1,000 cada una'] : paso === 3 ? ['−0.076', 'duplicaciones por volado'] : paso === 2 ? [num(c.arriba), `de 1,000 tienen más que el promedio`] : paso === 4 ? [num(c.gana), `de 1,000 ganaron, con los mismos volados`] : [num(c.pierde), `de 1,000 ${va ? 'van perdiendo' : 'perdieron'} después de ${n} volados`]);
    return sigue;
  });
  perilla.addEventListener('input', () => { f = +perilla.value / 100; perilla.nextElementSibling.textContent = perilla.value + ' %'; lz.pide(); });
  const PASOS = [{ banderas: 0, regla: 0, monedas: 1, base: .84, sola: 0 }, { banderas: 0, regla: 0, monedas: 0, base: .84, sola: 0 }, { banderas: 1, regla: 0, monedas: 0, base: .84, sola: 0 }, { banderas: 0, regla: 1, monedas: 0, base: .84, sola: 1 }, { banderas: 1, regla: 0, monedas: 0, base: .78, sola: 1 }];
  return { paso(k, ya) { paso = k; r.a(PASOS[k], ya); mando.hidden = k !== 4; f = k === 4 ? +perilla.value / 100 : 1; if (k === 3) brinco = 0; lz.pide(); }, pide: lz.pide };
};
