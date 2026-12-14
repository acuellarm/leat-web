// ---------------------------------------------------------------------------
// i18n.js — idioma de la web (inglés por defecto, español opcional).
//
// · Textos fijos de la interfaz: diccionario STRINGS (abajo).
// · Contenido de /content: cualquier texto puede ser un string (vale para los
//   dos idiomas) o un objeto { "en": "...", "es": "..." }. Si falta uno de
//   los dos idiomas se muestra el otro.
// · El idioma se guarda en localStorage y en la URL (?lang=es), como en la
//   web personal de Antonio Cuéllar.
// ---------------------------------------------------------------------------

export const LANGS = ['en', 'es'];
const DEFAULT = 'en';

function initialLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) {
    try { localStorage.setItem('lang', q); } catch {}
    return q;
  }
  try {
    const saved = localStorage.getItem('lang');
    if (LANGS.includes(saved)) return saved;
  } catch {}
  return DEFAULT;
}

let lang = initialLang();

export const getLang = () => lang;
export const otherLang = () => (lang === 'es' ? 'en' : 'es');
export const locale = () => (lang === 'es' ? 'es-ES' : 'en-GB');

/** "?lang=es" en la URL para el español; sin parámetro para el inglés. */
export function syncUrl() {
  try {
    const u = new URL(location.href);
    if (lang === DEFAULT) u.searchParams.delete('lang');
    else u.searchParams.set('lang', lang);
    if (u.href !== location.href) history.replaceState(null, '', u.href);
  } catch {}
  document.documentElement.lang = lang;
}

export function setLang(l) {
  if (!LANGS.includes(l) || l === lang) return;
  lang = l;
  try { localStorage.setItem('lang', l); } catch {}
  syncUrl();
  document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
}

// ---- Contenido bilingüe ----------------------------------------------------

const isLangObject = (v) =>
  v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 0 && Object.keys(v).every((k) => LANGS.includes(k));

const filled = (v) => v !== undefined && v !== null && v !== '';

/** Sustituye recursivamente los objetos { en, es } por el texto del idioma activo. */
export function localize(v) {
  if (Array.isArray(v)) return v.map(localize);
  if (isLangObject(v)) {
    const pick = filled(v[lang]) ? v[lang] : filled(v[otherLang()]) ? v[otherLang()] : '';
    return localize(pick);
  }
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, localize(x)]));
  return v;
}

// ---- Textos de la interfaz -------------------------------------------------

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const STRINGS = {
  en: {
    'nav.home': 'Home',
    'nav.main': 'Main',
    'nav.theme': 'Toggle light/dark theme',
    'nav.menu': 'Open menu',
    'nav.lang': 'Cambiar a español',
    'foot.sections': 'Sections',
    'foot.contact': 'Contact',
    'foot.social': 'Social media',
    'foot.top': 'Back to top',

    'home.eyebrow': (u) => `Research group · ${u}`,
    'home.ctaResearch': 'Our research',
    'home.ctaJoin': 'Join the group',
    'carousel.label': 'Image gallery',
    'carousel.prev': 'Previous image',
    'carousel.next': 'Next image',
    'carousel.pause': 'Pause slideshow',
    'carousel.play': 'Play slideshow',
    'carousel.goto': (n) => `Go to image ${n}`,
    'carousel.slide': ({ i, n }) => `${i} of ${n}`,
    'carousel.ph': (n) => `Image ${n}`,
    'carousel.phHint': 'JPG / WebP 1920 × 1080 px or MP4 loop',
    'home.about': 'About the group',
    'home.research': 'Research',
    'home.linesTitle': 'Research lines',
    'home.linesAll': 'See all',
    'home.projects': 'Projects',
    'home.projectsTitle': 'Featured projects',
    'home.projectsAll': 'All projects',
    'home.news': 'Latest',
    'home.newsTitle': 'News',
    'home.newsAll': 'All news',
    'home.pubs': 'Scientific output',
    'home.pubsTitle': 'Recent publications',
    'home.pubsAll': 'All publications',
    'home.join': 'Join us',
    'home.joinTitle': 'Want to do research with us?',
    'home.joinCta': 'See opportunities',

    'empty.lines': 'No research lines yet.',
    'empty.projects': 'No projects yet.',
    'empty.news': 'No news yet.',
    'empty.pubs': 'No publications yet.',
    'empty.people': 'No people yet.',
    'empty.facilities': 'No facilities yet.',
    'empty.offers': 'There are no open positions right now.',
    'empty.add': (f) => `Add .json files to <code>content/${f}/</code>`,
    'empty.filterProjects': 'No projects match the filter.',
    'empty.filterPubs': 'No publications match your search.',

    'nf.back': 'Back',
    'nf.project': 'Project not found',
    'nf.person': 'Person not found',
    'nf.news': 'News item not found',

    'page.research.eyebrow': 'Research',
    'page.research.title': 'Research lines',
    'page.projects.eyebrow': 'Projects',
    'page.projects.title': 'Research projects',
    'page.team.eyebrow': 'People',
    'page.team.title': 'Team',
    'page.pubs.eyebrow': 'Scientific output',
    'page.pubs.title': 'Publications',
    'page.facilities.eyebrow': 'Laboratories',
    'page.facilities.title': 'Facilities and equipment',
    'page.news.eyebrow': 'Latest',
    'page.news.title': 'News',
    'page.join.eyebrow': 'Join us',
    'page.join.title': 'Work with us',
    'page.contact.eyebrow': 'Contact',
    'page.contact.title': "Let's talk",

    'research.projects': 'Projects',
    'research.people': 'People',

    'filter.all': 'All',
    'filter.line': 'Research line',
    'filter.allLines': 'All research lines',
    'count.projects': (n) => plural(n, 'project', 'projects'),
    'count.pubs': (n) => plural(n, 'publication', 'publications'),

    'status.activo': 'Ongoing',
    'status.finalizado': 'Completed',
    'status.proximo': 'Upcoming',

    'fact.status': 'Status',
    'fact.period': 'Period',
    'fact.funding': 'Funding',
    'fact.programme': 'Programme',
    'fact.reference': 'Reference',
    'fact.budget': 'Budget',
    'fact.pi': 'Principal investigator',
    'fact.lines': 'Research lines',
    'fact.web': 'Website',
    'project.back': 'Projects',
    'project.noDesc': 'No description yet.',
    'project.goals': 'Objectives',
    'project.gallery': 'Gallery',
    'project.team': 'Team',
    'project.researchTeam': 'Research team',
    'project.workTeam': 'Work team',
    'project.partners': 'Partners',
    'project.pubs': 'Publications',

    'cat.direccion': 'Group Leadership',
    'cat.profesorado': 'Faculty',
    'cat.investigadores': 'Researchers',
    'cat.doctorandos': 'PhD Researchers',
    'cat.tecnicos': 'Technical staff',
    'cat.estudiantes': 'Students',
    'cat.colaboradores': 'Collaborators',
    'cat.alumni': 'Alumni',
    'cat.otros': 'Others',
    'team.categories': 'Categories',

    'person.back': 'Team',
    'person.visitWeb': 'Visit personal website',
    'person.bio': 'Biography',
    'person.featuredPubs': 'Selected publications',
    'person.pubs': 'Publications',
    'person.allPubs': 'See all publications',
    'person.groupProjects': 'Projects in the group',
    'person.otherProjects': 'Other projects',
    'person.projects': 'Research projects',
    'person.background': 'Background',
    'person.metrics': 'Metrics',
    'person.interests': 'Research interests',
    'person.lines': 'Group research lines',
    'person.web': 'Personal website',
    'person.webText': 'More about their research, publications and background.',
    'person.supervisor': (n) => (n > 1 ? 'PhD supervisors' : 'PhD supervisor'),
    'profile.institutional': 'Institutional profile',

    'pubs.searchLabel': 'Search',
    'pubs.search': 'Search by title, author, journal…',
    'pubs.all': 'All',
    'pubs.allYears': 'All years',
    'pubs.noDate': 'Undated',
    'pub.articulo': 'Article',
    'pub.congreso': 'Conference',
    'pub.libro': 'Book',
    'pub.capitulo': 'Chapter',
    'pub.tesis': 'Thesis',
    'pub.patente': 'Patent',
    'pub.informe': 'Technical report',
    'pub.otro': 'Other',
    'pub.vol': 'vol.',
    'pub.num': 'no.',
    'pub.pp': 'pp.',
    'pub.link': 'Link',
    'bib.copied': 'BibTeX copied to clipboard',
    'bib.prompt': 'Copy the BibTeX reference:',

    'facility.default': 'Facility',
    'facility.location': 'Location',

    'news.back': 'News',
    'news.more': 'More information',
    'news.related': 'Related project',
    'news.others': 'More news',

    'offer.default': 'Position',
    'offer.open': 'Open',
    'offer.closed': 'Closed',
    'offer.deadline': 'Deadline',
    'offer.call': 'View call',
    'offer.contact': 'Get in touch',

    'contact.email': 'Email',
    'contact.phone': 'Phone',
    'contact.address': 'Address',
    'contact.map': 'Location map',
    'contact.mapHint': 'Add the map embed URL in <code>content/sitio.json → mapaEmbed</code>',

    'e404.title': 'This page has drifted out of orbit',
    'e404.text': 'The address does not exist or has changed.',
    'e404.back': 'Back to home',

    'err.load': 'The content could not be loaded.',
    'err.file': 'The file was opened directly from disk and the browser blocks loading the JSON files. Open the published site or use the <em>Live Server</em> extension in VS Code.',
    'err.json': (m) => `Check that the JSON files in <code>content/</code> are valid. Details: <code>${m}</code>`,
  },

  es: {
    'nav.home': 'Inicio',
    'nav.main': 'Principal',
    'nav.theme': 'Cambiar tema claro/oscuro',
    'nav.menu': 'Abrir menú',
    'nav.lang': 'Switch to English',
    'foot.sections': 'Secciones',
    'foot.contact': 'Contacto',
    'foot.social': 'Redes',
    'foot.top': 'Volver arriba',

    'home.eyebrow': (u) => `Grupo de investigación · ${u}`,
    'home.ctaResearch': 'Nuestra investigación',
    'home.ctaJoin': 'Únete al grupo',
    'carousel.label': 'Galería de imágenes',
    'carousel.prev': 'Imagen anterior',
    'carousel.next': 'Imagen siguiente',
    'carousel.pause': 'Pausar el pase de imágenes',
    'carousel.play': 'Reanudar el pase de imágenes',
    'carousel.goto': (n) => `Ir a la imagen ${n}`,
    'carousel.slide': ({ i, n }) => `${i} de ${n}`,
    'carousel.ph': (n) => `Imagen ${n}`,
    'carousel.phHint': 'JPG / WebP de 1920 × 1080 px o vídeo MP4 en bucle',
    'home.about': 'Sobre el grupo',
    'home.research': 'Investigación',
    'home.linesTitle': 'Líneas de investigación',
    'home.linesAll': 'Ver todas',
    'home.projects': 'Proyectos',
    'home.projectsTitle': 'Proyectos destacados',
    'home.projectsAll': 'Todos los proyectos',
    'home.news': 'Actualidad',
    'home.newsTitle': 'Noticias',
    'home.newsAll': 'Todas',
    'home.pubs': 'Producción científica',
    'home.pubsTitle': 'Publicaciones recientes',
    'home.pubsAll': 'Todas',
    'home.join': 'Únete',
    'home.joinTitle': '¿Quieres investigar con nosotros?',
    'home.joinCta': 'Ver oportunidades',

    'empty.lines': 'Todavía no hay líneas de investigación.',
    'empty.projects': 'Todavía no hay proyectos.',
    'empty.news': 'Todavía no hay noticias.',
    'empty.pubs': 'Todavía no hay publicaciones.',
    'empty.people': 'Todavía no hay personas.',
    'empty.facilities': 'Todavía no hay instalaciones.',
    'empty.offers': 'Ahora mismo no hay ofertas publicadas.',
    'empty.add': (f) => `Añade ficheros .json en <code>content/${f}/</code>`,
    'empty.filterProjects': 'Ningún proyecto coincide con el filtro.',
    'empty.filterPubs': 'Ninguna publicación coincide con la búsqueda.',

    'nf.back': 'Volver',
    'nf.project': 'No se ha encontrado el proyecto',
    'nf.person': 'No se ha encontrado a esta persona',
    'nf.news': 'No se ha encontrado la noticia',

    'page.research.eyebrow': 'Investigación',
    'page.research.title': 'Líneas de investigación',
    'page.projects.eyebrow': 'Proyectos',
    'page.projects.title': 'Proyectos de investigación',
    'page.team.eyebrow': 'Personas',
    'page.team.title': 'Equipo',
    'page.pubs.eyebrow': 'Producción científica',
    'page.pubs.title': 'Publicaciones',
    'page.facilities.eyebrow': 'Laboratorios',
    'page.facilities.title': 'Instalaciones y equipamiento',
    'page.news.eyebrow': 'Actualidad',
    'page.news.title': 'Noticias',
    'page.join.eyebrow': 'Únete',
    'page.join.title': 'Trabaja con nosotros',
    'page.contact.eyebrow': 'Contacto',
    'page.contact.title': 'Hablemos',

    'research.projects': 'Proyectos',
    'research.people': 'Personas',

    'filter.all': 'Todos',
    'filter.line': 'Línea',
    'filter.allLines': 'Todas las líneas',
    'count.projects': (n) => plural(n, 'proyecto', 'proyectos'),
    'count.pubs': (n) => plural(n, 'publicación', 'publicaciones'),

    'status.activo': 'En curso',
    'status.finalizado': 'Finalizado',
    'status.proximo': 'Próximamente',

    'fact.status': 'Estado',
    'fact.period': 'Periodo',
    'fact.funding': 'Financiación',
    'fact.programme': 'Programa',
    'fact.reference': 'Referencia',
    'fact.budget': 'Presupuesto',
    'fact.pi': 'Investigador/a principal',
    'fact.lines': 'Líneas',
    'fact.web': 'Web',
    'project.back': 'Proyectos',
    'project.noDesc': 'Sin descripción.',
    'project.goals': 'Objetivos',
    'project.gallery': 'Galería',
    'project.team': 'Equipo',
    'project.researchTeam': 'Equipo de investigación',
    'project.workTeam': 'Equipo de trabajo',
    'project.partners': 'Socios',
    'project.pubs': 'Publicaciones',

    'cat.direccion': 'Dirección del grupo',
    'cat.profesorado': 'Profesorado',
    'cat.investigadores': 'Investigadores',
    'cat.doctorandos': 'Investigadores predoctorales',
    'cat.tecnicos': 'Personal técnico',
    'cat.estudiantes': 'Estudiantes',
    'cat.colaboradores': 'Colaboradores',
    'cat.alumni': 'Alumni',
    'cat.otros': 'Otros',
    'team.categories': 'Categorías',

    'person.back': 'Equipo',
    'person.visitWeb': 'Visitar su web personal',
    'person.bio': 'Biografía',
    'person.featuredPubs': 'Publicaciones destacadas',
    'person.pubs': 'Publicaciones',
    'person.allPubs': 'Ver todas sus publicaciones',
    'person.groupProjects': 'Proyectos en el grupo',
    'person.otherProjects': 'Otros proyectos',
    'person.projects': 'Proyectos de investigación',
    'person.background': 'Trayectoria',
    'person.metrics': 'Métricas',
    'person.interests': 'Intereses',
    'person.lines': 'Líneas del grupo',
    'person.web': 'Web personal',
    'person.webText': 'Más información sobre su investigación, publicaciones y trayectoria.',
    'person.supervisor': (n) => (n > 1 ? 'Directores de tesis' : 'Director de tesis'),
    'profile.institutional': 'Ficha institucional',

    'pubs.searchLabel': 'Buscar',
    'pubs.search': 'Buscar por título, autor, revista…',
    'pubs.all': 'Todas',
    'pubs.allYears': 'Todos los años',
    'pubs.noDate': 'Sin fecha',
    'pub.articulo': 'Artículo',
    'pub.congreso': 'Congreso',
    'pub.libro': 'Libro',
    'pub.capitulo': 'Capítulo',
    'pub.tesis': 'Tesis',
    'pub.patente': 'Patente',
    'pub.informe': 'Informe técnico',
    'pub.otro': 'Otro',
    'pub.vol': 'vol.',
    'pub.num': 'n.º',
    'pub.pp': 'pp.',
    'pub.link': 'Enlace',
    'bib.copied': 'BibTeX copiado al portapapeles',
    'bib.prompt': 'Copia la referencia BibTeX:',

    'facility.default': 'Instalación',
    'facility.location': 'Ubicación',

    'news.back': 'Noticias',
    'news.more': 'Más información',
    'news.related': 'Proyecto relacionado',
    'news.others': 'Otras noticias',

    'offer.default': 'Oferta',
    'offer.open': 'Abierta',
    'offer.closed': 'Cerrada',
    'offer.deadline': 'Plazo',
    'offer.call': 'Ver convocatoria',
    'offer.contact': 'Contactar',

    'contact.email': 'Correo',
    'contact.phone': 'Teléfono',
    'contact.address': 'Dirección',
    'contact.map': 'Mapa de ubicación',
    'contact.mapHint': 'Añade la URL de inserción del mapa en <code>content/sitio.json → mapaEmbed</code>',

    'e404.title': 'Esta página se ha salido de la órbita',
    'e404.text': 'La dirección no existe o ha cambiado.',
    'e404.back': 'Volver al inicio',

    'err.load': 'No se ha podido cargar el contenido.',
    'err.file': 'Has abierto el fichero directamente desde el disco y el navegador bloquea la carga de los JSON. Abre la web publicada o usa la extensión <em>Live Server</em> de VS Code.',
    'err.json': (m) => `Revisa que los JSON de <code>content/</code> sean válidos. Detalle: <code>${m}</code>`,
  },
};

/** Texto de la interfaz en el idioma activo. Si es una función, recibe `arg`. */
export function t(key, arg) {
  const s = STRINGS[lang][key] ?? STRINGS[DEFAULT][key] ?? key;
  return typeof s === 'function' ? s(arg) : s;
}
