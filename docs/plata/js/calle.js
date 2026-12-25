/* En la calle: cien monedas en una mesa, el juego de Shannon, lo que se lleva la comisión, lo que crece una deuda y el acordeón.
   Los números de los fondos, de los que compran y venden el mismo día y de las tarjetas son datos publicados, con su liga en el texto. */
'use strict';
Papel.calle = (() => {
  const FONDOS = 76, DIARIO = 97, COMISION = .02, TARJETA = .369, DIAS = 60, { log, log2 } = Math;
  const queda = (y, c = COMISION) => (1 - c) ** y, debe = y => (1 + TARJETA) ** y, duplica = log(2) / log(1 + TARJETA); // lo que deja la comisión, lo que crece la deuda y en cuántos años se duplica
  // Treinta días sube al doble y treinta baja a la mitad, revueltos. El precio acaba donde empezó.
  const revuelve = (v, s) => { const g = Papel.azar(s); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; }, SUBE = revuelve(Array.from({ length: DIAS }, (_, i) => i % 2), 27);
  const precio = [0], mezcla = [0]; for (const s of SUBE) { precio.push(precio.at(-1) + (s ? 1 : -1)); mezcla.push(mezcla.at(-1) + log2(s ? (2 + 1) / 2 : (1 / 2 + 1) / 2)); } // mitad en la acción y mitad guardada, y se empareja cada día
  return { FONDOS, DIARIO, COMISION, TARJETA, DIAS, SUBE, queda, debe, duplica, precio, mezcla, revuelve, TURNO: revuelve(Array.from({ length: 100 }, (_, i) => i), 5) };
})();
Papel.figuras.calle = caja => {
  const { C, R, css, tono, mezcla, acota, suave, pesos, num, camara, lienzo, resortes, arrastra, letra, letrero, moneda, hojita, traza, PLATA, ORO, quieto, calle: K } = Papel, { PI, sin, cos, max, min, abs, floor, hypot, exp } = Math, G = PI / 180;
  const el = caja.querySelector('canvas'), cuenta = caja.querySelector('.cuenta'), r = resortes({ mesa: 1, cinta: 0, hoja: 0, abre: 0, junta: 0 }, 4.5); let paso = 0, reloj = 0, t = 0, mano = 0;
  const PERDIDA = { cara: [82, 74, 112], brillo: [108, 100, 140], canto: [44, 34, 72], hondo: [62, 54, 90] }, DEUDA = { cara: [255, 176, 206], brillo: [255, 224, 238], canto: [170, 0, 92], hondo: [246, 120, 172] };
  const LUGAR = Array.from({ length: 100 }, (_, i) => [(i % 10 - 4.5) * .205, (4.5 - floor(i / 10)) * .205]), CENTRO = LUGAR.map((_, i) => i).sort((a, b) => hypot(LUGAR[a][0] + .03, LUGAR[a][1] - .05) - hypot(LUGAR[b][0] + .03, LUGAR[b][1] - .05)), RANGO = [], CERCA = []; K.TURNO.forEach((i, k) => RANGO[i] = k); CENTRO.forEach((i, k) => CERCA[i] = k);
  const giro = new Float64Array(100), REGLA = [['paga', C.rosa, '#fff'], ['sabe', C.azul, '#fff'], ['resta', C.oro, C.tinta], ['prueba', C.rojo, '#fff'], ['mitad', C.jaca, '#fff'], ['duplica', C.turq, '#fff'], ['reparte', C.naranja, C.tinta], ['bits', C.tinta, '#fff']];
  const lz = lienzo(el, (g, w, h, dt) => {
    const chico = h < 480, T = chico ? 12 : 15.5, vivo = !quieto.matches; let anda = r.sigue(dt), U = null; const x = r.x; if (vivo) { reloj += dt; t += dt; }
    // ---- la mesa con cien monedas
    if (x.mesa > .01) {
      const Vd = 13, qd = vivo ? reloj % Vd : 10, fin = Math.log(100) / Math.log(1 + K.TARJETA), yd = fin * acota((qd - .6) / 8, 0, 1), n = paso === 3 ? K.debe(yd) : 100, lupa = paso === 3 ? acota(10 / (Math.sqrt(n) * 1.05 + 2.2), 1, 3) : 1, corre = 1 - suave((n - 1) / 26), [cx0, cy0] = LUGAR[CENTRO[0]].map(q => q * corre);
      const alza = 52 * G, e = min(w * .43, h * (chico ? .46 : .47)) * lupa * mezcla(1, .87, x.junta), cam = camara({ giro: vivo ? .05 * sin(t * .3) : 0, alza, escala: e, lejos: 8.5, ox: w / 2, oy: h * mezcla(chico ? .58 : .57, chico ? .5 : .475, x.junta) }), P = [], se = sin(alza), sale = suave(x.mesa); if (vivo) anda = true;
      const pon = (i, X, Y, z, a, m, o = 1, tam = 1) => { X -= cx0; Y -= cy0; const p = cam.p(X, Y, 0), q = cam.p(X, Y, z); P.push([cam.cerca(X, Y, z), () => { if (z > .01) { g.fillStyle = css(R.tinta, .22 * o); g.beginPath(); const s = .088 * p[2] * tam; g.ellipse(p[0] + z * 14, p[1] + z * 5, s, s * se, 0, 0, 2 * PI); g.fill(); } moneda(g, q[0], q[1], .088 * q[2] * tam * mezcla(.2, 1, sale), { giro: a, metal: m, aplana: se, signo: chico ? '' : 'volado', sombra: z > .01 ? 0 : .3, opaca: o * sale }); }]); };
      if (paso <= 1) { // los que perdieron se voltean
        const V = 12.5, q = vivo ? reloj % V : 4, dos = q > V / 2, u = dos ? q - V / 2 : q, n = dos ? K.DIARIO : K.FONDOS; let caidas = 0;
        for (let i = 0; i < 100; i++) { const k = RANGO[i], a = suave((u - 1 - 1.7 * k / 100) / .55), b = suave((u - V / 2 + .5) / .45), z = k < n ? a * (1 - b) : 0; if (k < n && a > .5) caidas++; giro[i] = PI * (k < n ? a + b : 0); const gana = k >= n, s = sin(PI * (k < n ? (a > 0 && a < 1 ? a : b > 0 && b < 1 ? b : 0) : 0)); pon(i, ...LUGAR[i], .22 * s, giro[i] % (2 * PI), z > .5 ? PERDIDA : ORO, 1, gana ? 1 : mezcla(1, .93, z)); }
        U = [String(caidas), dos ? 'de cada 100 que hicieron day trading perdieron dinero' : 'de cada 100 fondos perdieron contra el índice'];
      } else if (paso === 2) { // cada año la comisión se lleva su parte
        const V = 11, q = vivo ? reloj % V : 9, y = 30 * acota((q - .8) / 6.2, 0, 1), faltan = 100 * (1 - K.queda(y)), borde = [0, -1.27]; let cayeron = 0;
        for (let i = 0; i < 100; i++) { const k = RANGO[i]; let u = 0; if (faltan >= k + 1) { const yk = Math.log(1 - (k + 1) / 100) / Math.log(1 - K.COMISION), tk = .8 + 6.2 * yk / 30; u = acota((q - tk) / .75, 0, 1); cayeron++; } if (u >= 1) continue; const s = u * u, X = mezcla(LUGAR[i][0], borde[0] + LUGAR[i][0] * .18, s), Y = mezcla(LUGAR[i][1], borde[1], s); pon(i, X, Y, .5 * sin(PI * min(1, u * 1.1)) * (u < 1 ? 1 : 0), u * 7, ORO, 1, mezcla(1, .8, s)); }
        const a = cam.p(...borde, 0), l = chico ? 190 : 320, al = chico ? 26 : 42; P.push([-9, () => { g.fillStyle = C.tinta; g.beginPath(); g.ellipse(a[0], a[1], l / 2, al / 2, 0, 0, 2 * PI); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; g.stroke(); letra(g, `la comisión: $${num(100 * (1 - K.queda(y)))}`, a[0], a[1] + 1, T * 1.02, { peso: 680 }); }]);
        U = [`$${num(100 * K.queda(y))}`, `te quedan de cada $100 en el año ${floor(y + .001)}`];
      } else { // una deuda que nadie paga
        const q = qd, y = yd, limpia = suave((q - Vd + .7) / .5);
        for (let k = 0; k < 100; k++) { if (n < k + 1 - 1e-9) break; const i = CENTRO[k], nace = Math.log(k + 1) / Math.log(1 + K.TARJETA), tk = .6 + 8 * nace / fin, u = k ? suave((q - tk) / .42) : 1, m = LUGAR[CENTRO[floor((k - 1) / 2)] ?? CENTRO[0]], L = LUGAR[i]; pon(i, mezcla(m[0], L[0], u), mezcla(m[1], L[1], u), .3 * sin(PI * u), .3 + (1 - u) * 6 * (k ? 1 : 0), DEUDA, 1 - limpia); }
        U = [pesos(Math.round(1000 * n / 10) * 10), `debes en el año ${num(y, y < 10 ? 1 : 0)} si no pagas nada`];
      }
      P.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    }
    // ---- el juego de Shannon
    if (x.cinta > .01) {
      const o = suave(x.cinta), D = K.DIAS, dia = vivo ? min(D, reloj < 6.6 ? reloj / 1.1 : 6 + (reloj - 6.6) * mezcla(2.5, 11, acota((reloj - 6.6) / 3.5, 0, 1))) : D, X0 = w * (chico ? .3 : .285), X1 = w - (chico ? 22 : 62), Y0 = h * (chico ? .21 : .2), Y1 = h - (chico ? 22 : 50), lo = min(...K.precio) - .6, hi = max(...K.precio, ...K.mezcla) + .7, X = i => mezcla(X0, X1, i / D), Y = y => mezcla(Y1, Y0, (y - lo) / (hi - lo)), px = chico ? 7 : 13, py = chico ? -5 : -9; if (vivo) { anda = true; if (dia >= D && reloj > 22) reloj = 0; } g.globalAlpha = o;
      for (let y = Math.ceil(lo); y <= hi; y++) { if (y % 2) continue; g.strokeStyle = `rgba(255,255,255,${y ? .2 : .6})`; g.lineWidth = y ? 1 : 1.5; g.beginPath(); g.moveTo(X0, Y(y)); g.lineTo(X1 + px, Y(y)); g.stroke(); letra(g, pesos(1000 * 2 ** y), X0 - (chico ? 4 : 9), Y(y), chico ? 10 : 13, { al: 'right', peso: y ? 540 : 700, color: y ? 'rgba(255,255,255,.82)' : '#fff' }); }
      const cinta = (V, c) => { const n = floor(dia), f = dia - n, pts = V.slice(0, n + 1).map((y, i) => [X(i), Y(y)]); if (n < D && f > .02) pts.push([X(n + f), Y(mezcla(V[n], V[n + 1], suave(f)))]); for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], s = b[1] < a[1] - .5 ? 1.0 : b[1] > a[1] + .5 ? .72 : .88; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(b[0] + px, b[1] + py); g.lineTo(a[0] + px, a[1] + py); g.closePath(); g.fillStyle = css(c.map(q => q * s)); g.fill(); g.strokeStyle = css(R.tinta, .5); g.lineWidth = .8; g.stroke(); } return pts.at(-1); };
      const a = cinta(Array(D + 1).fill(0), [214, 218, 232]), b = cinta(K.precio, [255, 108, 178]), c = cinta(K.mezcla, R.oro), rot = (q, S, k, d) => letrero(g, S, min(q[0] + (chico ? 2 : 8), X1 + px), q[1] + d, T * .95, { color: k, peso: 680, ancla: q[0] > X0 + (X1 - X0) * .42 ? 1 : 0, sombra: .3, tope: [X0, w - 6] }); if (dia > 2) { rot(c, 'mitad y mitad', C.oro, py - T * 1.25); rot(b, 'el precio', '#ff8cc2', T * 1.5); }
      // La mitad que se empareja cada día.
      const n = min(D - 1, floor(dia)), f = dia >= D ? 1 : dia - n, s = K.SUBE[n], m = s ? 2 / 3 : 1 / 3, q = f < .45 ? mezcla(.5, m, suave(f / .4)) : mezcla(m, .5, suave((f - .5) / .35)), bx = w * (chico ? .035 : .055), bw = w * (chico ? .1 : .09), H = Y1 - Y0 - (chico ? 20 : 30), y0 = Y0 + (chico ? 20 : 30), ym = y0 + H * q; hojita(g, bx, y0, bw, H, { color: '#ff6cb2', sombra: .32 }); g.fillStyle = '#e8ebf3'; g.fillRect(bx, ym, bw, y0 + H - ym); g.fillStyle = C.tinta; g.fillRect(bx - 4, ym - 1.5, bw + 8, 3);
      g.strokeStyle = 'rgba(32,16,58,.55)'; g.setLineDash([4, 4]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(bx, y0 + H / 2); g.lineTo(bx + bw, y0 + H / 2); g.stroke(); g.setLineDash([]); letra(g, 'acción', bx + bw / 2, y0 + (chico ? 13 : 18), chico ? 10.5 : 14, { color: C.tinta, peso: 660 }); letra(g, 'dinero', bx + bw / 2, y0 + H - (chico ? 12 : 17), chico ? 10.5 : 14, { color: C.tinta, peso: 660 });
      if (dia < 7 && f > .3 && f < .98) letrero(g, s ? 'vende' : 'compra', bx + bw / 2, y0 - (chico ? 12 : 17), T, { color: C.tinta, tinta: '#fff', peso: 700, sombra: 0 }); g.globalAlpha = 1; U = [pesos(1000 * 2 ** (dia >= D ? K.mezcla[D] : mezcla(K.mezcla[n], K.mezcla[n + 1], suave(f)))), `lleva mitad y mitad en el día ${floor(dia)}`];
    }
    // ---- el acordeón
    if (x.hoja > .01) {
      const o = suave(x.hoja), ab = acota(x.abre + mano, .02, 1), th = mezcla(84, 24, suave(ab)) * G + (vivo ? .035 * sin(t * 1.1) * ab : 0), n = 8, a = .5, H = 1.62, L = n * a * cos(th), e = min(w * (chico ? .245 : .235), h * (chico ? .4 : .37)), cam = camara({ giro: 0, alza: 15 * G, escala: e, lejos: 7, ox: w / 2, oy: h * (chico ? .6 : .585), z0: H / 2 }), Q = i => [(i / n - .5) * L, (i % 2 ? 1 : -1) * a * sin(th) / 2]; if (vivo) anda = true; g.globalAlpha = o;
      g.fillStyle = 'rgba(32,16,58,.28)'; g.beginPath(); for (let i = 0; i <= n; i++) { const p = cam.p(...Q(i), 0); g.lineTo(p[0], p[1]); } for (let i = n; i >= 0; i--) { const [u, v] = Q(i), p = cam.p(u + .34, v - .42, 0); g.lineTo(p[0], p[1]); } g.fill();
      for (const i of [...Array(n).keys()].sort((p, q) => abs(q - 3.5) - abs(p - 3.5))) {
        const A = Q(i), B = Q(i + 1), [S, c, k] = REGLA[i], v = [cam.p(...A, H), cam.p(...B, H), cam.p(...B, 0), cam.p(...A, 0)], luz = i % 2 ? 1 : .8; traza(g, v); g.fillStyle = css(tono(Papel.rgb(c), i % 2 ? [255, 255, 255] : [0, 0, 0], i % 2 ? .1 : .13)); g.fill(); g.strokeStyle = C.tinta; g.lineWidth = chico ? 1.4 : 2; g.lineJoin = 'round'; g.stroke();
        g.save(); const W = 100, Hh = 324; g.transform((v[1][0] - v[0][0]) / W, (v[1][1] - v[0][1]) / W, (v[3][0] - v[0][0]) / Hh, (v[3][1] - v[0][1]) / Hh, v[0][0], v[0][1]); g.globalAlpha = o * mezcla(.86, 1, luz); letra(g, String(i + 1), 50, 46, 58, { fuente: 'Corte', color: k }); letra(g, S, 52, 194, 62, { fuente: 'Corte', color: k, giro: -PI / 2 }); g.restore(); g.globalAlpha = o;
      }
      g.globalAlpha = 1; U = ['8', 'reglas que caben en la cartera'];
    }
    if (U) { const [a, b] = cuenta.children; if (a.textContent !== U[0]) a.textContent = U[0]; if (b.textContent !== U[1]) b.textContent = U[1]; } return anda;
  });
  arrastra(el, { gira: dx => { if (paso !== 4) return; mano = acota(mano + dx * .0035, -1, .15); lz.pide(); } });
  return { paso(k, ya) { paso = k; reloj = 0; mano = 0; r.a({ mesa: k === 0 || k === 2 || k === 3 ? 1 : 0, cinta: k === 1 ? 1 : 0, hoja: k === 4 ? 1 : 0, abre: k === 4 ? 1 : 0, junta: k === 2 ? 1 : 0 }, ya); r.rapidez({ abre: k === 4 ? 2.1 : 9 }); lz.pide(); }, pide: lz.pide };
};
