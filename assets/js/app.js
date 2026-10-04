// Punto de entrada: pinta cabecera/pie y carga el módulo de la página
// indicado en <body data-page="...">.
import { getSite, getBibtex, toast, esc } from './core.js';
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

try {
  const site = await getSite();
  renderLayout(site, page);
  const mod = await (pages[page] || pages[404])();
  await mod.default(app, site);
  document.body.classList.toggle('dark-top', !!app.querySelector(':scope > .hero, :scope > .page-head, :scope > article > .detail-hero, :scope > .detail-hero'));
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
} catch (err) {
  console.error(err);
  const local = location.protocol === 'file:';
  app.innerHTML = `<section class="section"><div class="wrap narrow"><div class="empty">
    <p><strong>No se ha podido cargar el contenido.</strong></p>
    <p class="muted">${
      local
        ? 'Has abierto el fichero directamente desde el disco y el navegador bloquea la carga de los JSON. Mira la web publicada en GitHub Pages o ábrela con la extensión <em>Live Server</em> de VS Code.'
        : `Revisa que los JSON de <code>content/</code> sean válidos. Detalle: <code>${esc(err.message)}</code>`
    }</p></div></div></section>`;
}
app.classList.add('ready');
observeReveal();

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
    toast('BibTeX copiado al portapapeles');
  } catch {
    prompt('Copia la referencia BibTeX:', bib);
  }
});
