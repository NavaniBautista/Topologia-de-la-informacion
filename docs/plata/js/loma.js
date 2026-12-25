/* La loma: cuánto apostar.
   La moneda cae águila con probabilidad p y paga al parejo. Si apuestas una parte f de tu dinero, crece a razón de
   g(f) = p·log2(1+f) + (1−p)·log2(1−f) duplicaciones por volado. Todas las monedas juntas hacen una sierra que sale del agua.
   Lo que está bajo el agua es ruina. El filo de la sierra mide 1 − H(p). */
'use strict';
Papel.sierra = { g: (f, p) => p * Math.log2(1 + f) + (p < 1 ? (1 - p) * Math.log2(1 - f) : 0), cero: p => { if (p <= .5) return 0; if (p >= 1) return 1; let a = 2 * p - 1, b = 1 - 1e-15; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (Papel.sierra.g(m, p) > 0) a = m; else b = m; } return a; } };
Papel.figuras.loma = caja => {
  const { C, R, css, tono, mezcla, acota, suave, num, camara, lienzo, resortes, arrastra, letra, letrero, moneda, hojita, traza, relieve, asa, azar, H2, quieto } = Papel, { g: crece, cero } = Papel.sierra, { PI, max, min, abs, exp, log2, hypot, floor } = Math, G = PI / 180;
  const el = caja.querySelector('canvas'), cuenta = caja.querySelector('.cuenta'), mando = caja.querySelector('.mando'), perilla = caja.querySelector('[name=cargada]');
  // tres: 0 es el corte de una sola moneda visto de lado, 1 es la sierra completa.
  const r = resortes({ tres: 0, barra: 0, medio: 0, f: .06, p: .6 }, 3.6); let paso = 0, tocada = false, cam = null, giro = 0, alza = 0, t = 0, caminos = null, edad = 0;
  const NF = 40, NP = 20, FS = Array.from({ length: NF + 1 }, (_, i) => i / NF), HONDO = -1.05;
  const lugar = (v) => { const o = suave(v.tres), kz = exp(mezcla(Math.log(21), Math.log(1.12), o)), p0 = mezcla(.6, .5, o), p1 = mezcla(.6, 1, o), pc = mezcla(.6, .75, o); return { o, kz, p0, p1, x: f => (f - .5) * 2.9, y: p => (p - pc) * 3.7, z: q => max(q * kz, HONDO), hondo: mezcla(HONDO, -.16, o) }; };
  const lz = lienzo(el, (g, w, h, dt) => {
    let sigue = r.sigue(dt); const v = r.x, chico = h < 480, T = chico ? 12 : 15.5, L = lugar(v), o = L.o;
    // Mientras nadie la toca, la moneda se pasea sola.
    if (!tocada && !quieto.matches && (paso === 0 || paso === 1 || paso === 3)) { t += dt; sigue = true; if (paso === 3) r.a({ p: .765 + .215 * Math.sin(t * .55), f: .5 }); else r.a({ f: paso ? .29 + .19 * Math.sin(t * .8 - .6) : .14 + .11 * Math.sin(t * .7 - 1.2) }); }
    const p = o > .5 ? v.p : mezcla(.6, v.p, suave(2 * v.tres)), f = paso === 3 && !tocada ? 2 * p - 1 : v.f, e = min(w * .3, h * (chico ? .36 : .34)) * mezcla(1, chico ? .84 : .82, o);
    cam = camara({ giro: mezcla(0, .42 + giro, o), alza: mezcla(0, 27 * G + alza, o), escala: e, ox: w * mezcla(.5, .485, o), oy: h * mezcla(chico ? .5 : .47, chico ? .67 : .66, o), z0: 0, lejos: mezcla(60, 7.5, o) });
    const P = (a, b, q) => cam.p(L.x(a), L.y(b), q), Z = (a, b) => L.z(crece(a, b)), agua = [232, 24, 134], hondura = [190, 0, 104];
    if (o > .002) { // ---- la sierra completa: primero el agua y encima la tierra que asoma
      const q = [[0, L.p0], [1, L.p0], [1, L.p1], [0, L.p1]], S = q.map(([a, b]) => cam.p(L.x(a) + .16, L.y(b) - .13, L.hondo - .06)); traza(g, S); g.fillStyle = 'rgba(32,16,58,.24)'; g.fill();
      for (const [a, b, c] of [[q[1], q[2], [204, 6, 116]], [q[0], q[1], hondura], [q[3], q[0], [204, 6, 116]]]) { const A = P(...a, L.hondo), B = P(...b, L.hondo), D = P(...b, 0), E = P(...a, 0); if ((B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]) < 0) { traza(g, [A, B, D, E]); g.fillStyle = css(c); g.fill(); g.strokeStyle = css(c); g.lineWidth = 1; g.stroke(); } }
      traza(g, q.map(([a, b]) => P(a, b, 0))); g.fillStyle = css(agua); g.fill(); g.strokeStyle = css(R.tinta, .5); g.lineWidth = 1.1; g.stroke();
      const M = []; for (let j = 0; j <= NP; j++) { const b = min(.9985, mezcla(L.p0, L.p1, j / NP)); for (const a of FS) { const c = crece(a, b); M.push([L.x(a), L.y(b), max(c, 0) * L.kz, max(c, -.3)]); } }
      const Tr = []; for (let j = 0; j < NP; j++) for (let i = 0; i < NF; i++) { const a = M[j * (NF + 1) + i], b = M[j * (NF + 1) + i + 1], c = M[(j + 1) * (NF + 1) + i + 1], d = M[(j + 1) * (NF + 1) + i]; if (max(a[3], b[3], c[3], d[3]) <= 0) continue; Tr.push([a, b, c], [a, c, d]); }
      relieve(g, cam, Tr, { arriba: (q, luz) => { const c = tono([255, 255, 255], [255, 238, 200], acota(q * 1.1, 0, 1)); return [c[0] * mezcla(.52, 1, luz), c[1] * mezcla(.46, 1, luz), c[2] * mezcla(.62, 1, luz)]; }, niveles: [.1, .2, .3, .4, .5, .6, .7, .8, .9], cero: 1.6, linea: .26, desde: .34 });
      // el filo: la mejor apuesta de cada moneda
      g.lineJoin = g.lineCap = 'round'; for (const [c, a] of [[C.tinta, chico ? 5 : 7], [C.oro, chico ? 2.4 : 3.6]]) { g.strokeStyle = c; g.lineWidth = a * suave(o * 1.4 - .4); if (g.lineWidth < .2) continue; g.beginPath(); for (let k = 0; k <= 60; k++) { const b = mezcla(max(.5, L.p0), L.p1, k / 60), s = P(2 * b - 1, b, Z(2 * b - 1, b) + .008); k ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); } g.stroke(); } g.lineCap = 'butt';
    }
    if (o < .998) { // ---- el corte de una sola moneda: tierra blanca, agua rosa
      const b = L.p0, c = cero(b), pts = (a0, a1, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const a = mezcla(a0, a1, i / n); return P(a, b, max(Z(min(a, .99999), b), L.hondo)); }), op = 1 - suave(o * 1.7); g.globalAlpha = op;
      const izq = P(0, b, L.hondo), der = P(1, b, L.hondo), mar = P(1, b, 0); if (o < .02) { g.fillStyle = 'rgba(32,16,58,.24)'; g.fillRect(izq[0] + 9, P(0, b, 0)[1] + 11, der[0] - izq[0], izq[1] - P(0, b, 0)[1]); }
      traza(g, [P(c, b, 0), mar, der, ...pts(c, 1).reverse()]); g.fillStyle = css(agua); g.fill();
      const tierra = [...pts(0, 1), der, izq]; traza(g, tierra); g.fillStyle = '#fff'; g.fill();
      g.strokeStyle = C.tinta; g.lineJoin = 'round'; g.lineWidth = chico ? 2.4 : 3.4; g.beginPath(); pts(0, 1).forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.lineWidth = 1.4; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(...P(0, b, 0).slice(0, 2)); g.lineTo(mar[0], mar[1]); g.stroke(); g.setLineDash([]);
      const nx = (S, a, y, al, col = C.tinta, tam = T, pe = 560) => letra(g, S, P(a, b, 0)[0], y, tam, { al, color: col, peso: pe }), yb = izq[1], ocupa = v.medio > .5 ? [P(.1, b, 0)[0], P(.2, b, 0)[0] + 8] : v.barra > .5 ? [] : [P(f, b, 0)[0]]; for (const [a, S, al] of [[0, 'nada', 'left'], [.2, '20 %', 'center'], [.4, '40 %', 'center'], [.6, '60 %', 'center'], [.8, '80 %', 'center'], [1, 'todo', 'right']]) if (ocupa.every(q => abs(q - P(a, b, 0)[0] + (al === 'left' ? -T * 1.2 : al === 'right' ? T * 1.1 : 0)) > T * 3.1)) nx(S, a, yb + T * 1.15, al, C.tinta, T, 620); if (!chico) nx('cuánto apuestas', .5, yb + T * 2.6, 'center', C.tinta, T, 480);
      if (paso < 2 || (paso === 2 && !chico)) { const q = P(paso === 2 ? .56 : .72, b, 0); letra(g, paso === 2 ? '' : 'aquí pierdes', q[0], q[1] + (izq[1] - q[1]) * .42, T * 1.35, { peso: 640 }); if (paso < 2) letra(g, 'aquí ganas', P(.2, b, 0)[0], P(.2, b, 0)[1] - (P(.2, b, 0)[1] - P(.2, b, Z(.2, b))[1]) * .36, T * 1.12, { peso: 640, color: C.tinta }); }
      g.globalAlpha = 1;
    }
    if (v.barra > .02 && o < .5) { // ---- el bit, partido en lo que no sabes y lo que sabes
      const b = .6, a = suave(v.barra), bw = chico ? 34 : 56, bx = w * (chico ? .82 : .8), y1 = h * (chico ? .2 : .19), y2 = P(0, b, L.hondo)[1] - (chico ? 6 : 10), al = (y2 - y1) * a, yc = y2 - al * H2(b), cim = P(.2, b, Z(.2, b)), pie = P(.2, b, 0); g.globalAlpha = min(1, a * 1.5);
      g.fillStyle = css(C.oro === '' ? R.oro : [255, 214, 110], .55); traza(g, [[cim[0], cim[1]], [bx, y2 - al], [bx, yc], [pie[0], pie[1]]]); g.fill(); g.strokeStyle = C.tinta; g.lineWidth = 1.5; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(cim[0], cim[1]); g.lineTo(bx, y2 - al); g.moveTo(pie[0], pie[1]); g.lineTo(bx, yc); g.stroke(); g.setLineDash([]);
      hojita(g, bx, y2 - al, bw, al, { sombra: .28 }); g.save(); g.beginPath(); g.rect(bx, yc, bw, al * H2(b)); g.clip(); g.strokeStyle = 'rgba(32,16,58,.3)'; g.lineWidth = 1.4; g.beginPath(); for (let q = -bw; q < al + bw; q += 9) { g.moveTo(bx, y2 - q); g.lineTo(bx + bw, y2 - q - bw); } g.stroke(); g.restore(); g.fillStyle = C.rosa; g.fillRect(bx, y2 - al, bw, max(3, al * (1 - H2(b)))); g.strokeStyle = C.tinta; g.lineWidth = 2.2; g.strokeRect(bx, y2 - al, bw, al);
      if (a > .9) { letrero(g, '0.971 no lo sabes', bx + bw / 2, (yc + y2) / 2, T, { tope: [8, w - 10], sombra: .3 }); letrero(g, '0.029', bx + bw + 4, y2 - al - T * 1.2, T * 1.1, { color: C.rosa, tinta: '#fff', ancla: 1, tope: [8, w - 8], peso: 720 }); }
      const mitad = (cim[1] + pie[1]) / 2; g.strokeStyle = C.rosa; g.lineWidth = 4; g.beginPath(); g.moveTo(cim[0], cim[1] + 4); g.lineTo(cim[0], pie[1] - 1); g.stroke(); letrero(g, '0.029', cim[0], mitad + T * .2, T * 1.1, { color: C.rosa, tinta: '#fff', sombra: 0, peso: 720 }); g.globalAlpha = 1;
    }
    if (v.medio > .02 && o < .5) medio(g, w, h, T, chico, L, P, Z, dt), sigue = sigue || !quieto.matches;
    // ---- la moneda de plata, que dice en dónde andas
    if (v.medio < .5 && v.barra < .5) {
      const c = crece(min(f, .999), p), zz = o > .5 ? max(c, 0) * L.kz : max(Z(min(f, .999), p), L.hondo), s = P(f, p, zz), q = chico ? 13 : 20; if (o > .5 && c <= 0) { g.globalAlpha = .55; }
      if (o < .5) { const z0 = P(f, p, 0), z1 = P(f, p, L.hondo); g.strokeStyle = C.tinta; g.lineWidth = 1.8; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[0], z1[1]); g.stroke(); g.setLineDash([]); letrero(g, num(100 * f) + ' %', s[0], z1[1] + (chico ? T * 1.15 : T * 1.2), T * 1.08, { color: C.tinta, tinta: '#fff', sombra: 0, tope: [6, w - 6], peso: 700 }); void z0; }
      moneda(g, s[0], s[1] - q * .92, q, { giro: .25 + (paso === 0 || paso === 1 ? 0 : 0), sombra: .3 }); g.globalAlpha = 1;
    }
    if (o > .6 && !chico) { g.globalAlpha = suave((o - .6) / .4); for (const [a, b, S, k, u] of [[[0, .5], [1, .5], 'cuánto apuestas', T * 1.6, .42], [[1, .5], [1, 1], 'qué tan cargada está', T * 1.6, .5]]) { const m = P(...a, L.hondo), n = P(...b, L.hondo); g.save(); g.translate(mezcla(m[0], n[0], u), mezcla(m[1], n[1], u)); let q = Math.atan2(n[1] - m[1], n[0] - m[0]); if (abs(q) > PI / 2) q += PI; g.rotate(q); letra(g, S, 0, k, T, { color: C.tinta, peso: 560 }); g.restore(); } g.globalAlpha = 1; }
    const c = crece(min(f, .9999), p), [A, B] = cuenta.children, S = paso === 4 ? ['3/4', 'del crecimiento con la mitad de la apuesta'] : paso === 2 ? ['0.029', 'bits sabes de esta moneda, y tu dinero crece eso'] : [abs(c) < 5e-4 ? '0' : num(c, abs(c) < .0995 ? 3 : 2), c > 5e-4 ? `duplicaciones por volado: el doble cada ${num(1 / c, 1 / c < 9.95 ? 1 : 0).replace(/\.0$/, '')}` : c < -5e-4 ? (c < -5 ? 'duplicaciones por volado: te quedas sin nada' : `duplicaciones por volado: la mitad cada ${num(-1 / c, -1 / c < 9.95 ? 1 : 0).replace(/\.0$/, '')}`) : 'duplicaciones por volado: ni ganas ni pierdes']; if (A.textContent !== S[0]) A.textContent = S[0]; if (B.textContent !== S[1]) B.textContent = S[1];
    if (paso === 3 && document.activeElement !== perilla) { const q = Math.round(100 * p); if (+perilla.value !== q) { perilla.value = q; perilla.nextElementSibling.textContent = q + ' %'; } }
    return sigue;
  });
  function medio(g, w, h, T, chico, L, P, Z, dt) { // la cima y la media apuesta, y lo que se siente apostar cada una
    const b = .6, a = suave(r.x.medio), c = P(.2, b, Z(.2, b)), m = P(.1, b, Z(.1, b)), z = P(.2, b, 0); g.globalAlpha = a; g.strokeStyle = C.tinta; g.lineWidth = 1.6; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(m[0], m[1]); g.lineTo(m[0], z[1]); g.moveTo(c[0], c[1]); g.lineTo(c[0], z[1]); g.stroke(); g.setLineDash([]);
    const q = chico ? 11 : 17; moneda(g, c[0], c[1] - q * .9, q, { giro: .25, sombra: .3 }); moneda(g, m[0], m[1] - q * .9, q, { giro: .25, sombra: .3, metal: Papel.ORO }); letrero(g, '10 %', m[0], P(0, b, L.hondo)[1] + T * 1.2, T * 1.08, { color: C.oro, sombra: .25, peso: 700 }); letrero(g, '20 %', c[0] + (chico ? 8 : 0), P(0, b, L.hondo)[1] + T * 1.2, T * 1.08, { color: C.rosa, tinta: '#fff', sombra: .25, peso: 700 });
    // una misma racha de volados, jugada de las dos maneras
    const n = 260; if (!caminos || edad > n + 190) { const u = caminos ? Math.random : azar(33), x = [0], y = [0]; for (let i = 0; i < n; i++) { const k = u() < .6; x.push(x.at(-1) + log2(k ? 1.2 : .8)); y.push(y.at(-1) + log2(k ? 1.1 : .9)); } caminos = { x, y }; edad = quieto.matches ? n : 0; } if (!quieto.matches) edad += dt * 52; const va = min(n, floor(edad));
    const l = chico ? w * .5 : min(w * .46, 380), al = chico ? h * .36 : h * .35, x0 = w - l - (chico ? 10 : 28), y0 = chico ? h * .2 : h * .19, lo = min(-2.4, ...caminos.x), hi = max(5, ...caminos.x), X = i => x0 + 8 + (l - 16) * i / n, Y = s => y0 + al - 9 - (al - 18) * (s - lo) / (hi - lo);
    hojita(g, x0, y0, l, al); for (let k = Math.ceil(lo); k <= hi; k++) { g.strokeStyle = k ? 'rgba(32,16,58,.13)' : C.tinta; g.lineWidth = k ? 1 : 1.5; g.beginPath(); g.moveTo(x0, Y(k)); g.lineTo(x0 + l, Y(k)); g.stroke(); } letra(g, 'aquí empezaste', x0 + l - 8, Y(0) + T * .85, T * .92, { al: 'right', color: C.tinta, peso: 520 });
    g.lineJoin = 'round'; for (const [s, k, d] of [[caminos.x, C.rosa, chico ? 2 : 2.8], [caminos.y, '#d98f00', chico ? 2 : 2.8]]) { g.strokeStyle = k; g.lineWidth = d; g.beginPath(); for (let i = 0; i <= va; i++) g.lineTo(X(i), Y(s[i])); g.stroke(); g.beginPath(); g.arc(X(va), Y(s[va]), d * 1.7, 0, 7); g.fillStyle = k; g.fill(); } g.globalAlpha = 1;
  }
  const cerca = (x, y) => { // el punto de la sierra que está más cerca del dedo
    const L = lugar(r.x); if (L.o < .5) { const a = cam.p(L.x(0), 0, 0)[0], b = cam.p(L.x(1), 0, 0)[0]; return { f: acota((x - a) / (b - a), 0, .999) }; }
    let m = 1e9, q = null; for (let i = 0; i <= 50; i++) for (let j = 0; j <= 50; j++) { const f = i / 50, p = .5 + j / 100, s = cam.p(L.x(f), L.y(p), max(crece(min(f, .999), p), 0) * L.kz), d = (s[0] - x) ** 2 + (s[1] - y) ** 2; if (d < m) { m = d; q = { f, p }; } } return q;
  };
  arrastra(el, {
    toma: (x, y, dedo) => { if (!cam || paso === 2 || paso === 4) return null; const v = r.x, L = lugar(v), p = L.o > .5 ? v.p : .6, f = paso === 3 && !tocada ? 2 * p - 1 : v.f, c = crece(min(f, .999), p), s = cam.p(L.x(f), L.y(p), L.o > .5 ? max(c, 0) * L.kz : max(L.z(c), L.hondo)); return hypot(s[0] - x, s[1] - 16 - y) < (dedo ? 44 : 32) ? {} : null; },
    mueve: (q, x, y) => { if (!tocada && paso === 3) r.a({ f: 2 * r.x.p - 1 }, true); tocada = true; r.a(cerca(x, y), true); lz.pide(); },
    toca: (x, y) => { if (paso === 2 || paso === 4 || !cam) return; if (!tocada && paso === 3) r.a({ f: 2 * r.x.p - 1 }, true); tocada = true; r.a(cerca(x, y)); lz.pide(); },
    gira: (dx, dy) => { if (r.meta.tres < .5) return; giro = acota(giro - dx * .006, -1.1, .75); alza = acota(alza + dy * .005, -.25, .85); lz.pide(); }
  });
  perilla.addEventListener('input', () => { if (!tocada) r.a({ f: 2 * r.x.p - 1 }, true); tocada = true; const p = +perilla.value / 100; perilla.nextElementSibling.textContent = perilla.value + ' %'; r.a({ p, f: 2 * p - 1 }); lz.pide(); });
  const PASOS = [{ tres: 0, barra: 0, medio: 0 }, { tres: 0, barra: 0, medio: 0 }, { tres: 0, barra: 1, medio: 0, f: .2 }, { tres: 1, barra: 0, medio: 0 }, { tres: 0, barra: 0, medio: 1 }];
  return { paso(k, ya) { const antes = paso; paso = k; tocada = false; t = 0; giro = alza = 0; r.a({ ...PASOS[k], ...(k === 3 ? {} : { p: .6 }) }, ya); if (k === 4) { caminos = null; edad = 0; } if (k !== 3 && antes === 3) r.a({ f: .2 }); mando.hidden = k !== 3; lz.pide(); }, pide: lz.pide };
};
