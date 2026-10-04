import { esc, md, icon, pageHead, setTitle } from '../core.js';

export default async function (app, site) {
  const cfg = site.paginas?.contacto || {};
  setTitle(site, cfg.titulo || 'Contacto');

  app.innerHTML = `
    ${pageHead({ eyebrow: cfg.antetitulo || 'Contacto', title: cfg.titulo || 'Hablemos', intro: cfg.intro, seed: 'contacto' })}
    <section class="section"><div class="wrap contact-grid">
      <div class="contact-cards">
        ${site.email ? `<a class="contact-card reveal" href="mailto:${esc(site.email)}">${icon('mail')}<span class="eyebrow">Correo</span><strong>${esc(site.email)}</strong></a>` : ''}
        ${site.telefono ? `<a class="contact-card reveal" href="tel:${esc(site.telefono.replace(/\s/g, ''))}">${icon('phone')}<span class="eyebrow">Teléfono</span><strong>${esc(site.telefono)}</strong></a>` : ''}
        ${(site.direccion || []).length ? `<div class="contact-card reveal">${icon('pin')}<span class="eyebrow">Dirección</span><strong>${site.direccion.map(esc).join('<br>')}</strong></div>` : ''}
        ${cfg.comoLlegar ? `<div class="prose reveal">${md(cfg.comoLlegar)}</div>` : ''}
      </div>
      <div class="map reveal">
        ${
          site.mapaEmbed
            ? `<iframe src="${esc(site.mapaEmbed)}" title="Mapa de ubicación" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`
            : `<div class="map-placeholder">${icon('pin')}<p class="mono small">Añade la URL de inserción del mapa en <code>content/sitio.json → mapaEmbed</code></p></div>`
        }
      </div>
    </div></section>`;
}
