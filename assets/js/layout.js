// Cabecera, pie, menú móvil, cambio de tema y de idioma (comunes a todas las páginas).
// Se vuelve a pintar entero al cambiar de idioma.
import { esc, icon, instLogo, logoMark, PAGES, t } from './core.js';
import { otherLang, setLang } from './i18n.js';

const PARENT = { proyecto: 'proyectos', persona: 'equipo', noticia: 'noticias' };
const URJC = { url: 'https://www.urjc.es', name: 'Universidad Rey Juan Carlos' };
const EIF = { url: 'https://www.urjc.es/universidad/facultades/escuela-de-ingenieria-de-fuenlabrada', name: 'Escuela de Ingeniería de Fuenlabrada' };
const extLink = (o, inner, cls) => `<a class="${cls}" href="${o.url}" target="_blank" rel="noopener" aria-label="${o.name}" title="${o.name}">${inner}</a>`;

export function renderLayout(site, page) {
  const current = PARENT[page] || page;
  const nav = site.navegacion || [];
  const navLinks = nav
    .map(
      (n) =>
        `<li><a href="${PAGES[n.pagina] || n.url || '#'}"${n.pagina === current ? ' aria-current="page"' : ''}>${esc(n.titulo)}</a></li>`
    )
    .join('');
  const brand = `${logoMark()}<span class="brand-text"><strong>${esc(site.nombreCorto)}</strong><small>${esc(site.universidadCorta || '')}</small></span>`;

  document.getElementById('site-header').innerHTML = `
  <header class="site-header">
    <div class="wrap header-inner">
      <div class="brand-row">
        ${extLink(URJC, instLogo('urjc', 'urjc-full') + instLogo('urjc-symbol', 'urjc-sym'), 'inst-link')}
        <span class="brand-sep" aria-hidden="true"></span>
        <a class="brand" href="index.html" aria-label="${esc(site.nombreCorto)} · ${t('nav.home')}">${logoMark()}<span class="brand-text"><strong>${esc(site.nombreCorto)}</strong></span></a>
      </div>
      <nav class="nav" id="nav" aria-label="${t('nav.main')}"><ul>${navLinks}</ul></nav>
      <div class="header-actions">
        <button class="lang-toggle" id="lang-toggle" type="button" aria-label="${t('nav.lang')}"><span data-lang="en">EN</span><span data-lang="es">ES</span></button>
        <button class="icon-btn" id="theme-toggle" type="button" aria-label="${t('nav.theme')}">${icon('sun', 'i-sun')}${icon('moon', 'i-moon')}</button>
        <button class="icon-btn menu-btn" id="menu-btn" type="button" aria-label="${t('nav.menu')}" aria-expanded="false" aria-controls="nav">${icon('menu', 'i-open')}${icon('close', 'i-close')}</button>
      </div>
    </div>
  </header>`;

  // Bloque de identidad del pie (sitio.json → "pie"): grupo, centro y dirección
  const pie = site.pie || {};
  const pieLineas = (pie.lineas || []).filter(Boolean);
  const redes = Object.entries(site.redes || {}).filter(([, v]) => v);
  document.getElementById('site-footer').innerHTML = `
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div class="footer-brand">
        <a class="brand" href="index.html">${brand}</a>
        ${pie.titulo || pie.subtitulo ? `<p class="footer-org">${pie.titulo ? `<strong>${esc(pie.titulo)}</strong>` : ''}${pie.titulo && pie.subtitulo ? '<br>' : ''}${esc(pie.subtitulo || '')}</p>` : ''}
        ${pieLineas.length ? `<p class="muted">${pieLineas.map(esc).join('<br>')}</p>` : ''}
        <div class="footer-inst">
          ${extLink(EIF, instLogo('eif'), 'inst-link inst-eif')}
          ${extLink(URJC, instLogo('urjc'), 'inst-link inst-urjc')}
        </div>
      </div>
      <div>
        <h4>${t('foot.sections')}</h4>
        <ul>${navLinks}</ul>
      </div>
      <div>
        <h4>${t('foot.contact')}</h4>
        <ul class="footer-contact">
          ${(site.direccion || []).length ? `<li>${icon('pin')}<span>${site.direccion.map(esc).join('<br>')}</span></li>` : ''}
          ${site.email ? `<li>${icon('mail')}<a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>` : ''}
          ${site.telefono ? `<li>${icon('phone')}<a href="tel:${esc(site.telefono.replace(/\s/g, ''))}">${esc(site.telefono)}</a></li>` : ''}
        </ul>
      </div>
      ${
        redes.length
          ? `<div><h4>${t('foot.social')}</h4><ul>${redes
              .map(([k, v]) => `<li><a href="${esc(v)}" target="_blank" rel="noopener">${esc(REDES[k] || k)} ${icon('external')}</a></li>`)
              .join('')}</ul></div>`
          : ''
      }
    </div>
    <div class="wrap footer-bottom">
      <span>© ${new Date().getFullYear()} ${esc(site.nombreCorto)} · ${esc(site.universidad || '')}</span>
      <a href="#top" class="link-arrow">${t('foot.top')} ${icon('arrow', 'rot-up')}</a>
    </div>
  </footer>`;

  document.getElementById('lang-toggle').addEventListener('click', () => setLang(otherLang()));
  setupTheme();
  setupMenu();
  setupScroll();
}

const REDES = {
  linkedin: 'LinkedIn',
  x: 'X / Twitter',
  twitter: 'X / Twitter',
  youtube: 'YouTube',
  github: 'GitHub',
  instagram: 'Instagram',
  bluesky: 'Bluesky',
  researchgate: 'ResearchGate',
};

function setupTheme() {
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const root = document.documentElement;
    const dark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', root.dataset.theme);
    } catch {}
  });
}

function setupMenu() {
  const btn = document.getElementById('menu-btn');
  const toggle = (open) => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
  };
  toggle(false);
  btn.addEventListener('click', () => toggle(!document.body.classList.contains('menu-open')));
  document.getElementById('nav').addEventListener('click', (e) => e.target.closest('a') && toggle(false));
}

// Los listeners globales se registran una sola vez aunque la cabecera se repinte.
let globalsReady = false;
function setupScroll() {
  const onScroll = () => document.querySelector('.site-header')?.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  if (globalsReady) return;
  globalsReady = true;
  window.addEventListener('scroll', onScroll, { passive: true });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.body.classList.remove('menu-open');
    document.getElementById('menu-btn')?.setAttribute('aria-expanded', 'false');
  });
}
