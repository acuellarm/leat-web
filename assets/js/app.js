// Punto de entrada: pinta cabecera/pie y carga el módulo de la página
// indicado en <body data-page="...">. Al cambiar de idioma se vuelve a
// pintar todo sin recargar la página.
import { getSite, getBibtex, toast, esc, t } from './core.js';
import { syncUrl } from './i18n.js';
import { renderLayout } from './layout.js';

const pages = {
  inicio: () => import('./pages/inicio.js'),
  investigacion: () => import('./pages/investigacion.js'),
  proyectos: () => import('./pages/proyectos.js'),
  proyecto: () => import('./pages/proyecto.js'),
  equipo: () => import('./pages/equipo.js'),
  persona: () => import('./pages/persona.js'),
  publicaciones: () => import('./pages/publicaciones.js'),
  instalaciones: () => import('./pages/instalaciones.js'),
  noticias: () => import('./pages/noticias.js'),
  noticia: () => import('./pages/noticia.js'),
  unete: () => import('./pages/unete.js'),
  contacto: () => import('./pages/contacto.js'),
  404: () => import('./pages/404.js'),
};

const app = document.getElementById('app');
const page = document.body.dataset.page || 'inicio';
let cleanup = null; // función que devuelve una página para liberar recursos (p. ej. la animación)

async function render() {
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;
  try {
    const modP = (pages[page] || pages[404])(); // el código de la página se descarga a la vez que sitio.json
    modP.catch(() => {});
    const site = await getSite();
    renderLayout(site, page);
    const mod = await modP;
    cleanup = await mod.default(app, site);
    document.body.classList.toggle(
      'dark-top',
      !!app.querySelector(':scope > .hero, :scope > .page-head, :scope > article > .detail-hero, :scope > .detail-hero')
    );
  } catch (err) {
    console.error(err);
    const local = location.protocol === 'file:';
    app.innerHTML = `<section class="section"><div class="wrap narrow"><div class="empty">
      <p><strong>${t('err.load')}</strong></p>
      <p class="muted">${local ? t('err.file') : t('err.json', esc(err.message))}</p>
    </div></div></section>`;
  }
}

syncUrl();
await render();
app.classList.add('ready');
if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
observeReveal();

// Cambio de idioma: se repinta conservando la posición de scroll y sin repetir animaciones.
document.addEventListener('langchange', async () => {
  const y = window.scrollY;
  await render();
  app.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
  window.scrollTo({ top: y, behavior: 'instant' });
});

// Animación de aparición al hacer scroll (se reactiva cuando una página re-renderiza).
function observeReveal() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))),
    { rootMargin: '0px 0px -8% 0px' }
  );
  const scan = () => document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el));
  scan();
  new MutationObserver(scan).observe(app, { childList: true, subtree: true });
}

// Botón "BibTeX" de las publicaciones (delegado para cualquier página).
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-cite]');
  if (!btn) return;
  const bib = getBibtex(btn.dataset.cite);
  try {
    await navigator.clipboard.writeText(bib);
    toast(t('bib.copied'));
  } catch {
    prompt(t('bib.prompt'), bib);
  }
});
