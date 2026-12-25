# Topología de la información

Curso en español de México basado en la tesis de maestría de Alexandre Bestandji, dirigida por Daniel Bennequin en Sorbonne Université. El punto de partida es la versión del 6 de enero de 2026 y la traducción no oficial de Neocats. Los textos didácticos, las notas de precisión, las figuras y los ejercicios son una adaptación independiente.

El [curso publicado](https://navanibautista.github.io/Topologia-de-la-informacion/) tiene 26 lecciones y 159 enunciados con su número y página originales. Cada lección incluye una figura animada con su relato, controles, un reto y un ejercicio con pista y solución. Las 26 figuras suman 153 pasos. La portada y el juego de las ocho cajas completan 28 figuras y 27 retos. Hay además un mapa con cuatro rutas de estudio, un problema de síntesis y una sección sobre las preguntas abiertas de la tesis. Los 46 argumentos y soluciones contienen 146 pasos. El título de cada argumento indica si se trata de una demostración, un esquema o una explicación.

## Para leer

- Abre `docs/index.html` en un navegador actual. Los scripts y las tipografías están incluidos. La búsqueda se abre con la tecla `/` y se cierra con Escape.
- Pulsa ▶ para ver la explicación de una figura. Las flechas avanzan un paso y la barra permite saltar a cualquiera. Después usa los controles o arrastra los puntos con un aro. El reto se comprueba solo.
- **Ampliar** muestra la figura en grande. Allí las flechas del teclado recorren la explicación. En una demostración, **Paso a paso** permite avanzar con las flechas, ir al primer paso con Inicio y al último con Fin.
- El botón de la bocina aparece si el navegador tiene una voz en español. `1×` cambia la velocidad. Quien pide menos movimiento en su sistema ve cada paso como un cuadro fijo.
- Las ligas con una moneda de plata llevan a la misma idea en [La información es plata](https://navanibautista.github.io/Topologia-de-la-informacion/plata/).
- Cada enunciado enlaza la misma página de las ediciones en español y francés. El visor cuenta la portada como la primera hoja.
- El avance, la última lección y el tema se guardan en el navegador. No se utilizan cuentas, analítica, cookies de seguimiento ni bases de datos. Los enlaces bibliográficos sí llevan a otros sitios.

## Edición local

Solo hace falta Node.js 22.15 o posterior. KaTeX 0.16.28 se incluye en `herramientas/` con su licencia y no hay que instalar paquetes ni conectarse a la red. Desde la raíz del repositorio:

```sh
node construir.mjs               # escribe docs/index.html y docs/js/curso.js
node construir.mjs --comprobar   # no escribe, solo confirma que docs/ está al día y que no hay ligas rotas entre las dos páginas
node desplegar.mjs --simular     # muestra qué se subiría a GitHub
node desplegar.mjs               # sube main y publica docs/ en gh-pages
```

`construir.mjs` también deja en `curso/.vistas/entrega/Curso-Bestandji.html` un archivo autónomo con ambas ediciones de la tesis.

| Archivo | Qué contiene |
| --- | --- |
| `contenido/*.curso` | Lecciones, enunciados, demostraciones y ejercicios |
| `contenido/guiones.txt` | Relato y reto de cada figura |
| `contenido/apoyos.txt` | Pregunta de lectura, desarrollo y pista de cada lección |
| `contenido/plata.txt` | Figuras que también se ven con dinero y la escena a la que lleva cada una |
| `contenido/numeracion.json` | Clase de enunciado, página impresa e indicación de demostración |
| `componentes/` | Escenas de las figuras, reproductor, portada, juego, mapa y navegación |
| `../docs/css/curso.css` | Estilos de los dos temas. Es la única copia |
| `../docs/plata/` | «La información es plata», con su texto, su código, su voz y sus pruebas. Tiene su propio [README](../docs/plata/README.md) |

## Cómo está escrito el contenido

| Marca al principio del renglón | Significado |
| --- | --- |
| `#` y `##` | Capítulo y lección |
| `###` y `~` | Subtítulo y entrada al tema |
| `@` o `@+` | Enunciado plegado o abierto inicialmente |
| `@/` | Fin del enunciado |
| `>` y `>/` | Inicio y final de una demostración o solución |
| `+` | Título de un paso dentro del argumento |
| `=` | Matemática en bloque. El número original se añade después de dos puntos dobles |
| `%` | Identificador de figura, título y pie |
| `?` | Pregunta, tres opciones, respuesta desde cero y explicación |
| `!` y `:` | Nota de precisión y nota al margen |
| `&` | Referencia |

Los campos se separan con una barra vertical rodeada de espacios. Para las fórmulas dentro de una frase se usan signos de dólar. Los enlaces a enunciados usan el formato `[Teorema 3.32](#r3.32)`. Las notas nuevas deben distinguirse de las afirmaciones de la tesis.

En `guiones.txt` cada figura empieza con `# nombre`. Sigue un renglón `- Título | Texto` por cada paso de la animación y uno `* Reto | Lo que se dice al lograrlo`. El mismo texto se muestra, se lee en voz alta y se imprime en el cuaderno.

## Cómo se escribe una escena

Una escena es una función del estado. No guarda nada entre cuadros, así que cualquier instante se puede recorrer, imprimir y comprobar.

```js
const ejemplo=scene({
 params:[range('p','Probabilidad p',0,1,.01)],   // controles
 start:{p:.5,curva:0},                            // estado inicial
 free:{curva:1},                                  // lo que se ve completo al explorar
 poster:1,                                        // paso que se muestra antes de empezar. rest cambia algún detalle
 beats:[                                          // un tramo por renglón del relato
  {ms:1500,to:{curva:1}},
  {ms:2600,to:{p:.9}}
 ],
 draw:({p,curva})=>[frame('Título',svg1,'Pie'),frame('Título',svg2,'Pie')],
 read:({p})=>`El valor es <b>${bits(h2(p))}</b>.`,
 goal:({p})=>Math.abs(h2(p)-.5)<.01               // condición del reto
});
```

- Cada lámina mide 420 por 300. `dibujo.js` tiene las primitivas y los colores `C`, que cambian con el tema.
- `win` limita una variable a una parte del paso. Una función en `to` describe movimientos de ida y vuelta, y `still` elige el cuadro que ve quien pide menos movimiento.
- `handles` declara puntos que se arrastran, `spots` zonas que se pulsan y `action` un experimento que se lanza con un botón.
- El azul y el morado se eligieron para que también se distingan con daltonismo. `npm test` lo comprueba junto con el contraste.
- `node pruebas/hoja.mjs entropia binary > .vistas/hoja.html` muestra todos los pasos de una escena en una sola página. Añade `--noche` o `--medio` para ver el otro tema o los cuadros intermedios.

## Pruebas y cuaderno

Desde la carpeta `curso/`:

- `npm test` recorre las escenas cuadro por cuadro en los dos temas, compara los modelos con cálculos independientes, mide el contraste y busca una solución para cada reto. No descarga paquetes.
- `npm run test:html` revisa la estructura, los enlaces y la copia autónoma. Antes instala las dependencias de desarrollo con `npm install`.
- `npm run test:navegador` usa el sitio en Chrome con Playwright. Recorre las explicaciones, mueve todos los controles, resuelve los retos y los ejercicios, y revisa cinco anchos de pantalla en claro y de noche.
- `python3 pruebas/imprimir.py` arma un cuaderno para imprimir en `.vistas/Cuaderno-Bestandji.pdf` y coteja referencias, ejercicios, láminas y márgenes. No se publica en el sitio. Requiere Python 3 con `pymupdf` y `playwright`, Chrome o Chromium y pdfLaTeX con soporte de español.
- `python3 pruebas/entregar.py` reúne la copia autónoma, dos ZIP y las sumas de comprobación en `.vistas/entrega/`.
- `python3 ../ilustrar.py` filma las animaciones del README. Requiere además ffmpeg.

## Materiales de terceros

Los avisos de licencia de KaTeX, Latin Modern y Figtree se encuentran en `docs/css/`. Las referencias académicas y la atribución de la inspiración visual a [HilbNets](https://pub.sakana.ai/hilbnets/) están en la sección de fuentes del curso.
