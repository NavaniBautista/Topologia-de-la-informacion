/* La voz. Cuenta la página y va pasando sola de un paso al siguiente.
   Si alguien se adelanta o regresa mientras suena, la voz lo sigue. Cada grabación está en voz/<escena>-<paso>.mp3. */
'use strict';
(() => {
  const boton = document.querySelector('.oir'); if (!boton || typeof Audio !== 'function') return;
  const pasos = [], clave = new Map(); for (const s of document.querySelectorAll('[data-figura]')) (s.dataset.voz ? [s] : [...s.querySelectorAll('[data-voz]')]).forEach((p, i) => { pasos.push(p); clave.set(p, `${s.dataset.figura}-${i}`); });
  const a = new Audio(); a.preload = 'auto'; let suena = false, cual = null, reloj = 0; const letrero = boton.querySelector('span');
  const pinta = () => { boton.setAttribute('aria-pressed', suena); boton.setAttribute('aria-label', suena ? 'Pausar la voz' : 'Escuchar la explicación'); letrero.textContent = suena ? 'Pausar' : 'Escuchar'; };
  const calla = () => { suena = false; clearTimeout(reloj); a.pause(); pinta(); };
  const di = p => { clearTimeout(reloj); cual = p; a.src = `./voz/${clave.get(p)}.mp3`; a.play().catch(e => { if (e.name !== 'AbortError') calla(); }); };
  // Donde toca jugar se espera un poco más antes de seguir.
  a.addEventListener('ended', () => { clearTimeout(reloj); if (!suena) return; const s = pasos[pasos.indexOf(cual) + 1]; if (!s) return calla(); reloj = setTimeout(() => { Papel.ve(s); di(s); }, cual.querySelector('.tablero') || cual.dataset.juega !== undefined ? 5000 : 700); });
  a.addEventListener('error', () => { if (suena && a.src) calla(); });
  document.addEventListener('paso', e => { if (!suena || e.detail === cual || !clave.has(e.detail)) return; clearTimeout(reloj); reloj = setTimeout(() => { if (suena) di(e.detail); }, 450); });
  boton.addEventListener('click', () => { if (suena) return calla(); suena = true; pinta(); const p = Papel.actual && clave.has(Papel.actual) ? Papel.actual : pasos[0]; if (p === cual && a.currentTime && !a.ended) a.play(); else { Papel.ve(p); di(p); } });
  boton.hidden = false; pinta();
})();
