// Arma index.html a partir de fuente/pagina.html.
//   npm run construir   convierte las fórmulas $…$ y le pone a cada archivo el número de su contenido
//   npm run comprobar   confirma que index.html está al día, sin cambiar nada
//   npm run entregar    además deja en entrega/ una copia con los estilos y los programas dentro de un solo archivo
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import katex from './katex.mjs';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const s0 = [], lee = f => readFileSync(f, 'utf8'), sello = f => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 8);

// En las fórmulas, \X{p} sale azul (la verdad), \P{r} dorado (el precio) y \Y{q} rosa (lo tuyo).
const macros = Object.fromEntries([...'XPYZ'].map(l => ['\\' + l, `\\htmlClass{t${l}}{#1}`]));
macros['\\bS'] = '\\mathbf S'; macros['\\cF'] = '\\mathcal F'; macros['\\R'] = '\\mathbb R';
const mates = (t, grande) => katex.renderToString(t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), { displayMode: grande, throwOnError: true, macros: { ...macros }, trust: c => c.command === '\\htmlClass', strict: k => k === 'htmlExtension' ? 'ignore' : 'error', output: 'htmlAndMathml' });

let s = lee('fuente/pagina.html');
// --solo=portada,volado,…   deja solo esas escenas, para enseñar un avance
const solo = process.argv.find(a => a.startsWith('--solo='))?.slice(7).split(',');
if (solo) {
  s = s.replace(/<section class="escena" id="(\w+)" data-figura="(\w+)"[\s\S]*?<\/section>\n?/g, (t, id, f) => { if (solo.includes(f)) return t; s0.push(id); return ''; });
  for (const id of s0) s = s.replace(new RegExp(`<a href="#${id}"[^>]*>[^<]*</a>`), '');
  s = s.replace(/<script defer src="\.\/js\/(\w+)\.js"><\/script>\n/g, (t, f) => solo.includes(f) || ['papel', 'pagina', ...(solo.includes('voz') ? ['voz'] : [])].includes(f) ? t : '');
  if (!/id="rigor"/.test(s)) s = s.replace(/<a href="#rigor"[^>]*>[^<]*<\/a>/, '');
  s = s.replace(/<\/main>/, `<p class="falta">Esto es un avance. ${process.argv.find(a => a.startsWith('--falta='))?.slice(8) ?? 'Faltan las escenas que siguen.'}</p></main>`);
}
// Un número no se separa de su signo de por ciento. El signo de pesos se escribe \$ y las fórmulas van entre $ y $.
s = s.replace(/(\d) (?=%)/g, '$1&nbsp;').replace(/\\\$/g, '&#36;');
s = s.replace(/<codigo ([^>]+)><\/codigo>/g, (_, f) => lee(f).trimEnd().split('\n').map(l => { const e = x => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\$/g, '&#36;'), k = l.search(/(^|\s)# /); return k < 0 ? e(l) : e(l.slice(0, k)) + `<span class="com">${e(l.slice(k))}</span>`; }).join('\n'));
s = s.replace(/\$\$([^$]+)\$\$/g, (_, t) => `<div class="formula">${mates(t, true)}</div>`);
// Una fórmula nunca se separa del signo que la acompaña.
s = s.replace(/([(«¿¡]?)\$([^$\n]+)\$([.,;:?!)»]*)/g, (_, a, t, b) => a || b ? `<span class="junto">${a}${mates(t)}${b}</span>` : mates(t));
const pagina = s.replace(/(src|href)="\.\/((?:js|css)\/[\w./-]+\.(?:js|css))"/g, (_, a, f) => `${a}="./${f}?v=${sello(f)}"`);

if (solo && !process.argv.includes('--entregar')) process.exit(console.error('--solo va con --entregar') || 1);
const igual = solo || (() => { try { return lee('index.html') === pagina; } catch { return false; } })();
if (process.argv.includes('--comprobar')) {
  if (!igual) { console.error('index.html no está al día. Ejecuta npm run construir.'); process.exit(1); }
  console.log('La página está al día.');
} else { if (!igual) writeFileSync('index.html', pagina); console.log(igual ? 'Todo estaba al día.' : 'Listo: index.html'); }

if (process.argv.includes('--entregar')) { // un solo archivo con el texto, los estilos y los programas. Las letras y la voz van al lado.
  rmSync('entrega', { recursive: true, force: true }); mkdirSync('entrega/fonts', { recursive: true }); mkdirSync('entrega/voz', { recursive: true });
  let u = s.replace(/<link rel="stylesheet" href="\.\/([^"]+)">/g, (_, f) => `<style>\n${lee(f).replace(/url\((?:\.\/)?fonts\//g, 'url(./fonts/')}\n</style>`);
  u = u.replace(/<script defer src="\.\/([^"]+)"><\/script>/g, (_, f) => `<script>\n${lee(f).replace(/<\/script/g, '<\\/script')}\n</script>`).replace(/href="\.\/css\/fonts\//g, 'href="./fonts/').replace(/<link rel="canonical"[^>]*>\n?/, '');
  u = u.replace(/href="\.\/imagenes\/simbolo\.svg" type="image\/svg\+xml"/, () => `href="data:image/svg+xml,${encodeURIComponent(lee('imagenes/simbolo.svg'))}"`);
  writeFileSync('entrega/index.html', u); const usadas = [...new Set([...u.matchAll(/url\(\.\/fonts\/([\w-]+\.woff2)\)/g)].map(m => m[1]))], hay = readdirSync('css/fonts'); for (const f of usadas) if (hay.includes(f)) cpSync('css/fonts/' + f, 'entrega/fonts/' + f);
  for (const f of readdirSync('voz')) if (f.endsWith('.mp3')) cpSync('voz/' + f, 'entrega/voz/' + f);
  console.log(`entrega/: index.html (${(u.length / 1024).toFixed(0)} KB), ${readdirSync('entrega/fonts').length} letras y ${readdirSync('entrega/voz').length} grabaciones`);
}
