#!/usr/bin/env python3
"""Graba la narración de la página con una voz sintética y revisa cada grabación transcribiéndola.

    pip install sherpa-onnx numpy
    python3 fuente/narrar.py             graba lo que falte o haya cambiado
    python3 fuente/narrar.py --todo      graba todo otra vez
    python3 fuente/narrar.py --voz 5     otra de las diez voces: de 0 a 4 de mujer, de 5 a 9 de hombre
    python3 fuente/narrar.py vuelta unica  solo esas escenas

Los textos son los atributos data-voz de fuente/pagina.html.
Necesita ffmpeg. La primera vez descarga dos modelos de https://github.com/k2-fsa/sherpa-onnx/releases en ~/.cache/narrar:
la voz Supertonic 3 y el transcriptor Parakeet TDT 0.6B v3. Todo se calcula en tu computadora.

De cada paso se hacen varias tomas, y más si ninguna se entendió completa. Se transcriben, se descartan las que se
entienden peor y se conserva la mejor.
Con --juez carpeta también se compara su naturalidad con UTMOS (requiere torch y torchaudio): la carpeta lleva el
repositorio tarepan/SpeechMOS y su archivo utmos22_strong_step7459_v1.pt.
"""
import argparse, hashlib, html, json, re, subprocess, sys, tarfile, unicodedata, urllib.request
from pathlib import Path
import numpy as np
import sherpa_onnx as so

RAIZ = Path(__file__).resolve().parents[1]; VOZ = RAIZ / 'voz'; INDICE = VOZ / 'indice.json'
NIDO = Path.home() / '.cache' / 'narrar'; ORIGEN = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/'
HABLA, OYE = 'sherpa-onnx-supertonic-3-tts-int8-2026-05-11', 'sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8'
HZ = 44100

def modelo(nombre, grupo):
    d = NIDO / nombre
    if not d.exists():
        NIDO.mkdir(parents=True, exist_ok=True); f = NIDO / (nombre + '.tar.bz2'); print('Descargando', nombre)
        urllib.request.urlretrieve(ORIGEN + grupo + '/' + f.name, f)
        with tarfile.open(f) as t: t.extractall(NIDO, filter='data')
        f.unlink()
    return str(d) + '/'

# ---------- Lo que se dice y cómo se pronuncia ----------
def guion():
    """Los pasos de la página, en orden: [(escena-paso, texto)]."""
    s = (RAIZ / 'fuente/pagina.html').read_text(encoding='utf8'); v = []
    for m in re.finditer(r'<section class="(?:portada|escena|tesis)"[^>]*data-figura="(\w+)".*?</section>', s, re.S):
        v += [(f'{m[1]}-{i}', html.unescape(t)) for i, t in enumerate(re.findall(r'data-voz="([^"]*)"', m[0]))]
    return v

huella = lambda t: hashlib.sha1(t.encode()).hexdigest()[:10]

# Palabras que la voz lee mejor escritas de otra manera.
SUENA = {'Baudot': 'Bodó', 'Bennequin': 'Benkén', 'Shannon': 'Shánon', 'Kelly': 'Keli'}
def americano(t):
    """El modelo lee letra por letra, así que la c y la z se escriben con s, como se pronuncian en México."""
    for a, b in SUENA.items(): t = re.sub(rf'\b{a}\b', b, t)
    for a, b in ((r'sc(?=[eiéí])', 's'), (r'xc(?=[eiéí])', 'cs'), (r'c(?=[eiéí])', 's'), (r'C(?=[eiéí])', 'S'), ('z', 's'), ('Z', 'S')): t = re.sub(a, b, t)
    return t

LETRAS = dict(zip('bcdfghjklmnpqrstvwxyz', 'be ce de efe ge hache jota ka ele eme ene pe cu erre ese te ve doble_u equis ye zeta'.split()))
UNO = ('cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno '
       'veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve').split()
DIEZ = 'x x x treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split()
CIEN = 'x ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'.split()
def numero(n):
    if n < 30: return UNO[n]
    if n < 100: return DIEZ[n // 10] + (' y ' + UNO[n % 10] if n % 10 else '')
    if n < 1000: return 'cien' if n == 100 else CIEN[n // 100] + (' ' + numero(n % 100) if n % 100 else '')
    return ('' if n < 2000 else numero(n // 1000) + ' ') + 'mil' + (' ' + numero(n % 1000) if n % 1000 else '')

def sonido(t):
    """Reduce un texto a cómo suena, para comparar lo escrito con lo transcrito sin que estorbe la ortografía."""
    t = re.sub(r'(\d)[ .,](\d{3})\b', r'\1\2', t); t = re.sub(r'(\d)[.,](\d)', r'\1 punto \2', t)
    t = re.sub(r'\d+', lambda m: f' {numero(int(m[0]))} ', t).lower().replace('%', ' por ciento ').replace('+', ' más ').replace('=', ' igual a ')
    t = re.sub(r'\b([b-df-hj-np-tv-z])\b', lambda m: LETRAS[m[1]], t).replace('ñ', '\x01')
    t = ''.join(c for c in unicodedata.normalize('NFD', t) if unicodedata.category(c) != 'Mn').replace('\x01', 'ñ')
    t = re.sub(r'[^a-zñ]', '', t)
    for a, b in (('ch', 'C'), ('h', ''), ('qu', 'k'), ('sc(?=[ei])', 's'), ('xc(?=[ei])', 'ks'), ('c(?=[ei])', 's'), ('z', 's'), ('c', 'k'), ('gu(?=[ei])', 'G'), ('g(?=[ei])', 'j'),
                 ('G', 'g'), ('v', 'b'), ('ll', 'y'), ('x', 'ks'), ('w', 'u'), ('y(?![aeiou])', 'i')): t = re.sub(a, b, t)
    return re.sub(r'(.)\1+', r'\1', t)

def errores(dicho, oido):
    """Cuántos sonidos hay que cambiar para pasar de uno al otro."""
    a, b = sonido(dicho), sonido(oido); p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return p[-1]

# ---------- Hablar y escuchar ----------
def boca():
    d = modelo(HABLA, 'tts-models')
    m = so.OfflineTtsSupertonicModelConfig(duration_predictor=d + 'duration_predictor.int8.onnx', text_encoder=d + 'text_encoder.int8.onnx', vector_estimator=d + 'vector_estimator.int8.onnx',
                                           vocoder=d + 'vocoder.int8.onnx', tts_json=d + 'tts.json', unicode_indexer=d + 'unicode_indexer.bin', voice_style=d + 'voice.bin')
    t = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=m, num_threads=2, provider='cpu'), max_num_sentences=1))
    def di(texto, voz, pasos=8):
        g = so.GenerationConfig(); g.sid = voz; g.speed = 1.0; g.num_steps = pasos; g.silence_scale = 1.0; g.extra = {'lang': 'es'}
        a = t.generate(americano(texto), g); assert a.sample_rate == HZ; return np.array(a.samples, dtype=np.float32)
    return di

def oido():
    d = modelo(OYE, 'asr-models')
    r = so.OfflineRecognizer.from_transducer(encoder=d + 'encoder.int8.onnx', decoder=d + 'decoder.int8.onnx', joiner=d + 'joiner.int8.onnx', tokens=d + 'tokens.txt', num_threads=2, model_type='nemo_transducer')
    def oye(a):
        n = len(a) * 16000 // HZ; k = np.hanning(9); k /= k.sum()
        x = np.interp(np.arange(n) * HZ / 16000, np.arange(len(a)), np.convolve(a, k, 'same')).astype(np.float32)
        s = r.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(3200, np.float32), x, np.zeros(6400, np.float32)])); r.decode_stream(s); return s.result.text.strip()
    return oye

def juez(carpeta):
    if not carpeta: return lambda a: 0.0
    import torch
    sys.path.insert(0, str(Path(carpeta) / 'SpeechMOS')); from speechmos.utmos22.strong.model import UTMOS22Strong
    m = UTMOS22Strong(); m.load_state_dict(torch.load(next(Path(carpeta).glob('*utmos*.pt')), map_location='cpu', weights_only=True)); m.eval()
    def nota(a):
        with torch.no_grad(): return float(m(torch.tensor(a / max(1e-6, np.abs(a).max()) * .9)[None], HZ)[0])
    return nota

def arregla(a):
    """Quita el silencio de las orillas y deja todas las grabaciones al mismo volumen."""
    h = HZ // 100; n = len(a) // h; e = np.sqrt((a[:n * h].reshape(n, h) ** 2).mean(1)); vivo = np.flatnonzero(e > e.max() * .02)
    a = a[max(0, vivo[0] - 8) * h:min(n, vivo[-1] + 18) * h].copy()
    n = len(a) // h; e = np.sqrt((a[:n * h].reshape(n, h) ** 2).mean(1)); a *= .11 / np.sqrt((e[e > e.max() * .1] ** 2).mean())
    pico = np.abs(a).max(); a = np.tanh(a / .84) * .84 if pico > .84 else a
    r = np.linspace(0, 1, HZ // 100); a[:len(r)] *= r; a[-len(r):] *= r[::-1]; return a

def guarda(a, f):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(HZ), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-ar', '32000', '-b:a', '48k', str(f)],
                   input=a.astype(np.float32).tobytes(), check=True)

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('figuras', nargs='*'); p.add_argument('--todo', action='store_true'); p.add_argument('--voz', type=int, default=0); p.add_argument('--tomas', type=int, default=3); p.add_argument('--juez')
    o = p.parse_args()
    VOZ.mkdir(exist_ok=True)
    pasos = guion(); indice = json.loads(INDICE.read_text()) if INDICE.exists() else {}; claves = {k for k, _ in pasos}
    for f in VOZ.glob('*.mp3'):
        if f.stem not in claves: f.unlink()
    indice = {k: v for k, v in indice.items() if k in claves}
    falta = [(k, t) for k, t in pasos if (k.rsplit('-', 1)[0] in o.figuras if o.figuras else o.todo or indice.get(k, [0, ''])[1] != huella(t) or not (VOZ / f'{k}.mp3').exists())]
    print(f'{len(pasos)} pasos, {len(falta)} por grabar')
    if falta:
        di, oye, nota = boca(), oido(), juez(o.juez); dudas = []
        for n, (k, t) in enumerate(falta, 1):
            tomas = []; limpio = 99
            while len(tomas) < o.tomas or limpio and len(tomas) < 3 * o.tomas:
                a = arregla(di(t, o.voz)); que = oye(a); tomas.append((errores(t, que), -nota(a), que, a)); limpio = min(x[0] for x in tomas)
            e, m, que, a = min((x for x in tomas if x[0] == limpio), key=lambda x: x[1])
            guarda(a, VOZ / f'{k}.mp3'); indice[k] = [round(len(a) / HZ, 2), huella(t)]
            INDICE.write_text('{\n' + ',\n'.join(f'"{c}":{json.dumps(indice[c])}' for c, _ in pasos if c in indice) + '\n}\n')
            if e > max(3, .03 * len(sonido(t))): dudas.append(f'{k}: {e} sonidos distintos\n   dice   {t}\n   se oye {que}')
            if n % 10 == 0 or n == len(falta): print(f'{n} de {len(falta)}', flush=True)
        if dudas: print('\nConviene escuchar estas grabaciones:\n' + '\n'.join(dudas))
    print(f'{sum(v[0] for v in indice.values()) / 60:.1f} minutos, {sum(f.stat().st_size for f in VOZ.glob("*.mp3")) / 1e6:.1f} MB')

if __name__ == '__main__': main()
