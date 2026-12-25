<p align="center"><a href="https://navanibautista.github.io/Topologia-de-la-informacion/plata/"><img src="imagenes/portada.gif" width="100%" alt="Cien tiras de papel de colores crecen o se encogen con cada volado hasta formar una loma con la cima en veinte por ciento."></a></p>

# La información es plata

**[Abrir la página](https://navanibautista.github.io/Topologia-de-la-informacion/plata/)** · **[Leer la tesis en español](https://navanibautista.github.io/Topologia-de-la-informacion/lecturas/tesis-es-MX.pdf)** · [Tomar el curso](https://navanibautista.github.io/Topologia-de-la-informacion/)

Cada bit que tú sabes y el precio no, duplica tu dinero una vez. La página muestra por qué, cuánto conviene apostar y por qué casi todos pierden. Se puede leer, tocar o escuchar.

La base es la tesis de maestría de Alexandre Bestandji, [«Topología de la Información mediante la cohomología de los Topos»](https://navanibautista.github.io/Topologia-de-la-informacion/lecturas/tesis-es-MX.pdf), dirigida por Daniel Bennequin en Sorbonne Université y traducida por NeoCats.

<a href="https://navanibautista.github.io/Topologia-de-la-informacion/lecturas/tesis-es-MX.pdf"><img src="imagenes/hojas.gif" width="100%" alt="Las 83 hojas de la tesis como tiras de papel de colores, tan altas como lo que traen escrito. Ocho son doradas, están numeradas y se encienden una por una."></a>

Cada tira es una hoja de la tesis. Las ocho doradas son las que usa la página, y ahí mismo hay una liga a cada una.

<table>
  <tr>
    <td width="50%"><img src="imagenes/loma.gif" alt="Una loma de papel gira y se vuelve una sierra. Su filo sube con lo que se sabe de la moneda."></td>
    <td width="50%"><img src="imagenes/vuelta.gif" alt="Tres torres de monedas unidas por rampas. Al subir y bajar las torres el escalón cambia de lugar y no desaparece."></td>
  </tr>
  <tr>
    <td valign="top"><h3>La cima es información</h3>Cada moneda tiene una apuesta que crece más rápido que las demás. Lo que crece mide exactamente lo que le falta a la moneda para ser un misterio completo.</td>
    <td valign="top"><h3>El dinero gratis es una clase</h3>Pesos, dólares, euros y de regreso a pesos. Lo que sobra al dar la vuelta no se quita con ningún acomodo de valores. Es una clase de cohomología, y la <a href="https://navanibautista.github.io/Topologia-de-la-informacion/lecturas/tesis-es-MX.pdf#page=5">página 4</a> cuenta qué mide eso.</td>
  </tr>
  <tr>
    <td><img src="imagenes/cadena.gif" alt="Un móvil de papel con cuatro caballos cambia de forma al cambiar el orden de las preguntas. La suma sigue en 1.75."></td>
    <td><img src="imagenes/unica.gif" alt="Una hoja arrugada se aplana mientras una curva de precios aprende. Al final la curva es la entropía."></td>
  </tr>
  <tr>
    <td valign="top"><h3>Reinvertir es sumar</h3>Un pitazo vale lo mismo de un jalón, por partes y en cualquier orden. Es la ecuación de 1-cociclo, en la <a href="https://navanibautista.github.io/Topologia-de-la-informacion/lecturas/tesis-es-MX.pdf#page=49">página 48</a>.</td>
    <td valign="top"><h3>La única tarifa</h3>Una lista de precios aprende sola a no regalar dinero y termina siendo la entropía. Es el teorema 3.32, en la <a href="https://navanibautista.github.io/Topologia-de-la-informacion/lecturas/tesis-es-MX.pdf#page=53">página 52</a>.</td>
  </tr>
</table>

Al final hay ocho preguntas para medir qué tan bien te conoces, las cuentas de la calle, el código y las demostraciones completas.

Esto es matemática, no asesoría financiera.

## En tu computadora

Descarga el repositorio y abre `docs/plata/index.html`. Funciona sin internet y sin instalar nada. Los comandos se escriben desde `docs/plata`.

Cuánto apostar, qué tan rápido crece el dinero y la tarifa que no regala nada caben en 38 renglones de Python. Solo piden NumPy.

```sh
python python/plata.py
```

Con [Node](https://nodejs.org) 22 o más nuevo puedes cambiar la página y comprobarla.

```sh
npm run ver          # la abre en http://127.0.0.1:8000/
npm run construir    # arma index.html después de cambiar fuente/pagina.html
npm test             # vuelve a hacer las cuentas de las que sale cada cifra
```

## Qué hay en cada carpeta

| Dónde | Qué es |
| --- | --- |
| [`fuente/pagina.html`](fuente/pagina.html) | El texto de la página, con las fórmulas en LaTeX. `index.html` se genera a partir de este |
| [`js/`](js) | Una figura por archivo. [`papel.js`](js/papel.js) tiene el papel, las monedas y la fórmula de cuánto apostar |
| [`python/plata.py`](python/plata.py) | Las tres ideas en 38 renglones |
| `voz/` | La narración. La graba [`fuente/narrar.py`](fuente/narrar.py) |
| `pruebas/` | Las comprobaciones |

## Fuentes

Los teoremas y sus demostraciones están en «Con todo rigor», al final de la página. Los datos salen de aquí.

- Kelly, [A New Interpretation of Information Rate](https://homepage.sns.it/marmi/esameIUE/kelly.pdf), 1956.
- Baudot y Bennequin, [The Homological Nature of Entropy](https://mdpi.com/1099-4300/17/5/3253), 2015.
- Haghani y Dewey, [Rational Decision-Making under Uncertainty](https://arxiv.org/abs/1701.01427), 2016. Las 61 personas con la moneda de 60 %.
- Fenn y otros, [The Mirage of Triangular Arbitrage in the Spot Foreign Exchange Market](https://arxiv.org/abs/0812.0913), 2009. Cuánto duran los huecos.
- S&P Dow Jones, [SPIVA Latinoamérica, mediados de 2026](https://www.spglobal.com/spdji/es/documents/spiva/spiva-latin-america-mid-year-2026-es.pdf). Los fondos mexicanos contra el índice.
- Chague, De-Losso y Giovannetti, [Day Trading for a Living?](https://ssrn.com/abstract=3423101), 2020.
- Banco de México, [informe anual 2025 de la Ley para la Transparencia y Ordenamiento de los Servicios Financieros](https://gaceta.diputados.gob.mx/PDF/66/2026/sep/Banxico-20260914.pdf). Lo que cobran las tarjetas.

Las letras y los programas de otras personas están en [LICENCIAS-DE-TERCEROS.md](LICENCIAS-DE-TERCEROS.md).
