/* El mapa: quién le gana a un precio.
   Un partido tiene tres resultados, así que una opinión es un punto de un triángulo. Las distancias de ese punto a los tres
   lados son las tres probabilidades. Lo dorado son las opiniones que crecen contra el precio r cuando la verdad es p. Cada
   punto se calcula con la mejor apuesta posible para quien cree eso, guardar una parte incluida, y ya descontada la comisión. */
'use strict';
Papel.partido = { verdad: [.6, .2, .2], precio: [.5, .25, .25], premios: (r, c) => r.map(x => (1 - c) / x) };
Papel.figuras.mapa = caja => {
  const { C, R, css, mezcla, acota, suave, num, pesos, lienzo, resortes, arrastra, letra, letrero, moneda, hojita, traza, flecha, azar, crece, reparte, lejania, ORO, quieto } = Papel, { verdad: P, precio, premios } = Papel.partido, { PI, max, min, abs, sqrt, sin, cos, hypot, log2, floor } = Math;
  const el = caja.querySelector('canvas'), cuenta = caja.querySelector('.cuenta'), mando = caja.querySelector('.mando'), perilla = caja.querySelector('[name=comision]'), A = sqrt(3) / 2, NOMBRE = ['gana el local', 'empate', 'gana la visita'], TONO = [C.rosa, C.jaca, C.turq];
  const r = resortes({ zoom: 0, boletos: 0, verdad: 0, tu: 0, mapa: 0, com: 0, q0: .6, q1: .2, r0: .5, r1: .25, hilos: 1 }, 4); let paso = 0, tocada = false, t = 0, V = null, juego = null, region = null, clave = '';
  const plano = q => [(q[2] - q[1]) / 2, A * (q[0] - 1 / 3)], alreves = (x, y) => { const a = y / A + 1 / 3, d = 2 * x, b = (1 - a - d) / 2; return [a, b, 1 - a - b]; }; // del triángulo al papel y de regreso
  const dentro = q => { const m = .012, v = q.map(x => max(x, m)), s = v[0] + v[1] + v[2]; return v.map(x => x / s); };
  // Las zonas doradas, en coordenadas del triángulo: dónde se pasa cada nivel de crecimiento.
  function calcula(c) {
    const o = premios(precio, c), tope = crece(P, P, o), D = .0092, X0 = -.32, Y0 = -.12, NX = 70, NY = 76, F = new Float64Array((NX + 1) * (NY + 1)), niveles = [0, .3, .6, .85].map(n => n * tope), bandas = niveles.map(() => []);
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const q = alreves(X0 + i * D, Y0 + j * D); F[j * (NX + 1) + i] = min(...q) > 1e-6 ? crece(P, q, o) : -9; }
    if (tope > 1e-7) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, v = [F[a], F[a + 1], F[a + NX + 2], F[a + NX + 1]], x = X0 + i * D, y = Y0 + j * D, e = [[x, y], [x + D, y], [x + D, y + D], [x, y + D]]; niveles.forEach((n, k) => { n = max(n, 1e-9); const S = []; for (let m = 0; m < 4; m++) { const u = v[m] - n, z = v[(m + 1) % 4] - n, b = e[(m + 1) % 4]; if (u > 0) S.push(e[m]); if ((u > 0) !== (z > 0)) { const h = u / (u - z); S.push([mezcla(e[m][0], b[0], h), mezcla(e[m][1], b[1], h)]); } } if (S.length > 2) bandas[k].push(S); }); }
    // La zona de no jugar: ningún boleto vale lo que cuesta, según tú.
    let Z = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; for (let i = 0; i < 3; i++) { const lim = 1 / o[i], S = []; for (let m = 0; m < Z.length; m++) { const a = Z[m], b = Z[(m + 1) % Z.length], u = lim - a[i], z = lim - b[i]; if (u >= 0) S.push(a); if ((u >= 0) !== (z >= 0)) { const h = u / (u - z); S.push(a.map((x, k) => mezcla(x, b[k], h))); } } Z = S; }
    return { bandas, blanca: c > .001 ? Z.map(plano) : [], tope };
  }
  const lz = lienzo(el, (g, w, h, dt) => {
    let sigue = false; const chico = h < 480, T = chico ? 12 : 15.5;
    if (!quieto.matches) { // lo que se mueve solo mientras nadie lo toca
      if (paso === 0 && !tocada) { t += dt; sigue = true; const S = [[.5, .25, .25], [.22, .28, .5], [.82, .12, .06], [.34, .33, .33]], q = S[floor(t / 2.8) % 4]; r.a({ r0: q[0], r1: q[1] }); }
      if (paso === 2 && !tocada) { t += dt; sigue = true; const a = t * .62 - .4, q = dentro(alreves(plano(P)[0] + .13 * sin(a * 1.31), plano(P)[1] + .02 + .15 * cos(a))); r.a({ q0: q[0], q1: q[1] }); }
    }
    if (r.sigue(dt)) sigue = true; const v = r.x, z = suave(v.zoom), q = [v.q0, v.q1, 1 - v.q0 - v.q1], pr = [v.r0, v.r1, 1 - v.r0 - v.r1], com = paso === 4 ? +perilla.value / 100 : 0, o = premios(pr, com);
    const L0 = min(w * .84, h * mezcla(chico ? .69 : .74, chico ? .485 : .577, v.boletos)), L = mezcla(L0, min(w * 1.25, h * 1.45) * 1.6, z), centro = [0, mezcla(0, plano([.575, .2125, .2125])[1], z)], ox = w / 2, oy = mezcla(h * (chico ? .235 : .205) + .5774 * L0, h * .55, z), Q = p => [ox + (p[0] - centro[0]) * L, oy - (p[1] - centro[1]) * L], B = b => Q(plano(b)); V = { Q, inv: (x, y) => alreves(centro[0] + (x - ox) / L, centro[1] - (y - oy) / L), q: null, r: null };
    const E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(B), sale = E.map(p => [p[0] + 9, p[1] + 11]); traza(g, sale); g.fillStyle = 'rgba(32,16,58,.34)'; g.fill(); traza(g, E); g.fillStyle = '#fff'; g.fill();
    // ---- las zonas
    if (v.mapa > .02) {
      const k = com.toFixed(3); if (k !== clave) { clave = k; region = calcula(com); } g.save(); traza(g, E); g.clip(); g.globalAlpha = suave(v.mapa); g.fillStyle = 'rgb(255,205,230)'; g.fillRect(0, 0, w, h);
      if (region.blanca.length) { traza(g, region.blanca.map(Q)); g.fillStyle = '#fff'; g.fill(); }
      ['rgb(255,226,150)', 'rgb(255,211,97)', 'rgb(255,196,48)', 'rgb(255,178,0)'].forEach((c, i) => { g.beginPath(); for (const S of region.bandas[i]) { S.forEach((s, m) => { const u = Q(s); m ? g.lineTo(u[0], u[1]) : g.moveTo(u[0], u[1]); }); g.closePath(); } g.fillStyle = c; g.fill(); });
      if (region.blanca.length) { traza(g, region.blanca.map(Q)); g.strokeStyle = C.tinta; g.lineWidth = 1.6; g.setLineDash([6, 5]); g.stroke(); g.setLineDash([]); }
      g.restore(); g.globalAlpha = 1;
    }
    // ---- la cuadrícula del triángulo
    g.save(); traza(g, E); g.clip(); g.strokeStyle = css(R.tinta, .1); g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 3; i++) for (let k = 1; k < 10; k++) { const a = [0, 0, 0], b = [0, 0, 0]; a[i] = b[i] = k / 10; a[(i + 1) % 3] = 1 - k / 10; b[(i + 2) % 3] = 1 - k / 10; const u = B(a), s = B(b); g.moveTo(u[0], u[1]); g.lineTo(s[0], s[1]); } g.stroke(); g.restore(); traza(g, E); g.strokeStyle = C.tinta; g.lineWidth = 2.4; g.stroke();
    const fe = 1 - suave(z * 2); if (fe > .02) { g.globalAlpha = fe; letra(g, NOMBRE[0], E[0][0], E[0][1] - T * 1.05, T * 1.1, { peso: 640 }); g.globalAlpha = fe * (chico ? 1 - suave(v.boletos * 2) : 1); letra(g, NOMBRE[1], E[1][0], E[1][1] + T * 1.5, T * 1.1, { peso: 640, al: E[1][0] < 54 ? 'left' : 'center' }); letra(g, NOMBRE[2], E[2][0], E[2][1] + T * 1.5, T * 1.1, { peso: 640, al: E[2][0] > w - 60 ? 'right' : 'center' }); g.globalAlpha = 1; }
    // ---- los tres precios son las tres distancias a los lados
    const ph = B(pr); if (v.hilos > .02) { g.globalAlpha = v.hilos; for (let i = 0; i < 3; i++) { const a = pr.slice(); a[(i + 1) % 3] += pr[i] / 2; a[(i + 2) % 3] += pr[i] / 2; a[i] = 0; const s = B(a); g.strokeStyle = TONO[i]; g.lineWidth = chico ? 4 : 6; g.beginPath(); g.moveTo(ph[0], ph[1]); g.lineTo(s[0], s[1]); g.stroke(); } for (let i = 0; i < 3; i++) { const a = pr.slice(); a[(i + 1) % 3] += pr[i] / 2; a[(i + 2) % 3] += pr[i] / 2; a[i] = 0; const s = B(a), l = pr[i] < .1 ? 1.25 : .56; letrero(g, num(100 * pr[i]) + ' ¢', mezcla(ph[0], s[0], l), mezcla(ph[1], s[1], l), T * 1.12, { color: TONO[i], tinta: '#fff', sombra: 0, peso: 700 }); } g.globalAlpha = 1; }
    // ---- la verdad, el precio y lo que crees tú
    const punto = (b, S, dx, dy, op) => { const s = B(b); g.globalAlpha = op; letrero(g, S, s[0] + dx, s[1] + dy, T * 1.02, { sombra: .22, peso: 660, ancla: dx < 0 ? 1 : dx > 0 ? 0 : .5, tope: [6, w - 8] }); g.globalAlpha = 1; return s; }, k = chico ? 11 : 15;
    if (v.verdad > .02) { const s = punto(P, 'la verdad', k * 1.5, -k * 1.4, v.verdad); g.globalAlpha = v.verdad; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, l = i % 2 ? k * .5 : k * 1.15; g.lineTo(s[0] + l * cos(a), s[1] + l * sin(a)); } g.closePath(); g.fillStyle = C.azul; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; }
    { const s = punto(pr, 'el precio', 0, k * 2.35, 1); moneda(g, s[0], s[1], k, { signo: '$', metal: ORO, sombra: .25 }); V.r = s; }
    if (v.tu > .02) { const s = punto(q, 'tú', -k * 1.5, 0, v.tu); g.globalAlpha = v.tu; g.beginPath(); g.arc(s[0], s[1], k * .92, 0, 2 * PI); g.fillStyle = C.rosa; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); g.globalAlpha = 1; V.q = s; }
    if (paso === 4 && region?.blanca.length && z > .9) { const M = region.blanca.map(Q), cy = M.reduce((a, m) => a + m[1], 0) / M.length; letrero(g, 'aquí mejor no juegues', chico || com > .07 ? w / 2 : ph[0] + k * 5, chico || com > .07 ? max(cy, ph[1]) + k * 4.7 : ph[1] - k * .4, T * .98, { sombra: .16, peso: 560, ancla: chico || com > .07 ? .5 : 0, tope: [6, w - 8] }); }
    // ---- los boletos
    if (v.boletos > .02) {
      if (!juego) juego = { g: azar(77), n: 0, b: 0, sale: -1, reloj: 0 }; if (!quieto.matches) { juego.reloj += dt; sigue = true; const cada = juego.n < 6 ? 1.25 : .16; if (juego.n >= 100) { if (juego.reloj > 3.2) juego = { g: Math.random, n: 0, b: 0, sale: -1, reloj: 0 }; } else if (juego.reloj > cada) { juego.reloj = 0; const u = juego.g(); juego.sale = u < P[0] ? 0 : u < P[0] + P[1] ? 1 : 2; juego.n++; juego.b += log2(q[juego.sale] / pr[juego.sale]); } }
      const n = 3, m = chico ? 7 : 16, bw = min((w - m * 4) / 3, 230), bh = chico ? h * .265 : h * .2, x0 = (w - bw * n - m * (n - 1)) / 2, y0 = h - bh - (chico ? 10 : 26) + (1 - suave(v.boletos)) * bh * 1.6;
      for (let i = 0; i < 3; i++) { const x = x0 + i * (bw + m), on = juego.sale === i; hojita(g, x, y0 - (on ? 5 : 0), bw, bh, { color: on ? '#fff3cf' : '#fff', sombra: .34 }); g.fillStyle = TONO[i]; g.fillRect(x, y0 - (on ? 5 : 0), bw, chico ? 5 : 8); g.fillStyle = C.azul; for (const s of [0, 1]) { g.beginPath(); g.arc(x + s * bw, y0 - (on ? 5 : 0) + bh * .62, chico ? 4 : 7, 0, 2 * PI); g.fill(); }
        const c = x + bw / 2, y = y0 - (on ? 5 : 0), f = (S, u, tam, p, col = C.tinta) => letra(g, S, c, y + bh * u, tam, { color: col, peso: p }); f(chico ? ['local', 'empate', 'visita'][i] : NOMBRE[i], .2, T * .98, 620); f(`cuesta ${num(100 * pr[i])} ¢`, .4, T * .9, 480, '#5d5076'); f(`pones ${num(100 * q[i])} %`, .57, T * .98, 660, C.rosa); letra(g, '×' + num(q[i] / pr[i], 1), c, y + bh * .815, chico ? 20 : 31, { color: C.tinta, fuente: 'Corte' }); }
    }
    // ---- lo que se gana
    const c = crece(P, q, o), [a, b] = cuenta.children, S = paso === 0 ? [num(100 * pr[0]) + ' ¢', 'cuesta el boleto que paga $1 si gana el local'] : paso === 1 ? [pesos(1000 * 2 ** (juego ? juego.b : 0)), juego && juego.n ? `después de ${juego.n} ${juego.n === 1 ? 'partido' : 'partidos'}` : 'antes de empezar'] : abs(c) < 1.5e-4 ? ['0', paso === 4 && com ? 'lo mejor es no jugar' : 'duplicaciones: ni ganas ni pierdes'] : [num(c, 3), c > 0 ? `duplicaciones por partido: el doble cada ${num(1 / c)}` : `duplicaciones por partido: la mitad cada ${num(-1 / c)}`]; if (a.textContent !== S[0]) a.textContent = S[0]; if (b.textContent !== S[1]) b.textContent = S[1];
    return sigue;
  });
  arrastra(el, {
    toma: (x, y, dedo) => { if (!V) return null; const m = dedo ? 40 : 26; if (paso >= 2 && V.q && hypot(V.q[0] - x, V.q[1] - y) < m) return 'q'; if (paso === 0 && V.r && hypot(V.r[0] - x, V.r[1] - y) < m) return 'r'; return null; },
    mueve: (que, x, y) => { tocada = true; const b = dentro(V.inv(x, y)); r.a(que === 'q' ? { q0: b[0], q1: b[1] } : { r0: b[0], r1: b[1] }, true); lz.pide(); },
    toca: (x, y) => { if (!V || paso === 1) return; const b = V.inv(x, y); if (min(...b) < 0) return; tocada = true; const d = dentro(b); r.a(paso === 0 ? { r0: d[0], r1: d[1] } : { q0: d[0], q1: d[1] }); lz.pide(); }
  });
  perilla.addEventListener('input', () => { perilla.nextElementSibling.textContent = perilla.value + ' %'; lz.pide(); });
  const PASOS = [{ zoom: 0, boletos: 0, verdad: 0, tu: 0, mapa: 0, hilos: 1 }, { zoom: 0, boletos: 1, verdad: 0, tu: 1, mapa: 0, hilos: 0 }, { zoom: 1, boletos: 0, verdad: 1, tu: 1, mapa: 1, hilos: 0 }, { zoom: 1, boletos: 0, verdad: 1, tu: 1, mapa: 1, hilos: 0 }, { zoom: 1, boletos: 0, verdad: 1, tu: 1, mapa: 1, hilos: 0 }];
  return { paso(k, ya) { paso = k; tocada = false; t = 0; juego = null; r.a({ ...PASOS[k], r0: precio[0], r1: precio[1], ...(k === 3 ? { q0: precio[0], q1: precio[1] } : { q0: P[0], q1: P[1] }) }, ya); mando.hidden = k !== 4; lz.pide(); }, pide: lz.pide };
};
