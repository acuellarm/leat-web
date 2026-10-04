# Web del grupo LEAT · URJC

Web 100 % estática (HTML, CSS y JavaScript), **sin compilación ni dependencias**,
publicada en **GitHub Pages**. Todo el contenido está en ficheros JSON dentro de
`content/`, uno por elemento. No hay servidor, base de datos, PHP ni Node.

```
content/
  sitio.json             ← datos generales: nombre, contacto, menú, textos de cada página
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

## Referencias entre ficheros

Los elementos se enlazan entre sí por su identificador (= nombre de fichero sin `.json`):

| Campo                             | Apunta a                 |
|-----------------------------------|--------------------------|
| `proyectos/*.ip`, `.miembros`     | `personas/`              |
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
| `cargo` | Texto bajo el nombre |
| `categoria` | `direccion`, `profesorado`, `investigadores`, `doctorandos`, `tecnicos`, `estudiantes`, `colaboradores` o `alumni` |
| `orden` | Orden dentro de su categoría (menor = antes) |
| `foto`, `email`, `telefono`, `despacho` | Opcionales |
| `lineas`, `intereses` | Listas |
| `orcid`, `scholar`, `researchgate`, `scopus`, `linkedin`, `github`, `web` | Perfiles (URL; en ORCID basta el código) |
| `bio` | Biografía (Markdown) |

### `proyectos/`
`titulo`, `acronimo`, `resumen` (para la tarjeta), `descripcion` (Markdown), `objetivos` (lista),
`inicio` / `fin` (`AAAA-MM-DD`), `financiador`, `programa`, `referencia`, `presupuesto`,
`ip` / `miembros` (ids de personas), `ipExterno` (nombres de IP de fuera del grupo), `lineas`,
`socios` (texto u objetos `{ "nombre", "web", "logo" }`), `imagen`, `galeria` (rutas u objetos `{ "src", "pie" }`),
`logoFinanciador`, `agradecimiento`, `web`, `destacado` (sale en la portada).
El **estado** (en curso / finalizado / próximamente) se calcula a partir de las fechas; si quieres forzarlo, usa `"estado": "activo" | "finalizado" | "proximo"`.

### `publicaciones/`
`tipo` (`articulo`, `congreso`, `libro`, `capitulo`, `tesis`, `patente`, `informe`, `otro`), `titulo`,
`autores` (lista, tal como aparecen en la publicación), `anio`, `fecha` (opcional, para ordenar dentro del año),
`medio` (revista, congreso, editorial…), `editorial`, `volumen`, `numero`, `paginas`, `doi`, `url`, `pdf`,
`personas`, `proyectos`, `bibtex` (opcional: si lo pones, el botón «BibTeX» copia exactamente ese texto; si no, se genera solo).
Consejo: nombra los ficheros como `2026-apellido-palabra.json` para tenerlos ordenados.

### `lineas/`
`titulo`, `resumen`, `descripcion`, `icono`, `imagen`, `palabrasClave`, `orden`.
Iconos disponibles: `plane`, `rocket`, `satellite`, `wind`, `flame`, `cpu`, `layers`, `gauge`, `globe`, `flask`, `orbit`, `wave`.

### `instalaciones/`
`nombre`, `tipo`, `resumen`, `descripcion`, `imagen`, `especificaciones` (lista de `{ "nombre", "valor" }`), `ubicacion`, `orden`.

### `noticias/`
`titulo`, `fecha` (`AAAA-MM-DD`), `resumen`, `cuerpo` (Markdown), `imagen`, `etiquetas`, `enlace`, `proyecto`.

### `ofertas/`
`titulo`, `tipo`, `descripcion`, `publicada`, `plazo` (cuando vence, la oferta aparece como cerrada), `abierta`, `contacto` (email; si falta se usa el del grupo), `enlace`.

### `sitio.json`
Nombre del grupo, lema, descripción de la portada, universidad, dirección, email, teléfono,
`mapaEmbed` (URL de «Insertar mapa» de Google Maps u OpenStreetMap), redes sociales,
el **menú** (`navegacion`, donde puedes quitar o reordenar secciones) y los textos de cabecera de cada página (`paginas`).

## Publicar

La web se publica sola con GitHub Pages (*Settings → Pages → Source: GitHub Actions*)
en cada push a `main`. El estado de cada publicación se ve en la pestaña *Actions*.
Todas las rutas son relativas, así que funciona igual en `usuario.github.io/repositorio/`
que en un dominio propio (*Settings → Pages → Custom domain*).

Si algún día se quiere alojar en otro sitio (p. ej., un servidor de la URJC), basta con
ejecutar `scripts/actualizar-indices.bat` (o `.sh`) y copiar los `.html`, `assets/`, `content/`
y `media/`: no requiere ninguna configuración del servidor.

## Personalizar el diseño

- Colores, tipografías y espaciados: variables al principio de `assets/css/styles.css` (`--accent`, `--font-display`…).
- Hay modo oscuro automático (según el sistema) y un botón para cambiarlo.
- La animación de la portada (`assets/js/flow.js`) es un flujo potencial real alrededor de un
  perfil de Joukowski; el ángulo de ataque cambia con la posición vertical del ratón.
- Las fuentes se cargan desde Google Fonts. Si preferís no depender de servicios externos (RGPD), descargadlas a `assets/fonts/` y cambiad el `<link>` de los HTML.
