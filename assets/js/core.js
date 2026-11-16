// ---------------------------------------------------------------------------
// core.js — carga de contenidos (JSON), utilidades de formato y componentes
// HTML reutilizados por todas las páginas. No hace falta tocar este fichero
// para añadir contenido: basta con crear JSON en /content.
// ---------------------------------------------------------------------------

import { t, localize, locale } from './i18n.js';
export { t, getLang } from './i18n.js';

/** Raíz del sitio (funciona aunque la web se publique en una subcarpeta). */
export const ROOT = new URL('../../', import.meta.url);
export const url = (p) => new URL(p, ROOT).href;
/** Rutas de imágenes/PDF de los JSON: relativas a la raíz o URLs absolutas. */
export const asset = (p) => (!p ? '' : /^(https?:)?\/\/|^data:/.test(p) ? p : url(p));

// ---- Carga de datos --------------------------------------------------------

const cache = new Map();

export function getJSON(path) {
  if (!cache.has(path)) {
    cache.set(
      path,
      fetch(url(path), { cache: 'no-cache' }).then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${path}`);
        return r.json();
      })
    );
  }
  return cache.get(path);
}

/** Datos generales del sitio, ya traducidos al idioma activo. */
export const getSite = async () => localize(await getJSON('content/sitio.json'));

/**
 * Devuelve todos los elementos de una carpeta de /content.
 * La lista de ficheros sale de content/<carpeta>/_index.json, que generan
 * los scripts de /scripts. El id de cada elemento es su nombre de fichero.
 * Los textos { "en": ..., "es": ... } se devuelven ya en el idioma activo.
 */
export async function getCollection(name) {
  let files;
  try {
    files = await getJSON(`content/${name}/_index.json`);
  } catch {
    console.warn(`[web] Falta content/${name}/_index.json — ejecuta scripts/actualizar-indices`);
    return [];
  }
  const items = await Promise.all(
    files.map(async (f) => {
      try {
        const data = await getJSON(`content/${name}/${f}`);
        return { ...localize(data), id: f.replace(/\.json$/i, '') };
      } catch (e) {
        console.warn(`[web] No se pudo leer content/${name}/${f}:`, e.message);
        return null;
      }
    })
  );
  return items.filter((i) => i && !i.oculto);
}

export async function getItem(name, id) {
  return (await getCollection(name)).find((i) => i.id === id) || null;
}

export const param = (n) => new URLSearchParams(location.search).get(n);

// ---- Enlaces ---------------------------------------------------------------

export const PAGES = {
  inicio: 'index.html',
  investigacion: 'research.html',
  proyectos: 'projects.html',
  equipo: 'team.html',
  publicaciones: 'publications.html',
  instalaciones: 'facilities.html',
  noticias: 'news.html',
  unete: 'join.html',
  contacto: 'contact.html',
};

export const link = {
  proyecto: (id) => `project.html?id=${encodeURIComponent(id)}`,
  persona: (id) => `member.html?id=${encodeURIComponent(id)}`,
  noticia: (id) => `news-item.html?id=${encodeURIComponent(id)}`,
  linea: (id) => `research.html#${encodeURIComponent(id)}`,
  instalacion: (id) => `facilities.html#${encodeURIComponent(id)}`,
};

// ---- Texto -----------------------------------------------------------------

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

const safeHref = (h) => (/^\s*javascript:/i.test(h) ? '#' : h);

function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => {
      const ext = /^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${safeHref(h)}"${ext}>${t}</a>`;
    });
}

/**
 * Markdown mínimo para los campos de texto largo de los JSON
 * (párrafos separados por línea en blanco, ## títulos, listas, **negrita**,
 * *cursiva*, [enlaces](url)). Acepta un string o un array de párrafos.
 */
export function md(text) {
  if (!text) return '';
  const src = Array.isArray(text) ? text.join('\n\n') : String(text);
  return src
    .trim()
    .split(/\n\s*\n/)
    .map((block) => {
      const lines = block.split('\n');
      const h = block.match(/^(#{1,4})\s+(.*)$/);
      if (h && lines.length === 1) {
        const lvl = Math.min(4, h[1].length + 1);
        return `<h${lvl}>${inline(h[2])}</h${lvl}>`;
      }
      if (lines.every((l) => /^\s*[-*]\s+/.test(l)))
        return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*[-*]\s+/, ''))}</li>`).join('')}</ul>`;
      if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l)))
        return `<ol>${lines.map((l) => `<li>${inline(l.replace(/^\s*\d+[.)]\s+/, ''))}</li>`).join('')}</ol>`;
      if (lines.every((l) => /^>\s?/.test(l)))
        return `<blockquote>${inline(lines.map((l) => l.replace(/^>\s?/, '')).join(' '))}</blockquote>`;
      return `<p>${lines.map(inline).join('<br>')}</p>`;
    })
    .join('');
}

/** Fechas en formato "AAAA", "AAAA-MM" o "AAAA-MM-DD". */
export function fmtDate(s, style = 'long') {
  if (!s) return '';
  const [y, m, d] = String(s).split('-').map(Number);
  if (!m) return String(y);
  const date = new Date(y, m - 1, d || 1);
  const opts = d
    ? { day: 'numeric', month: style === 'short' ? 'short' : 'long', year: 'numeric' }
    : { month: style === 'short' ? 'short' : 'long', year: 'numeric' };
  return date.toLocaleDateString(locale(), opts);
}
export const yearOf = (s) => (s ? String(s).slice(0, 4) : '');

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter((w) => w.length > 2 || /^[A-ZÁÉÍÓÚÑ]/.test(w));
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase();
}

// ---- Reglas de negocio -----------------------------------------------------

// Las claves (valores del campo "categoria", "tipo", "estado" de los JSON) no
// cambian con el idioma; las etiquetas visibles salen del diccionario de i18n.js.
export const CATEGORIAS = ['direccion', 'profesorado', 'investigadores', 'doctorandos', 'tecnicos', 'estudiantes', 'colaboradores', 'alumni'];
export const catLabel = (k) => t(`cat.${k}`);

export const TIPOS_PUB = ['articulo', 'congreso', 'libro', 'capitulo', 'tesis', 'patente', 'informe', 'otro'];
export const tipoPubLabel = (k) => (TIPOS_PUB.includes(k) ? t(`pub.${k}`) : k || t('pub.otro'));

const today = () => new Date().toISOString().slice(0, 10);

/** "activo" | "finalizado" | "proximo". Si el JSON no indica estado, se deduce de las fechas. */
export function estadoProyecto(p) {
  if (p.estado) return p.estado;
  const hoy = today();
  if (p.inicio && String(p.inicio) > hoy) return 'proximo';
  const fin = String(p.fin || '');
  const finCompleto = fin.length === 4 ? `${fin}-12-31` : fin.length === 7 ? `${fin}-31` : fin;
  if (fin && finCompleto < hoy) return 'finalizado';
  return 'activo';
}
export const ESTADOS = ['activo', 'proximo', 'finalizado'];
export const estadoLabel = (k) => (ESTADOS.includes(k) ? t(`status.${k}`) : k);

const byOrder = (a, b) => (a.orden ?? 999) - (b.orden ?? 999);

// Apellido para ordenar: campo "apellidos" o, si falta, lo que sigue a la inicial en
// "nombreCita" ("A. Cuéllar" → "Cuéllar"); en último caso, el nombre sin la primera palabra.
const surname = (p) =>
  p.apellidos ||
  String(p.nombreCita || '').replace(/^(\p{Lu}\.[\s-]*)+/u, '') ||
  String(p.nombre || '').split(/\s+/).slice(1).join(' ');

// Por categoría y, dentro de cada una, por apellido ("orden" solo si se quiere forzar otro orden)
export function sortPeople(list) {
  const idx = Object.fromEntries(CATEGORIAS.map((k, i) => [k, i]));
  return [...list].sort(
    (a, b) =>
      (idx[a.categoria] ?? 99) - (idx[b.categoria] ?? 99) ||
      byOrder(a, b) ||
      surname(a).localeCompare(surname(b), 'es', { sensitivity: 'base' }) ||
      (a.nombre || '').localeCompare(b.nombre || '', 'es')
  );
}
export function sortProjects(list) {
  const rank = { activo: 0, proximo: 1, finalizado: 2 };
  return [...list].sort(
    (a, b) =>
      rank[estadoProyecto(a)] - rank[estadoProyecto(b)] ||
      String(b.inicio || '').localeCompare(String(a.inicio || ''))
  );
}
export const sortPubs = (list) =>
  [...list].sort((a, b) => String(b.fecha || b.anio || '').localeCompare(String(a.fecha || a.anio || '')));
export const sortNews = (list) => [...list].sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
export const sortByOrder = (list) => [...list].sort(byOrder);

// ---- Arte generativo -------------------------------------------------------
// Portadas deterministas (líneas de corriente alrededor de un cuerpo) para
// proyectos, noticias, etc. que todavía no tienen imagen.

export function hash(str) {
  let h = 2166136261;
  for (const ch of String(str)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function rng(seed) {
  let a = seed || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let coverCount = 0;
export function cover(seed, { lines = 16 } = {}) {
  const r = rng(hash(seed));
  const W = 400, H = 250;
  const hue = 212 + Math.floor(r() * 40);
  const cx = 150 + r() * 160, cy = 80 + r() * 90, rad = 30 + r() * 30;
  const warm = r() > 0.72;
  const id = `cv${++coverCount}`;
  let paths = '';
  for (let i = 0; i < lines; i++) {
    const y0 = ((i + 0.5) * H) / lines;
    let d = '';
    for (let x = -10; x <= W + 10; x += 8) {
      const dx = x - cx, dy = y0 - cy;
      const k = (rad * rad) / (dx * dx + dy * dy + rad * rad * 0.35);
      const y = y0 + dy * k * 0.9;
      d += `${x === -10 ? 'M' : 'L'}${x},${y.toFixed(1)}`;
    }
    paths += `<path d="${d}"/>`;
  }
  return `<svg class="gen-cover" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 65% 16%)"/><stop offset="1" stop-color="hsl(${hue + 18} 55% 6%)"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#${id})"/>
    <g fill="none" stroke="hsl(${hue} 95% 78%)" stroke-opacity=".32" stroke-width="1">${paths}</g>
    <circle cx="${cx}" cy="${cy}" r="${(rad * 0.5).toFixed(1)}" fill="${warm ? '#ff6a3d' : `hsl(${hue} 90% 66%)`}"/>
  </svg>`;
}

// ---- Iconos (trazo, estilo minimal) ----------------------------------------

const ICONS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  external: '<path d="M7 17 17 7M8 7h9v9"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  quote: '<path d="M9 7H5v5h4v1a3 3 0 0 1-3 3M19 7h-4v5h4v1a3 3 0 0 1-3 3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  // Iconos para las líneas de investigación (campo "icono")
  plane: '<path d="M12 2a1.5 1.5 0 0 1 1.5 1.5V9l8 5v2l-8-2.5V18l2.5 2v1.5L12 20.5l-4 1V20l2.5-2v-4.5l-8 2.5v-2l8-5V3.5A1.5 1.5 0 0 1 12 2z"/>',
  rocket: '<path d="M12 2c3 2 5 6 5 10l-2 4H9l-2-4c0-4 2-8 5-10z"/><circle cx="12" cy="10" r="2"/><path d="m9 16-3 3 1-5M15 16l3 3-1-5M10 19l2 3 2-3"/>',
  satellite: '<path d="m12 7 5 5-5 5-5-5z"/><path d="m5 2 5 5-3 3-5-5zM19 22l-5-5 3-3 5 5z"/><path d="M15 3a6 6 0 0 1 6 6"/>',
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>',
  flame: '<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-3 3-5 5-5 8a7 7 0 0 0 7 7z"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  gauge: '<path d="M4 18a9 9 0 1 1 16 0"/><path d="m12 14 4-5"/><circle cx="12" cy="14" r="1.2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7 15h10"/>',
  orbit: '<circle cx="12" cy="12" r="2.5"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-25 12 12)"/>',
  wave: '<path d="M2 12c2.5-5 5-5 7.5 0s5 5 7.5 0 3.5-4 5-2"/>',
  // Controles del carrusel
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
};

export const icon = (name, cls = '') =>
  `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.orbit}</svg>`;

export const logoMark = () => `<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true">
  <rect width="32" height="32" rx="9" fill="currentColor"/>
  <ellipse cx="16" cy="16" rx="12" ry="5.2" transform="rotate(-18 16 16)" fill="none" stroke="var(--accent)" stroke-width="1.6"/>
  <path d="M5.5 18.2c3.2-5.6 12.4-6.8 21-2.4-8 1.2-14.6 2.8-21 2.4z" fill="var(--logo-wing, #fff)"/>
</svg>`;

/** Logos institucionales de assets/img/logos.svg (ancho y alto de cada uno).
 *  Lo negro del logo toma el color del texto, así sirve en tema claro y oscuro. */
const INST_LOGOS = { urjc: [358, 139], 'urjc-symbol': [64, 131], eif: [446, 113] };
export const instLogo = (name, cls = '') => {
  const [w, h] = INST_LOGOS[name];
  return `<svg class="inst-logo ${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><use href="${url('assets/img/logos.svg')}#${name}" width="100%" height="100%"/></svg>`;
};

// ---- Componentes -----------------------------------------------------------

export const img = (src, alt = '', cls = '') =>
  `<img class="${cls}" src="${esc(asset(src))}" alt="${esc(alt)}" loading="lazy" decoding="async">`;

export function avatar(p, size = '') {
  if (p.foto) return `<div class="avatar ${size}">${img(p.foto, p.nombre)}</div>`;
  const h = 205 + (hash(p.id || p.nombre) % 50);
  return `<div class="avatar ${size}" style="--h:${h}"><span>${esc(initials(p.nombre))}</span></div>`;
}

export function pageHead({ eyebrow = '', title = '', intro = '', seed = 'head' }) {
  return `<section class="page-head">
    <div class="page-head-art" aria-hidden="true">${cover(seed, { lines: 22 })}</div>
    <div class="wrap">
      ${eyebrow ? `<p class="eyebrow light">${esc(eyebrow)}</p>` : ''}
      <h1>${esc(title)}</h1>
      ${intro ? `<div class="page-intro">${md(intro)}</div>` : ''}
    </div>
  </section>`;
}

export function sectionHead(num, eyebrow, title, more) {
  return `<div class="sec-head reveal">
    <div>
      <p class="eyebrow"><span class="num">${esc(num)}</span>${esc(eyebrow)}</p>
      <h2>${esc(title)}</h2>
    </div>
    ${more ? `<a class="link-arrow" href="${more.href}">${esc(more.text)} ${icon('arrow')}</a>` : ''}
  </div>`;
}

export function empty(text, folder) {
  return `<div class="empty">
    ${icon('orbit')}
    <p>${esc(text)}</p>
    ${folder ? `<p class="mono small">${t('empty.add', esc(folder))}</p>` : ''}
  </div>`;
}

/** @param message texto ya traducido, p. ej. t('nf.project') */
export function notFound(message, back) {
  return `<section class="section"><div class="wrap narrow">
    ${empty(`${message}.`)}
    <p class="center"><a class="btn" href="${back}">${icon('arrow-left')} ${t('nf.back')}</a></p>
  </div></section>`;
}

export function projectCard(p) {
  const st = estadoProyecto(p);
  const period = [yearOf(p.inicio), yearOf(p.fin)].filter(Boolean).join(' – ');
  return `<a class="card proj-card reveal" href="${link.proyecto(p.id)}">
    <div class="card-cover">
      ${p.imagen ? img(p.imagen, p.titulo) : cover(p.id)}
      <span class="badge status-${st}">${esc(estadoLabel(st))}</span>
      ${p.acronimo ? `<span class="cover-acr">${esc(p.acronimo)}</span>` : ''}
    </div>
    <div class="card-body">
      <p class="meta">${esc([p.financiador, period].filter(Boolean).join(' · '))}</p>
      <h3>${esc(p.titulo)}</h3>
      ${p.resumen ? `<p class="muted clamp-3">${esc(p.resumen)}</p>` : ''}
    </div>
  </a>`;
}

export function personCard(p) {
  return `<a class="person-card reveal" href="${link.persona(p.id)}">
    ${avatar(p)}
    <div>
      <h3>${esc(p.nombre)}</h3>
      <p class="muted">${esc(p.cargo || '')}</p>
    </div>
  </a>`;
}

export function newsCard(n) {
  return `<a class="card news-card reveal" href="${link.noticia(n.id)}">
    <div class="card-cover">${n.imagen ? img(n.imagen, n.titulo) : cover(n.id)}</div>
    <div class="card-body">
      <p class="meta">${esc(fmtDate(n.fecha))}${n.etiquetas?.length ? ` · ${esc(n.etiquetas[0])}` : ''}</p>
      <h3>${esc(n.titulo)}</h3>
      ${n.resumen ? `<p class="muted clamp-3">${esc(n.resumen)}</p>` : ''}
    </div>
  </a>`;
}

// ---- Publicaciones ---------------------------------------------------------

const bibRegistry = new Map();
export const getBibtex = (id) => bibRegistry.get(id);

function toBibtex(p) {
  if (p.bibtex) return p.bibtex;
  const type =
    { articulo: 'article', congreso: 'inproceedings', libro: 'book', capitulo: 'incollection', tesis: 'phdthesis', informe: 'techreport' }[p.tipo] || 'misc';
  const first = (p.autores?.[0] || 'anon').split(/[ ,]/).filter(Boolean).pop() || 'anon';
  const key = `${first}${p.anio || ''}${(p.titulo || '').split(/\s+/)[0] || ''}`
    .normalize('NFD').replace(/[^\w]/g, '').toLowerCase();
  const venueField = { article: 'journal', inproceedings: 'booktitle', incollection: 'booktitle', phdthesis: 'school', techreport: 'institution' }[type] || 'publisher';
  const fields = {
    title: p.titulo,
    author: (p.autores || []).join(' and '),
    year: p.anio,
    [venueField]: p.medio,
    publisher: type === 'book' ? p.editorial || p.medio : p.editorial,
    volume: p.volumen,
    number: p.numero,
    pages: p.paginas,
    doi: p.doi,
    url: p.url,
  };
  const body = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `  ${k} = {${v}}`)
    .join(',\n');
  return `@${type}{${key},\n${body}\n}`;
}

/** @param members Set con los "nombreCita" de las personas del grupo (se resaltan). */
export function pubItem(p, members = new Map()) {
  bibRegistry.set(p.id, toBibtex(p));
  // Autores del grupo en negrita y enlazados a su ficha
  const authors = (p.autores || [])
    .map((a) => {
      const id = members.get(a);
      return id ? `<a class="pub-member" href="${link.persona(id)}"><strong>${esc(a)}</strong></a>` : esc(a);
    })
    .join(', ');
  const venue = [
    p.medio,
    p.volumen && `${t('pub.vol')} ${p.volumen}`,
    p.numero && `${t('pub.num')} ${p.numero}`,
    // "pp." solo para rangos de páginas; un número de artículo (p. ej. 042002) va tal cual
    p.paginas && (/[-–]/.test(p.paginas) ? `${t('pub.pp')} ${p.paginas}` : p.paginas),
  ]
    .filter(Boolean)
    .map(esc)
    .join(', ');
  const links = [
    p.doi && `<a href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">DOI ${icon('external')}</a>`,
    p.pdf && `<a href="${esc(asset(p.pdf))}" target="_blank" rel="noopener">PDF ${icon('file')}</a>`,
    p.url && `<a href="${esc(p.url)}" target="_blank" rel="noopener">${t('pub.link')} ${icon('external')}</a>`,
    p.scholar && `<a href="${esc(p.scholar)}" target="_blank" rel="noopener">Scholar ${icon('external')}</a>`,
    `<button type="button" data-cite="${esc(p.id)}">BibTeX ${icon('quote')}</button>`,
  ].filter(Boolean);
  return `<article class="pub reveal">
    <div class="pub-type"><span class="tag tag-${esc(p.tipo || 'otro')}">${esc(tipoPubLabel(p.tipo))}</span></div>
    <div class="pub-main">
      <h3>${esc(p.titulo)}</h3>
      <p class="pub-authors">${authors}</p>
      <p class="pub-venue">${venue}${p.anio ? ` · ${esc(p.anio)}` : ''}</p>
      <div class="pub-links">${links.join('')}</div>
    </div>
  </article>`;
}

// Nombre de cita (y variantes) → id de la persona, para resaltar y enlazar autores del grupo
export const memberNames = (people) =>
  new Map(people.flatMap((p) => [p.nombreCita, ...(p.nombresCita || [])].filter(Boolean).map((n) => [n, p.id])));

// ---- Varios ----------------------------------------------------------------

export function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 300);
  }, 2200);
}

export const setTitle = (site, title) =>
  (document.title = title ? `${title} · ${site.nombreCorto}` : `${site.nombreCorto} — ${site.nombreCompleto}`);
