/* La portada: cien personas ven caer la misma moneda y cada una apuesta otra parte de su dinero.
   La altura de una tira es el logaritmo de lo que trae esa persona. Nadie dibujó la loma: sale de los volados. */
'use strict';
Papel.figuras.portada = caja => {
  const { C, R, css, tono, rgb, mezcla, acota, azar, pesos, lienzo, resortes, arrastra, letra, letrero, moneda, quieto, angosto } = Papel, { log2, PI, max, min, sin, floor, abs } = Math;
  const M = 101, P = .6, DEMO = 260, el = caja.querySelector('.cielo canvas'), barra = caja.querySelector('[name=apuesta]'), trae = caja.querySelector('.traes'), echa = [...caja.querySelectorAll('[data-echa]')];
  const GANA = Array.from({ length: M }, (_, i) => log2(1 + i / 100)), PIERDE = Array.from({ length: M }, (_, i) => i === 100 ? -Infinity : log2(1 - i / 100));
  // El color va de lo tímido a lo temerario. La cima de la loma cae en el dorado.
  const PASOS = [[0, C.turq], [.09, C.verde], [.165, C.oro], [.25, C.oro], [.33, C.naranja], [.43, C.rojo], [.55, C.rosa], [.74, C.jaca], [1, C.azul]].map(([t, c]) => [t, rgb(c)]);
  const COLOR = Array.from({ length: M }, (_, i) => { const t = i / 100; let k = 0; while (k < PASOS.length - 2 && t > PASOS[k + 1][0]) k++; const [a, x] = PASOS[k], [b, y] = PASOS[k + 1], c = tono(x, y, acota((t - a) / (b - a), 0, 1)); return tono(c, i % 2 ? [255, 255, 255] : R.tinta, i % 2 ? .05 : .04); });
  const ESTRELLAS = (() => { const g = azar(12); return Array.from({ length: 46 }, () => [g(), g() * .62, .5 + g()]); })();
  const bits = new Float64Array(M), ve = new Float64Array(M), r = resortes({ s: 60 }, 3); let n = 0, aguilas = 0, demo = true, suerte = azar(140), faltan = quieto.matches ? 0 : DEMO, tirada = null, giro = .35, reloj = 0, cual = 20;

  function vuela(cae) { n++; if (cae) aguilas++; const D = cae ? GANA : PIERDE; for (let i = 0; i < M; i++) bits[i] += D[i]; }
  const una = () => suerte() < P;
  const dice = () => { const t = pesos(1000 * 2 ** bits[cual]), s = n ? `después de ${n.toLocaleString('es-MX')} ${n === 1 ? 'volado' : 'volados'}` : 'antes de empezar', [a, b] = [trae.firstElementChild, trae.lastElementChild]; if (a.textContent !== t) a.textContent = t; if (b.textContent !== s) b.textContent = s; };
  function empieza() { if (!demo) return; demo = false; bits.fill(0); n = aguilas = 0; faltan = 0; tirada = null; suerte = Math.random; }

  let caja2 = null; const lz = lienzo(el, (g, w, h, dt) => {
    let sigue = false; const chico = angosto(), piso = chico ? 26 : 34, y0 = (h - piso) * (chico ? .7 : .665), techo = h * (chico ? .16 : .13);
    // ---- los volados que faltan
    if (faltan > 0) {
      sigue = true; reloj += dt; const hechos = (demo ? DEMO : 100) - faltan, ritmo = demo ? mezcla(3.2, 58, acota(hechos / 70, 0, 1) ** 1.6) : 46; let cae = null;
      while (reloj > 1 / ritmo && faltan > 0) { reloj -= 1 / ritmo; cae = una(); vuela(cae); faltan--; } giro += dt * (ritmo > 8 ? 17 : ritmo * PI); if (!faltan) { giro = (cae ? 0 : PI) + .35; }
    } else if (tirada) { // un volado con calma: sube, gira y cae
      sigue = true; tirada.t += dt / .95; if (tirada.t >= 1) { vuela(tirada.cae); giro = (tirada.cae ? 0 : PI) + .35; tirada = null; } else giro = tirada.g0 + (tirada.g1 - tirada.g0) * (1 - (1 - tirada.t) ** 2);
    }
    let mb = 2.2; for (let i = 0; i < M; i++) mb = max(mb, bits[i]); r.a({ s: min(h * .095, (y0 - techo) / mb) }); if (r.sigue(dt)) sigue = true; const s = r.x.s, k = quieto.matches ? 1 : 1 - Math.exp(-dt * 9);
    for (let i = 0; i < M; i++) { const m = max(bits[i], -60), d = m - ve[i]; if (abs(d) > .004) { ve[i] += d * k; sigue = true; } else ve[i] = m; }
    dice();
    // ---- el cielo
    for (const [x, y, t] of ESTRELLAS) { const a = x * w, b = y * h, q = 1.6 * t + .8; g.fillStyle = `rgba(255,255,255,${.16 + .2 * t})`; g.beginPath(); g.moveTo(a, b - 2.4 * q); g.lineTo(a + q * .5, b - q * .5); g.lineTo(a + 2.4 * q, b); g.lineTo(a + q * .5, b + q * .5); g.lineTo(a, b + 2.4 * q); g.lineTo(a - q * .5, b + q * .5); g.lineTo(a - 2.4 * q, b); g.lineTo(a - q * .5, b - q * .5); g.fill(); }
    const rm = chico ? min(w * .115, h * .17) : min(w * .075, h * .145), mx = w * (chico ? .8 : .405), my0 = h * (chico ? .25 : .24), my = my0 - (tirada ? sin(PI * tirada.t) * h * .09 : 0);
    // ---- las tiras
    const X = i => i * w / M, Y = i => y0 - ve[i] * s, base = h - piso;
    for (let i = 0; i < M; i++) { const x = Math.round(X(i)), x2 = Math.round(X(i + 1)), y = Y(i); if (y > base) continue; g.fillStyle = css(COLOR[i]); g.fillRect(x, y, x2 - x + .4, base - y); }
    for (let i = 0; i < M; i++) { const y = Y(i), z = i + 1 < M ? Y(i + 1) : base; if (y >= base || z <= y + 1) continue; g.fillStyle = 'rgba(32,16,58,.24)'; g.fillRect(Math.round(X(i + 1)) - min(3, w / M * .3), y, min(3, w / M * .3), min(base, z) - y); }
    g.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < M; i++) { const y = Y(i); if (y < base - 2) g.fillRect(X(i), y, w / M + .4, 1.6); }
    moneda(g, mx, my, rm, { giro, sombra: 0 });
    // ---- la raya de donde salieron todos
    g.setLineDash([7, 7]); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, y0); g.lineTo(w, y0); g.stroke(); g.setLineDash([]);
    const t = chico ? 12.5 : 15; g.fillStyle = 'rgba(32,16,58,.8)'; g.fillRect(0, y0 + 5, t * 9.6, t * 1.7); letra(g, 'todos con $1,000', t * .6, y0 + 5 + t * .9, t, { al: 'left', peso: 560 });
    // ---- el eje
    g.fillStyle = C.papel; g.fillRect(0, base, w, piso); const E = [['nada', .004, 'left'], ['20 %', .203, 'center'], ['40 %', .403, 'center'], ['60 %', .603, 'center'], ['80 %', .803, 'center'], ['todo', .996, 'right']]; for (const [q, x, al] of E) letra(g, q, x * w, base + piso * .54, t, { al, color: C.tinta, peso: 600 }); if (!chico) letra(g, 'cuánto apuestan', w * .1035, base + piso * .54, t, { color: '#5d5076', peso: 480 });
    // ---- la mejor tira y la tuya
    let m = 0; for (let i = 1; i < M; i++) if (bits[i] > bits[m]) m = i; const q = chico ? 13 : 17, px = X(cual + .5), py = min(Y(cual), base - 2), rc = chico ? 9 : 13;
    g.strokeStyle = '#fff'; g.lineWidth = 2; if (py < base - 3) g.strokeRect(X(cual), py, w / M, base - py);
    caja2 = { y0, base, w }; const suyo = pesos(1000 * 2 ** bits[cual]), arriba = py - rc - q * 1.9 > 8; moneda(g, px, py - rc * .75, rc, { giro: .2, signo: '', sombra: 0 });
    letrero(g, `tú ${suyo}`, px, arriba ? py - rc * 1.6 - q * 1.05 : py + q * 1.4, q, { tope: [8, w * (chico ? 1 : .5) - 8], sombra: .45, peso: 700 });
    if (n > 40 && abs(m - cual) > 7 && Y(m) < y0 - 20) letrero(g, `${m} %: ${pesos(1000 * 2 ** bits[m])}`, X(m + .5), max(q * 1.3, Y(m) - q * 1.4), q, { tope: [8, w * (chico ? 1 : .5) - 8], sombra: .45, color: C.oro });
    return sigue;
  });
  const elige = v => { cual = acota(Math.round(v), 0, 100); barra.value = cual; caja.querySelector('output').textContent = cual + ' %'; lz.pide(); dice(); };
  barra.addEventListener('input', () => elige(+barra.value));
  for (const b of echa) b.addEventListener('click', () => {
    empieza(); trae.setAttribute('aria-live', 'polite'); if (tirada) { vuela(tirada.cae); tirada = null; }
    if (b.dataset.echa === '1') { if (faltan) return; if (quieto.matches) vuela(una()); else { const cae = una(), g0 = giro % (2 * PI), meta = (cae ? 0 : PI) + .35; tirada = { cae, t: 0, g0, g1: meta + 2 * PI * (meta > g0 ? 3 : 4) }; } }
    else if (quieto.matches) for (let i = 0; i < 100; i++) vuela(una()); else { faltan = 100; reloj = 0; } lz.pide();
  });
  arrastra(el, { toma: (x, y, dedo) => !dedo && caja2 && y > 0 ? { x } : null, mueve: (q, x) => elige(100 * x / caja2.w - .5), toca: x => elige(100 * x / caja2.w - .5) });
  trae.setAttribute('aria-live', 'off'); if (quieto.matches) for (let i = 0; i < DEMO; i++) vuela(una());
  return { pide: lz.pide, estado: () => ({ n, aguilas, bits }) };
};
