// Vuelve a hacer las cuentas de las que sale cada cifra de la página, sin navegador:  node pruebas/correr.mjs
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url)), lee = f => readFileSync(raiz + f, 'utf8'), pide = createRequire(import.meta.url), t0 = Date.now();
const P = globalThis.Papel = pide(raiz + 'js/papel.js'); P.figuras ??= {}; for (const f of ['volado', 'loma', 'mapa', 'vuelta', 'cadena', 'unica', 'turno', 'calle', 'hojas']) pide(raiz + `js/${f}.js`);
const texto = lee('fuente/pagina.html'), { log, log2, abs, max, min, exp, sqrt, round, floor } = Math, H = P.H2, D = P.lejania;
let fallas = 0, n = 0; const revisa = (ok, que) => { n++; if (!ok) fallas++; console.log((ok ? '  bien  ' : '  MAL   ') + que); }, cerca = (a, b, e = 1e-9) => abs(a - b) <= e, titulo = s => console.log('\n' + s);
// La cifra que sale de la cuenta tiene que estar escrita así en la página.
const cifra = (escrita, sale, que) => revisa(texto.includes(escrita) && sale, `«${escrita.replaceAll('\\', '')}» ${que}`);
const g = P.azar(20261225), ley = k => { const v = Array.from({ length: k }, () => -log(1 - g())), s = v.reduce((a, b) => a + b); return v.map(x => x / s); };

titulo('El volado');
{ const M = P.mil, c = M.cuenta(100, 1), q = M.cuenta(100, .25), orden = Array.from({ length: M.N }, (_, i) => 1000 * 2 ** M.bits(100, i, 1)).sort((a, b) => a - b);
  cifra('=-0.076$$', round(1e3 * (log2(1.5) + log2(.6)) / 2) === -76, 'duplicaciones por volado');
  cifra('86 de cada 100 perdieron', round(c.pierde / 10) === 86, `son ${c.pierde} de mil`);
  cifra('\\$131,501', round(1000 * 1.05 ** 100) === 131501, 'es el promedio exacto');
  cifra('Solo 10 de los mil', c.arriba === 10, 'pasan del promedio');
  cifra('\\$5.15', cerca(1000 * .9 ** 50, 5.15, .005) && cerca(orden[500], 5.15, .005), 'trae la persona de en medio');
  cifra('casi 7 de cada 10', q.gana >= 680 && q.gana < 700, `ganan arriesgando la cuarta parte, ${q.gana} de mil`);
  cifra('más de siete veces', -100 * (log2(1.5) + log2(.6)) / 2 > 7, 'se parte a la mitad en cien volados'); }

titulo('La loma');
{ const G = P.sierra.g; let mejor = [-1, 0]; for (let i = 0; i < 1e5; i++) mejor = G(i / 1e5, .6) > mejor[0] ? [G(i / 1e5, .6), i / 1e5] : mejor;
  cifra('La cima está en 20 %', cerca(mejor[1], .2, 1e-4), 'por búsqueda'); cifra('<b>0.029</b>, es exactamente la altura', cerca(mejor[0], 1 - H(.6), 1e-9) && round(1e3 * mejor[0]) === 29, 'la cima mide 1 − H'); cifra('le quedan 0.971', round(1e3 * H(.6)) === 971, 'bits a la moneda');
  let peor = 0; for (let p = .5; p < .999; p += .007) peor = max(peor, abs(G(2 * p - 1, p) - (1 - H(p)))); revisa(peor < 1e-12, 'la cima mide 1 − H en todas las monedas');
  cifra('Si apuestas 39 % ya no ganas nada', cerca(P.sierra.cero(.6), .389, 5e-4), `la loma vuelve a cero en ${(100 * P.sierra.cero(.6)).toFixed(1)} %`); cifra('74.7 %', round(1e3 * G(.1, .6) / G(.2, .6)) === 747, 'del crecimiento con media apuesta');
  const susto = f => { let a = .01, b = 60; for (let i = 0; i < 80; i++) { const t = (a + b) / 2; if (.6 * (1 + f) ** -t + .4 * (1 - f) ** -t < 1) a = t; else b = t; } return a; }; revisa(cerca(susto(.2), 1, 1e-9), 'con la apuesta completa el exponente es 1'); cifra('$\\theta=3.03$', cerca(susto(.1), 3.03, .005), `con media apuesta es ${susto(.1).toFixed(3)}`); cifra('de 1 en 2 a 1 en 8', 2 ** -susto(.1) < 1 / 8, 'son cotas de verdad');
  const cae = f => { let k = 0; const u = log2(1 + f), d = log2(1 - f); for (let i = 0; i < 4000; i++) { let x = 0; for (let j = 0; j < 4000; j++) { x += g() < .6 ? u : d; if (x <= -1) { k++; break; } if (x > 14) break; } } return k / 4000; }, a = cae(.2), b = cae(.1); revisa(a < .5 && b < .125 && b < a / 2, `al simularlo cae a la mitad ${(100 * a).toFixed(1)} % de las veces, y con media apuesta ${(100 * b).toFixed(1)} %`); }

titulo('El precio');
{ let a = 0, b = 0, c = 0, d = 0; for (let i = 0; i < 400; i++) {
    const m = 2 + i % 4, p = ley(m), q = ley(m), r = ley(m); a = max(a, abs(p.reduce((s, x, j) => s + x * log2(q[j] / r[j]), 0) - (D(p, r) - D(p, q))));
    const com = i % 5 * .04, o = r.map(x => (1 - com) / x), { f, guarda } = P.reparte(p, o), W = o.map((x, j) => guarda + f[j] * x), valor = p.reduce((s, x, j) => s + x * log2(W[j]), 0);
    for (let k = 0; k < 150; k++) { const z = ley(m + 1); if (p.reduce((s, x, j) => s + x * log2(z[m] + z[j] * o[j]), 0) > valor + 1e-12) b++; } // ninguna estrategia al azar le gana
    if (p.some((x, j) => x * o[j] / W[j] > 1 + 1e-9 || f[j] > 1e-9 && !cerca(x * o[j] / W[j], 1, 1e-9))) c++; if ((max(...p.map((x, j) => x * o[j])) <= 1) !== cerca(guarda, 1, 1e-12)) d++;
  }
  revisa(a < 1e-12, 'crecimiento = D(p‖r) − D(p‖q) en 400 partidos al azar'); revisa(!b, 'ninguna de 60 000 estrategias al azar le gana a la fórmula, con y sin comisión'); revisa(!c, 'se cumplen las condiciones de Karush, Kuhn y Tucker'); revisa(!d, 'no se juega exactamente cuando ningún boleto deja');
  const { verdad: p, precio: r, premios } = P.partido, sin = P.crece(p, p, premios(r, 0)), queda = x => P.crece(p, p, premios(r, x)) / sin; revisa(cerca(sin, D(p, r), 1e-12) && cerca(sin, 1 - H(.6), 1e-12), 'el partido de la página crece igual que la moneda de 60 %');
  cifra('Con 5 % de comisión se va casi la mitad', queda(.05) > .5 && queda(.05) < .56, `queda ${(100 * queda(.05)).toFixed(1)} %`); cifra('Con 17 % se va toda', cerca(queda(.17), 0, 1e-12) && queda(.16) > 0, 'desde 16.7 % ya no se juega'); cifra('$0.60/0.50=1.2$', cerca(.6 / .5, 1.2) && cerca(.2 / .25, .8), 'multiplica el local'); }

titulo('La vuelta');
{ const K = P.cambios, clase = log2(K.CARO / K.JUSTO); cifra('\\$1,014.49', cerca(K.vuelta(1000, K.CARO), 1014.49, .005), 'regresan de mil'); cifra('Si el euro cuesta 20.70 pesos', cerca(K.JUSTO, 20.7), 'la vuelta cierra'); revisa(cerca(K.vuelta(1000, K.JUSTO), 1000), 'y con ese precio regresan mil');
  const w = [log2(1 / K.MXN_USD), log2(1 / K.USD_EUR), log2(K.CARO)]; let peor = 0; for (let i = 0; i < 300; i++) { const v = [g() * 9, g() * 9, g() * 9], e = w.map((x, k) => x - (v[(k + 1) % 3] - v[k])); peor = max(peor, abs(e[0] + e[1] + e[2] - clase)); } revisa(peor < 1e-12, 'mover las torres no cambia la suma de los escalones');
  const com = 1 - (K.JUSTO / K.CARO) ** (1 / 3); revisa(com > .004 && com < .006, `con ${(100 * com).toFixed(2)} % por cambio la vuelta deja de convenir, y cabe en la barra`);
  // Con comisión: ninguna vuelta gana si y solo si hay alturas que cuadran dentro de la comisión.
  let mal = 0, hay = 0; for (let i = 0; i < 500; i++) { const V = 4, z = Array.from({ length: V }, () => Array(V).fill(0)), kap = .05 + .3 * g(); for (let a = 0; a < V; a++) for (let b = 0; b < a; b++) z[b][a] = -(z[a][b] = g() - .5);
    let gana = false; const anda = (cam, s) => { const u = cam.at(-1); if (cam.length > 2 && s + z[u][cam[0]] - kap > 1e-12) gana = true; if (cam.length === 2 && -2 * kap > 0) gana = true; for (let b = 0; b < V; b++) if (!cam.includes(b)) anda([...cam, b], s + z[u][b] - kap); }; for (let a = 0; a < V; a++) anda([a], 0);
    const m = [0, 9e9, 9e9, 9e9]; for (let k = 0; k < V + 1; k++) for (let a = 0; a < V; a++) for (let b = 0; b < V; b++) if (a !== b) m[b] = min(m[b], m[a] + kap - z[a][b]); let cabe = true; for (let a = 0; a < V; a++) for (let b = 0; b < V; b++) if (a !== b && abs(z[a][b] - (m[a] - m[b])) > kap + 1e-9) cabe = false; if (gana === cabe) mal++; if (gana) hay++; }
  revisa(!mal && hay > 50 && hay < 450, `con comisión, en 500 mercados de 4 monedas hay vuelta que gana (${hay}) o hay alturas, nunca las dos`); }

titulo('La cadena');
{ const K = P.carrera, suma = (a, f) => K.nudos(a).reduce((s, x) => s + f(x), 0); cifra('=1.75$$', cerca(K.H, 1.75) && K.ORDENES.every(a => cerca(suma(a, K.saber), 1.75)), 'en los cinco órdenes'); cifra('tú sabes 0.25 bits', cerca(K.D, .25) && K.ORDENES.every(a => cerca(suma(a, K.crecer), .25)), 'en los cinco órdenes');
  // Caballo por caballo, reinvertir por partes da lo mismo que apostar de un jalón.
  const camino = (a, i) => typeof a === 'number' ? 1 : K.hojas(a[0]).includes(i) ? K.peso(a[0]) / K.peso(a) / (K.peso(a[0], K.PRECIO) / K.peso(a, K.PRECIO)) * camino(a[0], i) : K.peso(a[1]) / K.peso(a) / (K.peso(a[1], K.PRECIO) / K.peso(a, K.PRECIO)) * camino(a[1], i); revisa(K.ORDENES.every(a => K.P.every((p, i) => cerca(camino(a, i), p / K.PRECIO[i]))), 'caballo por caballo queda el mismo dinero');
  // La regla de la cadena y lo que vale un pitazo, con tablas al azar.
  let c1 = 0, c2 = 0, c3 = 0; const h = v => v.reduce((s, p) => s - (p > 0 ? p * log2(p) : 0), 0); for (let k = 0; k < 300; k++) { const p = ley(12), r = ley(12), X = [0, 1, 2], fila = (v, x) => v.slice(4 * x, 4 * x + 4), s = v => X.map(x => fila(v, x).reduce((a, b) => a + b)), px = s(p), rx = s(r), con = (v, x, t) => fila(v, x).map(q => q / t[x]);
    c1 = max(c1, abs(h(p) - h(px) - X.reduce((a, x) => a + px[x] * h(con(p, x, px)), 0))); c2 = max(c2, abs(D(p, r) - D(px, rx) - X.reduce((a, x) => a + px[x] * D(con(p, x, px), con(r, x, rx)), 0)));
    const py = [0, 1, 2, 3].map(y => X.reduce((a, x) => a + p[4 * x + y], 0)), con2 = X.reduce((a, x) => a + px[x] * D(con(p, x, px), con(r, 0, rx)), 0) - D(py, con(r, 0, rx)), I = h(px) + h(py) - h(p); c3 = max(c3, abs(con2 - I)); }
  revisa(c1 < 1e-12 && c2 < 1e-12, 'la entropía y D cumplen la ecuación de cociclo (141)'); revisa(c3 < 1e-12, 'un pitazo vale la información mutua, con cualquier precio'); }

titulo('La tarifa');
{ const Q = P.tarifa; for (const [k, nombre] of [['parabola', 'la parábola'], ['tienda', 'el triángulo'], ['pareja', 'el precio único']]) { let u = Q.INICIO[k].slice(); const antes = Q.peor(u).m; for (let i = 0; i < 170; i++) u = Q.baja(u); const e = max(...u.map((v, i) => abs(v - H(Q.T[i])))); revisa(antes > .05 && Q.peor(u).m < .005 && e < .003, `desde ${nombre}, que regala $${antes.toFixed(2)}, llega a la entropía con error de ${e.toFixed(4)}`); }
  let peor = 0; for (let i = 0; i < 3000; i++) { const [x, y] = ley(3); peor = max(peor, abs(H(x) + (1 - x) * H(y / (1 - x)) - H(y) - (1 - y) * H(x / (1 - y)))); } revisa(peor < 1e-12, 'con la entropía exacta las dos rutas cuestan lo mismo en 3 000 carreras');
  // La tarifa del primo 2, con fracciones exactas.
  const F = (a, b = 1n) => { const m = (x, y) => y ? m(y, x % y) : x < 0n ? -x : x, d = m(a, b) || 1n; return [a / d, b / d]; }, mas = (a, b) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), por = (a, b) => F(a[0] * b[0], a[1] * b[1]), entre = (a, b) => F(a[0] * b[1], a[1] * b[0]), menos = a => [-a[0], a[1]], uno = [1n, 1n], dos = x => { let k = 0n; while (x % 2n === 0n) { x /= 2n; k++; } return k; }, v2 = t => dos(t[0]) - dos(t[1]), u2 = t => t[0] === 0n || t[0] === t[1] ? [0n, 1n] : menos(mas(por(t, [v2(t), 1n]), por(mas(uno, menos(t)), [v2(mas(uno, menos(t))), 1n])));
  let bien = true; for (let a = 1n; a < 14n; a++) for (let b = 1n; b < 14n; b++) for (let c = 0n; c < 9n; c++) { const s = a + b + c, x = F(a, s), y = F(b, s), X = mas(uno, menos(x)), Y = mas(uno, menos(y)), i = mas(u2(x), por(X, u2(entre(y, X)))), d = mas(u2(y), por(Y, u2(entre(x, Y)))); if (i[0] !== d[0] || i[1] !== d[1]) bien = false; }
  revisa(bien, 'la tarifa del primo 2 tampoco regala dinero, con fracciones exactas'); const t = u2([1n, 3n]), m = u2([1n, 2n]); cifra('te paga 67 centavos', t[0] === -2n && t[1] === 3n && m[0] === 1n && m[1] === 1n, 'por una moneda cargada en un tercio, y cobra $1 por una pareja'); }

titulo('Tu turno');
{ const Q = P.preguntas, si = Q.filter(q => q[1] === 1).length, no = Q.length - si; revisa(new Set(Q.map(q => q[0])).size === Q.length && si >= 16 && no >= 16 && Q.every(q => q.length === 3 && (q[1] === 0 || q[1] === 1) && q[2].endsWith('.')), `${Q.length} preguntas distintas, ${si} ciertas y ${no} falsas, todas con su porqué`);
  let bien = true; for (let p = .5; p <= .99; p += .01) { let mejor = [-9, 0]; for (let c = .5; c < .995; c += .01) { const v = p * P.libreta.sube(c, 1) + (1 - p) * P.libreta.sube(c, 0); if (v > mejor[0]) mejor = [v, c]; } if (!cerca(mejor[1], p, 1e-6)) bien = false; } revisa(bien, 'lo que más conviene es decir qué tan seguro estás de veras'); cifra('te deja con 2 centavos de cada peso', cerca(2 ** P.libreta.sube(.99, 0), .02), 'un 99 % equivocado');
  const m = .6 * log2(1.2) + .4 * log2(.8), s = sqrt(.24) * (log2(1.2) - log2(.8)); cifra('=389.3$', cerca(4 * s * s / m / m, 389.3, .1), 'apuestas para que la ventaja pase de dos desviaciones'); cifra('suma en promedio 0.02905 duplicaciones, con desviación estándar 0.2866', cerca(m, .02905, 5e-6) && cerca(s, .2866, 5e-5), 'por apuesta'); }

titulo('En la calle');
{ const K = P.calle; cifra('45 de cada \\$100', round(100 * (1 - K.queda(30))) === 45, 'se lleva la comisión'); cifra('unos dos años', K.duplica > 1.8 && K.duplica < 2.3 && cerca(K.duplica, 2.2, .05) && cerca(log(2) / log(1 + .369 / 12) / 12, 1.9, .05), 'tarda la deuda en duplicarse'); cifra('6.07 % diario', cerca(2 ** (log2(9 / 8) / 2), 1.0607, 5e-5), 'crece el juego de Shannon'); revisa(K.precio.at(-1) === 0 && cerca(K.mezcla.at(-1), 30 * log2(9 / 8)) && K.precio.length === 61, 'el precio acaba donde empezó y la mezcla crece 34 veces'); cifra('medio punto anual', cerca(.2 ** 2 / 8, .005), 'con 20 % de volatilidad');
  const pi = 1 / 32468436, le = W => pi * Math.log1p((600e6 - 15) / W) + (1 - pi) * Math.log1p(-15 / W); cifra('más de 1,206 millones', le(1.206e9) < 0 && le(1.207e9) > 0, 'pide un boleto de $15'); revisa(cerca([56, 55, 54, 53, 52, 51].reduce((a, b) => a * b) / 720, 32468436, .5), 'hay 32 468 436 maneras de escoger 6 números de 56'); }

titulo('La página');
{ const s = lee('index.html'), ids = new Set([...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1])), van = [...s.matchAll(/href="#([^"]+)"/g)].map(m => m[1]), rep = [...s.matchAll(/ id="([^"]+)"/g)].length - ids.size; revisa(van.every(x => ids.has(x)) && !rep, `las ${van.length} ligas internas llegan a algún lado`); revisa([...s.matchAll(/(?:src|href)="\.\/([^"#?]+)"/g)].every(m => existsSync(raiz + m[1])), 'están todos los archivos que pide'); revisa(!/Papel\.figuras\.\w+ = null|pendiente/.test(lee('js/unica.js') + lee('js/turno.js') + lee('js/calle.js')), 'no quedó ninguna figura pendiente');
  // La portada de la tesis no lleva número, así que la página P está en la hoja P + 1.
  const ligas = [...texto.matchAll(/<a href="[^"]*tesis-es-MX\.pdf#page=(\d+)">([\s\S]*?)<\/a>/g)], con = ligas.map(m => [+m[1], +(m[2].match(/ágina (\d+)/)?.[1] ?? m[1] - 1)]); revisa(con.length >= 18 && con.every(([h, p]) => h === p + 1 && h <= P.tesis.PALABRAS.length) && P.tesis.PALABRAS.length === 83, `las ${con.length} ligas a la tesis abren la página que dicen`);
  const pasos = [...texto.matchAll(/<section class="(?:portada|escena|tesis)"[^>]*data-figura="(\w+)"[\s\S]*?<\/section>/g)].flatMap(m => [...m[0].matchAll(/data-voz="([^"]*)"/g)].map((v, i) => [`${m[1]}-${i}`, v[1]])), indice = existsSync(raiz + 'voz/indice.json') ? JSON.parse(lee('voz/indice.json')) : {}, huella = t => createHash('sha1').update(t.replaceAll('&quot;', '"').replaceAll('&amp;', '&')).digest('hex').slice(0, 10), faltan = pasos.filter(([k, t]) => indice[k]?.[1] !== huella(t) || !existsSync(raiz + `voz/${k}.mp3`)); revisa(!faltan.length, `los ${pasos.length} pasos tienen su grabación al día${faltan.length ? ', faltan ' + faltan.map(f => f[0]).join(' ') : ''}`); }
console.log(`\n${n - fallas} de ${n} bien, en ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(fallas ? 1 : 0);
