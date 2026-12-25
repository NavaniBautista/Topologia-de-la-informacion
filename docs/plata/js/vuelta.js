/* La vuelta: el dinero gratis es una clase de cohomología.
   Tres monedas y tres tipos de cambio. Cada torre es una moneda, con la altura que uno quiera ponerle. Las rampas son los
   tipos de cambio, en logaritmos, y no se pueden tocar. Donde una rampa no llega justo hay un escalón. Mover una torre pasa
   el escalón a otro lado, pero la suma de los tres siempre es la misma: el logaritmo de lo que deja la vuelta. */
'use strict';
Papel.cambios = (() => {
  const MXN_USD = 18, USD_EUR = 1.15, CARO = 21, JUSTO = MXN_USD * USD_EUR; // pesos por dólar, dólares por euro, y pesos por euro: el de la calle y el que cuadra
  const sobra = euro => Math.log(euro / JUSTO); // la suma de los logaritmos alrededor de la vuelta
  return { MXN_USD, USD_EUR, CARO, JUSTO, sobra, vuelta: (x, euro, com = 0) => x / MXN_USD / USD_EUR * euro * (1 - com) ** 3 };
})();
Papel.figuras.vuelta = caja => {
  const { C, R, css, tono, mezcla, acota, suave, num, camara, lienzo, resortes, arrastra, letra, letrero, moneda, traza, PLATA, ORO, quieto } = Papel, { MXN_USD, USD_EUR, CARO, JUSTO, sobra } = Papel.cambios, { PI, sin, cos, max, min, abs, exp, hypot, floor } = Math, G = PI / 180;
  const el = caja.querySelector('canvas'), cuenta = caja.querySelector('.cuenta'), mando = caja.querySelector('.mando'), perilla = caja.querySelector('[name=cambio]');
  const VERDE = { cara: [196, 233, 206], brillo: [232, 250, 237], canto: [62, 134, 92], hondo: [150, 208, 170] }, METAL = [PLATA, VERDE, ORO], SIGNO = ['$', 'US$', '€'], NOMBRE = ['pesos', 'dólares', 'euros'], RADIO = 1.2, GRUESO = .31, K = 24; // un uno por ciento son 0.24 de altura
  const LUGAR = [-90, 28, 152].map(a => [RADIO * cos(a * G), RADIO * sin(a * G) * .95]), BASE = [0, .34, .6], PIE = .46;
  const r = resortes({ v0: 0, v1: BASE[1], v2: BASE[2], s: sobra(CARO), junta: 0 }, 5); let paso = 0, tocada = false, t = 0, cam = null, giro = 0, viaje = 0, vueltas = 0, trae = 1000, espera = 0, cerrado = 0, demo = 0;
  const rampa = (i, v) => { const j = (i + 1) % 3, a = [v.v0, v.v1, v.v2][i], w = BASE[j] - BASE[i] + (i === 2 ? v.s * K : 0); return { i, j, sale: PIE + a, llega: PIE + a + w }; }; // el cambio de i a j suma w
  const exacto = x => '$' + x.toLocaleString('es-MX', { minimumFractionDigits: x === 1000 ? 0 : 2, maximumFractionDigits: 2 }), altura = (i, v) => PIE + [v.v0, v.v1, v.v2][i];

  function torre(g, i, z, chico) { // una torre de monedas
    const [x, y] = LUGAR[i], M = METAL[i], pie = cam.p(x, y, 0), top = cam.p(x, y, z), rx = GRUESO * top[2], se = sin(cam.alza), ry = rx * se, rb = GRUESO * pie[2], n = max(1, Math.round(z / .085)); g.lineJoin = 'round';
    g.beginPath(); g.moveTo(pie[0] - rb, pie[1]); g.ellipse(pie[0], pie[1], rb, rb * se, 0, PI, 0, true); g.lineTo(top[0] + rx, top[1]); g.ellipse(top[0], top[1], rx, ry, 0, 0, PI); g.closePath(); const L = g.createLinearGradient(top[0] - rx, 0, top[0] + rx, 0); L.addColorStop(0, css(tono(M.canto, M.cara, .35))); L.addColorStop(.3, css(M.brillo)); L.addColorStop(.62, css(M.hondo)); L.addColorStop(1, css(M.canto)); g.fillStyle = L; g.fill(); g.strokeStyle = C.tinta; g.lineWidth = chico ? 1.4 : 2; g.stroke();
    g.strokeStyle = css(R.tinta, .42); g.lineWidth = 1; g.beginPath(); for (let k = 1; k < n; k++) { const q = cam.p(x, y, z * k / n), a = GRUESO * q[2]; g.moveTo(q[0] + a, q[1]); g.ellipse(q[0], q[1], a, a * se, 0, 0, PI); } g.stroke();
    g.beginPath(); g.ellipse(top[0], top[1], rx, ry, 0, 0, 2 * PI); g.fillStyle = css(M.cara); g.fill(); g.strokeStyle = C.tinta; g.lineWidth = chico ? 1.4 : 2; g.stroke(); g.beginPath(); g.ellipse(top[0], top[1], rx * .82, ry * .82, 0, 0, 2 * PI); g.fillStyle = css(M.brillo); g.fill(); g.strokeStyle = css(M.canto); g.lineWidth = 1.2; g.stroke();
    g.save(); g.translate(top[0], top[1]); g.scale(1, se); g.font = `400 ${rx * [1.1, .62, 1.05][i]}px Corte, "Arial Black", sans-serif`; g.fillStyle = C.tinta; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(SIGNO[i], 0, rx * [.4, .24, .38][i]); g.restore();
  }
  const orilla = (i, j) => { const a = LUGAR[i], b = LUGAR[j], d = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return { a: [a[0] + u[0] * GRUESO * .96, a[1] + u[1] * GRUESO * .96], b: [b[0] - u[0] * GRUESO * 1.02, b[1] - u[1] * GRUESO * 1.02], u, n: [-u[1], u[0]] }; };
  function tabla(g, q) { // una rampa de papel con su canto
    const { a, b, n } = orilla(q.i, q.j), w = .15, e = .035, P = (p, s, z) => cam.p(p[0] + n[0] * w * s, p[1] + n[1] * w * s, z), A = [P(a, 1, q.sale), P(b, 1, q.llega), P(b, -1, q.llega), P(a, -1, q.sale)], B = [P(a, 1, q.sale - e), P(b, 1, q.llega - e), P(b, -1, q.llega - e), P(a, -1, q.sale - e)];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { traza(g, [A[i], A[j], B[j], B[i]]); g.fillStyle = '#bfb2d6'; g.fill(); g.strokeStyle = C.tinta; g.lineWidth = 1; g.stroke(); }
    traza(g, A); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = C.tinta; g.lineWidth = 1.7; g.stroke(); g.strokeStyle = css(R.tinta, .2); g.lineWidth = 1; g.beginPath(); for (let k = 1; k < 8; k++) { const m = k / 8, c = [mezcla(a[0], b[0], m), mezcla(a[1], b[1], m)], z = mezcla(q.sale, q.llega, m), u = P(c, 1, z), s = P(c, -1, z); g.moveTo(u[0], u[1]); g.lineTo(s[0], s[1]); } g.stroke();
  }
  function sombraDe(g, q) { const { a, b, n } = orilla(q.i, q.j), w = .15, d = [.16, -.1], P = (p, s, z) => cam.p(p[0] + n[0] * w * s + d[0] * z, p[1] + n[1] * w * s + d[1] * z, 0); traza(g, [P(a, 1, q.sale), P(b, 1, q.llega), P(b, -1, q.llega), P(a, -1, q.sale)]); g.fill(); }

  const lz = lienzo(el, (g, w, h, dt) => {
    let sigue = r.sigue(dt); const chico = h < 480, T = chico ? 12 : 15.5, v = r.x, com = paso === 4 ? +perilla.value / 100 : 0, vivo = !quieto.matches; if (vivo) { t += dt; sigue = true; }
    if (paso === 1 && vivo && !tocada) { demo += dt; const q = sobra(CARO) * K, u = floor(max(0, demo - 1.2) / 1.75), k = demo < 1.2 ? 3 : u % 4; r.a({ v0: k < 3 ? q : 0, v1: BASE[1] + (k === 1 || k === 2 ? q : 0), v2: BASE[2] + (k === 2 ? q : 0) }); } // sin que nadie las toque: se quita un escalón y sale en el siguiente cambio
    if (paso === 2 && vivo && !tocada) r.a({ v0: .13 * sin(t * .9), v1: BASE[1] + .2 * sin(t * .7 + 1), v2: BASE[2] + .22 * sin(t * .8 + 2.4) }, true); // las torres se mueven y la suma no
    const e = min(w * .26, h * (chico ? .315 : .305)) * (1 - (chico ? .17 : .1) * v.junta); cam = camara({ giro: (vivo ? .1 * sin(t * .22) : 0) + giro, alza: (chico ? 27 : 29) * G, escala: e, ox: w * .5, oy: h * mezcla(chico ? .595 : .575, chico ? .52 : .54, v.junta), z0: .42, lejos: 7.5 });
    const Q = [0, 1, 2].map(i => rampa(i, v)), Z = [0, 1, 2].map(i => altura(i, v)), esc = Q.map(q => (q.llega - Z[q.j]) / K); // los tres escalones, en logaritmos
    // ---- el viaje de la moneda
    const anda = paso === 0 || paso === 3 || paso === 4, V = paso === 4 ? 2.6 : .78, tope = 3 * -Math.log(1 - com || 1); if (anda && vivo) {
      if (espera > 0) { espera -= dt; if (espera <= 0 && (cerrado || (paso !== 4 && vueltas >= 5))) { vueltas = 0; trae = 1000; cerrado = 0; if (paso === 4) r.a({ s: sobra(CARO) }); } }
      else { const antes = viaje; viaje += dt * V; if (floor(viaje) !== floor(antes)) { if (viaje >= 3) { viaje = 0; vueltas++; trae *= exp(r.meta.s) * (1 - com) ** 3; espera = paso === 4 ? .12 : 1.1; if (paso === 4) { r.a({ s: r.meta.s * .8 }); if (r.meta.s <= max(tope, .0002)) { r.a({ s: max(tope, 0) }); cerrado = 1; espera = 3.4; } } } } }
      if (paso === 4 && !cerrado && vueltas === 0 && r.meta.s * .999 <= tope && tope > 0) { cerrado = 2; espera = 1; } if (cerrado === 2) { viaje = 0; espera = max(espera, .3); if (tope < sobra(CARO)) { cerrado = 0; } }
    }
    // ---- todo lo que hay en la mesa, de lejos a cerca
    g.fillStyle = 'rgba(32,16,58,.26)'; for (const q of Q) sombraDe(g, q); for (let i = 0; i < 3; i++) { const [x, y] = LUGAR[i]; g.beginPath(); const a = cam.p(x, y, 0), b = cam.p(x + .16 * Z[i] + .1, y - .1 * Z[i] - .06, 0), ra = GRUESO * a[2], se = sin(cam.alza); g.ellipse(a[0], a[1], ra, ra * se, 0, 0, 2 * PI); g.fill(); g.beginPath(); g.ellipse(b[0], b[1], ra, ra * se, 0, 0, 2 * PI); g.fill(); }
    const cosas = []; for (let i = 0; i < 3; i++) cosas.push([cam.cerca(...LUGAR[i], 0), () => torre(g, i, Z[i], chico)]); Q.forEach(q => { const { a, b } = orilla(q.i, q.j); cosas.push([cam.cerca((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0) + (q.i === 1 ? -.3 : .02), () => tabla(g, q)]); }); cosas.sort((a, b) => a[0] - b[0]).forEach(c => c[1]());
    // ---- la monedita que da la vuelta
    if (anda) {
      const i = min(2, floor(viaje)), u = viaje - i, q = Q[i], { a, b } = orilla(i, q.j), A = LUGAR[i], B = LUGAR[q.j], tr = u < .12 ? u / .12 : u > .84 ? (u - .84) / .16 : -1; let p, z; if (u < .12) { p = [mezcla(A[0], a[0], tr), mezcla(A[1], a[1], tr)]; z = q.sale; } else if (u > .84) { const k = suave(tr); p = [mezcla(b[0], B[0], k), mezcla(b[1], B[1], k)]; z = mezcla(q.llega, Z[q.j], k) + .16 * sin(PI * tr); } else { const k = (u - .12) / .72; p = [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k)]; z = mezcla(q.sale, q.llega, k); }
      const s = cam.p(p[0], p[1], z), rr = chico ? 9 : 14; moneda(g, s[0], s[1] - rr * .9, rr, { giro: .3, signo: '', metal: METAL[u > .9 ? q.j : i], sombra: .3 });
      const lleva = [trae, trae / MXN_USD * (1 - com), trae / MXN_USD / USD_EUR * (1 - com) ** 2][i], S = [exacto(lleva), 'US$' + lleva.toFixed(2), '€' + lleva.toFixed(2)][i]; if (paso === 0) letrero(g, S, s[0], s[1] - rr * 2.9, T * 1.02, { peso: 700, tope: [6, w - 8], sombra: .3 });
    }
    // ---- los escalones y los letreros
    esc.forEach((x, k) => { const q = Q[k]; if (abs(x) < .0006) return; const { b } = orilla(q.i, q.j), a = cam.p(b[0], b[1], q.llega), c = cam.p(b[0], b[1], Z[q.j]), up = a[1] < c[1] ? 1 : -1; g.strokeStyle = C.tinta; g.lineWidth = chico ? 4.5 : 6.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); g.strokeStyle = C.oro; g.lineWidth = chico ? 2.4 : 3.6; g.stroke(); g.lineCap = 'butt'; const S = `${x > 0 ? '+' : '−'}${num(abs(100 * (exp(x) - 1)), 1)} %`; if (paso !== 0 || k === 2) letrero(g, S, a[0] + (k === 1 ? -1 : k === 2 ? -1 : 1) * (chico ? 8 : 12), (a[1] + c[1]) / 2 - (k === 2 ? T * .2 : T * .6), T * 1.08, { color: C.oro, peso: 720, ancla: k === 0 ? 0 : 1, tope: [6, w - 8], sombra: .3 }); });
    if (paso === 0 || paso === 3) { const euro = JUSTO * exp(v.s), D = [`${num(MXN_USD, 2)} pesos por dólar`, `${num(USD_EUR, 2)} dólares por euro`, `${num(euro, 2)} pesos por euro`]; Q.forEach((q, k) => { const { a, b } = orilla(q.i, q.j), z = (q.sale + q.llega) / 2, s = cam.p((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); letrero(g, chico ? D[k].replace(/ pesos por| dólares por/, ' por') : D[k], s[0] + (k === 0 ? (chico ? 26 : 60) : k === 2 ? (chico ? -26 : -60) : 0), s[1] + (k === 1 ? -T * 2.3 : T * 2.4), T * .92, { sombra: .28, peso: 580, tope: [6, w - 8] }); }); }
    for (let i = 0; i < 3; i++) { const p = cam.p(...LUGAR[i], 0); letra(g, NOMBRE[i], p[0], p[1] + GRUESO * p[2] * sin(cam.alza) + T * 1.15, T * 1.06, { peso: 660 }); }
    if (paso === 1) for (let i = 0; i < 3; i++) { const p = cam.p(...LUGAR[i], Z[i] * .5), k = chico ? 11 : 14; g.beginPath(); g.arc(p[0], p[1], k, 0, 2 * PI); g.fillStyle = C.tinta; g.fill(); g.lineWidth = 2.6; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(p[0], p[1] + s * k * .2); g.lineTo(p[0], p[1] + s * k * .62); g.moveTo(p[0] - k * .24, p[1] + s * k * .38); g.lineTo(p[0], p[1] + s * k * .62); g.lineTo(p[0] + k * .24, p[1] + s * k * .38); } g.stroke(); g.lineCap = 'butt'; }
    // ---- la cuenta
    const x = 100 * (exp(sobra(CARO)) - 1), neto = 1000 * (exp(v.s) * (1 - com) ** 3 - 1), [a, b] = cuenta.children, S = paso === 0 ? [exacto(trae), vueltas ? `después de ${vueltas} ${vueltas === 1 ? 'vuelta' : 'vueltas'}` : 'al salir'] : paso === 1 || paso === 2 ? [num(x, 1) + ' %', 'suman los escalones, pongas las torres donde las pongas'] : paso === 3 ? ['0 %', 'suman los escalones: la vuelta cierra'] : [neto > .005 ? '$' + neto.toFixed(2) : neto < -.005 ? '−$' + (-neto).toFixed(2) : '$0', com * 3 >= .0144 ? 'por cada $1,000: con esta comisión nunca conviene' : cerrado ? (com ? 'por vuelta: queda hueco, pero ya no conviene' : 'por vuelta: se cerró') : 'deja cada vuelta por cada $1,000'];
    if (a.textContent !== S[0]) a.textContent = S[0]; if (b.textContent !== S[1]) b.textContent = S[1]; return sigue;
  });
  arrastra(el, {
    toma: (x, y, dedo) => { if (!cam || paso !== 1) return null; let q = null, d0 = dedo ? 40 : 30; for (let i = 0; i < 3; i++) { const z = altura(i, r.x); for (const f of [.5, 1]) { const p = cam.p(...LUGAR[i], z * f), d = hypot(p[0] - x, (p[1] - y) * .8); if (d < d0) { d0 = d; q = { i, y0: y, v0: r.x['v' + i], k: p[2] * cos(cam.alza) }; } } } return q; },
    mueve: (q, x, y) => { tocada = true; r.a({ ['v' + q.i]: acota(q.v0 + (q.y0 - y) / q.k, -.34, 1.02) }, true); lz.pide(); },
    gira: dx => { giro = acota(giro - dx * .006, -.9, .9); lz.pide(); }
  });
  perilla.addEventListener('input', () => { perilla.nextElementSibling.textContent = (+perilla.value).toFixed(2).replace(/\.?0+$/, '') + ' %'; vueltas = 0; trae = 1000; cerrado = 0; viaje = 0; espera = .3; r.a({ s: sobra(CARO) }); lz.pide(); });
  return { paso(k, ya) { paso = k; tocada = false; giro = 0; viaje = 0; vueltas = 0; trae = 1000; espera = .5; cerrado = 0; demo = 0; r.a({ v0: 0, v1: BASE[1], v2: BASE[2], s: k === 3 ? 0 : sobra(CARO), junta: k === 4 ? 1 : 0 }, ya); mando.hidden = k !== 4; lz.pide(); }, pide: lz.pide };
};
