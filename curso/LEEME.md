# Topología de la información

Curso en español de México basado en la tesis de maestría de Alexandre Bestandji, dirigida por Daniel Bennequin en Sorbonne Université. El punto de partida es la versión del 6 de enero de 2026 y la traducción no oficial de Neocats. Los textos didácticos, las notas de precisión, las figuras y los ejercicios son una adaptación independiente.

El [curso publicado](https://navanibautista.github.io/Topologia-de-la-informacion/) tiene 26 lecciones, 159 enunciados con su número y página originales, 27 figuras interactivas, 26 ejercicios con pista y solución, un problema de síntesis y una sección sobre las preguntas abiertas de la tesis. Los 46 argumentos y soluciones contienen 146 pasos. El título de cada argumento indica si se trata de una demostración, un esquema o una explicación.

## Para leer o publicar

- Abre `dist/index.html` en un navegador actual. Los scripts y tipografías están incluidos. La búsqueda se abre con la tecla `/` y se cierra con Escape.
- En una figura, usa **Ampliar** para mover los controles en una vista más grande. Las flechas izquierda y derecha recorren los ejemplos. En una demostración, **Paso a paso** permite avanzar con las flechas, ir al primer paso con Inicio y al último con Fin.
- El PDF `dist/Cuaderno-Bestandji.pdf` contiene las láminas en su estado inicial y el solucionario al final.
- Cada enunciado contiene dos enlaces a la misma página de las ediciones en español y francés. Ambos PDF están en `dist/lecturas/`. El visor cuenta la portada como la primera hoja.
- Para publicar en la raíz o en un subdirectorio, usa el contenido de `dist` manteniendo las carpetas. El archivo `index.html` debe quedar en el primer nivel del directorio servido. El ZIP de publicación ya tiene esa estructura.
- Las respuestas correctas y la última lección se guardan en el navegador. No se utilizan cuentas, analítica, cookies de seguimiento ni conexión a bases de datos. Los enlaces bibliográficos sí llevan a otros sitios.

## Edición local

Si descargaste el repositorio, empieza con `node construir.mjs` desde la raíz. El comando prepara `curso/dist/` con los recursos de `docs/`, construye el HTML y genera la copia sin conexión. Para las instrucciones de esta sección, entra en `curso/`. Si descargaste el ZIP editable, `dist/` ya viene preparado.

Los archivos `contenido/*.curso` son texto UTF-8. `contenido/numeracion.json` conserva clase de enunciado, página impresa e indicación de demostración. Las preguntas de lectura, explicaciones y pistas de las figuras se editan en `contenido/apoyos.txt`. Los módulos de las figuras y la navegación están en `componentes/`. Los estilos y las tipografías están en `dist/css/`. Conserva esta carpeta al reconstruir.

La compilación de la página solo necesita Node.js moderno con `node:zlib.crc32`. Se probó con Node 26. KaTeX 0.16.28 se incluye en `herramientas/` con su licencia. Desde la carpeta del proyecto, ejecuta

```sh
node editar.mjs
node publicar.mjs
```

El primer comando comprueba la secuencia de los 159 enunciados y genera `dist/index.html` y `dist/js/curso.js`. El segundo prepara `.vistas/entrega/Curso-Bestandji.html`, un archivo autónomo que incorpora el cuaderno y ambas ediciones de la tesis. Ambos comandos funcionan sin instalar paquetes ni conectarse a la red. El nombre `publicar.mjs` se refiere a la preparación del archivo local. El envío al alojamiento es un paso independiente.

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

## Pruebas y cuaderno

`npm test` ejecuta las pruebas numéricas, las de las láminas, el contraste de sus etiquetas y los parámetros de la portada sin descargar paquetes. Para revisar la estructura HTML, los enlaces, el almacenamiento y los eventos de la interfaz, instala las dependencias de desarrollo con `npm install` y ejecuta `npm run test:html` tras construir el archivo autónomo. Estas pruebas usan una representación del documento en Node.

Para revisar la interfaz en un navegador real, `python3 pruebas/vista.py` utiliza Playwright con Chromium. Requiere una instalación funcional de ambos. Se puede indicar una dirección publicada con la variable `CURSO_URL`. Las capturas de revisión se guardan en `.vistas/`.

Si modificas el contenido, genera el cuaderno actualizado con `python3 pruebas/imprimir.py`. Requiere Python 3, librsvg 2, Cairo, las familias Lato y Latin Modern, pdfLaTeX con soporte de español, los paquetes indicados en `pruebas/cuaderno.tex` y MuPDF (`mutool`). El script coteja las referencias impresas, los ejercicios, las láminas y los márgenes. A continuación, `python3 pruebas/entregar.py` reúne las dos versiones, los dos ZIP y las sumas de comprobación en `.vistas/entrega/`.

## Materiales de terceros

Los avisos de licencia de KaTeX, Latin Modern y Figtree se encuentran en `dist/css/`. Las referencias académicas y la atribución de la inspiración visual a [HilbNets](https://pub.sakana.ai/hilbnets/) están en la sección de fuentes del curso.
