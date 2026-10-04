// Cabecera, pie, menú móvil y cambio de tema (comunes a todas las páginas).
import { esc, icon, logoMark, PAGES } from './core.js';

const PARENT = { proyecto: 'proyectos', persona: 'equipo', noticia: 'noticias' };

export function renderLayout(site, page) {
  const current = PARENT[page] || page;
  const nav = site.navegacion || [];
  const navLinks = nav
    .map(
      (n) =>
        `<li><a href="${PAGES[n.pagina] || n.url || '#'}"${n.pagina === current ? ' aria-current="page"' : ''}>${esc(n.titulo)}</a></li>`
    )
    .join('');

  document.getElementById('site-header').outerHTML = `
  <header class="site-header" id="top">
    <div class="wrap header-inner">
      <a class="brand" href="index.html" aria-label="${esc(site.nombreCorto)} — inicio">
        ${logoMark()}
        <span class="brand-text"><strong>${esc(site.nombreCorto)}</strong><small>${esc(site.universidadCorta || '')}</small></span>
      </a>
      <nav class="nav" id="nav" aria-label="Principal"><ul>${navLinks}</ul></nav>
      <div class="header-actions">
        <button class="icon-btn" id="theme-toggle" type="button" aria-label="Cambiar tema claro/oscuro">${icon('sun', 'i-sun')}${icon('moon', 'i-moon')}</button>
        <button class="icon-btn menu-btn" id="menu-btn" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="nav">${icon('menu', 'i-open')}${icon('close', 'i-close')}</button>
      </div>
    </div>
  </header>`;

  const redes = Object.entries(site.redes || {}).filter(([, v]) => v);
  document.getElementById('site-footer').outerHTML = `
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div class="footer-brand">
        <a class="brand" href="index.html">${logoMark()}<span class="brand-text"><strong>${esc(site.nombreCorto)}</strong><small>${esc(site.universidadCorta || '')}</small></span></a>
        <p>${esc(site.nombreCompleto)}</p>
        <p class="muted">${[site.departamento, site.escuela, site.universidad].filter(Boolean).map(esc).join('<br>')}</p>
      </div>
      <div>
        <h4>Secciones</h4>
        <ul>${navLinks}</ul>
      </div>
      <div>
        <h4>Contacto</h4>
        <ul class="footer-contact">
          ${(site.direccion || []).length ? `<li>${icon('pin')}<span>${site.direccion.map(esc).join('<br>')}</span></li>` : ''}
          ${site.email ? `<li>${icon('mail')}<a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>` : ''}
          ${site.telefono ? `<li>${icon('phone')}<a href="tel:${esc(site.telefono.replace(/\s/g, ''))}">${esc(site.telefono)}</a></li>` : ''}
        </ul>
      </div>
      ${
        redes.length
          ? `<div><h4>Redes</h4><ul>${redes
              .map(([k, v]) => `<li><a href="${esc(v)}" target="_blank" rel="noopener">${esc(REDES[k] || k)} ${icon('external')}</a></li>`)
              .join('')}</ul></div>`
          : ''
      }
    </div>
    <div class="wrap footer-bottom">
      <span>© ${new Date().getFullYear()} ${esc(site.nombreCorto)} · ${esc(site.universidad || '')}</span>
      <a href="#top" class="link-arrow">Volver arriba ${icon('arrow', 'rot-up')}</a>
    </div>
  </footer>`;

  setupTheme();
  setupMenu();
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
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
  const btn = document.getElementById('theme-toggle');
  btn.addEventListener('click', () => {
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
  btn.addEventListener('click', () => toggle(!document.body.classList.contains('menu-open')));
  document.getElementById('nav').addEventListener('click', (e) => e.target.closest('a') && toggle(false));
  addEventListener('keydown', (e) => e.key === 'Escape' && toggle(false));
}
