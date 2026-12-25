// Abre el repositorio en http://127.0.0.1:8000/ para ver la página mientras se cambia.   npm run ver
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../', import.meta.url)), TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.gif': 'image/gif', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
createServer(async (q, r) => {
  const f = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); const ruta = join(raiz, f.endsWith('/') ? f + 'index.html' : f);
  try { if (!ruta.startsWith(raiz)) throw 0; const b = await readFile(ruta); r.writeHead(200, { 'content-type': TIPO[extname(ruta)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); } catch { r.writeHead(404); r.end('No está'); }
}).listen(+process.env.PORT || 8000, '127.0.0.1', () => console.log('Abre http://127.0.0.1:' + (process.env.PORT || 8000) + '/'));
