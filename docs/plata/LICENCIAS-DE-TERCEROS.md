# Licencias de terceros

Esto es lo que el repositorio incluye y no fue escrito para él.

| Qué | Dónde está | De quién es | Licencia |
| --- | --- | --- | --- |
| KaTeX | `css/katex.min.css`, `css/fonts/KaTeX_*`, `fuente/katex.mjs` | Khan Academy y colaboradores | [MIT](css/LICENCIA-KATEX.txt) |
| Saira Stencil One | `css/fonts/saira-stencil.woff2` | The Saira Project Authors, Omnibus-Type | [SIL OFL 1.1](css/OFL-Saira-Stencil.txt) |
| Archivo | `css/fonts/archivo.woff2` | The Archivo Project Authors, Omnibus-Type | [SIL OFL 1.1](css/OFL-Archivo.txt) |

## Con qué se grabó la voz

Las grabaciones de `voz/` se generaron para esta página con modelos que no están en el repositorio. `fuente/narrar.py` los descarga si hacen falta.

| Qué | De quién es | Licencia |
| --- | --- | --- |
| [Supertonic 3](https://github.com/supertone-inc/supertonic), la voz | Supertone Inc. | Pesos con BigScience Open RAIL-M y código con MIT. Pide decir que la voz es generada por una máquina, y la página lo dice |
| [Parakeet TDT 0.6B v3](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3), el que transcribe para revisar | NVIDIA | CC BY 4.0 |
| [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx), que hace funcionar los dos anteriores | k2-fsa | Apache 2.0 |
