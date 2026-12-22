# Portafolio de diseño — Javi Molin

Sitio estático (HTML, CSS y JavaScript, sin instalación ni compilación) con forma de escritorio: carpetas, ventanas y cada proyecto presentado en láminas.

Para verlo en tu computador, abre `index.html` con doble clic.

## Dónde vive

- Repositorio: `javi-molin/portafolio`. Publicado con GitHub Pages en **https://molin.cl** (archivo `CNAME`).
- Cada cambio que llega a `main` se publica solo en uno o dos minutos.

## Qué hay en cada archivo

| Archivo | Qué contiene |
|---|---|
| `index.html` | El escritorio: barra superior, carpetas, nota de presentación, piezas sueltas y rótulo. |
| `assets/css/style.css` | Todo el diseño. Los colores y tipografías están al inicio, en `:root`. |
| `assets/js/app.js` | Las ventanas, la navegación y el fondo animado e interactivo. |
| `assets/js/data.js` | El contenido: los 12 proyectos con sus textos, créditos y piezas, y el perfil. |
| `assets/img/` | El cursor y el retrato. |
| `muralia/biblioteca.html` | La biblioteca gráfica interactiva de Muralia, enlazada desde su proyecto. |
| `assets/compartir.jpg` | La imagen que aparece al compartir el link (1200 × 630). |
| `mini/` | Miniaturas livianas (200 px) de cada pieza, con la misma ruta que en `img1/`, `img2/` e `img3/`. Si agregas una pieza nueva, agrega también su miniatura. |
| `assets/fonts/` | Las tipografías (Geist, Geist Mono, Pixelify Sans, Jersey 10 y Poppins), incluidas en el sitio. |
| `img1/`, `img2/`, `img3/` | Las piezas de los proyectos, una carpeta por proyecto. |
| `video/` | Los videos de las piezas animadas. |
| `cv/CV-Javi-Molin.pdf` | El currículum que se descarga. |

## Generador de CV (`/generador/`)

Página de uso personal, sin enlace desde el sitio y marcada para que Google no la indexe. No tiene clave: quien conozca la dirección puede abrirla, pero solo muestra información profesional y de contacto que ya es pública en el sitio y el CV. El aviso que se pega no sale del navegador.

- `assets/js/cv-base.js`: la información real de Javi, los temas que puede respaldar y los términos que reconoce. Nunca se agrega algo que no haya hecho.
- `generador/generador.js`: lee el aviso, busca los términos, reordena el CV y lo ajusta a una página.
- `generador/lector.js`: lee un aviso desde su enlace. Prueba, en orden: la API pública de la plataforma (Greenhouse, Lever, Ashby, SmartRecruiters), la versión pública de LinkedIn, los datos estructurados del aviso (schema.org JobPosting), el bloque que sigue a "Descripción de la oferta" y, al final, el texto de la página. Para leer otros sitios usa r.jina.ai y api.allorigins.win, que solo reciben el enlace del aviso. Indeed bloquea la lectura: ahí se pega el texto.
- `generador/buscador.js`: buscador de empleo en vivo. Una pieza por plataforma (LinkedIn, Computrabajo, Laborum, Chiletrabajos y Get on Board) con sus pedidos y su lector de resultados; si una falla, las demás siguen y se ofrece abrir esa búsqueda a mano. Indeed, Trabajando y la Bolsa Nacional de Empleo solo tienen enlace. El orden sale de `busqueda` en `assets/js/cv-base.js`: el cargo pesa hasta 60 puntos, los temas del CV en el aviso hasta 25, la fecha hasta 10 y el lugar ±. Idiomas y habilidades blandas no suman. "Postulé" y "Descartar" se guardan en el navegador.
- Cada plataforma tiene dos formas de leerse (texto ya cargado y página completa); si una falla o no trae avisos, usa la otra. En el navegador real, la página completa a veces no llega: por eso LinkedIn y Computrabajo parten por el texto.
- Avisos repetidos: se juntan si tienen el mismo cargo y la misma empresa. Con empresa oculta ("Confidencial"), solo si también coincide la comuna; si hay duda, se muestran los dos.
- LinkedIn a veces responde con una verificación contra robots. No se intenta saltarla: el buscador lo informa y ofrece abrir la búsqueda en LinkedIn.
- Plataformas probadas el 21-12-2026: LinkedIn, Laborum, Computrabajo, Chiletrabajos, Get on Board, Greenhouse, Ashby y SmartRecruiters. Si una plataforma cambia su página y deja de leerse, el generador lo dice y pide pegar el texto.
- Al cambiar un archivo del generador, sube el número `?v=` en `generador/index.html` para que el navegador no use la versión guardada.
- Si cambia un dato del CV, hay que cambiarlo en tres lugares: `assets/js/cv-base.js`, `perfil` en `assets/js/data.js` y `cv/CV-Javi-Molin.pdf`.

## Cambios frecuentes

- **Color de las carpetas:** en `style.css`, cambia `--acento`.
- **Colores del fondo:** en `app.js`, edita la lista `paletas`. Cada clic en el escritorio pasa a la siguiente.
- **Texto de la nota:** está en `index.html`, dentro de `<aside class="nota">`.
- **Carrusel de destacadas:** en `assets/js/app.js`, la lista `DESTACADAS`. Cada entrada dice proyecto, sección y pieza (contadas desde 1) y una etiqueta. Arriba de la lista están las cuatro condiciones para que una pieza entre.
- **Enlace directo a una pieza:** `#p/proyecto/sección/pieza`, por ejemplo `#p/dia-del-nino/7/1`.
- **Página web dentro del visor:** en `data.js`, agrega `"web": "ruta/a/la/pagina.html"` a una pieza; se muestra incrustada y `src` queda como miniatura.
- **Portadas de proyecto:** `img3/portadas/`, una por proyecto, al tamaño del visor (2400 × 1644). Son la primera pieza de cada caso.
- **Enlace a un sitio en vivo:** en `data.js`, agrega `"enlace": {"url": "…", "texto": "…"}` a la sección.
- **Textos de un proyecto:** en `data.js`, busca el proyecto por su `slug`.
- **Currículum:** reemplaza `cv/CV-Javi-Molin.pdf` por el nuevo con el mismo nombre.

## Créditos

Las fotos de modelos y producto son material de las marcas; el diseño, la composición y los originales son de Javi Molin, salvo donde se indica otra autoría. Los créditos de cada proyecto aparecen en su ficha.

## Palabras agregadas a mano (generador)
- En "Las pide y no están en tu información", cada palabra es un botón: al tocarla se suma al CV en Programas, Habilidades, Idiomas u "Otros datos" (licencia de conducir).
- Se guardan en el navegador (`localStorage` `cv-agregadas`) y valen para los próximos avisos; se quitan en "Agregadas por ti".
- No cambian `cv-base.js`: si son definitivas, pásalas a la base para que estén en todos los equipos.
- El buscador deja de mostrarlas en "También pide".
