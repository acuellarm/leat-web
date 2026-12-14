# Web del grupo LEAT · URJC

Web 100 % estática (HTML, CSS y JavaScript), **sin compilación ni dependencias**,
publicada en **GitHub Pages**. Todo el contenido está en ficheros JSON dentro de
`content/`, uno por elemento. No hay servidor, base de datos, PHP ni Node.

```
content/
  sitio.json             ← datos generales: nombre, contacto, menú, textos de cada página
  carrusel/              ← una imagen o vídeo de la portada por fichero
  lineas/                ← una línea de investigación por fichero
  personas/              ← una persona por fichero
  proyectos/             ← un proyecto por fichero
  publicaciones/         ← una publicación por fichero
  instalaciones/         ← un laboratorio / equipo por fichero
  noticias/              ← una noticia por fichero
  ofertas/               ← una oferta (TFG, TFM, doctorado, contrato) por fichero
media/                   ← imágenes y PDF (fotos, portadas, logos…)
assets/                  ← código de la web (no hace falta tocarlo para añadir contenido)
*.html                   ← páginas (todas iguales; no hace falta tocarlas)
scripts/                 ← regeneración de índices (opcional, ver abajo)
.github/workflows/       ← publicación automática en GitHub Pages
```

## Añadir o editar contenido (lo habitual)

1. **Copia** la plantilla `_plantilla.json` de la carpeta correspondiente y
   renómbrala. **El nombre del fichero es el identificador** del elemento (y su URL):
   en minúsculas, sin espacios ni tildes, con guiones. Ej.: `content/personas/maria-garcia.json`.
2. **Rellena** los campos. Los que no uses puedes borrarlos o dejarlos vacíos.
3. **Haz commit y push a `main`** (o edítalo directamente en github.com con
   *Add file → Create new file*). En 1–2 minutos la web se actualiza sola.

Al publicar, GitHub Actions **valida los JSON** (si alguno tiene un error de sintaxis,
la publicación se detiene y lo verás marcado en rojo en la pestaña *Actions*) y
**regenera los índices** `_index.json` de cada carpeta. Esos índices existen porque
un navegador no puede listar los ficheros de una carpeta: no hace falta tocarlos.

- Para **ocultar** un elemento sin borrarlo, añade `"oculto": true`.
- Los ficheros que empiezan por `_` se ignoran (plantillas, índices).
- Los textos largos (`descripcion`, `bio`, `cuerpo`…) admiten un Markdown sencillo:
  párrafos separados por una línea en blanco (`\n\n` dentro del JSON), `## Título`,
  listas con `- `, `**negrita**`, `*cursiva*` y `[enlaces](https://…)`.
- Las imágenes van en `media/` y se indican con su ruta relativa: `"foto": "media/personas/maria-garcia.jpg"`.
  Si un proyecto, noticia o instalación no tiene imagen, la web genera una portada abstracta automáticamente.
  Si una persona no tiene foto, muestra sus iniciales.
- **Vista previa en local** (opcional): con la extensión *Live Server* de VS Code, clic derecho en
  `index.html` → *Open with Live Server*. Antes, ejecuta `scripts/actualizar-indices.bat` si has
  añadido ficheros nuevos. Abrir los `.html` con doble clic no funciona porque el navegador
  bloquea la lectura de JSON desde disco.

## Idiomas (inglés y español)

La web está en **inglés por defecto** y tiene un botón **EN/ES** junto al de tema claro/oscuro.
El idioma elegido se recuerda entre páginas y aparece en la URL (`?lang=es`), así que se puede
enlazar directamente la versión en español.

- **Contenido**: cualquier campo de texto de los JSON puede ser un texto normal (se usa en los dos
  idiomas, útil para nombres, títulos de artículos, DOI…) o un objeto con las dos versiones:

  ```json
  "cargo": { "en": "Assistant Professor", "es": "Profesor Ayudante Doctor" }
  ```

  Funciona en cualquier nivel, también dentro de listas (`intereses`, `trayectoria`…). Si falta una
  de las dos versiones o está vacía, se muestra la otra.
- **Títulos de proyectos y publicaciones**: no se traducen. Van como texto normal, en su idioma
  original (también en `publicacionesSeleccionadas` y `proyectosExternos` de las personas).
- **Textos fijos de la interfaz** (menús, botones, títulos de sección): están en el diccionario de
  `assets/js/i18n.js`. Solo hay que tocarlo para cambiar esas etiquetas.

## Referencias entre ficheros

Los elementos se enlazan entre sí por su identificador (= nombre de fichero sin `.json`):

| Campo                             | Apunta a                 |
|-----------------------------------|--------------------------|
| `proyectos/*.ip`, `.miembros`, `.equipoTrabajo` | `personas/` |
| `*.lineas`                        | `lineas/`                |
| `publicaciones/*.personas`        | `personas/`              |
| `publicaciones/*.proyectos`       | `proyectos/`             |
| `noticias/*.proyecto`             | `proyectos/`             |

Con eso la web arma sola las relaciones: la ficha de cada persona lista sus proyectos y
publicaciones, cada proyecto muestra su equipo y sus publicaciones, y cada línea de investigación sus proyectos y personas.

## Campos por tipo

### `personas/`
| Campo | Descripción |
|---|---|
| `nombre` | Nombre completo |
| `nombreCita` | Cómo aparece en las publicaciones (p. ej. `M. García`). Se resalta en negrita en las listas de autores. Si hay variantes, añade `nombresCita: [...]` |
| `cargo` | Texto bajo el nombre. En español, la figura tal como sale en la web de la URJC; en inglés: CU = Full Professor, PTU y PPL = Associate Professor, PAD = Assistant Professor, investigador predoctoral = PhD Researcher |
| `categoria` | `direccion` (Dirección del grupo, con tarjeta destacada), `profesorado`, `investigadores`, `doctorandos` (Investigadores predoctorales), `tecnicos`, `estudiantes`, `colaboradores` o `alumni` |
| `orden` | Opcional. Dentro de cada categoría se ordena por apellido (se toma de `nombreCita`, o de `apellidos` si lo pones). `orden` solo hace falta para forzar otro orden (menor = antes) |
| `directoresTesis` | Doctorandos: ids de quien dirige la tesis (enlazan a su ficha) o nombres de fuera del grupo |
| `foto`, `email`, `telefono`, `despacho` | Opcionales |
| `web` | Web personal. Si existe, la ficha muestra un botón destacado y un enlace «Ver todas sus publicaciones». Si la web personal tiene versión en cada idioma, usa `{ "en": "url", "es": "url?lang=es" }` |
| `resumen` | Una o dos frases bajo el cargo (admite `*cursiva*` y `**negrita**`) |
| `lineas`, `intereses` | Listas (`lineas` = ids de `lineas/`; `intereses` = texto libre) |
| `scholar`, `orcid`, `webofscience`, `scopus`, `researchgate`, `linkedin`, `github`, `institucional` | Perfiles (URL; en ORCID basta el código). `institucional` = ficha en la web de la URJC |
| `metricas`, `metricasNota` | Lista de `{ "nombre", "valor" }` (citas, índice h…) y la fuente/fecha |
| `bio` | Biografía (Markdown) |
| `publicacionesSeleccionadas` | Las 3-5 publicaciones más relevantes (algo más en perfiles muy destacados). Son las únicas que salen en la ficha. Para una del grupo basta su id (nombre del fichero de `publicaciones/` sin `.json`); para una externa, la ficha completa con los mismos campos que `publicaciones/`. Si se deja vacío, salen las 5 más recientes del grupo en las que aparece |
| `proyectosExternos` | Proyectos ajenos al grupo: `{ "titulo", "descripcion", "financiador", "periodo", "referencia", "web" }`. Los del grupo salen solos (campo `ip`/`miembros`/`equipoTrabajo` del proyecto) |
| `trayectoria` | Secciones libres (`"seccion": "Formación"`, «Experiencia», «Estancias»…) con `items` `{ "periodo", "titulo", "lugar", "detalle" }` |

Todos los bloques son opcionales: si un campo falta o está vacío, la sección no aparece. Así, la
misma ficha sirve para quien tiene web personal y muchos datos y para quien solo pone nombre, cargo y una bio.

### `proyectos/`
`titulo`, `acronimo`, `resumen` (para la tarjeta), `descripcion` (Markdown), `objetivos` (lista),
`inicio` / `fin` (`AAAA-MM-DD`), `financiador`, `programa`, `referencia`, `presupuesto`,
`ip` / `miembros` (ids de personas), `equipoTrabajo` (ids de quienes están en el equipo de trabajo y no en el
de investigación, p. ej. predoctorales; si lo hay, la página separa «Equipo de investigación» y «Equipo de trabajo»),
`ipExterno` (nombres de IP de fuera del grupo), `lineas`,
`socios` (texto u objetos `{ "nombre", "web", "logo" }`), `imagen`, `galeria` (rutas u objetos `{ "src", "pie" }`),
`logoFinanciador`, `agradecimiento`, `web`, `destacado` (sale en la portada).
El **estado** (en curso / finalizado / próximamente) se calcula a partir de las fechas; si quieres forzarlo, usa `"estado": "activo" | "finalizado" | "proximo"`.

### `publicaciones/`
`tipo` (`articulo`, `congreso`, `libro`, `capitulo`, `tesis`, `patente`, `informe`, `otro`), `titulo`,
`autores` (lista, tal como aparecen en la publicación), `anio`, `fecha` (opcional, para ordenar dentro del año),
`medio` (revista, congreso, editorial…), `editorial`, `volumen`, `numero`, `paginas` (rango `729–745`
o número de artículo `042002`), `doi`, `url`, `pdf`, `scholar` (URL de la publicación en Google Scholar:
ábrela en el perfil de cualquier autor y copia la dirección), `personas`, `proyectos`, `bibtex` (opcional: si lo pones, el botón «BibTeX» copia exactamente ese texto; si no, se genera solo).
Consejo: nombra los ficheros como `2026-apellido-palabra.json` para tenerlos ordenados.

### `lineas/`
`titulo`, `resumen`, `descripcion`, `icono`, `imagen`, `palabrasClave`, `orden`.
Iconos disponibles: `plane`, `rocket`, `satellite`, `wind`, `flame`, `cpu`, `layers`, `gauge`, `globe`, `flask`, `orbit`, `wave`.

### `instalaciones/`
`nombre`, `tipo`, `resumen`, `descripcion`, `imagen`, `especificaciones` (lista de `{ "nombre", "valor" }`), `ubicacion`, `orden`.

### `noticias/`
`titulo`, `fecha` (`AAAA-MM-DD`), `resumen`, `cuerpo` (Markdown), `imagen`, `etiquetas`, `enlace`, `proyecto`.

### `carrusel/`
Imágenes o vídeos que pasan en el recuadro de la derecha de la portada, en el orden de `orden`. El recuadro toma la altura del texto de la izquierda, así que la imagen se recorta para llenarlo (en ordenador queda cerca de 16:9; en móvil, 16:10).

| Campo | Descripción |
|---|---|
| `imagen` | Ruta de la imagen (p. ej. `media/carrusel/tunel.jpg`). Recomendado: JPG o WebP horizontal de 1920 × 1080 px y menos de 400 KB. Conviene que lo importante esté hacia el centro |
| `video` | Ruta de un vídeo MP4 corto (animaciones propias de PIV, CFD, termografía…). Se reproduce en bucle y sin sonido. Si además hay `imagen`, se usa como fotograma inicial. Mejor por debajo de 5 MB |
| `titulo`, `texto`, `credito` | Pie de foto, debajo de la imagen (máximo dos líneas) |
| `alt` | Descripción para lectores de pantalla (si falta, se usa `titulo`) |
| `enlace` | Opcional: convierte el título en un enlace (p. ej. `project.html?id=...`) |
| `posicion` | Encuadre si la imagen se recorta: `center`, `top`, `left 30%`… (como `object-position` de CSS) |
| `duracion` | Segundos que se muestra (7 por defecto) |

Si una diapositiva no tiene ni `imagen` ni `video`, la web muestra un marcador de posición.
Para quitar una diapositiva, borra su fichero o añade `"oculto": true`.

### `ofertas/`
`titulo`, `tipo`, `descripcion`, `publicada`, `plazo` (cuando vence, la oferta aparece como cerrada), `abierta`, `contacto` (email; si falta se usa el del grupo), `enlace`.

### `sitio.json`
Nombre del grupo, lema, descripción de la portada, universidad, dirección, email, teléfono,
`mapaEmbed` (URL de «Insertar mapa» de Google Maps u OpenStreetMap), redes sociales,
el **menú** (`navegacion`, donde puedes quitar o reordenar secciones) y los textos de cabecera de cada página (`paginas`).

El bloque `pie` es lo que aparece bajo el logo en el pie de todas las páginas: `titulo` (en negrita)
y `subtitulo`. Admite también `lineas` (texto extra, una línea por elemento), hoy sin usar.
La `direccion` (una línea por elemento) sale en la columna «Contacto» del pie y en la página de contacto.

Los logos de la URJC (cabecera y pie) y de la EIF (pie) están en `assets/img/logos.svg`,
vectorizados a partir de los ficheros oficiales de identidad gráfica. Lo que en el original es negro
toma el color del texto, así que el mismo logo sirve en tema claro y oscuro.

## Publicar

La web se publica sola con GitHub Pages (*Settings → Pages → Source: GitHub Actions*)
en cada push a `main`. El estado de cada publicación se ve en la pestaña *Actions*.
Todas las rutas son relativas, así que funciona igual en `usuario.github.io/repositorio/`
que en un dominio propio (*Settings → Pages → Custom domain*).

**Mientras la web esté en pruebas no se indexa:** cada `.html` lleva
`<meta name="robots" content="noindex, nofollow">` para que no aparezca en buscadores.
Cuando sea la versión definitiva, hay que borrar esa línea (y su comentario) de todos los `.html`.

Si algún día se quiere alojar en otro sitio (p. ej., un servidor de la URJC), basta con
ejecutar `scripts/actualizar-indices.bat` (o `.sh`) y copiar los `.html`, `assets/`, `content/`
y `media/`: no requiere ninguna configuración del servidor.

## Personalizar el diseño

- Colores, tipografías y espaciados: variables al principio de `assets/css/styles.css` (`--accent`, `--font-display`…).
- Hay modo oscuro automático (según el sistema) y un botón para cambiarlo.
- El carrusel de la portada está en `assets/js/carousel.js`. Avanza solo, se pausa con su botón o
  al pasar el ratón por los controles, y no avanza solo si el sistema tiene activado «reducir movimiento».
- Las fuentes se cargan desde Google Fonts. Si preferís no depender de servicios externos (RGPD), descargadlas a `assets/fonts/` y cambiad el `<link>` de los HTML.
