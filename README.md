# Topología de la información mediante la cohomología de los topos

Material para estudiar la tesis de maestría de **Alexandre Bestandji**, dirigida por **Daniel Bennequin** en Sorbonne Université, curso 2024–2025. La versión de referencia está fechada el 6 de enero de 2026.

## Tesis y traducción

| Documento | Idioma | Extensión |
| --- | --- | --- |
| [Topologie de l’Information par la cohomologie des Topos](tesis/tesis-fr.pdf) | Francés, original | 83 páginas |
| [Topología de la Información mediante la cohomología de los Topos](traduccion/tesis-es-MX.pdf) | Español de México, traducción de Neocats | 83 páginas |
| [Fuentes de la traducción](traduccion/fuentes-latex.zip) | LaTeX, con imágenes y fuentes matemáticas | ZIP |

La traducción es independiente y no fue revisada por el autor. Conserva la numeración, la paginación y las erratas de contenido del original. La [ficha del seminario de la EPFL](https://memento.epfl.ch/event/information-topology-through-topos-cohomology-2/) ofrece un enlace al [documento de referencia](https://drive.google.com/file/d/1C4F2XrVpvbKuem9WGmIVTn8aQ4yt7AjK/view?usp=sharing).

## Cómo comparar las ediciones

La portada ocupa la primera hoja sin número. La página impresa 5 corresponde a la hoja 6 del visor en ambos PDF. Para cotejar los 159 enunciados, el [inventario](curso/contenido/numeracion.json) identifica el tipo, la página impresa y si la memoria trae una demostración marcada.

El comando `python3 verificar.py` requiere MuPDF (`mutool`) y comprueba los dos documentos, la numeración de sus páginas y la presencia de cada enunciado en su ubicación. Para compilar la traducción, descomprime las fuentes y ejecuta `bash build.sh` con pdfLaTeX instalado.

## Créditos y uso

El trabajo académico original pertenece a Alexandre Bestandji. Los créditos de la traducción corresponden a Neocats. Este repositorio conserva las atribuciones de cada obra y no añade una licencia de reutilización a la tesis ni a la traducción.
